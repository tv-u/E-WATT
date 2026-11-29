import React, { useEffect, useMemo, useState } from 'react';
import {
  Trophy,
  BookOpen,
  ShieldCheck,
  Code2,
  FileDown,
  Search,
  Cable,
  CheckSquare,
  Copy,
} from 'lucide-react';
import { Language } from '../services/i18n';
import { ENERGY_GLOSSARY, STATE_DISCOM_DIRECTORY } from '../data/verifiedData';
import { generateEwattPdf } from '../services/pdfReports';

const CHALLENGE_KEY = 'ewatt_saving_challenge_v1';

const HABITS = [
  { id: 'h1', label: 'Set Inverter AC thermostat to 24°C–26°C instead of 18°C', kwhYear: 420 },
  { id: 'h2', label: 'Turn off TV, Set-Top Box & Microwave at wall switch (kill standby)', kwhYear: 165 },
  { id: 'h3', label: 'Replace 2 old 75W ceiling fans with 28W BLDC fans', kwhYear: 210 },
  { id: 'h4', label: 'Use geyser timer (15 mins pre-bath) instead of leaving on all day', kwhYear: 310 },
  { id: 'h5', label: 'Clean refrigerator rear condenser coils & verify door gasket seal', kwhYear: 95 },
  { id: 'h6', label: 'Run washing machine & water pump during off-peak / solar hours', kwhYear: 80 },
  { id: 'h7', label: 'Wash rooftop solar panels bi-weekly before 8 AM', kwhYear: 180 },
  { id: 'h8', label: 'Switch all remaining incandescent/CFL bulbs to 9W BEE LEDs', kwhYear: 140 },
];

const QUIZ_QUESTIONS = [
  {
    q: 'How many watts consumed for 1 hour equal 1 electricity bill unit (kWh)?',
    opts: ['100 Watts', '1,000 Watts', '500 Watts'],
    ans: 1,
  },
  {
    q: 'What is the maximum Central Financial Assistance (CFA) under PM Surya Ghar for 3 kW+ residential solar?',
    opts: ['₹30,000', '₹78,000', '₹1,20,000'],
    ans: 1,
  },
  {
    q: 'Which earth-leakage rating is mandatory for life-saving shock protection (RCCB) in homes?',
    opts: ['30 mA', '300 mA', '10 Amps'],
    ans: 0,
  },
  {
    q: 'Under IS 732 / Indian wiring standards, what wire insulation color denotes Protective Earth?',
    opts: ['Black', 'Blue', 'Green (or Green/Yellow)'],
    ans: 2,
  },
  {
    q: 'What is the national CEA CO₂ emission factor benchmark per grid kWh in India?',
    opts: ['0.727 kg CO₂/kWh', '2.5 kg CO₂/kWh', '0.10 kg CO₂/kWh'],
    ans: 0,
  },
  {
    q: 'Which statutory body hears electricity consumer appeals if DISCOM IGRC fails to resolve?',
    opts: ['CGRF & Electricity Ombudsman', 'Traffic Tribunal', 'ROC'],
    ans: 0,
  },
];

const SAFETY_ITEMS = [
  '30mA RCCB / ELCB installed and test-button verified monthly',
  'Dedicated copper earthing pit verified (< 2 Ohms resistance)',
  'No splitters/extension cords used for 16A AC, Geyser, or EV loads',
  '1.5 sq.mm wire protected by ≤10A MCB; 2.5 sq.mm by ≤16A MCB',
  'Solar DC SPD & Lightning Arrester connected to dedicated earth pit',
];

