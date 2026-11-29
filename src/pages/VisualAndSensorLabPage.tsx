import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cpu,
  Zap,
  Camera,
  Mic,
  Compass,
  Sun,
  Award,
  AlertTriangle,
  Power,
} from 'lucide-react';
import { Language } from '../services/i18n';

interface CircuitLoadItem {
  id: string;
  name: string;
  watts: number;
  circuit: 'Lighting (6A MCB)' | 'Power (16A MCB)' | 'Heavy/EV (32A MCB)';
  on: boolean;
}

const INITIAL_CIRCUITS: CircuitLoadItem[] = [
  { id: 'c1', name: 'Living Room 1.5T AC', watts: 1550, circuit: 'Power (16A MCB)', on: true },
  { id: 'c2', name: 'Kitchen 2kW Geyser', watts: 2000, circuit: 'Power (16A MCB)', on: false },
  { id: 'c3', name: 'Microwave + Mixer', watts: 1400, circuit: 'Power (16A MCB)', on: false },
  { id: 'c4', name: '4 × BLDC Fans + 8 LEDs', watts: 220, circuit: 'Lighting (6A MCB)', on: true },
  { id: 'c5', name: 'Refrigerator + Wi-Fi Router', watts: 280, circuit: 'Lighting (6A MCB)', on: true },
  { id: 'c6', name: '3.3kW Home EV Charger', watts: 3300, circuit: 'Heavy/EV (32A MCB)', on: false },
];

