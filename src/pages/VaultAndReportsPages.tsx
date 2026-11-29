import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Database,
  Download,
  Upload,
  Trash2,
  FileDown,
  Plus,
  Lock,
  Unlock,
  FileSpreadsheet,
  QrCode,
  Calendar,
  Image as ImageIcon,
} from 'lucide-react';
import {
  getAllRecords,
  putRecord,
  deleteRecord,
  clearAllVaultData,
  exportAllVaultJson,
  importVaultJson,
  downloadTextFile,
  VaultBillRecord,
  VaultCalculation,
  VaultComplaint,
  VaultAsset,
} from '../services/vaultDb';
import { generateEwattPdf } from '../services/pdfReports';
import { generateQrMatrix } from '../services/qrCode';
import { Language } from '../services/i18n';

const PIN_HASH_KEY = 'ewatt_vault_pin_sha256';
const PROFILE_KEY = 'ewatt_vault_active_profile';

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const VaultPage: React.FC<{ lang: Language; navigate: (path: string) => void }> = ({
  lang,
  navigate,
}) => {
  const [bills, setBills] = useState<VaultBillRecord[]>([]);
  const [calcs, setCalcs] = useState<VaultCalculation[]>([]);
  const [complaints, setComplaints] = useState<VaultComplaint[]>([]);
  const [assets, setAssets] = useState<VaultAsset[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  // Multi-Home / Multi-Meter Profile Switcher (#39)
  const [profiles] = useState(['Home Meter (Primary)', 'Shop / Office Meter', 'Farm / Tubewell Meter']);
  const [activeProfile, setActiveProfile] = useState(() => {
    try {
      return localStorage.getItem(PROFILE_KEY) || 'Home Meter (Primary)';
    } catch {
      return 'Home Meter (Primary)';
    }
  });

  // SHA-256 Local Vault PIN Lock (#82)
  const [storedPinHash, setStoredPinHash] = useState<string>(() => {
    try {
      return localStorage.getItem(PIN_HASH_KEY) || '';
    } catch {
      return '';
    }
  });
  const [unlocked, setUnlocked] = useState<boolean>(() => !localStorage.getItem(PIN_HASH_KEY));
  const [pinInput, setPinInput] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinError, setPinError] = useState('');

  // Smart Meter 15-Min CSV Analyzer (#81)
  const [csvSummary, setCsvSummary] = useState<{
    rows: number;
    totalKwh: number;
    peakKw: number;
    peakTimestamp: string;
    avgKw: number;
  } | null>(null);

  const [assetType, setAssetType] = useState<'Solar' | 'Battery/Inverter' | 'EV'>('Solar');
  const [assetLabel, setAssetLabel] = useState('');
  const [assetSpec, setAssetSpec] = useState('');

  const loadAll = async () => {
    try {
      const [b, c, cmp, a] = await Promise.all([
        getAllRecords<VaultBillRecord>('bills'),
        getAllRecords<VaultCalculation>('calculations'),
        getAllRecords<VaultComplaint>('complaints'),
        getAllRecords<VaultAsset>('assets'),
      ]);
      setBills(b);
      setCalcs(c);
      setComplaints(cmp);
      setAssets(a);
    } catch {
      // ignore if unavailable
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const switchProfile = (prof: string) => {
    setActiveProfile(prof);
    try {
      localStorage.setItem(PROFILE_KEY, prof);
    } catch {
      // ignore
    }
  };

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length < 4) return;
    const hash = await sha256Hex(newPin);
    localStorage.setItem(PIN_HASH_KEY, hash);
    setStoredPinHash(hash);
    setNewPin('');
    setUnlocked(true);
    setStatusMsg('Vault SHA-256 PIN protection enabled.');
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const hash = await sha256Hex(pinInput);
    if (hash === storedPinHash) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect PIN.');
    }
  };

  const handleRemovePin = () => {
    localStorage.removeItem(PIN_HASH_KEY);
    setStoredPinHash('');
    setUnlocked(true);
    setStatusMsg('Vault PIN lock removed.');
  };

  const parseSmartMeterCsv = (text: string) => {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    let totalKwh = 0;
    let peakKw = 0;
    let peakTimestamp = 'N/A';
    let count = 0;
    for (const line of lines) {
      const parts = line.split(',').map((s) => s.trim());
      if (parts.length < 2) continue;
      const val = parseFloat(parts[1]);
      if (Number.isNaN(val)) continue;
      count++;
      totalKwh += val;
      const estKw = val * 4; // 15-min interval kWh * 4 = kW demand
      if (estKw > peakKw) {
        peakKw = estKw;
        peakTimestamp = parts[0];
      }
    }
    if (count > 0) {
      setCsvSummary({
        rows: count,
        totalKwh: Number(totalKwh.toFixed(2)),
        peakKw: Number(peakKw.toFixed(2)),
        peakTimestamp,
        avgKw: Number(((totalKwh / (count * 0.25)) || 0).toFixed(2)),
      });
    }
  };

  const loadSampleCsv = () => {
    const sample = [
      'Timestamp,kWh_15min',
      '2026-11-26 06:00,0.18',
      '2026-11-26 09:00,0.34',
      '2026-11-26 14:00,0.62',
      '2026-11-26 19:30,0.95',
      '2026-11-26 21:00,1.12',
      '2026-11-26 23:30,0.45',
    ].join('\n');
    parseSmartMeterCsv(sample);
  };

  const handleExportJson = async () => {
    const json = await exportAllVaultJson();
    downloadTextFile(`ewatt-vault-backup-${new Date().toISOString().slice(0, 10)}.json`, json);
  };

  const handleExportBillsCsv = () => {
    const header = ['ID', 'DISCOM', 'State', 'ConsumerNo', 'Period', 'Units_kWh', 'Amount_INR', 'Verified'];
    const rows = bills.map((b) => [
      b.id,
      b.discom,
      b.state,
      b.consumerNumber,
      b.billingPeriod,
      String(b.totalUnitsKwh),
      String(b.totalAmountInr),
      String(b.verifiedByUser),
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    downloadTextFile('ewatt-bills-export.csv', csv, 'text/csv');
  };

  const handleImportJson = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const count = await importVaultJson(String(reader.result || '{}'));
        setStatusMsg(`Imported ${count} records into your Energy Vault.`);
        await loadAll();
      } catch {
        setStatusMsg('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = async () => {
    await clearAllVaultData();
    await loadAll();
    setStatusMsg(lang === 'hi' ? 'सारा व्यक्तिगत डेटा हटा दिया गया।' : 'All personal vault records permanently deleted.');
  };

  const addAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetLabel.trim()) return;
    await putRecord('assets', {
      id: `AST-${Date.now()}`,
      createdAt: new Date().toISOString(),
      assetType,
      label: `[${activeProfile.split(' ')[0]}] ${assetLabel.trim()}`,
      capacitySummary: assetSpec.trim() || 'Standard specification',
    });
    setAssetLabel('');
    setAssetSpec('');
    await loadAll();
  };

  const totalSpent = bills.reduce((sum, b) => sum + (b.totalAmountInr || 0), 0);
  const totalUnits = bills.reduce((sum, b) => sum + (b.totalUnitsKwh || 0), 0);

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
          <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 text-xs font-medium">
            <Lock className="w-4 h-4" />
            <span>SHA-256 Protected Local Vault</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'अपना वॉल्ट अनलॉक करें' : 'Unlock Personal Energy Vault'}
          </h1>
          <form onSubmit={handleUnlock} className="space-y-3">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter Vault PIN"
              required
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2.5 text-sm font-mono"
            />
            {pinError && <p className="text-xs text-red-600 dark:text-red-400">{pinError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Unlock Vault
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 11 · Personal Energy Vault (Offline IndexedDB + Multi-Meter Profiles)
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'पर्सनल एनर्जी वॉल्ट' : 'Personal Energy Vault'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {lang === 'hi'
              ? 'आपके सत्यापित बिजली बिल, मीटर प्रोफ़ाइल, CSV विश्लेषण और कानूनी शिकायतें स्थानीय रूप से सुरक्षित।'
              : 'Local offline-first storage with multi-meter profiles, SHA-256 PIN lock, and smart meter 15-min CSV analysis.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON Backup</span>
          </button>
          <button
            type="button"
            onClick={handleExportBillsCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium cursor-pointer"
          >
            <span>CSV Bills</span>
          </button>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
            <input type="file" accept="application/json" className="hidden" onChange={(e) => handleImportJson(e.target.files?.[0] || null)} />
          </label>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 dark:border-red-900 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{lang === 'hi' ? 'डेटा मिटाएं' : 'Delete All'}</span>
          </button>
        </div>
      </div>

      {/* Multi-Meter Profile & PIN Security Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Active Meter Profile:</span>
          <div className="flex flex-wrap gap-1.5">
            {profiles.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => switchProfile(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  activeProfile === p
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-300 dark:border-slate-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-3">
          {storedPinHash ? (
            <>
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Vault PIN Lock Active (SHA-256)</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setUnlocked(false)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium cursor-pointer"
                >
                  Lock Now
                </button>
                <button
                  type="button"
                  onClick={handleRemovePin}
                  className="rounded-lg border border-red-300 dark:border-red-900 px-3 py-1.5 text-xs font-medium text-red-600 cursor-pointer"
                >
                  Remove PIN
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSetPin} className="flex items-center gap-2 w-full justify-between">
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <Unlock className="w-3.5 h-3.5" /> Set 4+ digit Vault PIN:
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  minLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="PIN"
                  className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2.5 py-1 text-xs font-mono"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 dark:bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
                >
                  Enable Lock
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {statusMsg && <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{statusMsg}</p>}

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4">
          <p className="text-xs text-slate-500">Saved Verified Bills</p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">{bills.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4">
          <p className="text-xs text-slate-500">Tracked Energy Expense</p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">₹{totalSpent.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4">
          <p className="text-xs text-slate-500">Tracked Units</p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">{totalUnits} kWh</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4">
          <p className="text-xs text-slate-500">Saved Calcs & Drafts</p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">{calcs.length + complaints.length}</p>
        </div>
      </div>

      {/* Smart Meter 15-Min CSV Analyzer (#81) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-sky-600" />
              <span>{lang === 'hi' ? 'स्मार्ट मीटर 15-मिनट CSV डेटा विश्लेषक' : 'Smart Meter 15-Min Interval CSV Analyzer'}</span>
            </h2>
            <p className="text-xs text-slate-500">
              Upload your DISCOM portal CSV (`timestamp,kWh_15min`) to inspect peak kW demand spikes locally.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="rounded-lg bg-sky-600 hover:bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer">
              Upload Smart Meter CSV
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => parseSmartMeterCsv(String(reader.result || ''));
                  reader.readAsText(f);
                }}
              />
            </label>
            <button
              type="button"
              onClick={loadSampleCsv}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium cursor-pointer"
            >
              Load Sample CSV
            </button>
          </div>
        </div>

        {csvSummary && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-slate-500">Parsed Intervals</p>
              <p className="font-mono text-lg font-bold">{csvSummary.rows}</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-slate-500">Total Interval Energy</p>
              <p className="font-mono text-lg font-bold">{csvSummary.totalKwh} kWh</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-slate-500">Peak 15-Min Demand</p>
              <p className="font-mono text-lg font-bold text-amber-600 dark:text-amber-400">{csvSummary.peakKw} kW</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-slate-500">Peak Timestamp</p>
              <p className="font-mono text-xs font-bold mt-1">{csvSummary.peakTimestamp}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Saved Bills & Calculations */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                <Database className="w-4 h-4 text-sky-600" />
                <span>{lang === 'hi' ? 'सहेजे गए बिजली बिल' : 'Stored Electricity Bills'}</span>
              </h2>
              <button
                type="button"
                onClick={() => navigate('/bill-scanner')}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                + Scan / Add Bill
              </button>
            </div>
            {bills.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                No bills stored yet. Use the Universal Bill Scanner to extract and verify a bill.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {bills.map((b) => (
                  <div key={b.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {b.discom || 'DISCOM'} · {b.billingPeriod || 'Cycle'} · ₹{b.totalAmountInr}
                      </p>
                      <p className="text-slate-500 font-mono">
                        {b.totalUnitsKwh} kWh · CA: {b.consumerNumber || 'N/A'} · Verified: {b.verifiedByUser ? 'Yes' : 'No'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteRecord('bills', b.id);
                        await loadAll();
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">
              {lang === 'hi' ? 'सेव किए गए कैलकुलेशन व शिकायतें' : 'Saved Calculations & Legal Drafts'}
            </h2>
            {calcs.length === 0 && complaints.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">No saved calculations or complaint drafts yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {calcs.map((c) => (
                  <div key={c.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{c.title}</p>
                      <p className="text-slate-500 font-mono">{c.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteRecord('calculations', c.id);
                        await loadAll();
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {complaints.map((cmp) => (
                  <div key={cmp.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {cmp.subject} ({cmp.discom})
                      </p>
                      <p className="text-slate-500 font-mono">
                        Status: {cmp.status} · Consumer: {cmp.consumerNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteRecord('complaints', cmp.id);
                        await loadAll();
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Energy Assets Profile */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold">
            {lang === 'hi' ? 'सोलर, बैटरी व EV प्रोफाइल' : `Solar, Battery & EV Assets (${activeProfile.split(' ')[0]})`}
          </h2>
          <form onSubmit={addAsset} className="space-y-3">
            <select
              value={assetType}
              onChange={(e) => setAssetType(e.target.value as 'Solar' | 'Battery/Inverter' | 'EV')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            >
              <option value="Solar">Solar Rooftop System</option>
              <option value="Battery/Inverter">Battery & Inverter</option>
              <option value="EV">Electric Vehicle & Charger</option>
            </select>
            <input
              type="text"
              value={assetLabel}
              onChange={(e) => setAssetLabel(e.target.value)}
              placeholder="Name / Model (e.g. 3 kW On-Grid / Tata Nexon EV)"
              required
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={assetSpec}
              onChange={(e) => setAssetSpec(e.target.value)}
              placeholder="Specs (e.g. 40.5 kWh, 150Ah LiFePO4)"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Energy Asset</span>
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {assets.map((a) => (
              <div key={a.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {a.assetType} · {a.label}
                  </p>
                  <p className="text-slate-500">{a.capacitySummary}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteRecord('assets', a.id);
                    await loadAll();
                  }}
                  className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ReportsPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [ownerName, setOwnerName] = useState('Sharma Residence Energy Audit');
  const [monthlyUnits, setMonthlyUnits] = useState(350);
  const [monthlySpend, setMonthlySpend] = useState(2950);
  const [solarKw, setSolarKw] = useState(3);

  // White-Label PDF Quotation Builder (#84)
  const [whiteLabel, setWhiteLabel] = useState(false);
  const [vendorCompany, setVendorCompany] = useState('SuryaTech Solar & Electricals');
  const [vendorPhone, setVendorPhone] = useState('+91-98765-43210');
  const [vendorGst, setVendorGst] = useState('27AABCU9603R1ZM');
  const [quotedPrice, setQuotedPrice] = useState(175000);

  // QR Code Generator (#48 & #85)
  const [qrText, setQrText] = useState('AC-1.5T-Inverter | 1450W | Est Rs 11/hr | E-WATT');
  const qrMatrix = useMemo(() => generateQrMatrix(qrText || 'E-WATT'), [qrText]);

  // Canvas PNG Energy Scorecard (#98)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [reminderStatus, setReminderStatus] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const annualKwh = monthlyUnits * 12;
    const co2Kg = Math.round(annualKwh * 0.727);
    const solarGen = Math.round(solarKw * 122 * 12);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('E-WATT · POWER WITH ENERGY', 36, 48);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(ownerName.slice(0, 34), 36, 94);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(36, 122, 528, 120);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px sans-serif';
    ctx.fillText('ANNUAL GRID USAGE', 56, 154);
    ctx.fillText('SOLAR POTENTIAL', 236, 154);
    ctx.fillText('CO2 FOOTPRINT', 416, 154);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`${annualKwh} kWh`, 56, 196);
    ctx.fillStyle = '#34d399';
    ctx.fillText(`${solarGen} kWh`, 236, 196);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`${co2Kg} kg`, 416, 196);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px sans-serif';
    ctx.fillText('Generated offline via E-WATT Energy Scorecard Studio', 36, 276);
  }, [ownerName, monthlyUnits, solarKw]);

  const downloadScorecardPng = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ewatt-energy-scorecard.png';
    a.click();
  };

  const downloadMaintenanceIcs = () => {
    const dt = new Date();
    const stamp = dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//E-WATT//Solar & Battery Maintenance//EN',
      'BEGIN:VEVENT',
      `UID:ewatt-solar-clean-${Date.now()}@ewatt.in`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${stamp}`,
      'RRULE:FREQ=MONTHLY;COUNT=12',
      'SUMMARY:Solar Panel Cleaning & Inverter Distilled Water Check (E-WATT)',
      'DESCRIPTION:Wash solar panels before 8 AM using soft water + check inverter battery water levels & earthing.',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    downloadTextFile('ewatt-maintenance-reminder.ics', ics, 'text/calendar');
    if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then((perm) => {
        if (perm === 'granted') {
          new Notification('E-WATT Maintenance Calendar Added', {
            body: 'Monthly solar cleaning & battery distilled water reminder exported (.ics).',
          });
        }
      });
    }
    setReminderStatus('Monthly .ics calendar file downloaded!');
    setTimeout(() => setReminderStatus(''), 3000);
  };

  const exportAuditPdf = () => {
    const annualKwh = monthlyUnits * 12;
    const annualSpend = monthlySpend * 12;
    const solarEstGen = solarKw * 122 * 12;
    const co2Kg = annualKwh * 0.727;
    const subsidy = solarKw <= 2 ? solarKw * 30000 : 78000;

    generateEwattPdf({
      filename: whiteLabel ? 'solar-quotation-white-label.pdf' : 'ewatt-energy-audit-report.pdf',
      title: whiteLabel ? `${vendorCompany} — Solar & Energy Proposal` : `Comprehensive Home Energy Audit — ${ownerName}`,
      subtitle: whiteLabel
        ? `Client: ${ownerName} · GSTIN: ${vendorGst} · Contact: ${vendorPhone}`
        : `Annual Consumption: ${annualKwh.toLocaleString('en-IN')} kWh · Estimated Annual Bill: ₹${annualSpend.toLocaleString('en-IN')}`,
      sections: [
        {
          heading: '1. Electricity & Expense Profile',
          lines: [
            `Monthly Average Consumption: ${monthlyUnits} kWh`,
            `Monthly Average Bill: ₹${monthlySpend.toLocaleString('en-IN')}`,
            `Blended Effective Tariff: ₹${(monthlySpend / Math.max(1, monthlyUnits)).toFixed(2)}/kWh`,
            `Annual Grid CO₂ Footprint (CEA 0.727 kg/kWh): ${Math.round(co2Kg).toLocaleString('en-IN')} kg CO₂`,
          ],
        },
        {
          heading: '2. Solar System Sizing & Commercial Summary',
          lines: [
            `Proposed Rooftop Solar Size: ${solarKw} kW`,
            `Estimated Annual Solar Generation: ~${solarEstGen.toLocaleString('en-IN')} kWh`,
            `PM Surya Ghar CFA Subsidy Benchmark: ₹${subsidy.toLocaleString('en-IN')}`,
            ...(whiteLabel
              ? [
                  `Quoted System Price (Before CFA): ₹${quotedPrice.toLocaleString('en-IN')}`,
                  `Effective Net Outlay After CFA: ₹${Math.max(0, quotedPrice - subsidy).toLocaleString('en-IN')}`,
                ]
              : []),
          ],
        },
      ],
      disclaimer: whiteLabel
        ? `Prepared by ${vendorCompany} (${vendorPhone}). Subsidy release is subject to MNRE PM Surya Ghar portal verification.`
        : 'Generated by E-WATT Reports & Document Studio. All figures are planning estimates; verify official tariff orders with your State ERC/DISCOM.',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 18 · Reports, White-Label PDFs, QR Tags, PNG Scorecards & Calendar
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'रिपोर्ट, कोटेशन, QR और स्कोरकार्ड स्टूडियो' : 'Reports, Quotation, QR & Scorecard Studio'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* PDF & White-Label Quotation Builder */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'एनर्जी ऑडिट व व्हाइट-लेबल कोटेशन PDF' : 'Energy Audit & White-Label Quotation PDF'}
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={whiteLabel} onChange={(e) => setWhiteLabel(e.target.checked)} className="rounded" />
              <span>Vendor White-Label Quote Mode</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Client / Household Title</span>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Average Monthly Units (kWh)</span>
              <input
                type="number"
                value={monthlyUnits}
                onChange={(e) => setMonthlyUnits(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Average Monthly Bill (₹)</span>
              <input
                type="number"
                value={monthlySpend}
                onChange={(e) => setMonthlySpend(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Evaluated Solar Capacity (kW)</span>
              <input
                type="number"
                value={solarKw}
                onChange={(e) => setSolarKw(Number(e.target.value) || 1)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
              />
            </label>
          </div>

          {whiteLabel && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <input
                type="text"
                value={vendorCompany}
                onChange={(e) => setVendorCompany(e.target.value)}
                placeholder="Vendor / Electrician Firm Name"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={vendorPhone}
                onChange={(e) => setVendorPhone(e.target.value)}
                placeholder="Vendor Phone"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
              />
              <input
                type="text"
                value={vendorGst}
                onChange={(e) => setVendorGst(e.target.value)}
                placeholder="GSTIN"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
              />
              <input
                type="number"
                value={quotedPrice}
                onChange={(e) => setQuotedPrice(Number(e.target.value) || 0)}
                placeholder="System Quote ₹"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={exportAuditPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>{whiteLabel ? 'Download White-Label Quote PDF' : 'Generate Energy Audit PDF'}</span>
            </button>
            <button
              type="button"
              onClick={downloadMaintenanceIcs}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-sky-600" />
              <span>Solar Cleaning .ICS Reminder</span>
            </button>
          </div>
          {reminderStatus && <p className="text-xs text-emerald-600 font-medium">{reminderStatus}</p>}
        </div>

        {/* Pure JS QR Tag Generator (#48 & #85) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
            <QrCode className="w-5 h-5 text-sky-600" />
            <span>{lang === 'hi' ? 'QR उपकरण टैग व रिपोर्ट लिंक' : 'QR Appliance Tag & Share Code'}</span>
          </h2>
          <input
            type="text"
            maxLength={78}
            value={qrText}
            onChange={(e) => setQrText(e.target.value)}
            placeholder="Enter URL or Appliance Specs (max 78 chars)"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-xs font-mono"
          />
          <div className="flex items-center justify-center p-4 rounded-xl bg-white border border-slate-200">
            <svg
              viewBox={`0 0 ${qrMatrix.length + 4} ${qrMatrix.length + 4}`}
              className="w-44 h-44"
              role="img"
              aria-label="Generated QR Code"
            >
              <rect width={qrMatrix.length + 4} height={qrMatrix.length + 4} fill="#ffffff" />
              {qrMatrix.map((row, r) =>
                row.map((dark, c) =>
                  dark ? <rect key={`${r}-${c}`} x={c + 2} y={r + 2} width={1} height={1} fill="#0f172a" /> : null
                )
              )}
            </svg>
          </div>
          <p className="text-xs text-slate-500">
            Scannable QR Version 4-L generated locally in-browser for sticking on ACs, inverters, solar DB boxes, or printed reports.
          </p>
        </div>
      </div>

      {/* Shareable PNG Energy Scorecard (#98) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
            <ImageIcon className="w-5 h-5 text-sky-600" />
            <span>{lang === 'hi' ? 'शेयर करने योग्य PNG एनर्जी स्कोरकार्ड' : 'Shareable PNG Energy Scorecard'}</span>
          </h2>
          <button
            type="button"
            onClick={downloadScorecardPng}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Scorecard PNG</span>
          </button>
        </div>
        <canvas
          ref={canvasRef}
          width={600}
          height={310}
          className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800"
        />
      </div>
    </div>
  );
};
