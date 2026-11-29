import React, { useMemo, useState } from 'react';
import { Bot, Mic, Volume2, Send, FileDown, AlertTriangle, WifiOff, Sparkles, Sun, BatteryCharging, Home, Zap } from 'lucide-react';
import { Language } from '../services/i18n';
import { generateEwattPdf } from '../services/pdfReports';
import { STATE_DISCOM_DIRECTORY } from '../data/verifiedData';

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

// Offline Rule-Based Smart Energy Chatbot + Natural-Language Voice Calculator (#44 & #83)
function runOfflineEnergyBot(query: string, lang: Language): AiStructuredReply {
  const q = query.toLowerCase();

  // Pattern 1: Appliance wattage / AC tonnage / hours calculation e.g. "2 ton ac 8 hours" or "1500w 5 hours"
  const numMatches = q.match(/\d+(\.\d+)?/g)?.map(Number) || [];
  if (q.includes('ac') || q.includes('ton') || q.includes('एसी')) {
    const tons = numMatches[0] && numMatches[0] <= 5 ? numMatches[0] : 1.5;
    const hours = numMatches[1] && numMatches[1] <= 24 ? numMatches[1] : 8;
    const tariff = numMatches[2] || 7.5;
    const avgWatts = tons * 1050 * 0.72; // inverter duty cycle
    const monthlyKwh = (avgWatts * hours * 30) / 1000;
    const monthlyCost = Math.round(monthlyKwh * tariff);
    return {
      answer:
        lang === 'hi'
          ? `${tons} टन इन्वर्टर AC रोज़ ${hours} घंटे चलाने पर (लगभग ${Math.round(avgWatts)}W औसत लोड) महीने में ~${Math.round(monthlyKwh)} यूनिट खर्च होंगी। ₹${tariff}/यूनिट पर अनुमानित मासिक खर्च ₹${monthlyCost.toLocaleString('en-IN')} होगा।`
          : `Running a ${tons}-Ton Inverter AC for ${hours} hrs/day (~${Math.round(avgWatts)}W effective duty load) consumes ~${Math.round(monthlyKwh)} kWh/month. At ₹${tariff}/kWh, estimated monthly cost is ₹${monthlyCost.toLocaleString('en-IN')}.`,
      assumptions: [`${tons} Ton Inverter AC (~1050W/ton × 0.72 duty cycle)`, `${hours} hrs/day × 30 days`, `Tariff ₹${tariff}/kWh`],
      sources: ['BEE Star Rating Benchmark', 'E-WATT Local Calculation Engine'],
      disclaimer: 'Offline local calculation estimate. Actual consumption depends on ambient heat & thermostat setting (24°C recommended).',
    };
  }

  // Pattern 2: Solar & PM Surya Ghar subsidy
  if (q.includes('solar') || q.includes('सोलर') || q.includes('subsidy') || q.includes('सब्सिडी') || q.includes('surya ghar')) {
    const kw = numMatches[0] && numMatches[0] <= 50 ? numMatches[0] : 3;
    const subsidy = kw <= 2 ? kw * 30000 : 78000;
    const estGen = Math.round(kw * 122);
    return {
      answer:
        lang === 'hi'
          ? `${kw} kW रूफटॉप सोलर सिस्टम के लिए लगभग ${kw * 90} वर्ग फुट छाया-मुक्त छत चाहिए और यह महीने में ~${estGen} यूनिट बिजली बना सकता है। पीएम सूर्य घर योजना में आवासीय उपभोक्ता को ₹${subsidy.toLocaleString('en-IN')} तक की केंद्रीय सब्सिडी मिलती है (3 kW+ पर अधिकतम ₹78,000)।`
          : `A ${kw} kW rooftop solar system needs ~${kw * 90} sq.ft shadow-free roof and generates ~${estGen} kWh/month. Under PM Surya Ghar: Muft Bijli Yojana, Central Financial Assistance is ₹${subsidy.toLocaleString('en-IN')} (₹30,000/kW up to 2 kW, ₹18,000 for 3rd kW, capped at ₹78,000).`,
      assumptions: [`~122 kWh/kW/month India average`, `Residential grid-connected DCR modules`],
      sources: ['MNRE PM Surya Ghar Guidelines (pmsuryaghar.gov.in)'],
      disclaimer: 'Offline reference estimate. Confirm DISCOM technical feasibility & vendor empanelment on official portal.',
    };
  }

  // Pattern 3: Battery / Inverter backup
  if (q.includes('battery') || q.includes('inverter') || q.includes('बैटरी') || q.includes('इन्वर्टर')) {
    const ah = numMatches[0] && numMatches[0] >= 50 ? numMatches[0] : 150;
    const loadW = numMatches[1] && numMatches[1] >= 50 ? numMatches[1] : 400;
    const usableWh = 12 * ah * 0.65 * 0.85;
    const hrs = usableWh / loadW;
    return {
      answer:
        lang === 'hi'
          ? `12V ${ah}Ah बैटरी पर ${loadW}W लोड चलाने पर अनुमानित बैकअप समय ~${hrs.toFixed(1)} घंटे रहेगा।`
          : `A 12V ${ah}Ah battery supporting a ${loadW}W home load delivers ~${hrs.toFixed(1)} hours of usable backup (at 65% usable DoD and 85% inverter efficiency).`,
      assumptions: [`12V ${ah}Ah battery`, `${loadW}W continuous load`, `65% DoD · 85% efficiency`],
      sources: ['E-WATT Battery Engineering Formula'],
      disclaimer: 'Backup hours decline with battery age & heavy inductive loads.',
    };
  }

  // Pattern 4: Bill jump / Wrong bill / CGRF / DISCOM
  if (q.includes('bill') || q.includes('jump') || q.includes('cgrf') || q.includes('बिल') || q.includes('शिकायत')) {
    const units = numMatches[0] && numMatches[0] >= 30 ? numMatches[0] : 350;
    const refDiscom = STATE_DISCOM_DIRECTORY[0];
    return {
      answer:
        lang === 'hi'
          ? `${units} यूनिट के आसपास बिल बढ़ने के 3 मुख्य कारण हो सकते हैं: (1) ऊंचे टैरिफ स्लैब में प्रवेश, (2) पिछले महीने की अनुमानित/प्रोविजनल रीडिंग का एकमुश्त समायोजन, या (3) FPPAS/फिक्स्ड चार्ज। पहले मीटर फोटो से Current−Previous रीडिंग जांचें, फिर 1912 या Consumer Rights स्टूडियो से CGRF आवेदन तैयार करें।`
          : `A jump around ${units} kWh usually occurs due to: (1) crossing into a higher telescopic tariff slab, (2) accumulated catch-up after an earlier provisional/estimated bill, or (3) FPPAS/fixed charge revision. Verify Current − Previous reading via meter photo, pay undisputed dues, and use E-WATT Consumer Rights Studio for CGRF escalation (Helpline 1912, e.g., ${refDiscom.shortCode}).`,
      assumptions: [`Checked against ${units} kWh domestic cycle`, `MoP Electricity (Rights of Consumers) Rules, 2020`],
      sources: ['Ministry of Power Rules 2020', 'E-WATT Wrong Bill Anomaly Guide'],
      disclaimer: 'Offline guidance only; verify final grievance steps on your State SERC/DISCOM portal.',
    };
  }

  // Pattern 5: EV Charging
  if (q.includes('ev') || q.includes('car') || q.includes('scooter') || q.includes('ईवी')) {
    const km = numMatches[0] && numMatches[0] >= 50 ? numMatches[0] : 1000;
    const evCost = Math.round((km / 7.5) * 8);
    const petrolCost = Math.round((km / 16) * 104);
    return {
      answer:
        lang === 'hi'
          ? `${km} किमी/माह ईवी चलाने पर घर से चार्जिंग खर्च ~₹${evCost.toLocaleString('en-IN')} आएगा, जबकि पेट्रोल कार में ~₹${petrolCost.toLocaleString('en-IN')} खर्च होते हैं — लगभग ₹${(petrolCost - evCost).toLocaleString('en-IN')}/माह की बचत।`
          : `Driving ${km} km/month in an EV charged at home (₹8/kWh, ~7.5 km/kWh) costs ~₹${evCost.toLocaleString('en-IN')}/mo vs ~₹${petrolCost.toLocaleString('en-IN')}/mo for petrol — estimated savings of ₹${(petrolCost - evCost).toLocaleString('en-IN')}/month.`,
      assumptions: [`7.5 km/kWh EV efficiency`, `₹8/kWh home tariff`, `16 km/L petrol @ ₹104/L`],
      sources: ['E-WATT EV Intelligence Formula', 'IS 17017 Charging Guide'],
      disclaimer: 'Offline estimate; public DC fast charging costs more (₹18–₹24/kWh).',
    };
  }

  // Generic Watt/kWh instant calculation if numbers given
  if (numMatches.length >= 2) {
    const watts = numMatches[0];
    const hrs = numMatches[1];
    const kwhDay = (watts * hrs) / 1000;
    return {
      answer:
        lang === 'hi'
          ? `त्वरित गणना: ${watts}W × ${hrs} घंटे = ${kwhDay.toFixed(2)} यूनिट/दिन (~${(kwhDay * 30).toFixed(1)} यूनिट/माह)। ₹7.5/यूनिट पर ~₹${Math.round(kwhDay * 30 * 7.5)}/माह।`
          : `Quick Calculation: ${watts}W × ${hrs} hrs = ${kwhDay.toFixed(2)} kWh/day (~${(kwhDay * 30).toFixed(1)} kWh/month, ~₹${Math.round(kwhDay * 30 * 7.5)}/mo @ ₹7.5/unit).`,
      assumptions: [`${watts}W load`, `${hrs} hrs/day`, `₹7.5/kWh baseline`],
      sources: ['E-WATT Offline Voice/Text Formula Engine'],
      disclaimer: 'Parsed locally without internet.',
    };
  }

  return {
    answer:
      lang === 'hi'
        ? 'मैं ऑफलाइन मोड में हूँ। आप मुझसे सीधे पूछ सकते हैं जैसे: "2 ton AC 8 hours", "3 kW solar subsidy", "150Ah battery 400W backup", "EV 1000 km cost", या "bill jump CGRF"। (पूर्ण AI चैट के लिए ऊपर Server AI चुनें)।'
        : 'Offline Energy Bot ready! Try queries like: "2 ton AC 8 hours", "3 kW solar subsidy", "150Ah battery 400W", "EV 1000 km cost", or "wrong bill CGRF". Switch to Server Gemini AI above for open-ended queries.',
    assumptions: ['Offline Rule-Based Mode (Zero Network)'],
    sources: ['E-WATT Verified Local Knowledge Base'],
    disclaimer: 'Offline rule-based responses cover calculations, subsidies, EV, battery, and consumer rights basics.',
  };
}

