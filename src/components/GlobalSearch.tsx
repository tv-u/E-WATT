import React, { useMemo, useState, useEffect } from 'react';
import { Search, ArrowRight, Clock } from 'lucide-react';
import { CALCULATOR_CATALOG } from '../data/calculators';
import { STATE_DISCOM_DIRECTORY, GOVERNMENT_SCHEMES } from '../data/verifiedData';
import { Language, COPY } from '../services/i18n';

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  kind: string;
}

const RECENT_KEY = 'ewatt_recent_searches';

export const GlobalSearch: React.FC<{
  lang: Language;
  navigate: (path: string) => void;
  compact?: boolean;
}> = ({ lang, navigate, compact = false }) => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      if (saved) setRecent(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const allItems: SearchResultItem[] = useMemo(() => {
    const calcs = CALCULATOR_CATALOG.map((c) => ({
      id: `calc-${c.slug}`,
      title: lang === 'hi' ? c.nameHi : c.name,
      subtitle: `${lang === 'hi' ? c.categoryHi : c.category} · ${c.keywords.slice(0, 3).join(', ')}`,
      path: `/calculators/${c.slug}`,
      kind: lang === 'hi' ? 'कैलकुलेटर' : 'Calculator',
      searchBlob: `${c.name} ${c.nameHi} ${c.category} ${c.categoryHi} ${c.shortDesc} ${c.keywords.join(' ')}`.toLowerCase(),
    }));

    const tools = [
      {
        id: 'tool-scanner',
        title: lang === 'hi' ? 'यूनिवर्सल बिजली बिल स्कैनर (OCR)' : 'Universal Electricity Bill Scanner (OCR)',
        subtitle: lang === 'hi' ? 'फोटो/PDF से बिल पढ़ें व सत्यापित करें' : 'Extract readings & verify manually',
        path: '/bill-scanner',
        kind: lang === 'hi' ? 'टूल' : 'Tool',
        searchBlob: 'bill scanner ocr camera photo pdf bijli bill scan',
      },
      {
        id: 'tool-meter-lab',
        title: lang === 'hi' ? 'स्मार्ट मीटर प्रयोगशाला व पल्स स्टॉपवॉच' : 'Smart Meter Lab & Pulse Stopwatch',
        subtitle: lang === 'hi' ? 'Imp/kWh लोड अनुमान एवं मीटर रिकॉर्ड' : 'Imp/kWh pulse load estimator & meter log',
        path: '/meter-lab',
        kind: lang === 'hi' ? 'टूल' : 'Tool',
        searchBlob: 'smart meter lab stopwatch imp kwh reading metar',
      },
      {
        id: 'tool-roof',
        title: lang === 'hi' ? '2D सोलर रूफ प्लानर' : '2D Solar Roof Layout Planner',
        subtitle: lang === 'hi' ? 'छत के आकार व बाधाओं के अनुसार पैनल लेआउट' : 'Roof dimensions, obstacles & PDF layout',
        path: '/solar-roof',
        kind: lang === 'hi' ? 'सोलर' : 'Solar',
        searchBlob: 'solar roof planner 2d layout obstacle shadow area',
      },
      {
        id: 'tool-rights',
        title: lang === 'hi' ? 'उपभोक्ता शिकायत, RTI व CGRF जनरेटर' : 'Consumer Complaint, RTI & CGRF Draft Generator',
        subtitle: lang === 'hi' ? 'गलत बिल, खराब मीटर, लोकपाल आवेदन PDF' : 'Wrong bill, faulty meter, Ombudsman PDF drafts',
        path: '/consumer-rights',
        kind: lang === 'hi' ? 'अधिकार' : 'Legal',
        searchBlob: 'complaint rti cgrf ombudsman wrong bill faulty meter disconnection rights',
      },
      {
        id: 'tool-sim',
        title: lang === 'hi' ? 'यूनिफाइड एनर्जी सिम्युलेटर (डिजिटल ट्विन)' : 'Unified Energy Simulator & Digital Twin',
        subtitle: lang === 'hi' ? 'ग्रिड बनाम सोलर+बैटरी+ईवी 25-वर्षीय तुलना' : 'Grid vs Solar+Battery+EV 25-year comparison',
        path: '/simulator',
        kind: lang === 'hi' ? 'सिम्युलेटर' : 'Simulator',
        searchBlob: 'simulator digital twin forecast 25 year solar battery ev',
      },
      {
        id: 'tool-ai',
        title: lang === 'hi' ? 'AI ऊर्जा कमांड व ऑफलाइन बॉट' : 'AI Energy Command & Offline Bot',
        subtitle: lang === 'hi' ? 'ऑनलाइन AI व बिना इंटरनेट वॉइस कैलकुलेटर' : 'Server AI & zero-network offline voice bot',
        path: '/ai-assistant',
        kind: 'AI',
        searchBlob: 'ai assistant chat voice hindi english energy advice offline bot',
      },
      {
        id: 'tool-pro-lab',
        title: lang === 'hi' ? 'प्रो-लैब: सर्किट MCB सिम्युलेटर व सेंसर' : 'Pro Lab: Circuit MCB Trip & Sensor Diagnostics',
        subtitle: lang === 'hi' ? 'MCB/RCCB ट्रिप टेस्ट, वोल्टेज स्ट्रेस, कैमरा/माइक/जायरो, BEE स्टार' : 'MCB trip simulator, 50Hz mic hum, camera lux, gyro tilt & BEE star',
        path: '/pro-lab',
        kind: lang === 'hi' ? 'लैब' : 'Pro Lab',
        searchBlob: 'pro lab mcb rccb circuit trip sensor camera mic 50hz gyro tilt lux bee star voltage',
      },
      {
        id: 'tool-engage',
        title: lang === 'hi' ? '30-दिन बचत चैलेंज, क्विज, शब्दावली व JSON API' : 'Energy Challenge, IQ Quiz, Glossary & Tariff API',
        subtitle: lang === 'hi' ? 'सेफ्टी ऑडिट, IS 732 वायरिंग रंग, सर्टिफिकेट व डेवलपर JSON' : '30-day habits, PDF certificate quiz, safety audit, IS 732 & JSON API',
        path: '/engage',
        kind: lang === 'hi' ? 'टूल्स' : 'Engage & API',
        searchBlob: 'challenge quiz certificate safety audit vampire power glossary is 732 wiring json api',
      },
    ];

    const schemes = GOVERNMENT_SCHEMES.map((s) => ({
      id: `sch-${s.id}`,
      title: lang === 'hi' ? s.nameHi : s.name,
      subtitle: `${s.scope} · ${s.verificationStatus}`,
      path: '/schemes',
      kind: lang === 'hi' ? 'योजना' : 'Scheme',
      searchBlob: `${s.name} ${s.nameHi} ${s.category} ${s.benefitSummary}`.toLowerCase(),
    }));

    const discoms = STATE_DISCOM_DIRECTORY.map((d) => ({
      id: `discom-${d.id}`,
      title: `${d.shortCode} — ${lang === 'hi' ? d.stateHi : d.state}`,
      subtitle: `${d.discomName} · Helpline ${d.helpline}`,
      path: '/directory',
      kind: 'DISCOM',
      searchBlob: `${d.state} ${d.stateHi} ${d.discomName} ${d.shortCode} ${d.sercName}`.toLowerCase(),
    }));

    return [...calcs, ...tools, ...schemes, ...discoms].map(({ searchBlob: _sb, ...rest }) => rest);
  }, [lang]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 6);

    const searchable = [
      ...CALCULATOR_CATALOG.map((c) => ({
        id: `calc-${c.slug}`,
        blob: `${c.name} ${c.nameHi} ${c.category} ${c.categoryHi} ${c.shortDesc} ${c.keywords.join(' ')}`.toLowerCase(),
      })),
    ];

    const matchedIds = new Set<string>();
    for (const s of searchable) {
      if (s.blob.includes(q) || q.split(/\s+/).every((tok) => s.blob.includes(tok))) {
        matchedIds.add(s.id);
      }
    }

    return allItems
      .filter(
        (item) =>
          matchedIds.has(item.id) ||
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [query, allItems]);

  const handleSelect = (item: SearchResultItem) => {
    if (query.trim()) {
      const next = [query.trim(), ...recent.filter((r) => r !== query.trim())].slice(0, 5);
      setRecent(next);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
    setFocused(false);
    navigate(item.path);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0) {
      handleSelect(results[0]);
    }
  };

  return (
    <div className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <Search
          className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          placeholder={COPY[lang].searchPlaceholder}
          aria-label={COPY[lang].searchPlaceholder}
          className={`w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-12 pr-24 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 ${
            compact ? 'h-11' : 'h-13 shadow-sm'
          }`}
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-sky-600 hover:bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          {lang === 'hi' ? 'खोजें' : 'Go'}
        </button>
      </form>

      {focused && (
        <div className="absolute left-0 right-0 top-full mt-2 z-30 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
          {!query && recent.length > 0 && (
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 flex-wrap text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'हाल की खोज:' : 'Recent:'}</span>
              {recent.map((r) => (
                <button
                  key={r}
                  type="button"
                  onMouseDown={() => setQuery(r)}
                  className="underline hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer"
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          {results.length === 0 ? (
            <div className="p-4 text-sm text-slate-500">
              {lang === 'hi'
                ? 'कोई टूल नहीं मिला। "solar", "bill", "emi", "inverter", या "RTI" खोजकर देखें।'
                : 'No exact match found. Try "electricity bill", "solar", "emi", "inverter", or "CGRF".'}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseDown={() => handleSelect(item)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.kind} · {item.subtitle}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
