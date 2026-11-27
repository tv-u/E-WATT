import React, { useMemo, useState } from 'react';
import { Bot, Mic, Volume2, Send, FileDown, AlertTriangle } from 'lucide-react';
import { Language } from '../services/i18n';
import { generateEwattPdf } from '../services/pdfReports';

interface AiStructuredReply {
  answer: string;
  assumptions: string[];
  sources: string[];
  disclaimer: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  structured?: AiStructuredReply;
}

export const AIAssistantPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    if (!textToSend) setInput('');
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          language: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI service returned an error.');
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.answer,
          structured: data,
        },
      ]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Energy Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setError(
        lang === 'hi'
          ? 'आपके ब्राउज़र में वॉइस इनपुट (SpeechRecognition) उपलब्ध नहीं है।'
          : 'Voice input (Web Speech API) is not supported in this browser.'
      );
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput(transcript);
      }
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  const quickPrompts =
    lang === 'hi'
      ? [
          'मेरा 350 यूनिट बिजली बिल क्यों ज्यादा आ रहा है?',
          '3 kW सोलर सिस्टम पर पीएम सूर्य घर सब्सिडी कितनी मिलती है?',
          'गलत बिजली बिल पर CGRF में शिकायत कैसे करें?',
        ]
      : [
          'Why did my 350 kWh domestic electricity bill jump this month?',
          'How does PM Surya Ghar subsidy work for a 3 kW rooftop solar system?',
          'What is the step-by-step CGRF escalation process for a faulty meter?',
        ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 12 & 19 · AI Energy Command Center & Voice Assistant
        </p>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Bot className="w-7 h-7 text-sky-600 dark:text-sky-400" />
          <span>{lang === 'hi' ? 'AI ऊर्जा कमांड सेंटर (हिंदी / English)' : 'AI Energy Command Center'}</span>
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {lang === 'hi'
            ? 'हर उत्तर स्पष्ट मान्यताओं और आधिकारिक स्रोतों के साथ दिया जाता है। वॉइस इनपुट और टेक्स्ट-टू-स्पीच सपोर्ट उपलब्ध है।'
            : 'Source-cited Indian energy assistant with explicit assumptions, Hindi/English voice input, and speech playback.'}
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => sendMessage(p)}
            className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-300 hover:border-sky-500 cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-5 min-h-[340px]">
        {messages.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-12">
            {lang === 'hi'
              ? 'बिजली बिल, सोलर सब्सिडी, बैटरी बैकअप, ईवी या उपभोक्ता अधिकारों के बारे में कोई भी प्रश्न पूछें।'
              : 'Ask any question about electricity bills, solar subsidies, battery sizing, EVs, or consumer rights.'}
          </p>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`space-y-2 ${m.role === 'user' ? 'text-right' : 'text-left'}`}
          >
            <div
              className={`inline-block max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-sky-600 text-white text-left'
                  : 'bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.text}</p>

              {m.structured && (
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  {m.structured.assumptions.length > 0 && (
                    <div>
                      <strong className="text-slate-800 dark:text-slate-200">Assumptions:</strong>{' '}
                      {m.structured.assumptions.join(' · ')}
                    </div>
                  )}
                  {m.structured.sources.length > 0 && (
                    <div>
                      <strong className="text-slate-800 dark:text-slate-200">Official Sources:</strong>{' '}
                      {m.structured.sources.join(' · ')}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="italic">{m.structured.disclaimer}</span>
                    <button
                      type="button"
                      onClick={() => speakText(m.text)}
                      className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-medium shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <p className="text-xs text-slate-500 font-mono">
            {lang === 'hi' ? 'आधिकारिक डेटा के आधार पर उत्तर तैयार हो रहा है...' : 'Analyzing assumptions and regulatory context...'}
          </p>
        )}

        {error && (
          <div className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex items-center gap-2"
      >
        <button
          type="button"
          onClick={startVoiceInput}
          title={lang === 'hi' ? 'वॉइस इनपुट' : 'Voice Input'}
          className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center cursor-pointer ${
            listening
              ? 'border-red-500 bg-red-50 text-red-600'
              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
          }`}
        >
          <Mic className="w-4 h-4" />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            lang === 'hi'
              ? 'अपना ऊर्जा प्रश्न यहाँ लिखें या माइक दबाएं...'
              : 'Ask your electricity, solar, battery, EV, or consumer rights question...'
          }
          className="flex-1 h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-11 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>{lang === 'hi' ? 'पूछें' : 'Ask'}</span>
        </button>
      </form>
    </div>
  );
};

