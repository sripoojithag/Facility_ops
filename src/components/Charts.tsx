import React, { useState } from 'react';
import type { EnergyForecastPoint, EnergyUsageRecord } from '../shared/types.ts';

export function EnergyTelemetryChart({ series }: { series: EnergyUsageRecord[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (series.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        No utility meter telemetry loaded for this facility.
      </div>
    );
  }

  const width = 760;
  const height = 250;
  const padLeft = 54;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allVals = series.flatMap((d) => [d.electricity_usage, d.predicted_usage]);
  const minVal = Math.max(0, Math.floor(Math.min(...allVals) * 0.85));
  const maxVal = Math.ceil(Math.max(...allVals) * 1.1);
  const range = Math.max(1, maxVal - minVal);

  const xAt = (idx: number) =>
    padLeft + (series.length <= 1 ? 0 : (idx / (series.length - 1)) * plotW);
  const yAt = (val: number) => padTop + plotH - ((val - minVal) / range) * plotH;

  const actualPoints = series.map((d, i) => `${xAt(i)},${yAt(d.electricity_usage)}`).join(' ');
  const predictedPoints = series.map((d, i) => `${xAt(i)},${yAt(d.predicted_usage)}`).join(' ');

  const areaPath = [
    `M ${xAt(0)},${padTop + plotH}`,
    ...series.map((d, i) => `L ${xAt(i)},${yAt(d.electricity_usage)}`),
    `L ${xAt(series.length - 1)},${padTop + plotH}`,
    'Z',
  ].join(' ');

  const yTicks = [0, 0.33, 0.66, 1].map((t) => Math.round(minVal + t * range));
  const activePoint = hoveredIdx !== null ? series[hoveredIdx] : series[series.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-0.5 bg-sky-600 dark:bg-sky-400 inline-block" />
            Actual Load (kWh)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-0.5 border-t border-dashed border-slate-400 inline-block" />
            ASHRAE Baseline
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-xs bg-red-600 inline-block" />
            Z-Score Anomaly
          </span>
        </div>
        {activePoint && (
          <div className="font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">
            {activePoint.hour_label} · Actual {activePoint.electricity_usage} kWh · Pred{' '}
            {activePoint.predicted_usage} kWh · COP {activePoint.hvac_efficiency_cop} ·{' '}
            {activePoint.outdoor_temp_c}°C
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[540px] select-none"
          role="img"
          aria-label="24-hour energy load versus ASHRAE predicted baseline"
        >
          <defs>
            <linearGradient id="energyAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => {
            const y = yAt(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#energyAreaGrad)" />

          <polyline
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            points={predictedPoints}
          />

          <polyline fill="none" stroke="#0284c7" strokeWidth="2.2" points={actualPoints} />

          {hoveredIdx !== null && (
            <line
              x1={xAt(hoveredIdx)}
              y1={padTop}
              x2={xAt(hoveredIdx)}
              y2={padTop + plotH}
              className="stroke-slate-400 dark:stroke-slate-600"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
          )}

          {series.map((d, i) => {
            const cx = xAt(i);
            const cy = yAt(d.electricity_usage);
            const showLabel = i % 4 === 0 || i === series.length - 1;
            const anom = Boolean(d.is_anomaly);
            return (
              <g key={d.energy_id}>
                {showLabel && (
                  <text
                    x={cx}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                  >
                    {d.hour_label}
                  </text>
                )}

                {anom && <rect x={cx - 4} y={cy - 4} width={8} height={8} rx={1.5} fill="#dc2626" />}

                {hoveredIdx === i && !anom && <circle cx={cx} cy={cy} r={4} fill="#0284c7" />}

                <rect
                  x={cx - plotW / Math.max(series.length * 2, 2)}
                  y={padTop}
                  width={plotW / Math.max(series.length, 1)}
                  height={plotH}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function EnergyForecastBandChart({ forecast }: { forecast: EnergyForecastPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (forecast.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        No demand forecast data available.
      </div>
    );
  }

  const width = 760;
  const height = 220;
  const padLeft = 54;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 32;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allVals = forecast.flatMap((d) => [d.lower_band_kwh, d.upper_band_kwh]);
  const minVal = Math.max(0, Math.floor(Math.min(...allVals) * 0.9));
  const maxVal = Math.ceil(Math.max(...allVals) * 1.08);
  const range = Math.max(1, maxVal - minVal);

  const xAt = (idx: number) =>
    padLeft + (forecast.length <= 1 ? 0 : (idx / (forecast.length - 1)) * plotW);
  const yAt = (val: number) => padTop + plotH - ((val - minVal) / range) * plotH;

  const bandPath = [
    `M ${xAt(0)},${yAt(forecast[0].upper_band_kwh)}`,
    ...forecast.map((d, i) => `L ${xAt(i)},${yAt(d.upper_band_kwh)}`),
    ...[...forecast].reverse().map((d, i) => `L ${xAt(forecast.length - 1 - i)},${yAt(d.lower_band_kwh)}`),
    'Z',
  ].join(' ');

  const meanPoints = forecast.map((d, i) => `${xAt(i)},${yAt(d.forecast_kwh)}`).join(' ');
  const yTicks = [0, 0.5, 1].map((t) => Math.round(minVal + t * range));
  const active = hoveredIdx !== null ? forecast[hoveredIdx] : forecast[forecast.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-0.5 bg-emerald-600 dark:bg-emerald-400 inline-block" />
            Next-24h Forecast (kWh)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-2.5 bg-emerald-500/20 border border-emerald-500/40 inline-block" />
            90% Confidence Band
          </span>
        </div>
        {active && (
          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
            {active.hour_label} · Forecast {active.forecast_kwh} kWh ({active.lower_band_kwh}–
            {active.upper_band_kwh} kWh) · {active.expected_temp_c}°C
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[540px] select-none">
          {yTicks.map((tick) => {
            const y = yAt(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          <path d={bandPath} fill="rgba(16, 185, 129, 0.14)" />
          <polyline fill="none" stroke="#059669" strokeWidth="2" points={meanPoints} />

          {forecast.map((d, i) => {
            const cx = xAt(i);
            const showLabel = i % 4 === 0 || i === forecast.length - 1;
            return (
              <g key={d.hour_label}>
                {showLabel && (
                  <text
                    x={cx}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                  >
                    {d.hour_label}
                  </text>
                )}
                {hoveredIdx === i && (
                  <circle cx={cx} cy={yAt(d.forecast_kwh)} r={4} fill="#059669" />
                )}
                <rect
                  x={cx - plotW / Math.max(forecast.length * 2, 2)}
                  y={padTop}
                  width={plotW / Math.max(forecast.length, 1)}
                  height={plotH}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}


export function EquipmentHealthDistributionBar({
  distribution,
}: {
  distribution: Array<{ label: string; count: number; pct: number; color: string }>;
}) {
  return (
    <div className="space-y-3">
      <div className="h-4 w-full flex rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        {distribution.map((tier) => (
          <div
            key={tier.label}
            style={{ width: `${Math.max(tier.pct, tier.count > 0 ? 3 : 0)}%`, backgroundColor: tier.color }}
            className="h-full transition-all duration-300"
            title={`${tier.label}: ${tier.count} assets (${tier.pct}%)`}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {distribution.map((tier) => (
          <div key={tier.label} className="flex items-center gap-2 text-xs">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: tier.color }}
            />
            <span className="text-slate-600 dark:text-slate-400 truncate">{tier.label.split(' ')[0]}:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 ml-auto">
              {tier.pct}% ({tier.count})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AssetTelemetryChart({
  telemetry,
}: {
  telemetry: Array<{
    timestamp: string;
    vibration_rms: number;
    temperature_c: number;
    rotational_speed_rpm: number;
    torque_nm: number;
    health_score: number;
    is_anomaly: number | boolean;
  }>;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (telemetry.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
        No sensor telemetry history available.
      </div>
    );
  }

  const width = 640;
  const height = 200;
  const padLeft = 45;
  const padRight = 45;
  const padTop = 15;
  const padBottom = 25;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVib = Math.max(9.0, Math.ceil(Math.max(...telemetry.map((t) => t.vibration_rms)) * 1.15));
  const maxTemp = Math.max(100.0, Math.ceil(Math.max(...telemetry.map((t) => t.temperature_c)) * 1.15));

  const xAt = (idx: number) =>
    padLeft + (telemetry.length <= 1 ? 0 : (idx / (telemetry.length - 1)) * plotW);
  const yVib = (v: number) => padTop + plotH - (v / maxVib) * plotH;
  const yTemp = (tc: number) => padTop + plotH - (tc / maxTemp) * plotH;

  const vibPoints = telemetry.map((d, i) => `${xAt(i)},${yVib(d.vibration_rms)}`).join(' ');
  const tempPoints = telemetry.map((d, i) => `${xAt(i)},${yTemp(d.temperature_c)}`).join(' ');

  const active = hoveredIdx !== null ? telemetry[hoveredIdx] : telemetry[telemetry.length - 1];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-indigo-500 inline-block" />
            Vibration (mm/s RMS)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-amber-500 inline-block" />
            Operating Temp (°C)
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-500">
            <span className="w-2.5 border-t border-dashed border-rose-500 inline-block" />
            ISO 10816 Limit (4.5)
          </span>
        </div>
        {active && (
          <div className="font-mono text-[11px] text-slate-800 dark:text-slate-200">
            {active.timestamp.slice(11, 16)} UTC · Vib: {active.vibration_rms} mm/s · Temp: {active.temperature_c}°C · Health: {active.health_score}%
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[480px] select-none">
          {/* ISO threshold line at 4.5 mm/s */}
          <line
            x1={padLeft}
            y1={yVib(4.5)}
            x2={width - padRight}
            y2={yVib(4.5)}
            stroke="#f43f5e"
            strokeWidth="1"
            strokeDasharray="4 3"
          />

          <polyline fill="none" stroke="#6366f1" strokeWidth="2" points={vibPoints} />
          <polyline fill="none" stroke="#f59e0b" strokeWidth="2" points={tempPoints} />

          {/* Points & Interactive Tooltips */}
          {telemetry.map((d, i) => {
            const cx = xAt(i);
            const isAnom = Boolean(d.is_anomaly);
            return (
              <g key={d.timestamp || i}>
                {isAnom && (
                  <circle cx={cx} cy={yVib(d.vibration_rms)} r={4.5} fill="#ef4444" stroke="#fff" strokeWidth="1" />
                )}
                {hoveredIdx === i && (
                  <circle cx={cx} cy={yVib(d.vibration_rms)} r={3.5} fill="#6366f1" />
                )}
                <rect
                  x={cx - plotW / Math.max(telemetry.length * 2, 2)}
                  y={padTop}
                  width={plotW / Math.max(telemetry.length, 1)}
                  height={plotH}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
