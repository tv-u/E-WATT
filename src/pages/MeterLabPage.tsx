import React, { useEffect, useState } from 'react';
import { Gauge, Play, RotateCcw, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { Language } from '../services/i18n';
import { getAllRecords, putRecord, deleteRecord, VaultMeterReading } from '../services/vaultDb';

export const MeterLabPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [impPerKwh, setImpPerKwh] = useState(3200);
  const [taps, setTaps] = useState<number[]>([]);
  const [readings, setReadings] = useState<VaultMeterReading[]>([]);
  const [newReading, setNewReading] = useState('');
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    getAllRecords<VaultMeterReading>('meterReadings')
      .then((rows) => setReadings(rows.sort((a, b) => b.date.localeCompare(a.date))))
      .catch(() => {});
  }, []);

  const recordPulse = () => {
    setTaps((prev) => [...prev.slice(-9), performance.now()]);
  };

  let estKw = 0;
  let avgSecPerPulse = 0;
  if (taps.length >= 2) {
    const totalSec = (taps[taps.length - 1] - taps[0]) / 1000;
    const intervals = taps.length - 1;
    avgSecPerPulse = totalSec / intervals;
    if (avgSecPerPulse > 0) {
      estKw = 3600 / (impPerKwh * avgSecPerPulse);
    }
  }

  const addReading = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(newReading);
    if (Number.isNaN(val) || val < 0) return;
    const rec: VaultMeterReading = {
      id: `MR-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      readingKwh: val,
      note: newNote.trim() || 'Routine reading',
    };
    await putRecord('meterReadings', rec);
    setReadings((prev) => [rec, ...prev]);
    setNewReading('');
    setNewNote('');
  };

  const removeReading = async (id: string) => {
    await deleteRecord('meterReadings', id);
    setReadings((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 03 · Smart Meter Laboratory
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'स्मार्ट मीटर प्रयोगशाला व पल्स स्टॉपवॉच' : 'Smart Meter Lab & Pulse Stopwatch'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'hi'
            ? 'अपने डिजिटल मीटर की LED ब्लिंक से तात्कालिक लोड (kW) का अनुमान लगाएं और दैनिक मीटर रीडिंग इतिहास ट्रैक करें।'
            : 'Measure instantaneous household load using your meter LED pulse constant (Imp/kWh) and log daily kWh readings.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Pulse Stopwatch */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Gauge className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <span>{lang === 'hi' ? 'मीटर पल्स स्टॉपवॉच' : 'Meter Pulse Stopwatch'}</span>
            </h2>
            <button
              type="button"
              onClick={() => setTaps([])}
              className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Meter Constant (Imp/kWh printed on meter faceplate)
            </span>
            <select
              value={impPerKwh}
              onChange={(e) => setImpPerKwh(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
            >
              <option value={1600}>1600 Imp/kWh</option>
              <option value={3200}>3200 Imp/kWh (Most common 1-Phase)</option>
              <option value={6400}>6400 Imp/kWh</option>
              <option value={800}>800 Imp/kWh (3-Phase)</option>
            </select>
          </label>

          <button
            type="button"
            onClick={recordPulse}
            className="w-full py-6 rounded-2xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 font-display text-lg font-bold hover:opacity-95 active:scale-[0.99] transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            <span>
              {taps.length === 0
                ? lang === 'hi'
                  ? 'मीटर LED चमकते ही टैप करें'
                  : 'Tap on Every LED Blink'
                : `${lang === 'hi' ? 'पल्स रिकॉर्ड करें' : 'Tap Pulse'} (${taps.length})`}
            </span>
          </button>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">Est. Load</p>
              <p className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {estKw.toFixed(2)} kW
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">Watts</p>
              <p className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {Math.round(estKw * 1000)} W
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">Avg Interval</p>
              <p className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {avgSecPerPulse.toFixed(2)}s
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              {lang === 'hi'
                ? 'मोबाइल स्टॉपवॉच या सेंसर से किया गया अनुमान आधिकारिक DISCOM मीटर परीक्षण (NABH/NABL चेक मीटर) का विकल्प नहीं है।'
                : 'Stopwatch or mobile-camera pulse estimates are informational only and do not substitute for an official DISCOM/NABL-calibrated meter accuracy test.'}
            </p>
          </div>
        </div>

        {/* Meter Reading Tracker */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'मीटर रीडिंग लॉग (IndexedDB)' : 'Meter Reading Tracker (Offline Vault)'}
          </h2>

          <form onSubmit={addReading} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="number"
              step="0.1"
              value={newReading}
              onChange={(e) => setNewReading(e.target.value)}
              placeholder="kWh Reading"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
            />
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Note (e.g. Morning)"
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'hi' ? 'रीडिंग जोड़ें' : 'Log Reading'}</span>
            </button>
          </form>

          {readings.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              {lang === 'hi'
                ? 'अभी कोई मीटर रीडिंग दर्ज नहीं है। ऊपर से अपनी पहली रीडिंग जोड़ें।'
                : 'No meter readings logged yet. Add your current meter kWh reading above.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
              {readings.map((r, idx) => {
                const prev = readings[idx + 1];
                const diff = prev ? r.readingKwh - prev.readingKwh : null;
                return (
                  <div key={r.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <p className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                        {r.readingKwh.toFixed(1)} kWh
                        {diff !== null && (
                          <span className="ml-2 text-xs font-normal text-sky-600 dark:text-sky-400">
                            ({diff >= 0 ? '+' : ''}
                            {diff.toFixed(1)} kWh)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">
                        {r.date} · {r.note}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Delete reading"
                      onClick={() => removeReading(r.id)}
                      className="p-2 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
