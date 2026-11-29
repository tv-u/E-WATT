import React, { useMemo, useState } from 'react';
import { ExternalLink, Phone, Search, CheckCircle2, Scale, Sparkles, FileText } from 'lucide-react';
import {
  STATE_DISCOM_DIRECTORY,
  GOVERNMENT_SCHEMES,
  OFFICIAL_VERIFIED_RECORDS,
  StateDiscomInfo,
} from '../data/verifiedData';
import { Language } from '../services/i18n';

function estimateDiscomBill(d: StateDiscomInfo, units: number, loadKw: number) {
  let rem = Math.max(0, units);
  let prevCap = 0;
  let energyCharge = 0;
  for (const slab of d.domesticSlabs) {
    if (rem <= 0) break;
    const cap = slab.upToUnits === Infinity ? rem : Math.max(0, slab.upToUnits - prevCap);
    const slabUnits = Math.min(rem, cap);
    energyCharge += slabUnits * slab.ratePerUnit;
    rem -= slabUnits;
    prevCap = slab.upToUnits;
  }
  const fixedCharge = Math.max(1, loadKw) * d.fixedChargePerKw;
  const fuelCharge = units * d.fuelAdjustmentPerUnit;
  const duty = (energyCharge + fixedCharge) * (d.electricityDutyPct / 100);
  const total = energyCharge + fixedCharge + fuelCharge + duty;
  return {
    energyCharge: Math.round(energyCharge),
    fixedCharge: Math.round(fixedCharge),
    fuelCharge: Math.round(fuelCharge),
    duty: Math.round(duty),
    total: Math.round(total),
    perUnit: units > 0 ? total / units : 0,
  };
}

