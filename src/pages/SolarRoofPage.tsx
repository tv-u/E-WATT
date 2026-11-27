import React, { useMemo, useState } from 'react';
import { Sun, Plus, Trash2, FileDown, AlertTriangle } from 'lucide-react';
import { Language } from '../services/i18n';
import { generateEwattPdf } from '../services/pdfReports';

interface Obstacle {
  id: string;
  label: string;
  xFt: number;
  yFt: number;
  wFt: number;
  hFt: number;
}

export const SolarRoofPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [roofLengthFt, setRoofLengthFt] = useState(32);
  const [roofWidthFt, setRoofWidthFt] = useState(24);
  const [orientation, setOrientation] = useState<'South' | 'East-West' | 'Flat'>('South');
  const [shadeLossPct, setShadeLossPct] = useState(8);
  const [obstacles, setObstacles] = useState<Obstacle[]>([
    { id: 'obs-1', label: 'Water Tank', xFt: 2, yFt: 2, wFt: 6, hFt: 6 },
    { id: 'obs-2', label: 'Stair Mumty', xFt: 22, yFt: 2, wFt: 8, hFt: 8 },
  ]);

  const panelW = 3.8; // ft (with maintenance gap)
  const panelH = 7.6; // ft

  const layout = useMemo(() => {
    const cols = Math.floor(roofLengthFt / panelW);
    const rows = Math.floor(roofWidthFt / panelH);
    const placements: Array<{ x: number; y: number; blocked: boolean }> = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = c * panelW + 0.5;
        const py = r * panelH + 0.5;
        const blocked = obstacles.some(
          (o) =>
            px < o.xFt + o.wFt &&
            px + panelW > o.xFt &&
            py < o.yFt + o.hFt &&
            py + panelH > o.yFt
        );
        placements.push({ x: px, y: py, blocked });
      }
    }

    const activePanels = placements.filter((p) => !p.blocked).length;
    const capacityKw = (activePanels * 540) / 1000;
    const orientFactor = orientation === 'South' ? 1.0 : orientation === 'Flat' ? 0.92 : 0.88;
    const estMonthlyKwh = capacityKw * 122 * orientFactor * (1 - shadeLossPct / 100);

    return { placements, activePanels, capacityKw, estMonthlyKwh };
  }, [roofLengthFt, roofWidthFt, obstacles, orientation, shadeLossPct]);

  const addObstacle = () => {
    setObstacles((prev) => [
      ...prev,
      {
        id: `obs-${Date.now()}`,
        label: 'AC / Skylight',
        xFt: Math.max(0, Math.round(roofLengthFt / 2 - 2)),
        yFt: Math.max(0, Math.round(roofWidthFt / 2 - 2)),
        wFt: 4,
        hFt: 4,
      },
    ]);
  };

  const exportPdf = () => {
    generateEwattPdf({
      filename: 'ewatt-solar-roof-plan.pdf',
      title: 'Preliminary 2D Solar Roof Layout Plan',
      subtitle: `Roof ${roofLengthFt}ft × ${roofWidthFt}ft · ${layout.activePanels} × 540Wp Panels (${layout.capacityKw.toFixed(2)} kWp)`,
      sections: [
        {
          heading: 'Roof & System Parameters',
          lines: [
            `Dimensions: ${roofLengthFt} ft × ${roofWidthFt} ft (${roofLengthFt * roofWidthFt} sq.ft)`,
            `Orientation: ${orientation} · Estimated Shade Factor: ${shadeLossPct}%`,
            `Active Usable Panels: ${layout.activePanels} (540 Wp Monocrystalline)`,
            `Estimated Array Capacity: ${layout.capacityKw.toFixed(2)} kWp`,
            `Estimated Monthly Generation: ~${Math.round(layout.estMonthlyKwh)} kWh/month`,
          ],
        },
        {
          heading: 'Mapped Roof Obstacles',
          lines:
            obstacles.length > 0
              ? obstacles.map((o) => `${o.label}: Position (${o.xFt}ft, ${o.yFt}ft), Size ${o.wFt}ft × ${o.hFt}ft`)
              : ['No obstacles mapped.'],
        },
      ],
      disclaimer:
        'Preliminary planning estimate only — not a certified structural, wind-load, or electrical engineering design. Consult an MNRE-empanelled installer for final site survey.',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 05 · Solar Roof Intelligence
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? '2D सोलर रूफ लेआउट प्लानर' : '2D Solar Roof Layout Planner'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {lang === 'hi'
              ? 'छत की लंबाई-चौड़ाई और पानी की टंकी/ममटी जैसी बाधाएं जोड़कर संभावित सोलर क्षमता का प्रारंभिक लेआउट देखें।'
              : 'Map roof dimensions and obstacles (water tank, mumty, AC units) to estimate usable 540Wp solar panel arrangement.'}
          </p>
        </div>
        <button
          type="button"
          onClick={exportPdf}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <FileDown className="w-4 h-4" />
          <span>{lang === 'hi' ? 'लेआउट PDF डाउनलोड करें' : 'Export Layout PDF'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Length (ft)</span>
              <input
                type="number"
                min={10}
                max={120}
                value={roofLengthFt}
                onChange={(e) => setRoofLengthFt(Math.max(10, Number(e.target.value) || 10))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Width (ft)</span>
              <input
                type="number"
                min={10}
                max={120}
                value={roofWidthFt}
                onChange={(e) => setRoofWidthFt(Math.max(10, Number(e.target.value) || 10))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs text-slate-500">Array Orientation</span>
            <select
              value={orientation}
              onChange={(e) => setOrientation(e.target.value as 'South' | 'East-West' | 'Flat')}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            >
              <option value="South">South Facing (Optimal India Tilt)</option>
              <option value="Flat">Flat Low-Tilt</option>
              <option value="East-West">East-West Split</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs text-slate-500">Shadow Loss Estimate ({shadeLossPct}%)</span>
            <input
              type="range"
              min={0}
              max={40}
              value={shadeLossPct}
              onChange={(e) => setShadeLossPct(Number(e.target.value))}
              className="w-full"
            />
          </label>

          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Roof Obstacles</span>
              <button
                type="button"
                onClick={addObstacle}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Obstacle</span>
              </button>
            </div>
            {obstacles.map((o) => (
              <div key={o.id} className="grid grid-cols-5 gap-1.5 items-center text-xs">
                <input
                  type="text"
                  value={o.label}
                  onChange={(e) =>
                    setObstacles((prev) => prev.map((it) => (it.id === o.id ? { ...it, label: e.target.value } : it)))
                  }
                  className="col-span-2 rounded border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-1"
                />
                <input
                  type="number"
                  value={o.xFt}
                  title="X ft"
                  onChange={(e) =>
                    setObstacles((prev) =>
                      prev.map((it) => (it.id === o.id ? { ...it, xFt: Number(e.target.value) || 0 } : it))
                    )
                  }
                  className="rounded border border-slate-300 dark:border-slate-700 bg-transparent px-1.5 py-1 font-mono"
                />
                <input
                  type="number"
                  value={o.yFt}
                  title="Y ft"
                  onChange={(e) =>
                    setObstacles((prev) =>
                      prev.map((it) => (it.id === o.id ? { ...it, yFt: Number(e.target.value) || 0 } : it))
                    )
                  }
                  className="rounded border border-slate-300 dark:border-slate-700 bg-transparent px-1.5 py-1 font-mono"
                />
                <button
                  type="button"
                  aria-label="Remove obstacle"
                  onClick={() => setObstacles((prev) => prev.filter((it) => it.id !== o.id))}
                  className="p-1.5 text-slate-400 hover:text-red-500 justify-self-end cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 2D Roof Canvas */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 border border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">Usable Panels</p>
              <p className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {layout.activePanels}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 border border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">Est. Capacity</p>
              <p className="font-mono text-xl font-bold text-sky-600 dark:text-sky-400 tabular-nums">
                {layout.capacityKw.toFixed(2)} kWp
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 border border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">Est. Monthly Gen</p>
              <p className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {Math.round(layout.estMonthlyKwh)} kWh
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 border border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">Roof Area</p>
              <p className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {roofLengthFt * roofWidthFt} sq.ft
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4 overflow-x-auto">
            <svg
              viewBox={`0 0 ${roofLengthFt} ${roofWidthFt}`}
              className="w-full max-h-[380px] border border-slate-400 dark:border-slate-700 bg-slate-200/70 dark:bg-slate-900"
              role="img"
              aria-label="2D Solar Roof Layout Diagram"
            >
              {/* Panels */}
              {layout.placements.map((p, idx) =>
                p.blocked ? null : (
                  <rect
                    key={idx}
                    x={p.x}
                    y={p.y}
                    width={panelW - 0.35}
                    height={panelH - 0.35}
                    rx={0.25}
                    fill="#0284c7"
                    fillOpacity={0.85}
                    stroke="#bae6fd"
                    strokeWidth={0.12}
                  />
                )
              )}

              {/* Obstacles */}
              {obstacles.map((o) => (
                <g key={o.id}>
                  <rect
                    x={o.xFt}
                    y={o.yFt}
                    width={o.wFt}
                    height={o.hFt}
                    fill="#d97706"
                    fillOpacity={0.85}
                    stroke="#fef3c7"
                    strokeWidth={0.15}
                  />
                  <text
                    x={o.xFt + o.wFt / 2}
                    y={o.yFt + o.hFt / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#ffffff"
                    fontSize={Math.max(1.1, Math.min(2, o.wFt / 4))}
                  >
                    {o.label}
                  </text>
                </g>
              ))}
            </svg>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-sky-600" /> Blue: 540 Wp Solar Panel ({panelW}×{panelH} ft)
              </span>
              <span>Amber: Roof Obstacle (Tank / Mumty / AC)</span>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              {lang === 'hi'
                ? 'यह प्रारंभिक योजना टूल है, प्रमाणित स्ट्रक्चरल या इलेक्ट्रिकल इंजीनियरिंग डिज़ाइन नहीं।'
                : 'This is a preliminary planning tool, not a certified structural or electrical engineering design.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