export const EngageAndToolsPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [tab, setTab] = useState<'challenge' | 'quiz' | 'safety' | 'wiring' | 'glossary' | 'api'>('challenge');

  // Challenge state (#91)
  const [checkedHabits, setCheckedHabits] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(CHALLENGE_KEY);
      return saved ? JSON.parse(saved) : { h1: true, h2: true };
    } catch {
      return { h1: true };
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(CHALLENGE_KEY, JSON.stringify(checkedHabits));
    } catch {
      // ignore
    }
  }, [checkedHabits]);

  const savedKwhYr = HABITS.reduce((s, h) => s + (checkedHabits[h.id] ? h.kwhYear : 0), 0);

  // Quiz state (#92)
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [participantName, setParticipantName] = useState('Aarav Sharma');
  const quizScore = QUIZ_QUESTIONS.reduce((s, q, idx) => s + (quizAnswers[idx] === q.ans ? 1 : 0), 0);

  const exportCertificate = () => {
    generateEwattPdf({
      filename: 'ewatt-energy-literacy-certificate.pdf',
      title: 'Certificate of Energy & Consumer Rights Literacy',
      subtitle: `Awarded to: ${participantName || 'E-WATT Learner'} · Score: ${quizScore}/${QUIZ_QUESTIONS.length}`,
      sections: [
        {
          heading: 'Assessment Verification',
          lines: [
            `Recipient: ${participantName || 'E-WATT Learner'}`,
            `Score Achieved: ${quizScore} out of ${QUIZ_QUESTIONS.length} (${Math.round((quizScore / QUIZ_QUESTIONS.length) * 100)}%)`,
            `Topics Covered: Indian Tariff Units, PM Surya Ghar Subsidy, RCCB Safety, IS 732 Wiring, CEA CO2 Baseline & CGRF Consumer Rights.`,
            `Issue Date: ${new Date().toISOString().slice(0, 10)}`,
          ],
        },
      ],
      disclaimer: 'Self-assessment educational certificate issued by E-WATT Energy Literacy Studio.',
    });
  };

  // Safety Audit (#47, #93)
  const [safetyChecks, setSafetyChecks] = useState<Record<string, boolean>>({
    [SAFETY_ITEMS[0]]: true,
  });
  const safetyScore = Math.round(
    (SAFETY_ITEMS.filter((i) => safetyChecks[i]).length / SAFETY_ITEMS.length) * 100
  );

  // Glossary (#90)
  const [glossaryQ, setGlossaryQ] = useState('');
  const filteredGlossary = useMemo(() => {
    const q = glossaryQ.trim().toLowerCase();
    if (!q) return ENERGY_GLOSSARY;
    return ENERGY_GLOSSARY.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.abbr.toLowerCase().includes(q) ||
        g.en.toLowerCase().includes(q) ||
        g.hi.includes(q)
    );
  }, [glossaryQ]);

  // Developer JSON Tariff API Playground (#100)
  const [apiDiscomId, setApiDiscomId] = useState(STATE_DISCOM_DIRECTORY[0].id);
  const [copiedJson, setCopiedJson] = useState(false);
  const selectedJsonPayload = useMemo(() => {
    const found = STATE_DISCOM_DIRECTORY.find((d) => d.id === apiDiscomId) || STATE_DISCOM_DIRECTORY[0];
    return JSON.stringify(found, null, 2);
  }, [apiDiscomId]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Community, Safety Standards, Glossary & Developer Open Tariff API
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'ऊर्जा बचत चैलेंज, सुरक्षा ऑडिट, शब्दावली और JSON API' : 'Energy Challenge, Safety Audit, Glossary & Open API'}
        </h1>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'challenge', icon: Trophy, label: '30-Day Saving Challenge' },
          { id: 'quiz', icon: CheckSquare, label: 'Energy IQ Quiz & Certificate' },
          { id: 'safety', icon: ShieldCheck, label: 'Safety & Vampire Audit' },
          { id: 'wiring', icon: Cable, label: 'IS 732 Wiring & DIY Plugs' },
          { id: 'glossary', icon: BookOpen, label: 'Offline Glossary (HI/EN)' },
          { id: 'api', icon: Code2, label: 'Tariff JSON Playground' },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                tab === t.id
                  ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'challenge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3">
            <h2 className="font-display text-lg font-bold">30-Day Home Energy Saving Habits</h2>
            {HABITS.map((h) => (
              <label
                key={h.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={Boolean(checkedHabits[h.id])}
                    onChange={(e) => setCheckedHabits({ ...checkedHabits, [h.id]: e.target.checked })}
                    className="rounded"
                  />
                  <span className="font-medium text-slate-900 dark:text-white">{h.label}</span>
                </span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 shrink-0">
                  +{h.kwhYear} kWh/yr
                </span>
              </label>
            ))}
          </div>
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <p className="text-xs text-slate-500">Projected Annual Impact</p>
            <p className="font-mono text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {savedKwhYr.toLocaleString('en-IN')} kWh/yr
            </p>
            <p className="font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
              ~₹{Math.round(savedKwhYr * 7.5).toLocaleString('en-IN')} saved/year
            </p>
            <p className="text-xs text-slate-500">
              CO₂ Avoided: {Math.round(savedKwhYr * 0.727)} kg/yr (CEA India grid factor).
            </p>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">Energy & Consumer Rights IQ Quiz</h2>
              <p className="text-xs text-slate-500 font-mono">
                Score: {quizScore} / {QUIZ_QUESTIONS.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="Your Name for Certificate"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={exportCertificate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Download Certificate PDF</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {QUIZ_QUESTIONS.map((item, idx) => (
              <div key={item.q} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2.5 text-xs">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {idx + 1}. {item.q}
                </p>
                <div className="space-y-1.5">
                  {item.opts.map((opt, oIdx) => {
                    const selected = quizAnswers[idx] === oIdx;
                    const isCorrect = oIdx === item.ans;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                        className={`w-full text-left px-3 py-2 rounded-lg border cursor-pointer ${
                          selected
                            ? isCorrect
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                              : 'border-red-400 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'safety' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Home Electrical Safety & Vampire Power Audit</h2>
            <span className="font-mono text-2xl font-bold text-sky-600 dark:text-sky-400">{safetyScore}/100</span>
          </div>
          <div className="space-y-3">
            {SAFETY_ITEMS.map((item) => (
              <label key={item} className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(safetyChecks[item])}
                  onChange={(e) => setSafetyChecks({ ...safetyChecks, [item]: e.target.checked })}
                  className="rounded"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {tab === 'wiring' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">IS 732 / Indian Wiring Color-Code Standard</h2>
            <div className="space-y-2.5 text-xs">
              {[
                { color: 'bg-red-600', role: 'Phase / Live (Single Phase or R-Phase)', spec: '230V AC to Neutral' },
                { color: 'bg-amber-400', role: 'Y-Phase (3-Phase Supply)', spec: '400V Line-to-Line' },
                { color: 'bg-blue-600', role: 'B-Phase (3-Phase Supply)', spec: '400V Line-to-Line' },
                { color: 'bg-slate-950 dark:bg-slate-700', role: 'Neutral Return Wire', spec: '0V Reference' },
                { color: 'bg-emerald-600', role: 'Protective Earth (PE)', spec: 'Mandatory on 3-pin sockets & metal bodies' },
              ].map((w) => (
                <div key={w.role} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <div className="flex items-center gap-3">
                    <span className={`w-5 h-5 rounded ${w.color} shrink-0`} />
                    <span className="font-semibold text-slate-900 dark:text-white">{w.role}</span>
                  </div>
                  <span className="font-mono text-slate-500">{w.spec}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">DIY Smart Plug Automation Blueprints</h2>
            <ul className="space-y-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <li><strong>1. Geyser Solar Window Timer:</strong> Use a 16A Wi-Fi Smart Plug scheduled 7:00–7:20 AM & auto-off after 20 min; cuts idle heat loss by ~35%.</li>
              <li><strong>2. Standby Phantom Strip (TV + Console + Audio):</strong> Auto-power-off rule from 12:30 AM to 6:30 AM eliminates 15–30W overnight parasitic draw.</li>
              <li><strong>3. EV Slow Charger Thermal Cutoff:</strong> Use a 16A energy-monitoring plug with overload &gt;14A alert and off-peak ToD schedule.</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'glossary' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={glossaryQ}
              onChange={(e) => setGlossaryQ(e.target.value)}
              placeholder="Search kWh, kVAh, FPPAS, MPPT, CGRF, RCCB..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGlossary.map((g) => (
              <div key={g.abbr} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-1.5">
                <p className="text-xs font-mono text-sky-600 dark:text-sky-400">{g.abbr}</p>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">{g.term}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{lang === 'hi' ? g.hi : g.en}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'api' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">Open India DISCOM Tariff JSON Playground</h2>
              <p className="text-xs text-slate-500">
                Inspect structured tariff slab, SERC, and CGRF JSON schemas for all {STATE_DISCOM_DIRECTORY.length} Indian DISCOMs.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={apiDiscomId}
                onChange={(e) => setApiDiscomId(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-xs"
              >
                {STATE_DISCOM_DIRECTORY.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.state} — {d.shortCode}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(selectedJsonPayload);
                  setCopiedJson(true);
                  setTimeout(() => setCopiedJson(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-sky-500 px-3 py-2 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedJson ? 'Copied' : 'Copy JSON'}</span>
              </button>
            </div>
          </div>
          <pre className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs font-mono overflow-x-auto max-h-96">
            {selectedJsonPayload}
          </pre>
        </div>
      )}
    </div>
  );
};