export const DirectoryPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | 'State' | 'Union Territory'>('All');
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'directory' | 'compare' | 'erc'>('directory');
  const [compareUnits, setCompareUnits] = useState(300);
  const [compareKw, setCompareKw] = useState(3);
  const [ercDiscomId, setErcDiscomId] = useState(STATE_DISCOM_DIRECTORY[0].id);

  const uniqueStates = useMemo(() => {
    const map = new Map<string, { state: string; stateHi: string; regionType: string }>();
    for (const d of STATE_DISCOM_DIRECTORY) {
      if (!map.has(d.state)) {
        map.set(d.state, { state: d.state, stateHi: d.stateHi, regionType: d.regionType });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.state.localeCompare(b.state));
  }, []);

  const stateCount = useMemo(
    () => new Set(STATE_DISCOM_DIRECTORY.filter((d) => d.regionType === 'State').map((d) => d.state)).size,
    []
  );
  const utCount = useMemo(
    () => new Set(STATE_DISCOM_DIRECTORY.filter((d) => d.regionType === 'Union Territory').map((d) => d.state)).size,
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STATE_DISCOM_DIRECTORY.filter((d) => {
      if (regionFilter !== 'All' && d.regionType !== regionFilter) return false;
      if (selectedState !== 'ALL' && d.state !== selectedState) return false;
      if (!q) return true;
      return (
        d.state.toLowerCase().includes(q) ||
        d.stateHi.includes(q) ||
        d.discomName.toLowerCase().includes(q) ||
        d.shortCode.toLowerCase().includes(q) ||
        d.sercName.toLowerCase().includes(q)
      );
    });
  }, [search, regionFilter, selectedState]);

  const comparisonRows = useMemo(() => {
    return filtered
      .map((d) => ({
        discom: d,
        est: estimateDiscomBill(d, compareUnits, compareKw),
      }))
      .sort((a, b) => a.est.total - b.est.total);
  }, [filtered, compareUnits, compareKw]);

  const ercDiscom =
    STATE_DISCOM_DIRECTORY.find((d) => d.id === ercDiscomId) || STATE_DISCOM_DIRECTORY[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 09 · All-India Energy Directory ({stateCount} States + {utCount} UTs · {STATE_DISCOM_DIRECTORY.length} Utilities)
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi'
            ? 'अखिल भारतीय DISCOM, SERC व टैरिफ डायरेक्टरी'
            : 'All-India DISCOM, SERC & Tariff Directory'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          {lang === 'hi'
            ? 'सभी 28 राज्यों और 8 केंद्र शासित प्रदेशों की 62 सरकारी व निजी बिजली कंपनियाँ, बिल भुगतान पोर्टल, CGRF, बहु-राज्य टैरिफ तुलना और SERC टैरिफ सारांश।'
            : '100% India coverage across 28 States and 8 Union Territories with verified portals, helplines, multi-state tariff comparison, and SERC order summaries.'}
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'directory', icon: Search, en: `DISCOM Directory (${filtered.length})`, hi: `DISCOM डायरेक्टरी (${filtered.length})` },
          { id: 'compare', icon: Scale, en: 'Multi-State Tariff Comparator', hi: 'बहु-राज्य टैरिफ तुलना' },
          { id: 'erc', icon: FileText, en: 'ERC Tariff Order Summary', hi: 'SERC टैरिफ सारांश' },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as 'directory' | 'compare' | 'erc')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                active
                  ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? tab.hi : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* Shared Filter Bar for Directory & Comparator */}
      {activeTab !== 'erc' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'hi' ? 'राज्य, UT, DISCOM या SERC खोजें...' : 'Search State, UT, DISCOM code, or SERC...'
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              aria-label="Filter by State or UT"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            >
              <option value="ALL">
                {lang === 'hi' ? 'सभी 28 राज्य व 8 UT' : 'All 28 States & 8 UTs'}
              </option>
              {uniqueStates.map((st) => (
                <option key={st.state} value={st.state}>
                  {lang === 'hi' ? st.stateHi : st.state} ({st.regionType === 'Union Territory' ? 'UT' : 'State'})
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-4 flex flex-wrap gap-2">
            {(['All', 'State', 'Union Territory'] as const).map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => {
                  setRegionFilter(reg);
                  setSelectedState('ALL');
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                  regionFilter === reg
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                {reg === 'All'
                  ? lang === 'hi'
                    ? 'सभी'
                    : 'All'
                  : reg === 'State'
                  ? lang === 'hi'
                    ? '28 राज्य'
                    : '28 States'
                  : lang === 'hi'
                  ? '8 केंद्र शासित'
                  : '8 UTs'}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'directory' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {lang === 'hi' ? d.stateHi : d.state} · {d.regionType} · {d.shortCode} · {d.verificationStatus} · Verified{' '}
                  {d.lastVerifiedDate}
                </p>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {d.discomName}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">{d.sercName}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Helpline: {d.helpline}</span>
                </span>
                <span className="text-slate-500 tabular-nums">
                  Base Slab: ₹{d.domesticSlabs[0]?.ratePerUnit.toFixed(2)}/kWh · Fixed ₹{d.fixedChargePerKw}/kW
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-sky-600 dark:text-sky-400">
                <a href={d.officialWebsite} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Official Site <ExternalLink className="w-3 h-3" />
                </a>
                <a href={d.billPaymentUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Pay Bill <ExternalLink className="w-3 h-3" />
                </a>
                <a href={d.complaintPortalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  Complaint Portal <ExternalLink className="w-3 h-3" />
                </a>
                <a href={d.cgrfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  CGRF / Ombudsman <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'compare' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 flex flex-wrap items-end gap-4">
            <label className="space-y-1">
              <span className="text-xs text-slate-500">
                {lang === 'hi' ? 'मासिक यूनिट (kWh)' : 'Monthly Consumption (kWh)'}
              </span>
              <input
                type="number"
                min={10}
                max={5000}
                value={compareUnits}
                onChange={(e) => setCompareUnits(Math.max(0, Number(e.target.value) || 0))}
                className="block w-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-slate-500">
                {lang === 'hi' ? 'स्वीकृत लोड (kW)' : 'Sanctioned Load (kW)'}
              </span>
              <input
                type="number"
                min={1}
                max={50}
                value={compareKw}
                onChange={(e) => setCompareKw(Math.max(1, Number(e.target.value) || 1))}
                className="block w-36 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono tabular-nums"
              />
            </label>
            <p className="text-xs text-slate-500 max-w-md">
              {lang === 'hi'
                ? 'घरेलू स्लैब, फिक्स्ड चार्ज, FPPAS और इलेक्ट्रिसिटी ड्यूटी के आधार पर क्रमबद्ध अनुमान (सब्सिडी पात्रता अलग से लागू हो सकती है)।'
                : 'Sorted lowest-to-highest estimated domestic bill using verified slab rates, fixed charges, FPPAS & duty (state free-unit subsidies vary).'}
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="p-4">#</th>
                  <th className="p-4">State / UT</th>
                  <th className="p-4">DISCOM</th>
                  <th className="p-4 text-right">Energy ₹</th>
                  <th className="p-4 text-right">Fixed ₹</th>
                  <th className="p-4 text-right">FPPAS + Duty ₹</th>
                  <th className="p-4 text-right">Est. Bill ₹</th>
                  <th className="p-4 text-right">Effective ₹/kWh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                {comparisonRows.map((row, idx) => (
                  <tr key={row.discom.id} className="hover:bg-slate-50 dark:hover:bg-slate-900">
                    <td className="p-4 text-slate-400">{idx + 1}</td>
                    <td className="p-4 font-sans font-medium text-slate-900 dark:text-white">
                      {lang === 'hi' ? row.discom.stateHi : row.discom.state}
                    </td>
                    <td className="p-4 font-sans text-slate-600 dark:text-slate-300">{row.discom.shortCode}</td>
                    <td className="p-4 text-right">₹{row.est.energyCharge.toLocaleString('en-IN')}</td>
                    <td className="p-4 text-right">₹{row.est.fixedCharge.toLocaleString('en-IN')}</td>
                    <td className="p-4 text-right">₹{(row.est.fuelCharge + row.est.duty).toLocaleString('en-IN')}</td>
                    <td className="p-4 text-right font-bold text-sky-600 dark:text-sky-400">
                      ₹{row.est.total.toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 text-right">₹{row.est.perUnit.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'erc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {lang === 'hi' ? 'DISCOM चुनें (62 विकल्प)' : 'Select DISCOM / Utility'}
              </span>
              <select
                value={ercDiscom.id}
                onChange={(e) => setErcDiscomId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
              >
                {STATE_DISCOM_DIRECTORY.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.state} — {d.shortCode}
                  </option>
                ))}
              </select>
            </label>
            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="font-semibold text-slate-900 dark:text-white">{ercDiscom.sercName}</p>
              <p>Effective From: {ercDiscom.effectiveFrom}</p>
              <p>Verified Date: {ercDiscom.lastVerifiedDate}</p>
              <a
                href={ercDiscom.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline pt-1"
              >
                Official SERC / DISCOM Order Source <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
            <div>
              <p className="text-xs font-mono text-slate-500">
                {ercDiscom.state} · {ercDiscom.shortCode} · {ercDiscom.verificationStatus}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {ercDiscom.discomName} — {lang === 'hi' ? 'घरेलू टैरिफ संरचना सारांश' : 'Domestic Tariff Order Summary'}
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-xs text-slate-500">Fixed Charge</p>
                <p className="font-mono text-lg font-bold tabular-nums">₹{ercDiscom.fixedChargePerKw}/kW</p>
              </div>
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-xs text-slate-500">FPPAS / FAC</p>
                <p className="font-mono text-lg font-bold tabular-nums">₹{ercDiscom.fuelAdjustmentPerUnit.toFixed(2)}/kWh</p>
              </div>
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-xs text-slate-500">Electricity Duty</p>
                <p className="font-mono text-lg font-bold tabular-nums">{ercDiscom.electricityDutyPct}%</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Consumption Slab Bracket</th>
                    <th className="py-2.5 text-right">Energy Rate (₹ / kWh)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                  {ercDiscom.domesticSlabs.map((slab, idx) => {
                    const prev = idx === 0 ? 0 : ercDiscom.domesticSlabs[idx - 1].upToUnits;
                    const label =
                      slab.upToUnits === Infinity
                        ? `Above ${prev} kWh`
                        : `${prev === 0 ? 0 : prev + 1} – ${slab.upToUnits} kWh`;
                    return (
                      <tr key={idx}>
                        <td className="py-2.5 pr-4 font-sans text-slate-800 dark:text-slate-200">{label}</td>
                        <td className="py-2.5 text-right font-semibold text-sky-600 dark:text-sky-400">
                          ₹{slab.ratePerUnit.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const SchemesPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [catFilter, setCatFilter] = useState<'All' | 'Solar' | 'Agriculture' | 'EV' | 'Storage'>('All');
  const [profileRole, setProfileRole] = useState<'residential' | 'farmer' | 'ev-buyer' | 'society'>('residential');
  const [ownsRoof, setOwnsRoof] = useState(true);
  const [gridConnected, setGridConnected] = useState(true);
  const [proposedKw, setProposedKw] = useState(3);

  const schemes =
    catFilter === 'All'
      ? GOVERNMENT_SCHEMES
      : GOVERNMENT_SCHEMES.filter((s) => s.category === catFilter);

  const eligibilityMatches = useMemo(() => {
    const matches: Array<{ title: string; benefit: string; url: string; note: string }> = [];
    if (profileRole === 'residential' && ownsRoof && gridConnected) {
      const cfa = proposedKw <= 2 ? proposedKw * 30000 : proposedKw === 3 ? 78000 : 78000;
      matches.push({
        title: 'PM Surya Ghar: Muft Bijli Yojana (Residential CFA)',
        benefit: `Eligible up to ₹${cfa.toLocaleString('en-IN')} Central Financial Assistance (capped at ₹78,000 for 3 kW+)`,
        url: 'https://pmsuryaghar.gov.in/',
        note: 'Requires Indian DCR solar modules & DISCOM net-meter commissioning.',
      });
    }
    if (profileRole === 'society' && gridConnected) {
      matches.push({
        title: 'PM Surya Ghar (Group Housing Society / RWA Common Load)',
        benefit: 'Eligible at ₹18,000 per kW for common facilities & EV charging up to 500 kW (@ 3 kW per house)',
        url: 'https://pmsuryaghar.gov.in/',
        note: 'Requires registered RWA/Society resolution and common-area grid meter.',
      });
    }
    if (profileRole === 'farmer') {
      matches.push({
        title: 'PM-KUSUM (Components A, B & C — Solar Pumps & Feeder Solarization)',
        benefit: 'Up to 60% combined Central + State subsidy (30% Central CFA + 30% State) + 30% bank loan',
        url: 'https://pmkusum.mnre.gov.in/',
        note: 'Applies to off-grid standalone solar pumps (up to 7.5 HP) or grid-connected pump solarization.',
      });
    }
    if (profileRole === 'ev-buyer') {
      matches.push({
        title: 'PM E-DRIVE Scheme (e-2W / e-3W / Public Charging Infrastructure)',
        benefit: 'Upfront demand incentive for eligible electric 2-wheelers, e-3Ws & public charging hubs',
        url: 'https://heavyindustries.gov.in/',
        note: 'Applied directly by OEM dealer via Aadhaar e-voucher at vehicle purchase.',
      });
    }
    if (gridConnected) {
      matches.push({
        title: 'State SERC Rooftop Net Metering / Gross Metering Framework',
        benefit: 'Bi-directional energy export credit against monthly electricity import',
        url: 'https://www.powermin.gov.in/important-links',
        note: 'Under MoP Electricity (Rights of Consumers) Rules, net metering applies up to 500 kW or sanctioned load limit.',
      });
    }
    return matches;
  }, [profileRole, ownsRoof, gridConnected, proposedKw]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 10 · Verified Government Energy Schemes
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'सरकारी ऊर्जा योजनाएं एवं सब्सिडी गाइड' : 'Government Energy Schemes & Subsidies'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'hi'
            ? 'प्रत्येक योजना के साथ उसका आधिकारिक स्रोत, पात्रता जांच, प्रभावी तिथि और अंतिम सत्यापन तिथि दर्ज है।'
            : 'Every scheme carries its official portal, interactive eligibility checker, effective date, and verification status.'}
        </p>
      </div>

      {/* Interactive Scheme Eligibility Checker (#46) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'सरकारी सब्सिडी पात्रता जांचकर्ता' : 'Government Scheme Eligibility Checker'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <label className="block space-y-1">
            <span className="text-slate-500 font-medium">Applicant Category</span>
            <select
              value={profileRole}
              onChange={(e) => setProfileRole(e.target.value as 'residential' | 'farmer' | 'ev-buyer' | 'society')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            >
              <option value="residential">Residential Homeowner</option>
              <option value="society">RWA / Housing Society</option>
              <option value="farmer">Farmer / Agriculture</option>
              <option value="ev-buyer">EV Buyer / Charging Operator</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-slate-500 font-medium">Proposed Solar Size (kW)</span>
            <input
              type="number"
              min={1}
              max={100}
              value={proposedKw}
              onChange={(e) => setProposedKw(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
            />
          </label>
          <label className="flex items-center gap-2.5 pt-5 cursor-pointer">
            <input type="checkbox" checked={ownsRoof} onChange={(e) => setOwnsRoof(e.target.checked)} className="rounded" />
            <span>Own Roof / Land Access</span>
          </label>
          <label className="flex items-center gap-2.5 pt-5 cursor-pointer">
            <input
              type="checkbox"
              checked={gridConnected}
              onChange={(e) => setGridConnected(e.target.checked)}
              className="rounded"
            />
            <span>Active DISCOM Grid Meter</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {eligibilityMatches.length === 0 ? (
            <p className="text-xs text-slate-500">
              Select roof ownership or grid connection to evaluate residential solar & net-metering eligibility.
            </p>
          ) : (
            eligibilityMatches.map((m) => (
              <div key={m.title} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{m.title}</p>
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{m.benefit}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{m.note}</p>
                <a
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline pt-1"
                >
                  Apply on Official Portal <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['All', 'Solar', 'Agriculture', 'EV', 'Storage'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer ${
              catFilter === cat
                ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {schemes.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
          >
            <div className="space-y-1">
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {s.category} · {s.scope} · Effective {s.effectiveFrom} · Verified {s.lastVerifiedDate}
              </p>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                {lang === 'hi' ? s.nameHi : s.name}
              </h2>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {lang === 'hi' ? s.benefitSummaryHi : s.benefitSummary}
            </p>

            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <p>
                <strong className="text-slate-900 dark:text-slate-200">
                  {lang === 'hi' ? 'पात्रता:' : 'Eligibility:'}
                </strong>{' '}
                {lang === 'hi' ? s.eligibilityHi : s.eligibility}
              </p>
              <p>
                <strong className="text-slate-900 dark:text-slate-200">
                  {lang === 'hi' ? 'आवश्यक दस्तावेज:' : 'Required Documents:'}
                </strong>{' '}
                {s.documents.join(' · ')}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {s.verificationStatus} · {s.sourceName}
              </span>
              <a
                href={s.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                Official Portal <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Official Verified Sources Registry */}
      <div className="space-y-4 pt-4">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'आधिकारिक स्रोत एवं नियम रजिस्ट्री' : 'Verified Regulatory Sources Registry'}
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="p-4">Document / Standard</th>
                <th className="p-4">Jurisdiction</th>
                <th className="p-4">Effective From</th>
                <th className="p-4">Status</th>
                <th className="p-4">Official Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {OFFICIAL_VERIFIED_RECORDS.map((r) => (
                <tr key={r.id}>
                  <td className="p-4 font-medium text-slate-900 dark:text-white">
                    {lang === 'hi' ? r.dataNameHi : r.dataName}
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-400">{r.jurisdiction}</td>
                  <td className="p-4 font-mono tabular-nums">{r.effectiveFrom}</td>
                  <td className="p-4 font-medium text-slate-700 dark:text-slate-300">{r.verificationStatus}</td>
                  <td className="p-4">
                    <a
                      href={r.officialSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                    >
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