export const VisualAndSensorLabPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [activeTab, setActiveTab] = useState<'circuit' | 'voltage' | 'sensors' | 'bee'>('circuit');

  // 1. 2D Room/Circuit & MCB Trip Simulator (#51, #54)
  const [circuits, setCircuits] = useState<CircuitLoadItem[]>(INITIAL_CIRCUITS);
  const [earthLeakMa, setEarthLeakMa] = useState(5);

  const circuitAnalysis = useMemo(() => {
    const groups: Array<{ name: CircuitLoadItem['circuit']; limitA: number; watts: number; amps: number; tripped: boolean }> = [
      { name: 'Lighting (6A MCB)', limitA: 6, watts: 0, amps: 0, tripped: false },
      { name: 'Power (16A MCB)', limitA: 16, watts: 0, amps: 0, tripped: false },
      { name: 'Heavy/EV (32A MCB)', limitA: 32, watts: 0, amps: 0, tripped: false },
    ];
    for (const item of circuits) {
      if (!item.on) continue;
      const g = groups.find((x) => x.name === item.circuit);
      if (g) g.watts += item.watts;
    }
    for (const g of groups) {
      g.amps = g.watts / (230 * 0.9);
      g.tripped = g.amps > g.limitA;
    }
    const rccbTripped = earthLeakMa >= 30;
    const totalWatts = groups.reduce((s, g) => s + g.watts, 0);
    return { groups, rccbTripped, totalWatts };
  }, [circuits, earthLeakMa]);

  // 2. Voltage & Frequency Stress Tester (#55)
  const [gridVolts, setGridVolts] = useState(230);
  const [gridHz, setGridHz] = useState(50.0);

  const voltageStatus = useMemo(() => {
    if (gridVolts < 185) return { level: 'CRITICAL UNDER-VOLTAGE', note: 'Compressor motor stall risk; inverter switches to battery.' };
    if (gridVolts < 205) return { level: 'LOW VOLTAGE WARNING', note: 'Stabilizer recommended for AC/Fridge; higher current draw.' };
    if (gridVolts > 255) return { level: 'OVER-VOLTAGE SURGE RISK', note: 'SMPS/LED driver damage risk; Surge Protection Device (SPD) required.' };
    if (gridHz < 49.5 || gridHz > 50.5) return { level: 'FREQUENCY DEVIATION', note: 'Outside IEGC 49.90–50.05 Hz normal grid band.' };
    return { level: 'NOMINAL SAFE GRID', note: 'Healthy Indian 230V / 50Hz supply band.' };
  }, [gridVolts, gridHz]);

  // 3. Sensor Suite (#58 Camera LED / #61 Lux / #59 Mic 50Hz / #60 Gyroscope)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState('');
  const [lumaValue, setLumaValue] = useState(145);
  const [blinkDetectedWatts, setBlinkDetectedWatts] = useState<number | null>(null);
  const lastPulseRef = useRef<number | null>(null);
  const prevLumaRef = useRef<number>(145);

  const [micActive, setMicActive] = useState(false);
  const [hum50HzDb, setHum50HzDb] = useState<number>(-48);
  const [gyroTilt, setGyroTilt] = useState<number>(22);
  const [gyroHeading, setGyroHeading] = useState<number>(180);
  const [gyroListening, setGyroListening] = useState(false);

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCameraSensor = async () => {
    setCamError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamActive(true);
    } catch {
      setCamError(
        lang === 'hi'
          ? 'कैमरा अनुमति नहीं मिली या डिवाइस में उपलब्ध नहीं है। नीचे मैन्युअल सिमुलेशन उपयोग करें।'
          : 'Camera permission unavailable or no webcam found. Use manual pulse/lux controls below.'
      );
    }
  };

  useEffect(() => {
    if (!camActive) return;
    const id = window.setInterval(() => {
      const v = videoRef.current;
      const c = canvasRef.current;
      if (!v || !c || v.readyState < 2) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(v, 0, 0, c.width, c.height);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }
      const avg = Math.round(sum / (data.length / 4));
      setLumaValue(avg);
      if (avg - prevLumaRef.current > 28) {
        const now = performance.now();
        if (lastPulseRef.current) {
          const dt = now - lastPulseRef.current;
          if (dt > 250 && dt < 30000) {
            setBlinkDetectedWatts(Math.round(3600000 / (dt * 3200)));
          }
        }
        lastPulseRef.current = now;
      }
      prevLumaRef.current = avg;
    }, 150);
    return () => window.clearInterval(id);
  }, [camActive]);

  const startMicHumAnalyzer = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      src.connect(analyser);
      setMicActive(true);
      const buf = new Float32Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getFloatFrequencyData(buf);
        const bin50 = Math.max(1, Math.round((50 * analyser.fftSize) / ctx.sampleRate));
        setHum50HzDb(Math.round(buf[bin50] ?? -50));
      };
      window.setInterval(tick, 400);
    } catch {
      setCamError('Microphone access unavailable; showing baseline 50Hz reference floor (-48 dB).');
    }
  };

  const enableGyro = () => {
    setGyroListening(true);
    const handler = (ev: DeviceOrientationEvent) => {
      if (typeof ev.beta === 'number') setGyroTilt(Math.round(Math.abs(ev.beta)));
      if (typeof ev.alpha === 'number') setGyroHeading(Math.round(ev.alpha));
    };
    window.addEventListener('deviceorientation', handler);
  };

  // 4. BEE Star Label Lookup/Parser (#62)
  const [beeCategory, setBeeCategory] = useState<'AC 1.5T' | 'Frost-Free Fridge' | 'Ceiling Fan' | 'Storage Geyser'>('AC 1.5T');
  const [beeStars, setBeeStars] = useState<1 | 2 | 3 | 4 | 5>(5);
  const beeBenchmark = useMemo(() => {
    const table: Record<string, Record<number, { annualKwh: number; metric: string }>> = {
      'AC 1.5T': {
        1: { annualKwh: 1260, metric: 'ISEER 3.30' },
        2: { annualKwh: 1120, metric: 'ISEER 3.55' },
        3: { annualKwh: 960, metric: 'ISEER 3.85' },
        4: { annualKwh: 850, metric: 'ISEER 4.40' },
        5: { annualKwh: 740, metric: 'ISEER 5.05+' },
      },
      'Frost-Free Fridge': {
        1: { annualKwh: 320, metric: '280L Class' },
        2: { annualKwh: 265, metric: '280L Class' },
        3: { annualKwh: 225, metric: '280L Class' },
        4: { annualKwh: 190, metric: '280L Class' },
        5: { annualKwh: 162, metric: '280L Inverter' },
      },
      'Ceiling Fan': {
        1: { annualKwh: 155, metric: '75W Induction' },
        2: { annualKwh: 125, metric: '60W Motor' },
        3: { annualKwh: 105, metric: '52W Motor' },
        4: { annualKwh: 82, metric: '40W Motor' },
        5: { annualKwh: 58, metric: '28W BLDC' },
      },
      'Storage Geyser': {
        1: { annualKwh: 680, metric: '15L Class' },
        2: { annualKwh: 610, metric: '15L Class' },
        3: { annualKwh: 540, metric: '15L Class' },
        4: { annualKwh: 470, metric: '15L Class' },
        5: { annualKwh: 410, metric: '15L High Insulation' },
      },
    };
    const sel = table[beeCategory][beeStars];
    const base1Star = table[beeCategory][1].annualKwh;
    const annualSavedRs = Math.round((base1Star - sel.annualKwh) * 7.5);
    return { ...sel, annualSavedRs };
  }, [beeCategory, beeStars]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Visual Engineering & Browser Sensor Diagnostics Lab
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'प्रो-लैब: सर्किट सिम्युलेटर व सेंसर टूल्स' : 'Pro Lab: Circuit MCB Simulator & Sensor Diagnostics'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          {lang === 'hi'
            ? 'लाइव होम MCB/RCCB ट्रिप सिम्युलेटर, ग्रिड वोल्टेज स्ट्रेस टेस्ट, कैमरा/माइक/जायरो सेंसर और BEE स्टार लेबल जांच।'
            : 'Interactive home circuit & MCB/RCCB trip tester, grid voltage stress tester, browser camera/mic/gyroscope diagnostics, and BEE Star evaluator.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'circuit', icon: Power, en: '2D Circuit & MCB Trip', hi: 'MCB / RCCB सिम्युलेटर' },
          { id: 'voltage', icon: Zap, en: 'Voltage & Hz Stress Test', hi: 'वोल्टेज स्ट्रेस टेस्ट' },
          { id: 'sensors', icon: Camera, en: 'Camera / Mic / Gyro Lab', hi: 'सेंसर डायग्नोस्टिक्स' },
          { id: 'bee', icon: Award, en: 'BEE Star Label Evaluator', hi: 'BEE स्टार लेबल जांच' },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as 'circuit' | 'voltage' | 'sensors' | 'bee')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                activeTab === tab.id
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

      {activeTab === 'circuit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'घर के उपकरण चालू/बंद करें (230V AC)' : 'Toggle Room Appliances (230V AC)'}
            </h2>
            <div className="space-y-2.5">
              {circuits.map((c) => (
                <label
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 cursor-pointer text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{c.name}</p>
                    <p className="text-slate-500 font-mono">
                      {c.watts} W · {c.circuit}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={c.on}
                    onChange={() =>
                      setCircuits((prev) => prev.map((it) => (it.id === c.id ? { ...it, on: !it.on } : it)))
                    }
                    className="h-4 w-4 rounded"
                  />
                </label>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>Simulate Earth Leakage Current (RCCB Test)</span>
                <span className="font-mono font-bold">{earthLeakMa} mA</span>
              </div>
              <input
                type="range"
                min={0}
                max={45}
                value={earthLeakMa}
                onChange={(e) => setEarthLeakMa(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div
              className={`rounded-2xl border p-5 flex items-center justify-between ${
                circuitAnalysis.rccbTripped
                  ? 'border-red-400 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200'
                  : 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              <div>
                <p className="text-xs font-mono">MAIN 30mA RCCB BREAKER</p>
                <p className="font-display text-lg font-bold">
                  {circuitAnalysis.rccbTripped ? 'TRIPPED — EARTH FAULT DETECTED' : 'ARMED & PROTECTED'}
                </p>
              </div>
              <p className="font-mono text-xl font-bold tabular-nums">{circuitAnalysis.totalWatts} W</p>
            </div>

            {circuitAnalysis.groups.map((g) => (
              <div
                key={g.name}
                className={`rounded-2xl border p-5 space-y-2 ${
                  g.tripped
                    ? 'border-red-400 dark:border-red-800 bg-red-50 dark:bg-red-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-semibold text-sm">{g.name}</span>
                  <span className={`font-mono text-xs font-bold ${g.tripped ? 'text-red-600' : 'text-emerald-600'}`}>
                    {g.tripped ? 'MCB TRIPPED (OVERLOAD)' : 'NORMAL'}
                  </span>
                </div>
                <p className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  Active Load: {g.watts} W · Current: {g.amps.toFixed(1)} A / {g.limitA} A Limit
                </p>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${g.tripped ? 'bg-red-600' : 'bg-sky-600'}`}
                    style={{ width: `${Math.min(100, (g.amps / g.limitA) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'voltage' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-6">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'ग्रिड वोल्टेज और फ्रीक्वेंसी स्ट्रेस सिम्युलेटर' : 'Grid Voltage & 50Hz Frequency Stress Tester'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <label className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Supply Voltage (V AC)</span>
                <span className="font-mono text-base font-bold">{gridVolts} V</span>
              </div>
              <input
                type="range"
                min={150}
                max={275}
                value={gridVolts}
                onChange={(e) => setGridVolts(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Grid Frequency (Hz)</span>
                <span className="font-mono text-base font-bold">{gridHz.toFixed(2)} Hz</span>
              </div>
              <input
                type="range"
                min={48.5}
                max={51.5}
                step={0.05}
                value={gridHz}
                onChange={(e) => setGridHz(Number(e.target.value))}
                className="w-full"
              />
            </label>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-2">
            <p className="font-mono text-sm font-bold text-sky-600 dark:text-sky-400">{voltageStatus.level}</p>
            <p className="text-sm text-slate-700 dark:text-slate-300">{voltageStatus.note}</p>
            <p className="text-xs text-slate-500 font-mono">
              1.5T AC Current Estimate at {gridVolts}V: {(1650 / (gridVolts * 0.9)).toFixed(1)} Amps
            </p>
          </div>
        </div>
      )}

      {activeTab === 'sensors' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Camera LED Blink + Lux */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <Camera className="w-4 h-4 text-sky-600" />
              <span>Meter LED Blink & Lux Meter</span>
            </h2>
            <video ref={videoRef} className="w-full aspect-video rounded-xl bg-slate-950 object-cover" muted playsInline />
            <canvas ref={canvasRef} width={64} height={48} className="hidden" />
            <button
              type="button"
              onClick={startCameraSensor}
              className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {camActive ? 'Camera Sensor Running' : 'Start Camera LED & Lux Sensor'}
            </button>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 text-xs space-y-1 font-mono">
              <p>Frame Brightness (Lux Proxy): ~{Math.round(lumaValue * 2.4)} lux</p>
              <p>LED Pulse Load (3200 Imp): {blinkDetectedWatts ? `${blinkDetectedWatts} W` : 'Waiting for flash...'}</p>
            </div>
            {camError && <p className="text-xs text-amber-600">{camError}</p>}
          </div>

          {/* Web Audio 50Hz Hum Analyzer */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <Mic className="w-4 h-4 text-sky-600" />
              <span>50Hz Transformer Hum FFT</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Analyzes microphone 50Hz spectrum amplitude near inverters, stabilizers, or distribution transformers.
            </p>
            <button
              type="button"
              onClick={startMicHumAnalyzer}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 py-2 text-xs font-semibold cursor-pointer"
            >
              {micActive ? '50Hz FFT Active' : 'Start Microphone 50Hz Analyzer'}
            </button>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 text-xs font-mono space-y-1">
              <p>50 Hz Band Level: {hum50HzDb} dB</p>
              <p className="text-slate-500">Normal quiet ambient ~ -45 to -70 dB; loud hum &gt; -25 dB.</p>
            </div>
          </div>

          {/* Gyroscope Solar Tilt Finder */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <Compass className="w-4 h-4 text-sky-600" />
              <span>Solar Tilt & Compass Finder</span>
            </h2>
            <button
              type="button"
              onClick={enableGyro}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 py-2 text-xs font-semibold cursor-pointer"
            >
              {gyroListening ? 'Gyroscope Active' : 'Read Phone Gyroscope Tilt'}
            </button>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-500">Manual / Live Tilt Angle: {gyroTilt}°</span>
              <input
                type="range"
                min={0}
                max={60}
                value={gyroTilt}
                onChange={(e) => setGyroTilt(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 text-xs font-mono space-y-1">
              <p>Compass Azimuth: {gyroHeading}° (180° = True South)</p>
              <p className="text-emerald-600 dark:text-emerald-400">
                India Optimal Range: 18°–28° South-facing
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bee' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sun className="w-5 h-5 text-sky-600" />
            <span>{lang === 'hi' ? 'BEE एनर्जी स्टार लेबल मूल्यांकन' : 'BEE Star Label Benchmark Evaluator'}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="space-y-1">
              <span className="text-slate-500">Appliance Category</span>
              <select
                value={beeCategory}
                onChange={(e) => setBeeCategory(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              >
                <option value="AC 1.5T">Split Air Conditioner (1.5 Ton)</option>
                <option value="Frost-Free Fridge">Frost-Free Refrigerator (280L)</option>
                <option value="Ceiling Fan">Ceiling Fan (1200mm)</option>
                <option value="Storage Geyser">Storage Water Heater (15L)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-500">BEE Star Rating</span>
              <div className="grid grid-cols-5 gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setBeeStars(s)}
                    className={`py-2 rounded-lg font-mono font-bold cursor-pointer ${
                      beeStars === s
                        ? 'bg-sky-600 text-white'
                        : 'border border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {s}★
                  </button>
                ))}
              </div>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500">Typical Standard Metric</p>
              <p className="font-mono text-lg font-bold">{beeBenchmark.metric}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Est. Annual Consumption</p>
              <p className="font-mono text-lg font-bold">{beeBenchmark.annualKwh} kWh/yr</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Savings vs 1-Star Model</p>
              <p className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                ₹{beeBenchmark.annualSavedRs.toLocaleString('en-IN')}/yr
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2 text-xs text-slate-500">
            <Cpu className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
            <span>Compare official BEE label kWh/year printed on the yellow-blue label before purchase.</span>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          Sensor diagnostics depend on browser/device hardware permissions and ambient lighting; use them as practical estimates alongside a licensed electrician for physical panel work.
        </p>
      </div>
    </div>
  );
};
