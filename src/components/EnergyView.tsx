import React, { useState } from 'react';
import { Sliders } from 'lucide-react';
import type { EnergyModuleSnapshot, EnergyScenarioId } from '../shared/types.ts';
import { EnergyTelemetryChart } from './Charts.tsx';

interface EnergyViewProps {
  snapshot: EnergyModuleSnapshot;
  simulating: boolean;
  onSimulateScenario: (scenario: EnergyScenarioId) => Promise<void>;
  onNavigateAgent: () => void;
}

const SCENARIOS: Array<{ id: EnergyScenarioId; label: string; description: string }> = [
  { id: 'baseline', label: 'Baseline ASHRAE', description: 'Normal diurnal load + evening drift' },
  { id: 'heatwave_peak', label: 'Heatwave Peak', description: '+9.4°C ambient spike & cooling surge' },
  { id: 'lighting_waste', label: 'After-Hours Lighting', description: 'Unoccupied floors at 92% lux load' },
  { id: 'hvac_degradation', label: 'HVAC COP Drop', description: 'Chiller COP degrades by -1.22' },
];

export function EnergyView({
  snapshot,
  simulating,
  onSimulateScenario,
  onNavigateAgent,
}: EnergyViewProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'anomalies'>('all');
  const { facility, kpis, energy_series, energy_distribution } = snapshot;

  const displayedRows =
    filterMode === 'anomalies'
      ? energy_series.filter((r) => Boolean(r.is_anomaly))
      : energy_series;

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Energy (24h)</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {kpis.total_energy_mwh}
            </span>
            <span className="text-sm font-mono text-slate-500 dark:text-slate-400">MWh</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Water {kpis.total_water_kgal} kgal · Chilled {kpis.total_chilled_water_mwh} MWh
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Cost Savings (24h)</div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            ${kpis.cost_savings_usd.toFixed(2)}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Commercial TOU rate ($0.165/kWh)
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">HVAC Efficiency Score</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {kpis.efficiency_score_pct}%
            </span>
            <span className="text-sm font-mono text-slate-500 dark:text-slate-400">
              COP {kpis.avg_hvac_cop}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Anomaly accuracy {kpis.anomaly_detection_accuracy_pct}% (Target ≥ 85%)
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Carbon Reduction</div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-400">
            {kpis.carbon_reduction_pct}%
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {kpis.anomalies_detected_count} wastage intervals flagged
          </p>
        </div>
      </div>

      {/* Scenario Simulator */}
      <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Energy Disturbance Simulator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Test the Python Energy Agent Z-score detector against real-world ASHRAE load anomalies
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {facility.kaggle_site_ref} · {facility.square_feet.toLocaleString()} sq ft
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SCENARIOS.map((sc) => {
            const active = facility.active_scenario === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                disabled={simulating}
                onClick={() => onSimulateScenario(sc.id)}
                className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/40 dark:border-sky-500'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {sc.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {sc.description}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Chart + Distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Real-Time Utility Meter & Anomaly Detection
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Computed in Python using residual Z-score against ASHRAE diurnal baseline
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateAgent}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Energy Agent
            </button>
          </div>
          <EnergyTelemetryChart series={energy_series} />
        </section>

        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Energy Distribution
            </h2>
            <div className="space-y-3.5">
              {energy_distribution.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {item.kwh.toLocaleString()} kWh ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-sky-600 dark:bg-sky-500"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="font-medium text-slate-900 dark:text-slate-100">
              Active Control State
            </div>
            <div className="flex justify-between font-mono tabular-nums">
              <span>Night Lighting Setback</span>
              <span>{facility.lighting_setback_active ? 'Enabled' : 'Off'}</span>
            </div>
            <div className="flex justify-between font-mono tabular-nums">
              <span>HVAC Deadband</span>
              <span>{facility.hvac_deadband_c.toFixed(1)}°C</span>
            </div>
          </div>
        </section>
      </div>

      {/* Hourly Telemetry Table */}
      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Hourly Utility Meter & IoT Telemetry
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stored in SQLite ENERGY_USAGE table and served by Python 3.10
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              All 24 Hours
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('anomalies')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                filterMode === 'anomalies'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Anomalies Only ({energy_series.filter((e) => Boolean(e.is_anomaly)).length})
            </button>
          </div>
        </div>

        {displayedRows.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Zero energy anomalies remain in the current 24-hour window.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Hour</th>
                  <th className="py-2.5 px-3 font-medium text-right">Electricity (kWh)</th>
                  <th className="py-2.5 px-3 font-medium text-right">Predicted (kWh)</th>
                  <th className="py-2.5 px-3 font-medium text-right">Chilled Water</th>
                  <th className="py-2.5 px-3 font-medium text-right">Water (gal)</th>
                  <th className="py-2.5 px-3 font-medium text-right">HVAC COP</th>
                  <th className="py-2.5 px-3 font-medium text-right">Lighting %</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Z-Score Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono tabular-nums">
                {displayedRows.map((row) => {
                  const anom = Boolean(row.is_anomaly);
                  return (
                    <tr
                      key={row.energy_id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 pr-4 text-slate-900 dark:text-slate-100">
                        {row.hour_label}
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-slate-900 dark:text-slate-100">
                        {row.electricity_usage}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-500 dark:text-slate-400">
                        {row.predicted_usage}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300">
                        {row.chilled_water_usage}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300">
                        {row.water_usage}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300">
                        {row.hvac_efficiency_cop.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300">
                        {row.lighting_load_pct}%
                      </td>
                      <td
                        className={`py-2.5 pl-3 text-right font-semibold ${
                          anom
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {row.anomaly_score.toFixed(2)} {anom ? '· Anomaly' : '· Normal'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
