import React, { useMemo, useState } from 'react';
import { ExternalLink, Phone, Search, CheckCircle2 } from 'lucide-react';
import {
  STATE_DISCOM_DIRECTORY,
  GOVERNMENT_SCHEMES,
  OFFICIAL_VERIFIED_RECORDS,
} from '../data/verifiedData';
import { Language } from '../services/i18n';

export const DirectoryPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return STATE_DISCOM_DIRECTORY;
    return STATE_DISCOM_DIRECTORY.filter(
      (d) =>
        d.state.toLowerCase().includes(q) ||
        d.stateHi.includes(q) ||
        d.discomName.toLowerCase().includes(q) ||
        d.shortCode.toLowerCase().includes(q) ||
        d.sercName.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 09 · India Energy Directory
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'भारत राज्य DISCOM, SERC व लोकपाल डायरेक्टरी' : 'India DISCOM, SERC & Ombudsman Directory'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'hi'
            ? 'सत्यापित आधिकारिक बिजली बोर्ड वेबसाइट, बिल भुगतान, शिकायत पोर्टल, CGRF और हेल्पलाइन नंबर।'
            : 'Verified official websites, bill payment links, complaint portals, CGRFs, Ombudsmen, and helplines.'}
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'hi' ? 'राज्य, DISCOM या SERC खोजें...' : 'Filter by State, DISCOM, or SERC...'}
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((d) => (
          <div
            key={d.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
          >
            <div className="space-y-1">
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {lang === 'hi' ? d.stateHi : d.state} · {d.shortCode} · {d.verificationStatus} · Verified {d.lastVerifiedDate}
              </p>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {d.discomName}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">{d.sercName}</p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
              <Phone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Helpline: {d.helpline}</span>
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
    </div>
  );
};

export const SchemesPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [catFilter, setCatFilter] = useState<'All' | 'Solar' | 'Agriculture' | 'EV' | 'Storage'>('All');

  const schemes =
    catFilter === 'All'
      ? GOVERNMENT_SCHEMES
      : GOVERNMENT_SCHEMES.filter((s) => s.category === catFilter);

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
            ? 'प्रत्येक योजना के साथ उसका आधिकारिक स्रोत, पात्रता शर्तें, प्रभावी तिथि और अंतिम सत्यापन तिथि दर्ज है।'
            : 'Every scheme carries its official portal, eligibility criteria, effective date, and verification status.'}
        </p>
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