export const AIAssistantPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'server' | 'offline'>('server');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);

  const sendMessage = async (textToSend?: string, forceOffline = false) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    if (!textToSend) setInput('');
    setError('');

    if (mode === 'offline' || forceOffline || !navigator.onLine) {
      const reply = runOfflineEnergyBot(query, lang);
      setMessages((prev) => [...prev, { role: 'assistant', text: reply.answer, structured: reply }]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query, language: lang }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI service returned an error.');
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.answer, structured: data },
      ]);
    } catch {
      // Seamless automatic fallback to offline rule-based engine so user still gets verified guidance
      const fallback = runOfflineEnergyBot(query, lang);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `${fallback.answer}\n\n[Served via Offline Rule-Based Engine]`,
          structured: fallback,
        },
      ]);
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
          '2 ton AC 8 hours',
          '3 kW सोलर सिस्टम पर पीएम सूर्य घर सब्सिडी कितनी मिलती है?',
          'मेरा 350 यूनिट बिजली बिल क्यों ज्यादा आ रहा है?',
          '150Ah battery 400W backup',
        ]
      : [
          '2 ton AC 8 hours',
          'How does PM Surya Ghar subsidy work for 3 kW solar?',
          'Why did my 350 kWh domestic electricity bill jump?',
          '150Ah battery 400W backup',
        ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Modules 12 & 19 · AI Command Center + Offline Rule-Based & Voice Bot
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Bot className="w-7 h-7 text-sky-600 dark:text-sky-400" />
            <span>{lang === 'hi' ? 'AI ऊर्जा कमांड व ऑफलाइन बॉट' : 'AI Energy Command & Offline Bot'}</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {lang === 'hi'
              ? 'ऑनलाइन AI और बिना इंटरनेट काम करने वाला ऑफलाइन वॉइस कैलकुलेटर बॉट — दोनों उपलब्ध हैं।'
              : 'Switch between Server AI and Zero-Network Offline Rule-Based Energy Bot with Hindi/English voice command parsing.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('server')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
              mode === 'server'
                ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'border border-slate-300 dark:border-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Server AI</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('offline')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
              mode === 'offline'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 dark:border-slate-700'
            }`}
          >
            <WifiOff className="w-3.5 h-3.5" />
            <span>Offline Bot (Zero API)</span>
          </button>
        </div>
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
              ? 'बिजली बिल, सोलर सब्सिडी, बैटरी बैकअप, ईवी या "2 ton AC 8 hours" जैसा वॉइस प्रश्न पूछें।'
              : 'Ask about bills, solar subsidies, battery sizing, EVs, or try voice commands like "2 ton AC 8 hours".'}
          </p>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`space-y-2 ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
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
          title={lang === 'hi' ? 'वॉइस कमांड कैलकुलेटर' : 'Voice Command Calculator'}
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
              ? 'प्रश्न या वॉइस गणना लिखें (जैसे: "2 ton AC 8 hours")...'
              : 'Ask an energy question or command (e.g. "2 ton AC 8 hours")...'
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
  const [flowScene, setFlowScene] = useState<'noon' | 'evening' | 'night' | 'blackout'>('noon');

  const liveFlow = useMemo(() => {
    const pvPeak = Number((solarKw * 0.85).toFixed(2));
    if (flowScene === 'noon') {
      const homeKw = 1.1;
      const chargeKw = Math.min(1.5, Math.max(0, pvPeak - homeKw));
      const exportKw = Number(Math.max(0, pvPeak - homeKw - chargeKw).toFixed(2));
      return {
        pvKw: pvPeak,
        homeKw,
        batteryKw: Number(chargeKw.toFixed(2)),
        batteryState: chargeKw > 0 ? 'Charging' : 'Idle',
        gridKw: exportKw,
        gridState: exportKw > 0 ? 'Exporting to Grid' : 'Balanced',
      };
    }
    if (flowScene === 'evening') {
      return {
        pvKw: Number((solarKw * 0.12).toFixed(2)),
        homeKw: 2.4,
        batteryKw: batteryKwh > 0 ? 1.0 : 0,
        batteryState: batteryKwh > 0 ? 'Discharging' : 'None',
        gridKw: Number(Math.max(0, 2.4 - solarKw * 0.12 - (batteryKwh > 0 ? 1.0 : 0)).toFixed(2)),
        gridState: 'Importing from Grid',
      };
    }
    if (flowScene === 'night') {
      return {
        pvKw: 0,
        homeKw: 3.2,
        batteryKw: 0,
        batteryState: 'Standby 100%',
        gridKw: 3.2,
        gridState: 'Importing (Home + EV)',
      };
    }
    return {
      pvKw: Number((solarKw * 0.35).toFixed(2)),
      homeKw: 0.9,
      batteryKw: Number(Math.max(0, 0.9 - solarKw * 0.35).toFixed(2)),
      batteryState: 'Islanding Backup',
      gridKw: 0,
      gridState: 'Grid Outage (0 kW)',
    };
  }, [solarKw, batteryKwh, flowScene]);

  const scenarios = useMemo(() => {
    const evKwhMonth = evMonthlyKm / 7.5;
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
            Modules 13, 14 & 16 · Digital Twin, Live Power Flow & Unified Simulator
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

      {/* Animated Live Power Flow Visualizer (#52) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'लाइव पावर फ्लो विज़ुअलाइज़र (Solar ↔ Battery ↔ Home ↔ Grid)' : 'Animated Live Power Flow Diagram'}
            </h2>
            <p className="text-xs text-slate-500">Inspect real-time kW energy routing across time-of-day scenarios.</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'noon', label: '1 PM Sunny' },
              { id: 'evening', label: '7 PM Peak' },
              { id: 'night', label: '11 PM + EV' },
              { id: 'blackout', label: 'Grid Outage' },
            ] as const).map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setFlowScene(sc.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  flowScene === sc.id
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-300 dark:border-slate-700'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          <div className="rounded-xl border border-amber-300/60 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/30 p-4 space-y-1 text-center">
            <Sun className="w-6 h-6 text-amber-500 mx-auto" />
            <p className="text-xs text-slate-500">Solar PV Generation</p>
            <p className="font-mono text-xl font-bold tabular-nums">{liveFlow.pvKw} kW</p>
          </div>
          <div className="rounded-xl border border-emerald-300/60 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 space-y-1 text-center">
            <BatteryCharging className="w-6 h-6 text-emerald-500 mx-auto" />
            <p className="text-xs text-slate-500">Battery ({liveFlow.batteryState})</p>
            <p className="font-mono text-xl font-bold tabular-nums">{liveFlow.batteryKw} kW</p>
          </div>
          <div className="rounded-xl border border-sky-300/60 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-950/30 p-4 space-y-1 text-center">
            <Home className="w-6 h-6 text-sky-500 mx-auto" />
            <p className="text-xs text-slate-500">Home + EV Active Load</p>
            <p className="font-mono text-xl font-bold tabular-nums">{liveFlow.homeKw} kW</p>
          </div>
          <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 space-y-1 text-center">
            <Zap className="w-6 h-6 text-slate-500 mx-auto" />
            <p className="text-xs text-slate-500">{liveFlow.gridState}</p>
            <p className="font-mono text-xl font-bold tabular-nums">{liveFlow.gridKw} kW</p>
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
