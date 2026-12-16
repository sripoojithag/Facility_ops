import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Users,
} from 'lucide-react';
import type { OccupancyModuleSnapshot } from '../../shared/types.ts';

interface Props {
  snapshot: OccupancyModuleSnapshot;
  onChangeOccupancy: (zoneId: string, delta: number) => Promise<void>;
}

export function OccupancyDashboardView({ snapshot, onChangeOccupancy }: Props) {
  const { kpis, zones, forecast, insights, facility } = snapshot;
  const maxForecast = Math.max(1, ...forecast.map((point) => point.predicted_occupancy));
  const floors = [...new Set(zones.map((zone) => zone.floor_label))];

  const utilizationColor = (utilization: number) => {
    if (utilization >= 85) return 'bg-rose-500';
    if (utilization >= 65) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Milestone 3 · Occupancy Agent
          </div>
          <h2 className="text-lg font-bold">Space Utilization &amp; Occupancy Intelligence</h2>
          <p className="text-xs text-slate-300">
            Zone-level capacity monitoring and 12-hour seasonal forecasts for {facility.facility_name}.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-emerald-100">
          <Building2 className="w-4 h-4" />
          {kpis.zones_monitored} zones monitored
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'People in facility',
            value: kpis.current_occupancy.toLocaleString(),
            suffix: `of ${kpis.total_capacity.toLocaleString()} capacity`,
            icon: <Users className="w-4 h-4 text-sky-500" />,
          },
          {
            label: 'Space utilization',
            value: `${kpis.utilization_pct}%`,
            suffix: 'current facility-wide occupancy',
            icon: <ArrowUpRight className="w-4 h-4 text-indigo-500" />,
          },
          {
            label: 'Overcrowded zones',
            value: String(kpis.overcrowded_zones),
            suffix: 'at or above 85% capacity',
            icon: <AlertTriangle className="w-4 h-4 text-rose-500" />,
          },
          {
            label: 'Forecast backtest',
            value: `${kpis.forecast_accuracy_pct}%`,
            suffix: 'historical seasonal baseline accuracy',
            icon: <Building2 className="w-4 h-4 text-emerald-500" />,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2"
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              {item.label}
              {item.icon}
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">{item.value}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.suffix}</div>
          </div>
        ))}
      </div>

      <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Live Zone Occupancy Heatmap</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Utilization bands: green &lt;65%, amber 65–84%, red ≥85%. Use the controls to simulate a sensor count update.
            </p>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Occupancy / zone capacity</div>
        </div>
        <div className="space-y-5">
          {floors.map((floor) => (
            <div key={floor} className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Floor {floor.replace(/^L/i, '')}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {zones.filter((zone) => zone.floor_label === floor).map((zone) => (
                  <div
                    key={zone.zone_id}
                    className={`p-3 rounded-lg border ${
                      zone.status === 'Overcrowded'
                        ? 'border-rose-300 bg-rose-50/60 dark:border-rose-900 dark:bg-rose-950/20'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{zone.zone_name}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{zone.zone_type}</div>
                      </div>
                      <span className={`text-[10px] font-semibold ${zone.utilization_pct >= 85 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}`}>
                        {zone.utilization_pct}%
                      </span>
                    </div>
                    <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${utilizationColor(zone.utilization_pct)}`}
                        style={{ width: `${Math.min(zone.utilization_pct, 100)}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                      <span>{zone.occupancy} people · {zone.status}</span>
                      <span>Capacity {zone.capacity}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        aria-label={`Decrease ${zone.zone_name} occupancy`}
                        disabled={zone.occupancy === 0}
                        onClick={() => void onChangeOccupancy(zone.zone_id, -1)}
                        className="w-7 h-7 rounded border border-slate-300 dark:border-slate-700 text-sm disabled:opacity-40 hover:bg-white dark:hover:bg-slate-800"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        aria-label={`Increase ${zone.zone_name} occupancy`}
                        disabled={zone.occupancy >= zone.capacity}
                        onClick={() => void onChangeOccupancy(zone.zone_id, 1)}
                        className="w-7 h-7 rounded border border-slate-300 dark:border-slate-700 text-sm disabled:opacity-40 hover:bg-white dark:hover:bg-slate-800"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="xl:col-span-2 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Next 12 Hours · Occupancy Forecast</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{snapshot.module.forecast_method}</p>
          </div>
          <div className="flex items-end gap-2 h-44 pt-3">
            {forecast.map((point) => (
              <div key={point.timestamp} className="flex-1 h-full flex flex-col items-center justify-end gap-1 min-w-0">
                <span className="text-[9px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {point.predicted_occupancy}
                </span>
                <div
                  className="w-full max-w-8 rounded-t bg-gradient-to-t from-emerald-600 to-teal-400 min-h-1"
                  style={{ height: `${Math.max(3, (point.predicted_occupancy / maxForecast) * 100)}%` }}
                  title={`${point.hour_label}: ${point.predicted_occupancy} people`}
                />
                <span className="text-[9px] text-slate-400 -rotate-45 origin-top-left mt-2">
                  {point.hour_label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Agent Insights</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Operational signals from zone capacity and demand trends.</p>
          </div>
          {insights.map((insight) => (
            <div
              key={insight.title}
              className={`p-3 rounded-lg border text-xs ${
                insight.type === 'warning'
                  ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200'
                  : insight.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                    : 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-200'
              }`}
            >
              <div className="font-semibold">{insight.title}</div>
              <p className="mt-1 opacity-90">{insight.message}</p>
            </div>
          ))}
          <p className="text-[10px] leading-relaxed text-slate-400">
            Forecast accuracy is calculated by replaying the historical hourly baseline against observed readings; it is not a guaranteed future result.
          </p>
        </section>
      </div>
    </div>
  );
}
