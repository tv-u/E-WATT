import React, { useEffect, useState } from 'react';
import {
  Database,
  Download,
  Upload,
  Trash2,
  FileDown,
  Plus,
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
import { Language } from '../services/i18n';

export const VaultPage: React.FC<{ lang: Language; navigate: (path: string) => void }> = ({
  lang,
  navigate,
}) => {
  const [bills, setBills] = useState<VaultBillRecord[]>([]);
  const [calcs, setCalcs] = useState<VaultCalculation[]>([]);
  const [complaints, setComplaints] = useState<VaultComplaint[]>([]);
  const [assets, setAssets] = useState<VaultAsset[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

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
      label: assetLabel.trim(),
      capacitySummary: assetSpec.trim() || 'Standard specification',
    });
    setAssetLabel('');
    setAssetSpec('');
    await loadAll();
  };

  const totalSpent = bills.reduce((sum, b) => sum + (b.totalAmountInr || 0), 0);
  const totalUnits = bills.reduce((sum, b) => sum + (b.totalUnitsKwh || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 11 · Personal Energy Vault (Offline IndexedDB)
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'पर्सनल एनर्जी वॉल्ट' : 'Personal Energy Vault'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {lang === 'hi'
              ? 'आपके सत्यापित बिजली बिल, मीटर रीडिंग, सेव गणनाएं, उपकरण और कानूनी शिकायतें स्थानीय रूप से सुरक्षित।'
              : 'Local offline-first storage for your verified electricity bills, calculations, solar/EV profiles, and legal complaints.'}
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
            {lang === 'hi' ? 'सोलर, बैटरी व EV प्रोफाइल' : 'Solar, Battery & EV Asset Registry'}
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
  const [ownerName, setOwnerName] = useState('Home Energy Audit');
  const [monthlyUnits, setMonthlyUnits] = useState(350);
  const [monthlySpend, setMonthlySpend] = useState(2950);
  const [solarKw, setSolarKw] = useState(3);

  const exportAuditPdf = () => {
    const annualKwh = monthlyUnits * 12;
    const annualSpend = monthlySpend * 12;
    const solarEstGen = solarKw * 122 * 12;
    const co2Kg = annualKwh * 0.727;

    generateEwattPdf({
      filename: 'ewatt-energy-audit-report.pdf',
      title: `Comprehensive Home Energy Audit — ${ownerName}`,
      subtitle: `Annual Consumption: ${annualKwh.toLocaleString('en-IN')} kWh · Estimated Annual Bill: ₹${annualSpend.toLocaleString('en-IN')}`,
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
          heading: '2. Solar & Efficiency Benchmark',
          lines: [
            `Evaluated Rooftop Solar Size: ${solarKw} kW`,
            `Estimated Annual Solar Generation: ~${solarEstGen.toLocaleString('en-IN')} kWh`,
            `PM Surya Ghar Central Financial Assistance Benchmark: ₹${solarKw >= 3 ? '78,000' : solarKw * 30000}`,
          ],
        },
      ],
      disclaimer:
        'Generated by E-WATT Reports & Document Studio. All figures are planning estimates; verify official tariff orders with your State ERC/DISCOM.',
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 18 · Reports & Document Studio
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'रिपोर्ट और PDF डॉक्यूमेंट स्टूडियो' : 'Reports & Document Studio'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {lang === 'hi'
            ? 'कस्टम नाम/ब्रांडिंग के साथ प्रिंटेबल ऊर्जा ऑडिट और वार्षिक खपत PDF रिपोर्ट डाउनलोड करें।'
            : 'Generate printable, shareable Energy Audit, Solar Feasibility, and Annual Expense PDF reports.'}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs text-slate-500">Report Title / Household Name</span>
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

        <button
          type="button"
          onClick={exportAuditPdf}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-3 text-sm font-semibold text-white cursor-pointer"
        >
          <FileDown className="w-4 h-4" />
          <span>{lang === 'hi' ? 'एनर्जी ऑडिट PDF जनरेट करें' : 'Generate Energy Audit PDF'}</span>
        </button>
      </div>
    </div>
  );
};
