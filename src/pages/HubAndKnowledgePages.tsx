import React, { useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  BookOpen,
  Lock,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import {
  KNOWLEDGE_ARTICLES,
  OFFICIAL_VERIFIED_RECORDS,
  FAQ_ITEMS,
  VerificationStatus,
} from '../data/verifiedData';
import { CALCULATOR_CATALOG } from '../data/calculators';
import { Language } from '../services/i18n';

export const DomainHubPage: React.FC<{
  domain: 'electricity' | 'solar' | 'battery' | 'ev';
  navigate: (path: string) => void;
  lang: Language;
}> = ({ domain, navigate, lang }) => {
  const configs = {
    electricity: {
      kicker: 'Modules 01–03 · Electricity Intelligence',
      title: lang === 'hi' ? 'बिजली बिल और स्मार्ट मीटर इंटेलिजेंस' : 'Electricity Bill & Smart Meter Hub',
      desc:
        lang === 'hi'
          ? 'स्लैब-वार बिल गणना, OCR बिल स्कैनर, गलत बिल विसंगति जांच, किरायेदार बंटवारा और स्मार्ट मीटर पल्स लैब।'
          : 'Slab-wise bill estimation, OCR bill scanning with manual verification, wrong-bill anomaly checks, tenant splits, and smart meter lab.',
      tools: [
        ...CALCULATOR_CATALOG.filter((c) => c.category === 'Electricity Calculators'),
        {
          slug: '../bill-scanner',
          name: 'Universal Electricity Bill Scanner (OCR)',
          nameHi: 'यूनिवर्सल बिजली बिल स्कैनर',
          shortDesc: 'Scan bill images/PDFs and manually verify readings before saving.',
          shortDescHi: 'बिल फोटो/PDF स्कैन करें और सेव करने से पहले सत्यापित करें।',
        },
        {
          slug: '../meter-lab',
          name: 'Smart Meter Pulse Stopwatch & Tracker',
          nameHi: 'स्मार्ट मीटर पल्स स्टॉपवॉच व ट्रैकर',
          shortDesc: 'Measure Imp/kWh pulse load and maintain meter reading history.',
          shortDescHi: 'Imp/kWh से लोड अनुमान और रीडिंग इतिहास रखें।',
        },
        {
          slug: '../pro-lab',
          name: 'Pro Lab: MCB Circuit Simulator & Sensors',
          nameHi: 'प्रो-लैब: MCB सर्किट सिम्युलेटर व सेंसर',
          shortDesc: 'Simulate room circuits, 30mA RCCB trips, voltage stress & camera/mic tools.',
          shortDescHi: 'रूम सर्किट, MCB ट्रिप, वोल्टेज स्ट्रेस और सेंसर टूल्स।',
        },
      ],
    },
    solar: {
      kicker: 'Modules 04–05 · Solar Intelligence',
      title: lang === 'hi' ? 'सोलर साइजिंग, 2D रूफ प्लानर और ROI' : 'Solar Sizing, 2D Roof Planner & Financial ROI',
      desc:
        lang === 'hi'
          ? '1kW से 100kW सोलर सिस्टम अनुमान, पीएम सूर्य घर सब्सिडी, 2D छत लेआउट प्लानर और 25-वर्षीय वित्तीय मॉडल।'
          : '1kW–100kW sizing, PM Surya Ghar CFA subsidy, 2D roof obstacle layout planner, and 25-year financial ROI projections.',
      tools: [
        ...CALCULATOR_CATALOG.filter((c) => c.slug === 'solar-system' || c.slug === 'solar-roi'),
        {
          slug: '../solar-roof',
          name: '2D Solar Roof & Shadow Simulator',
          nameHi: '2D सोलर रूफ और छाया सिम्युलेटर',
          shortDesc: 'Map roof dimensions, obstacle shadows (6AM–6PM) & MPPT string check.',
          shortDescHi: 'छत लेआउट, छाया सिमुलेशन और MPPT स्ट्रिंग जांच।',
        },
        {
          slug: '../simulator',
          name: 'Unified Solar + Battery + EV Simulator',
          nameHi: 'सोलर + बैटरी + ईवी सिम्युलेटर',
          shortDesc: 'Compare Grid Only vs Solar+Battery+EV with live power flow diagram.',
          shortDescHi: 'लाइव पावर फ्लो और 25-वर्षीय तुलना।',
        },
      ],
    },
    battery: {
      kicker: 'Module 06 · Battery & Inverter Intelligence',
      title: lang === 'hi' ? 'बैटरी बैकअप, इन्वर्टर VA व वायरिंग सुरक्षा' : 'Battery, Inverter & Wiring Safety Hub',
      desc:
        lang === 'hi'
          ? 'इन्वर्टर VA क्षमता, बैटरी Ah बैकअप समय, LiFePO4 बनाम लेड-एसिड लागत, MCB/तार गेज और VA-Watt रूपांतरण।'
          : 'Inverter VA sizing, battery backup runtime, LiFePO4 vs Lead-Acid lifecycle cost, MCB/wire gauge sizing, and VA-to-Watt conversion.',
      tools: CALCULATOR_CATALOG.filter(
        (c) =>
          c.slug === 'battery-inverter' ||
          c.slug === 'va-watt' ||
          c.slug === 'safety-wiring' ||
          c.slug === 'power-conversions'
      ),
    },
    ev: {
      kicker: 'Module 07 · EV Charging Intelligence',
      title: lang === 'hi' ? 'ईवी चार्जिंग लागत, रेंज और बचत' : 'EV Charging Cost, Range & Payback Hub',
      desc:
        lang === 'hi'
          ? 'ईवी चार्जिंग खर्च, होम AC बनाम DC फास्ट चार्ज समय, पेट्रोल तुलना और IS-17017 सुरक्षा मानक।'
          : 'Per-km EV running cost, Home AC vs DC fast charge duration, petrol savings, and IS-17017 charging safety guidance.',
      tools: [
        ...CALCULATOR_CATALOG.filter((c) => c.slug === 'ev-charging' || c.slug === 'carbon-impact'),
        {
          slug: '../schemes',
          name: 'PM E-DRIVE EV Incentive Guide',
          nameHi: 'पीएम ई-ड्राइव ईवी प्रोत्साहन गाइड',
          shortDesc: 'Verified Central EV incentives and charging safety standards.',
          shortDescHi: 'सत्यापित केंद्रीय ईवी प्रोत्साहन और चार्जिंग सुरक्षा मानक।',
        },
      ],
    },
  }[domain];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">{configs.kicker}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {configs.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">{configs.desc}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {configs.tools.map((tool) => {
          const target = tool.slug.startsWith('../')
            ? `/${tool.slug.replace('../', '')}`
            : `/calculators/${tool.slug}`;
          return (
            <button
              key={tool.slug}
              type="button"
              onClick={() => navigate(target)}
              className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 hover:border-sky-500/60 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {lang === 'hi' ? tool.nameHi : tool.name}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lang === 'hi' ? tool.shortDescHi : tool.shortDesc}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-sky-600 dark:text-sky-400">
                <span>{lang === 'hi' ? 'टूल खोलें' : 'Open Tool'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const KnowledgePage: React.FC<{ lang: Language }> = ({ lang }) => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
    <div className="space-y-2">
      <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
        Energy Knowledge & Education Center
      </p>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
        {lang === 'hi' ? 'ऊर्जा ज्ञान एवं उपभोक्ता शिक्षा केंद्र' : 'Energy Knowledge & Consumer Education Center'}
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {lang === 'hi'
          ? 'संपादकीय समीक्षा, आधिकारिक स्रोतों और अपडेट तिथियों के साथ बिजली, सोलर और अधिकारों की मार्गदर्शिका।'
          : 'Editorially reviewed guides with official source citations and verification dates.'}
      </p>
    </div>

    <div className="space-y-6">
      {KNOWLEDGE_ARTICLES.map((art) => (
        <article
          key={art.id}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 sm:p-8 space-y-4"
        >
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {art.category} · {art.readMinutes} min read · Reviewer: {art.reviewer} · Updated {art.lastUpdated}
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>{lang === 'hi' ? art.titleHi : art.title}</span>
          </h2>
          <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {(lang === 'hi' ? art.bodyHi : art.body).map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-sky-600 dark:text-sky-400">
            <a href={art.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
              Official Reference: {art.sourceName} <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </article>
      ))}
    </div>

    <div className="space-y-4 pt-4">
      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
        {lang === 'hi' ? 'सामान्य प्रश्न (FAQ)' : 'Frequently Asked Questions'}
      </h2>
      <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
        {FAQ_ITEMS.map((f) => (
          <div key={f.q} className="p-5 space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{lang === 'hi' ? f.qHi : f.q}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{lang === 'hi' ? f.aHi : f.a}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const AboutContactPage: React.FC<{ mode: 'about' | 'contact'; lang: Language }> = ({
  mode,
  lang,
}) => {
  const [submitted, setSubmitted] = useState(false);

  if (mode === 'about') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">E-WATT · POWER WITH ENERGY</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'E-WATT के बारे में' : 'About E-WATT'}
        </h1>
        <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          E-WATT is an India-first Energy Intelligence & Consumer Rights Platform uniting electricity bill calculation, OCR bill verification, smart meter tools, solar & EV sizing, government schemes, and consumer legal self-help into one transparent workspace.
        </p>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Five Core Architectural Principles</h2>
          <p>1. Verified Data Engine: Every tariff, scheme, and legal rule carries an official source URL, reviewer, and effective date.</p>
          <p>2. Explainable Intelligence: Calculators and AI responses always disclose formulas and assumptions.</p>
          <p>3. Scenario Comparison Engine: Compare Grid, Solar, Battery, and EV choices side-by-side over 1–25 years.</p>
          <p>4. Privacy-First Offline Vault: Personal consumer bills stay in your local IndexedDB with full export & delete control.</p>
          <p>5. Zero Misleading Claims: Financial projections are labelled estimates and never guarantee returns or legal payouts.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <p className="text-xs font-medium text-sky-600 dark:text-sky-400">Contact & Data Verification Desk</p>
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
        {lang === 'hi' ? 'संपर्क एवं टैरिफ सुधार रिपोर्ट' : 'Contact & Tariff Update Submission'}
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Report a new SERC tariff order, broken official DISCOM link, or feature suggestion.
      </p>

      {submitted ? (
        <div className="rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-6 text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>Thank you. Your submission has been logged for editorial verification.</span>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
        >
          <input
            type="text"
            required
            placeholder="Your Name"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="url"
            placeholder="Official SERC / DISCOM PDF Reference URL (optional)"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
          />
          <textarea
            rows={4}
            required
            placeholder="Details of tariff order, DISCOM portal change, or inquiry..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent p-3 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            Submit Feedback
          </button>
        </form>
      )}
    </div>
  );
};

export const AdminPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [passcode, setPasscode] = useState('');
  const [token, setToken] = useState('');
  const [authError, setAuthError] = useState('');
  const [auditLogs, setAuditLogs] = useState<
    Array<{ id: string; timestamp: string; actor: string; action: string; target: string; status: string }>
  >([]);
  const [overrides, setOverrides] = useState<
    Record<string, { verificationStatus: string; lastVerifiedDate: string; reviewer: string }>
  >({});

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed.');
      setToken(data.token);
      await loadAudit(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    }
  };

  const loadAudit = async (authToken: string) => {
    const res = await fetch('/api/admin/audit', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      const data = await res.json();
      setAuditLogs(data.auditLogs || []);
      setOverrides(data.overrides || {});
    }
  };

  const updateStatus = async (recordId: string, status: VerificationStatus) => {
    if (!token) return;
    const res = await fetch('/api/admin/verify-record', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        recordId,
        verificationStatus: status,
        reviewer: 'Authorized Admin Reviewer',
      }),
    });
    if (res.ok) {
      await loadAudit(token);
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>Module 20 · Server-Authorized Enterprise OS</span>
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'एडमिन कंट्रोल सेंटर लॉगिन' : 'Admin Control Center Sign In'}
            </h1>
            <p className="text-xs text-slate-500">
              Administrative mutations and audit logs are strictly verified server-side via bearer session tokens.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Administrator Access Code"
              required
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2.5 text-sm"
            />
            {authError && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{authError}</span>
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 dark:bg-sky-500 py-2.5 text-sm font-semibold text-white dark:text-slate-950 cursor-pointer"
            >
              Verify & Enter Admin OS
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">Module 20 · Enterprise Admin OS</p>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Verified Data Engine & Audit Control
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setToken('')}
          className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium cursor-pointer"
        >
          Sign Out
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4 overflow-x-auto">
        <h2 className="font-display text-lg font-semibold">Manage Official Record Verification Status</h2>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 pr-4">Record ID</th>
              <th className="py-3 pr-4">Data Name</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {OFFICIAL_VERIFIED_RECORDS.map((r) => {
              const currentStatus = overrides[r.id]?.verificationStatus || r.verificationStatus;
              return (
                <tr key={r.id}>
                  <td className="py-3 pr-4 font-mono">{r.id}</td>
                  <td className="py-3 pr-4 font-medium">{r.dataName}</td>
                  <td className="py-3 pr-4">{currentStatus}</td>
                  <td className="py-3 pr-4">
                    <select
                      value={currentStatus}
                      onChange={(e) => updateStatus(r.id, e.target.value as VerificationStatus)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-1"
                    >
                      <option value="Verified">Verified</option>
                      <option value="Pending Verification">Pending Verification</option>
                      <option value="Needs Update">Needs Update</option>
                      <option value="Scheduled Effective">Scheduled Effective</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold">Server-Side Audit Log</h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-mono">
          {auditLogs.map((log) => (
            <div key={log.id} className="py-2.5 flex flex-wrap justify-between gap-2">
              <span>
                {log.timestamp} · {log.actor} · {log.action}
              </span>
              <span className="text-sky-600 dark:text-sky-400">
                {log.target} ({log.status})
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
