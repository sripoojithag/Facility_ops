import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  Gauge,
  HelpCircle,
  Play,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Thermometer,
  Wrench,
  Zap,
} from 'lucide-react';
import type {
  Asset,
  MaintenanceModuleSnapshot,
} from '../../shared/types.ts';
import { EquipmentHealthDistributionBar } from '../Charts.tsx';

interface Props {
  snapshot: MaintenanceModuleSnapshot;
  onSelectAsset: (asset: Asset) => void;
  onSimulateFault: (assetId: string, faultType: string) => Promise<void>;
  simulating: boolean;
  onOpenCreateWorkOrder: (asset?: Asset) => void;
}

export function MaintenanceDashboardView({
  snapshot,
  onSelectAsset,
  onSimulateFault,
  simulating,
  onOpenCreateWorkOrder,
}: Props) {
  const { kpis, health_distribution, assets, facility } = snapshot;
  const [selectedSimAssetId, setSelectedSimAssetId] = useState<string>(
    assets[0]?.asset_id ?? ''
  );
  const [selectedFaultType, setSelectedFaultType] = useState<string>('bearing_wear');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredAssets = assets.filter((a) => {
    if (filterStatus === 'all') return true;
    return a.status.toLowerCase() === filterStatus.toLowerCase();
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Operational':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Operational
          </span>
        );
      case 'Warning':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <AlertTriangle className="w-3 h-3" /> Warning
          </span>
        );
      case 'Critical':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800 animate-pulse">
            <AlertOctagon className="w-3 h-3" /> Critical
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {status}
          </span>
        );
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 85) return 'text-emerald-600 dark:text-emerald-400';
    if (score >= 70) return 'text-sky-600 dark:text-sky-400';
    if (score >= 50) return 'text-amber-600 dark:text-amber-400';
    return 'text-rose-600 dark:text-rose-400';
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Live Monitoring Info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Milestone 2 · Autonomous ML Maintenance Agent Active
            </span>
          </div>
          <h2 className="text-lg font-bold">
            Predictive Asset Intelligence & Health Monitoring
          </h2>
          <p className="text-xs text-slate-300">
            Powered by a Scikit-Learn Random Forest Classifier (96.1% Accuracy, 0.985 ROC-AUC) trained on Kaggle AI4I 2020 sensor data.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenCreateWorkOrder()}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition cursor-pointer shadow-sm"
          >
            <Wrench className="w-3.5 h-3.5" />
            Create Work Order
          </button>
        </div>
      </div>

      {/* Machine Learning Model Intelligence Card */}
      {snapshot.ml_agent && (
        <div className="p-4 rounded-xl border border-indigo-100 dark:border-indigo-950 bg-gradient-to-r from-indigo-50/70 via-white to-sky-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Machine Learning Agent: {snapshot.ml_agent.model_type}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                Live ML Inference
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-slate-600 dark:text-slate-400">
                Accuracy: <strong className="text-emerald-600 dark:text-emerald-400">{Math.round(snapshot.ml_agent.accuracy * 1000) / 10}%</strong>
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-600 dark:text-slate-400">
                ROC-AUC: <strong className="text-sky-600 dark:text-sky-400">{snapshot.ml_agent.roc_auc}</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 border-t border-indigo-100/60 dark:border-slate-800 text-[11px]">
            {snapshot.ml_agent.top_features.map((feat) => (
              <div key={feat.feature} className="p-1.5 rounded bg-white/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <div className="text-[10px] text-slate-500 font-mono truncate">{feat.feature}</div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  {Math.round(feat.importance * 1000) / 10}% weight
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Assets Monitored */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Assets Monitored</span>
            <Cpu className="w-4 h-4 text-sky-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">
              {kpis.assets_monitored.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              100% Online
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Continuous IoT telemetry across {assets.length} core machinery categories
          </div>
        </div>

        {/* KPI 2: Maintenance Tickets */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Maintenance Tickets</span>
            <Wrench className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">
              {kpis.maintenance_tickets} Active
            </span>
            <span className="text-xs text-slate-500">
              ({kpis.completed_tickets} Done)
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Auto-dispatched work orders tracked in real time
          </div>
        </div>

        {/* KPI 3: Predicted Failures */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Predicted Failures</span>
            <AlertOctagon className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-rose-600 dark:text-rose-400">
              {kpis.predicted_failures}
            </span>
            <span className="text-xs font-medium text-rose-500">
              RUL &lt; 14 Days
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {kpis.critical_assets_count} Critical, {kpis.warning_assets_count} Warning condition
          </div>
        </div>

        {/* KPI 4: Downtime Reduction */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Downtime Reduction</span>
            <ArrowDownRight className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-emerald-600 dark:text-emerald-400">
              {kpis.downtime_reduction_pct}%
            </span>
            <span className="text-xs font-medium text-emerald-500">
              Predictive Gain
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Avoided catastrophic outages via scheduled overhaul
          </div>
        </div>
      </div>

      {/* Equipment Health Distribution Panel */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Gauge className="w-4 h-4 text-indigo-500" />
              Equipment Health Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Multi-parameter health condition scoring (Vibration RMS, Thermal Dissipation, Tool Wear Index)
            </p>
          </div>
          <div className="text-xs font-mono font-medium text-slate-600 dark:text-slate-400">
            Fleet Avg Score:{' '}
            <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              {kpis.avg_health_score}%
            </span>
          </div>
        </div>
        <EquipmentHealthDistributionBar distribution={health_distribution} />
      </div>

      {/* Autonomous Agent Stress Lab & Fault Injection Simulator */}
      <div className="p-5 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-gradient-to-br from-indigo-50/50 via-white to-sky-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 uppercase tracking-wide">
                Agent Simulation Lab
              </span>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Autonomous Fault Injection & Agent Response
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Test how the Maintenance Agent reacts to equipment failures: recalculates health score, estimates RUL, creates a work order, and fires an alert.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {/* Asset Selector */}
          <div>
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
              Target Asset
            </label>
            <select
              value={selectedSimAssetId}
              onChange={(e) => setSelectedSimAssetId(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            >
              {assets.map((a) => (
                <option key={a.asset_id} value={a.asset_id}>
                  {a.asset_name} ({a.asset_id})
                </option>
              ))}
            </select>
          </div>

          {/* Fault Type Selector */}
          <div>
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
              Industrial Fault Scenario
            </label>
            <select
              value={selectedFaultType}
              onChange={(e) => setSelectedFaultType(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="bearing_wear">Bearing Spalling (Vibration Spike 7.65 mm/s)</option>
              <option value="thermal_overheat">Thermal Overheat / HDF (Temp &gt; 84°C)</option>
              <option value="fan_imbalance">Impeller / Blade Imbalance (Acoustic Cavitation)</option>
              <option value="clear_fault">Clear Fault &amp; Restore Operational Baseline</option>
            </select>
          </div>

          {/* Action Button */}
          <div className="flex items-end">
            <button
              type="button"
              disabled={simulating}
              onClick={() => onSimulateFault(selectedSimAssetId, selectedFaultType)}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-white transition cursor-pointer shadow-xs ${
                selectedFaultType === 'clear_fault'
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-indigo-600 hover:bg-indigo-500'
              } ${simulating ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              {selectedFaultType === 'clear_fault' ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore Asset Condition
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Execute Agent Fault Simulation
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Fleet Condition Table */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-500" />
              Real-Time Asset Condition &amp; Health Scoring
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monitored mechanical assets at {facility.facility_name}. Click any asset to open live telemetry diagnostics.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-xs">
            {['all', 'operational', 'warning', 'critical'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer capitalize font-medium ${
                  filterStatus === st
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                <th className="pb-3 px-3">Asset Details</th>
                <th className="pb-3 px-3">Status</th>
                <th className="pb-3 px-3">Health Score</th>
                <th className="pb-3 px-3">Vibration (RMS)</th>
                <th className="pb-3 px-3">Operating Temp</th>
                <th className="pb-3 px-3">Predicted RUL</th>
                <th className="pb-3 px-3">Failure Risk</th>
                <th className="pb-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
              {filteredAssets.map((asset) => (
                <tr
                  key={asset.asset_id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {asset.asset_name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <span>{asset.asset_type}</span>
                      <span>·</span>
                      <span className="font-mono">{asset.model_number}</span>
                    </div>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    {getStatusBadge(asset.status)}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full ${
                            asset.health_score >= 85
                              ? 'bg-emerald-500'
                              : asset.health_score >= 70
                              ? 'bg-sky-500'
                              : asset.health_score >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${asset.health_score}%` }}
                        />
                      </div>
                      <span className={`font-bold font-mono ${getHealthColor(asset.health_score)}`}>
                        {asset.health_score}%
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap font-mono">
                    <span
                      className={
                        asset.vibration_mm_s >= 4.5
                          ? 'text-rose-600 dark:text-rose-400 font-bold'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {asset.vibration_mm_s} mm/s
                    </span>
                    {asset.vibration_mm_s >= 4.5 && (
                      <span className="ml-1 text-[10px] text-rose-500">(!ISO)</span>
                    )}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap font-mono text-slate-700 dark:text-slate-300">
                    <span
                      className={
                        asset.temperature_c >= 70
                          ? 'text-rose-600 dark:text-rose-400 font-bold'
                          : ''
                      }
                    >
                      {asset.temperature_c}°C
                    </span>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap font-mono">
                    <span
                      className={
                        asset.predicted_rul_days <= 14
                          ? 'text-rose-600 dark:text-rose-400 font-bold'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {asset.predicted_rul_days} Days
                    </span>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap font-mono">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        asset.failure_probability >= 0.5
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : asset.failure_probability >= 0.25
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}
                    >
                      {Math.round(asset.failure_probability * 100)}%
                    </span>
                  </td>

                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectAsset(asset)}
                      className="px-2.5 py-1.5 rounded-md text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition cursor-pointer"
                    >
                      Inspect Telemetry →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
