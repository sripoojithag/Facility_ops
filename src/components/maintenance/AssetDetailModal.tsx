import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  Thermometer,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type {
  Asset,
  AssetDetailResponse,
} from '../../shared/types.ts';
import { AssetTelemetryChart } from '../Charts.tsx';

interface Props {
  asset: Asset | null;
  onClose: () => void;
  onOpenCreateWorkOrder: (asset: Asset) => void;
}

export function AssetDetailModal({ asset, onClose, onOpenCreateWorkOrder }: Props) {
  const [detail, setDetail] = useState<AssetDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!asset) return;
    setLoading(true);
    setError(null);
    fetch(`/api/maintenance/asset-detail?assetId=${encodeURIComponent(asset.asset_id)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch asset telemetry');
        return res.json();
      })
      .then((data: AssetDetailResponse) => setDetail(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [asset]);

  if (!asset) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {asset.asset_id}
              </span>
              <span className="text-xs text-slate-500">·</span>
              <span className="text-xs text-slate-500">{asset.location_zone}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
              {asset.asset_name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {asset.asset_type} · Model {asset.model_number} · Installed {asset.installation_date} ·{' '}
              {asset.operating_hours.toLocaleString()} Operating Hours
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCreateWorkOrder(asset);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5" />
              Schedule Service
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading && (
          <div className="py-12 flex justify-center items-center text-sm text-slate-500">
            Streaming multi-sensor telemetry history...
          </div>
        )}

        {error && (
          <div className="p-4 rounded-lg bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 text-xs">
            {error}
          </div>
        )}

        {detail && (
          <div className="space-y-6">
            {/* Quick Diagnostic Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-500 font-medium">Health Condition</div>
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {detail.asset.health_score}%
                </div>
                <div className="text-[10px] text-slate-400">Status: {detail.asset.status}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-500 font-medium">Predicted RUL</div>
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {detail.asset.predicted_rul_days} Days
                </div>
                <div className="text-[10px] text-slate-400">Failure Risk: {Math.round(detail.asset.failure_probability * 100)}%</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-500 font-medium">Vibration (RMS)</div>
                <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
                  {detail.asset.vibration_mm_s} mm/s
                </div>
                <div className="text-[10px] text-slate-400">ISO 10816 Limit: 4.50 mm/s</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-500 font-medium">Operating Temp</div>
                <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
                  {detail.asset.temperature_c}°C
                </div>
                <div className="text-[10px] text-slate-400">Thermal Threshold: 65°C</div>
              </div>
            </div>

            {/* Time-Series Telemetry Chart */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                    24-Hour Telemetry &amp; Degradation Profile
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Dual-sensor monitoring (ISO Vibration vs Thermal Rise) with AI4I feature correlations.
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                  Ref: {detail.asset.kaggle_asset_ref}
                </span>
              </div>
              <AssetTelemetryChart telemetry={detail.telemetry} />
            </div>

            {/* Work Orders & Alerts tabs/list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Active & Past Work Orders */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-indigo-500" />
                  Service &amp; Work Orders ({detail.work_orders.length})
                </h4>
                {detail.work_orders.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No historical work orders logged.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {detail.work_orders.map((wo) => (
                      <div
                        key={wo.maintenance_id}
                        className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {wo.issue_type}
                          </span>
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700">
                            {wo.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Technician: {wo.technician} · Est: ${wo.estimated_cost_usd}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Maintenance Alerts */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <AlertOctagon className="w-3.5 h-3.5 text-rose-500" />
                  Condition Alerts ({detail.alerts.length})
                </h4>
                {detail.alerts.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Zero critical alerts logged.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {detail.alerts.map((al) => (
                      <div
                        key={al.alert_id}
                        className="p-2.5 rounded-lg border border-rose-100 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-950/20 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-rose-700 dark:text-rose-300">
                            {al.alert_type}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {al.created_at.slice(0, 10)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          {al.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