export const SimulatorPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [monthlyKwh, setMonthlyKwh] = useState(420);
  const [tariff, setTariff] = useState(8.0);
  const [solarKw, setSolarKw] = useState(3);
  const [batteryKwh, setBatteryKwh] = useState(5);
  const [evMonthlyKm, setEvMonthlyKm] = useState(1000);
  const [horizonYears, setHorizonYears] = useState<1 | 5 | 10 | 25>(10);

  const scenarios = useMemo(() => {
    const evKwhMonth = evMonthlyKm / 7.5; // ~7.5 km/kWh EV efficiency
    const solarGenMonth = solarKw * 122;
    const annualFuelPetrol = (evMonthlyKm / 16) * 104 * 12;

    const makeScenario = (name: string, gridBillFactor: number, capex: number, includesEv: boolean) => {
      const monthlyGridKwh = Math.max(0, monthlyKwh + (includesEv ? evKwhMonth : 0) - solarGenMonth * gridBillFactor);
      const yr1Opex = monthlyGridKwh * tariff * 12 + (includesEv ? 0 : annualFuelPetrol);
      let totalCost = capex;
      for (let y = 0; y < horizonYears; y++) {
        totalCost += yr1Opex * Math.pow(1.04, y);
      }
      return {
        name,
        monthlyGridCost: monthlyGridKwh * tariff,
        annualTotalCost: yr1Opex,
        horizonTotalCost: totalCost,
        capex,
      };
    };

    const list = [
      makeScenario('Grid Only (Baseline + Petrol Car)', 0, 0, false),
      makeScenario('Solar + Grid (Net Metering)', 0.92, Math.max(0, solarKw * 55000 - 78000), false),
      makeScenario('Solar + Battery + Grid', 0.96, Math.max(0, solarKw * 55000 - 78000) + batteryKwh * 18000, false),
      makeScenario('Solar + EV (Grid Backup)', 0.9, Math.max(0, solarKw * 55000 - 78000) + 45000, true),
      makeScenario(
        'Solar + Battery + EV (Digital Twin)',
        0.95,
        Math.max(0, solarKw * 55000 - 78000) + batteryKwh * 18000 + 45000,
        true
      ),
    ];

    const maxCost = Math.max(...list.map((s) => s.horizonTotalCost), 1);
    return { list, maxCost, solarGenMonth, evKwhMonth };
  }, [monthlyKwh, tariff, solarKw, batteryKwh, evMonthlyKm, horizonYears]);

  // Predictive Seasonal Forecast (Module 14)
  const seasonalForecast = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const factors = [0.82, 0.85, 0.98, 1.22, 1.38, 1.32, 1.15, 1.12, 1.05, 0.95, 0.84, 0.8];
    return months.map((m, idx) => ({
      month: m,
      estKwh: Math.round(monthlyKwh * factors[idx]),
      estSolar: Math.round(solarKw * 122 * (idx >= 5 && idx <= 8 ? 0.78 : 1.08)),
    }));
  }, [monthlyKwh, solarKw]);

  const exportSimPdf = () => {
    generateEwattPdf({
      filename: `ewatt-unified-simulator-${horizonYears}yr.pdf`,
      title: `Unified Energy Simulator (${horizonYears}-Year Scenario Comparison)`,
      subtitle: `Home Load: ${monthlyKwh} kWh/mo · Solar: ${solarKw} kW · Battery: ${batteryKwh} kWh · EV: ${evMonthlyKm} km/mo`,
      sections: [
        {
          heading: `${horizonYears}-Year Total Cost Estimates (Capex + Energy + Fuel)`,
          lines: scenarios.list.map(
            (s) =>
              `${s.name}: Total ₹${Math.round(s.horizonTotalCost).toLocaleString('en-IN')} (Est. Monthly Grid Bill ₹${Math.round(s.monthlyGridCost).toLocaleString('en-IN')})`
          ),
        },
        {
          heading: 'Seasonal Load vs Solar Estimate',
          lines: seasonalForecast.map((f) => `${f.month}: Est. Load ${f.estKwh} kWh vs Est. Solar ${f.estSolar} kWh`),
        },
      ],
      disclaimer:
        'All Digital Twin simulations and seasonal forecasts are estimates assuming 4% annual tariff escalation and standard irradiance, not guaranteed financial outcomes.',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Modules 13, 14 & 16 · Digital Twin, Predictive Forecast & Unified Simulator
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'यूनिफाइड एनर्जी सिम्युलेटर (डिजिटल ट्विन)' : 'Unified Energy Simulator & Digital Twin'}
          </h1>
        </div>
        <button
          type="button"
          onClick={exportSimPdf}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <FileDown className="w-4 h-4" />
          <span>Export Scenario PDF</span>
        </button>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
        <SimNum label="Home Load (kWh/mo)" value={monthlyKwh} onChange={setMonthlyKwh} />
        <SimNum label="Grid Tariff (₹/kWh)" value={tariff} onChange={setTariff} step={0.5} />
        <SimNum label="Solar Capacity (kW)" value={solarKw} onChange={setSolarKw} step={0.5} />
        <SimNum label="Battery Bank (kWh)" value={batteryKwh} onChange={setBatteryKwh} />
        <SimNum label="EV Travel (km/mo)" value={evMonthlyKm} onChange={setEvMonthlyKm} step={100} />
        <div className="space-y-1">
          <span className="text-xs text-slate-500">Horizon</span>
          <div className="grid grid-cols-4 gap-1">
            {([1, 5, 10, 25] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setHorizonYears(yr)}
                className={`py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer ${
                  horizonYears === yr
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'border border-slate-300 dark:border-slate-700'
                }`}
              >
                {yr}Y
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scenario Comparison Bars */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          {horizonYears}-Year Cumulative Cost Comparison (Estimated Net Capex + Grid + Fuel)
        </h2>
        <div className="space-y-4">
          {scenarios.list.map((s) => {
            const pct = Math.max(8, (s.horizonTotalCost / scenarios.maxCost) * 100);
            return (
              <div key={s.name} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">{s.name}</span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {horizonYears}-Yr Total: ₹{Math.round(s.horizonTotalCost).toLocaleString('en-IN')} · Monthly Grid Est: ₹
                    {Math.round(s.monthlyGridCost).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Seasonal Predictive Forecast (Module 14) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Seasonal Load vs Solar Generation Forecast (Estimate)
          </h2>
          <span className="text-xs font-mono text-slate-500">Confidence: ~82% · Seasonal Estimate Only</span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2 pt-2">
          {seasonalForecast.map((f) => (
            <div
              key={f.month}
              className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-center space-y-1"
            >
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{f.month}</p>
              <p className="font-mono text-xs text-slate-900 dark:text-white tabular-nums">{f.estKwh}</p>
              <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">
                +{f.estSolar}
              </p>
            </div>
          ))}
        </div>
        <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400 pt-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            Forecasts and financial projections are labelled estimates based on typical Indian summer/monsoon/winter curves, not guaranteed billing or return figures.
          </p>
        </div>
      </div>
    </div>
  );
};

const SimNum: React.FC<{ label: string; value: number; onChange: (n: number) => void; step?: number }> = ({
  label,
  value,
  onChange,
  step = 1,
}) => (
  <label className="block space-y-1">
    <span className="text-xs text-slate-500">{label}</span>
    <input
      type="number"
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2.5 py-1.5 text-sm font-mono tabular-nums"
    />
  </label>
);
