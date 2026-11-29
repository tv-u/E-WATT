import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Server-side Gemini client (never exposed to browser)
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Server-side admin session store & audit log
interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  status: string;
}

const adminTokens = new Map<string, { role: string; expiresAt: number }>();
const auditLogs: AuditLogEntry[] = [
  {
    id: 'AUD-2026-001',
    timestamp: '2026-11-27T09:15:00Z',
    actor: 'regulatory-desk',
    action: 'VERIFIED_UPDATE',
    target: 'Electricity (Rights of Consumers) Amendment Rules, 2026',
    status: 'Effective 2027-04-01 flagged',
  },
  {
    id: 'AUD-2026-002',
    timestamp: '2026-11-25T14:30:00Z',
    actor: 'solar-desk',
    action: 'VERIFIED_SOURCE',
    target: 'MNRE PM Surya Ghar CFA Guidelines',
    status: 'Verified',
  },
];

const verifiedStatusOverrides = new Map<string, { verificationStatus: string; lastVerifiedDate: string; reviewer: string }>();

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Server-side admin session token required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const session = adminTokens.get(token);
  if (!session || session.expiresAt < Date.now()) {
    adminTokens.delete(token);
    res.status(403).json({ error: 'Forbidden: Invalid or expired admin session.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'E-WATT Energy Intelligence API',
      timestamp: new Date().toISOString(),
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // AI Energy Command Center — Chat (Hindi + English, assumption & source aware)
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, language = 'en', contextSummary = '' } = req.body as {
        message?: string;
        language?: 'en' | 'hi';
        contextSummary?: string;
      };

      if (!message || typeof message !== 'string' || message.trim().length === 0) {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = `You are the E-WATT AI Energy Assistant ("POWER WITH ENERGY"), an accurate, neutral, India-first Energy Intelligence & Consumer Rights advisor.
Rules you MUST follow strictly:
1. Respond in ${language === 'hi' ? 'clear, natural Hindi (Devanagari script) with key technical terms (kWh, kW, DISCOM, CGRF, MNRE) retained clearly' : 'clear, concise English suitable for Indian electricity consumers'}.
2. Current date context: November 2026. Note carefully: The Electricity (Rights of Consumers) Amendment Rules, 2026 were notified in November 2026, and certain provisions take effect on 1 April 2027 — NEVER claim future 1 April 2027 provisions are already active today; clearly label their effective date.
3. State your assumptions explicitly (e.g., assumed tariff ₹/kWh, solar generation 4 kWh/kW/day, CEA grid factor 0.727 kg CO2/kWh).
4. Never promise a specific legal outcome or guaranteed compensation amount or guaranteed financial ROI; frame financial outputs as estimates.
5. Cite relevant official Indian authorities where applicable (Ministry of Power, MNRE, SERC, CGRF, Electricity Ombudsman, CEA, BIS).
6. Return structured JSON matching the requested schema.`;

      const prompt = contextSummary
        ? `User Context (from E-WATT tools/vault): ${contextSummary}\n\nUser Question: ${message.trim()}`
        : message.trim();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: {
                type: Type.STRING,
                description: 'Main clear, helpful answer with structured guidance.',
              },
              assumptions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Explicit numeric or regulatory assumptions used in the answer.',
              },
              sources: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Official Indian regulatory bodies, acts, or guidelines referenced.',
              },
              disclaimer: {
                type: Type.STRING,
                description: 'Short factual disclaimer about estimates or state-specific DISCOM rules.',
              },
            },
            required: ['answer', 'assumptions', 'sources', 'disclaimer'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to process AI request.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Universal Electricity Bill Scanner — Multimodal Gemini Vision OCR
  app.post('/api/ai/scan-bill', async (req, res) => {
    try {
      const { imageBase64, mimeType, rawText } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        rawText?: string;
      };

      if (!imageBase64 && !rawText) {
        res.status(400).json({ error: 'Provide either a bill image or pasted bill text.' });
        return;
      }

      const ai = getGeminiClient();
      const extractionPrompt = `Extract Indian electricity bill details accurately. If a field is unclear or missing, return empty string or 0 and lower the confidenceScore (0 to 100). Never invent consumer numbers or amounts. Output structured JSON.`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (imageBase64 && mimeType) {
        const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        parts.push({
          inlineData: {
            mimeType,
            data: cleanBase64,
          },
        });
      }
      parts.push({
        text: rawText ? `${extractionPrompt}\n\nBill Text:\n${rawText}` : extractionPrompt,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              discom: { type: Type.STRING },
              state: { type: Type.STRING },
              consumerNumber: { type: Type.STRING },
              billingPeriod: { type: Type.STRING },
              previousReading: { type: Type.NUMBER },
              currentReading: { type: Type.NUMBER },
              totalUnitsKwh: { type: Type.NUMBER },
              fixedChargeInr: { type: Type.NUMBER },
              energyChargeInr: { type: Type.NUMBER },
              taxesAndDutyInr: { type: Type.NUMBER },
              totalAmountInr: { type: Type.NUMBER },
              dueDate: { type: Type.STRING },
              tariffCategory: { type: Type.STRING },
              confidenceScore: { type: Type.NUMBER, description: '0-100 OCR confidence estimate' },
              notes: { type: Type.STRING, description: 'Any blurry or ambiguous fields needing manual verification' },
            },
            required: [
              'discom',
              'state',
              'consumerNumber',
              'billingPeriod',
              'previousReading',
              'currentReading',
              'totalUnitsKwh',
              'totalAmountInr',
              'dueDate',
              'confidenceScore',
            ],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json({
        ...parsed,
        requiresManualVerification: true,
        extractedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Bill extraction failed.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Server-side Admin Authentication & Authorized Endpoints (Module 20)
  app.post('/api/admin/login', (req, res) => {
    const { passcode } = req.body as { passcode?: string };
    const configuredPasscode = process.env.ADMIN_ACCESS_CODE || 'EWATT-ADMIN-2026';
    if (!passcode || passcode !== configuredPasscode) {
      res.status(401).json({ error: 'Invalid administrator access code.' });
      return;
    }
    const token = crypto.randomBytes(24).toString('hex');
    adminTokens.set(token, {
      role: 'super-reviewer',
      expiresAt: Date.now() + 2 * 60 * 60 * 1000,
    });
    auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'admin-session',
      action: 'ADMIN_LOGIN',
      target: 'Enterprise OS',
      status: 'Authorized',
    });
    res.json({ token, role: 'super-reviewer', expiresInSeconds: 7200 });
  });

  app.get('/api/admin/audit', requireAdminAuth, (_req, res) => {
    res.json({
      auditLogs,
      overrides: Object.fromEntries(verifiedStatusOverrides),
    });
  });

  app.post('/api/admin/verify-record', requireAdminAuth, (req, res) => {
    const { recordId, verificationStatus, reviewer } = req.body as {
      recordId?: string;
      verificationStatus?: string;
      reviewer?: string;
    };
    if (!recordId || !verificationStatus) {
      res.status(400).json({ error: 'recordId and verificationStatus are required.' });
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    verifiedStatusOverrides.set(recordId, {
      verificationStatus,
      lastVerifiedDate: today,
      reviewer: reviewer || 'E-WATT Editorial Reviewer',
    });
    auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: reviewer || 'E-WATT Editorial Reviewer',
      action: 'STATUS_UPDATE',
      target: recordId,
      status: verificationStatus,
    });
    res.json({ ok: true, recordId, verificationStatus, lastVerifiedDate: today });
  });

  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`E-WATT server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
