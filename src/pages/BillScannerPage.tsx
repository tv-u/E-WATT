import React, { useState } from 'react';
import { Camera, Upload, AlertTriangle, CheckCircle2, FileDown, BookmarkCheck } from 'lucide-react';
import { Language } from '../services/i18n';
import { putRecord, downloadTextFile } from '../services/vaultDb';

interface ExtractedBill {
  discom: string;
  state: string;
  consumerNumber: string;
  billingPeriod: string;
  previousReading: number;
  currentReading: number;
  totalUnitsKwh: number;
  fixedChargeInr?: number;
  energyChargeInr?: number;
  taxesAndDutyInr?: number;
  totalAmountInr: number;
  dueDate: string;
  tariffCategory?: string;
  confidenceScore: number;
  notes?: string;
}

const DEFAULT_BILL: ExtractedBill = {
  discom: '',
  state: '',
  consumerNumber: '',
  billingPeriod: '',
  previousReading: 0,
  currentReading: 0,
  totalUnitsKwh: 0,
  totalAmountInr: 0,
  dueDate: '',
  confidenceScore: 0,
};

export const BillScannerPage: React.FC<{ lang: Language; navigate: (path: string) => void }> = ({
  lang,
  navigate,
}) => {
  const [rawText, setRawText] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [mimeType, setMimeType] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bill, setBill] = useState<ExtractedBill>(DEFAULT_BILL);
  const [hasResult, setHasResult] = useState(false);
  const [userVerified, setUserVerified] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');

  const handleFile = (file: File | null) => {
    if (!file) return;
    setError('');
    setUserVerified(false);
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setPreviewUrl(file.type.startsWith('image/') ? result : '');
      setImageBase64(result);
      setMimeType(file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  const runScan = async () => {
    if (!imageBase64 && !rawText.trim()) {
      setError(
        lang === 'hi'
          ? 'कृपया बिल की फोटो/PDF अपलोड करें या बिल टेक्स्ट पेस्ट करें।'
          : 'Please upload a bill photo/PDF or paste bill text first.'
      );
      return;
    }

    setLoading(true);
    setError('');
    setUserVerified(false);
    setSaveFeedback('');

    try {
      const res = await fetch('/api/ai/scan-bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageBase64 || undefined,
          mimeType: mimeType || undefined,
          rawText: rawText.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Bill scan failed.');
      }
      setBill({
        discom: data.discom || '',
        state: data.state || '',
        consumerNumber: data.consumerNumber || '',
        billingPeriod: data.billingPeriod || '',
        previousReading: Number(data.previousReading) || 0,
        currentReading: Number(data.currentReading) || 0,
        totalUnitsKwh: Number(data.totalUnitsKwh) || 0,
        fixedChargeInr: Number(data.fixedChargeInr) || 0,
        energyChargeInr: Number(data.energyChargeInr) || 0,
        taxesAndDutyInr: Number(data.taxesAndDutyInr) || 0,
        totalAmountInr: Number(data.totalAmountInr) || 0,
        dueDate: data.dueDate || '',
        tariffCategory: data.tariffCategory || '',
        confidenceScore: Number(data.confidenceScore) || 0,
        notes: data.notes || '',
      });
      setHasResult(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to scan bill.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToVault = async () => {
    if (!userVerified) return;
    await putRecord('bills', {
      id: `BILL-${Date.now()}`,
      createdAt: new Date().toISOString(),
      discom: bill.discom,
      state: bill.state,
      consumerNumber: bill.consumerNumber,
      billingPeriod: bill.billingPeriod,
      previousReading: bill.previousReading,
      currentReading: bill.currentReading,
      totalUnitsKwh: bill.totalUnitsKwh,
      totalAmountInr: bill.totalAmountInr,
      dueDate: bill.dueDate,
      verifiedByUser: true,
    });
    setSaveFeedback(
      lang === 'hi'
        ? 'सत्यापित बिल आपके Personal Energy Vault में सेव हो गया।'
        : 'Verified bill saved to your Personal Energy Vault.'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 02 · Universal Electricity Bill Scanner
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'यूनिवर्सल बिजली बिल स्कैनर (OCR)' : 'Universal Electricity Bill Scanner'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'hi'
            ? 'बिल फोटो, PDF अपलोड करें या टेक्स्ट पेस्ट करें। हर OCR परिणाम के लिए मैन्युअल सत्यापन अनिवार्य है।'
            : 'Upload a bill image, PDF, or paste bill text. Every extracted number shows a confidence score and requires manual user verification before saving.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-center hover:border-sky-500 cursor-pointer">
              <Camera className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                {lang === 'hi' ? 'कैमरा से फोटो लें' : 'Camera Capture'}
              </span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0] || null)}
              />
            </label>

            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-center hover:border-sky-500 cursor-pointer">
              <Upload className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                {lang === 'hi' ? 'इमेज / PDF चुनें' : 'Upload Image / PDF'}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {previewUrl && (
            <img
              src={previewUrl}
              alt="Uploaded electricity bill preview"
              className="w-full max-h-56 object-contain rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          )}

          {imageBase64 && !previewUrl && (
            <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
              Document attached ({mimeType}). Ready for OCR extraction.
            </p>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'hi' ? 'या बिल का टेक्स्ट पेस्ट करें' : 'Or Paste Raw Bill Text'}
            </span>
            <textarea
              rows={4}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="DISCOM: MSEDCL | Consumer No: 170012345678 | Prev: 4520 | Curr: 4865 | Units: 345 | Amount: Rs 3420 | Due: 2026-12-08"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent p-3 text-xs text-slate-900 dark:text-slate-100"
            />
          </label>

          {error && (
            <div className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={runScan}
            className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            {loading
              ? lang === 'hi'
                ? 'बिल पढ़ा जा रहा है...'
                : 'Extracting Bill Fields...'
              : lang === 'hi'
              ? 'OCR स्कैन चलाएं'
              : 'Extract & Review Bill'}
          </button>
        </div>

        {/* Manual Correction & Verification Form */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {lang === 'hi' ? 'मैन्युअल सत्यापन व सुधार' : 'Manual Correction & Verification'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasResult
                  ? `OCR Confidence Score: ${bill.confidenceScore}% · Verify every field below`
                  : lang === 'hi'
                  ? 'स्कैन करें या नीचे मैन्युअल रूप से बिल विवरण भरें।'
                  : 'Run extraction or enter bill fields manually to verify and save.'}
              </p>
            </div>
            {hasResult && (
              <button
                type="button"
                onClick={() => downloadTextFile('ewatt-bill-verified.json', JSON.stringify(bill, null, 2))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <EditInput label="DISCOM" value={bill.discom} onChange={(v) => setBill({ ...bill, discom: v })} />
            <EditInput label="State / UT" value={bill.state} onChange={(v) => setBill({ ...bill, state: v })} />
            <EditInput label="Consumer Number" value={bill.consumerNumber} onChange={(v) => setBill({ ...bill, consumerNumber: v })} />
            <EditInput label="Billing Period" value={bill.billingPeriod} onChange={(v) => setBill({ ...bill, billingPeriod: v })} />
            <EditNum label="Previous Reading (kWh)" value={bill.previousReading} onChange={(v) => setBill({ ...bill, previousReading: v })} />
            <EditNum label="Current Reading (kWh)" value={bill.currentReading} onChange={(v) => setBill({ ...bill, currentReading: v })} />
            <EditNum label="Total Units (kWh)" value={bill.totalUnitsKwh} onChange={(v) => setBill({ ...bill, totalUnitsKwh: v })} />
            <EditNum label="Total Bill Amount (₹)" value={bill.totalAmountInr} onChange={(v) => setBill({ ...bill, totalAmountInr: v })} />
            <EditInput label="Due Date" value={bill.dueDate} onChange={(v) => setBill({ ...bill, dueDate: v })} />
            <EditInput label="Tariff Category" value={bill.tariffCategory || ''} onChange={(v) => setBill({ ...bill, tariffCategory: v })} />
          </div>

          {bill.notes && (
            <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{bill.notes}</span>
            </p>
          )}

          <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={userVerified}
              onChange={(e) => setUserVerified(e.target.checked)}
              className="mt-1 rounded border-slate-300"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'मैंने अपने मूल बिजली बिल से इन सभी नंबरों (उपभोक्ता नंबर, रीडिंग, यूनिट और राशि) की मैन्युअल पुष्टि कर ली है।'
                : 'I have manually verified these extracted numbers against my official electricity bill. (Unverified OCR data is never treated as verified truth.)'}
            </span>
          </label>

          {saveFeedback && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{saveFeedback}</span>
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!userVerified}
              onClick={handleSaveToVault}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-sky-500 disabled:opacity-40 px-5 py-2.5 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
            >
              <BookmarkCheck className="w-4 h-4" />
              <span>{lang === 'hi' ? 'सत्यापित बिल सेव करें' : 'Save Verified Bill to Vault'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/calculators/bill-anomaly')}
              className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {lang === 'hi' ? 'गलत बिल विसंगति जांचें →' : 'Run Anomaly Check →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EditInput: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({
  label,
  value,
  onChange,
}) => (
  <label className="block space-y-1">
    <span className="text-xs text-slate-500 dark:text-slate-400">{label}</span>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
    />
  </label>
);

const EditNum: React.FC<{ label: string; value: number; onChange: (v: number) => void }> = ({
  label,
  value,
  onChange,
}) => (
  <label className="block space-y-1">
    <span className="text-xs text-slate-500 dark:text-slate-400">{label}</span>
    <input
      type="number"
      value={Number.isNaN(value) ? 0 : value}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
    />
  </label>
);
