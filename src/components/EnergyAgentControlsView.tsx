import React, { useState } from 'react';
import { Check, Sliders, Zap } from 'lucide-react';
import type { EnergyModuleSnapshot, EnergyRecommendation } from '../shared/types.ts';
import { EnergyForecastBandChart } from './Charts.tsx';

interface EnergyAgentControlsViewProps {
  snapshot: EnergyModuleSnapshot;
  onUpdateControls: (lightingSetback: boolean, hvacDeadbandC: number) => Promise<void>;
  onApplyRecommendation: (rec: EnergyRecommendation) => Promise<void>;
}

export function EnergyAgentControlsView({
  snapshot,
  onUpdateControls,
  onApplyRecommendation,
}: EnergyAgentControlsViewProps) {
  const { facility, kpis, forecast_24h, recommendations } = snapshot;

  const [deadband, setDeadband] = useState<number>(facility.hvac_deadband_c);
  const [setback, setSetback] = useState<boolean>(facility.lighting_setback_active);
  const [savingControls, setSavingControls] = useState(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const handleApplyControls = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingControls(true);
    try {
      await onUpdateControls(setback, deadband);
    } finally {
      setSavingControls(false);
    }
  };

  const handleApplyRec = async (rec: EnergyRecommendation) => {
    setApplyingId(rec.id);
    try {
      await onApplyRecommendation(rec);
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Python Energy Agent Controls + HVAC/Lighting Optimization */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              HVAC & Lighting Schedule Controls
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Adjust building setpoints; Python recalculates COP, load curve, and CO2 impact
            </p>
          </div>

          <form onSubmit={handleApplyControls} className="space-y-4">
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Night Lighting Setback (20:00–06:00)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Dims unoccupied floor grids to 22% baseline
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={setback}
                onClick={() => setSetback((prev) => !prev)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer shrink-0 ${
                  setback
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {setback ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="deadband-range"
                  className="font-medium text-slate-800 dark:text-slate-200"
                >
                  Chilled-Water Thermal Deadband
                </label>
                <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
                  {deadband.toFixed(1)}°C
                </span>
              </div>
              <input
                id="deadband-range"
                type="range"
                min={1.0}
                max={3.5}
                step={0.1}
                value={deadband}
                onChange={(e) => setDeadband(parseFloat(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>1.0°C (Tight)</span>
                <span>2.2°C (Balanced)</span>
                <span>3.5°C (Max Eco)</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingControls}
              className="w-full px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {savingControls ? 'Recalculating in Python...' : 'Apply Schedule & Setpoints'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
            <div>
              <div className="text-slate-500 dark:text-slate-400 font-sans">Avg HVAC COP</div>
              <div className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                {kpis.avg_hvac_cop}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400 font-sans">Efficiency Score</div>
              <div className="mt-0.5 text-base font-semibold text-emerald-700 dark:text-emerald-400">
                {kpis.efficiency_score_pct}%
              </div>
            </div>
          </div>
        </section>

        {/* Energy-Saving Recommendations */}
        <section className="xl:col-span-2 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Zap className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                Energy Agent Recommendations (Algorithmic · No API Keys)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Generated directly by Python statistical rules from residual Z-scores, COP trends, and off-peak lighting load
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {recommendations.length} active actions
            </span>
          </div>

          {recommendations.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              All energy efficiency thresholds are currently optimal for this facility.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {rec.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`capitalize font-medium ${
                          rec.priority === 'critical'
                            ? 'text-red-600 dark:text-red-400'
                            : rec.priority === 'high'
                              ? 'text-amber-600 dark:text-amber-400'
                              : ''
                        }`}
                      >
                        {rec.priority} priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        -{rec.estimated_kwh_saved} kWh · ${rec.estimated_usd_saved.toFixed(2)} · -
                        {rec.carbon_kg_saved} kg CO2
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {rec.title}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{rec.rationale}</p>
                  </div>

                  <button
                    type="button"
                    disabled={rec.applied || applyingId === rec.id}
                    onClick={() => handleApplyRec(rec)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                      rec.applied
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-sky-600 hover:bg-sky-700 text-white'
                    }`}
                  >
                    {rec.applied ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Applied
                      </span>
                    ) : applyingId === rec.id ? (
                      'Applying...'
                    ) : (
                      'Apply Optimization'
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 24-Hour Demand Forecast */}
      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            24-Hour Future Energy Demand Forecast
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Diurnal harmonic projection calibrated with recent 6-hour facility load drift
          </p>
        </div>
        <EnergyForecastBandChart forecast={forecast_24h} />
      </section>
    </div>
  );
}
