import React, { useState } from 'react';
import {
  ArrowDownToLine,
  BadgeDollarSign,
  CheckCircle2,
  Cpu,
  DollarSign,
  PieChart,
  Sparkles,
  TrendingDown,
  Users,
} from 'lucide-react';
import type { CostModuleSnapshot } from '../../shared/types.ts';

interface Props {
  snapshot: CostModuleSnapshot;
  onApplyRecommendation: (recId: string) => Promise<void>;
}

export function CostOptimizationView({ snapshot, onApplyRecommendation }: Props) {
  const { kpis, ml_agent, cost_distribution, recommendations, facility } = snapshot;
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const handleApply = async (recId: string) => {
    setApplyingId(recId);
    try {
      await onApplyRecommendation(recId);
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Milestone 4 · Autonomous Cost Optimization Agent
            </span>
          </div>
          <h2 className="text-lg font-bold">
            Operational Expenditure, Vendor Utilization &amp; ROI Analytics
          </h2>
          <p className="text-xs text-slate-300">
            Powered by {ml_agent.model_type} (R² {ml_agent.r2_score}) monitoring budget compliance and cost-saving opportunities for {facility.facility_name}.
          </p>
        </div>
        <a
          href={`/api/cost/export-csv?facilityId=${encodeURIComponent(facility.facility_id)}`}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition shadow-sm shrink-0"
        >
          <ArrowDownToLine className="w-3.5 h-3.5" />
          Export ROI CSV
        </a>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Cost Reduction Potential</span>
            <TrendingDown className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-display text-emerald-600 dark:text-emerald-400">
            {kpis.cost_reduction_pct}%
          </div>
          <div className="text-[11px] text-slate-500">
            Identified via cross-agent optimization
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Projected Annual ROI</span>
            <BadgeDollarSign className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">
            ${kpis.roi_generated_annual_usd.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500">
            Realized: ${kpis.realized_annual_savings_usd.toLocaleString()}/yr
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Monthly OpEx vs Budget</span>
            <DollarSign className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">
            ${kpis.monthly_opex_usd.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500">
            {kpis.budget_utilization_pct}% of ${kpis.monthly_budget_usd.toLocaleString()} budget
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Vendor Utilization Score</span>
            <Users className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">
            {kpis.avg_vendor_score}/100
          </div>
          <div className="text-[11px] text-slate-500">
            ML OpEx Forecast: ${ml_agent.ml_forecast_monthly_usd.toLocaleString()}/mo
          </div>
        </div>
      </div>

      {/* Cost Distribution & Vendor Performance */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-emerald-500" />
              Cost Distribution &amp; Vendor Compliance
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown across Energy, Maintenance, Security Operations, and Administrative expenditures.
            </p>
          </div>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1">
            <Cpu className="w-3 h-3 text-indigo-500" />
            {ml_agent.spend_anomaly_detected ? 'Spend Anomaly Flagged' : 'IsolationForest: Budget Normal'}
          </span>
        </div>

        <div className="space-y-3">
          {cost_distribution.map((item) => (
            <div
              key={item.report_id}
              className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  {item.category} ({item.pct}%)
                </div>
                <div className="font-mono text-slate-700 dark:text-slate-300">
                  ${item.amount.toLocaleString()} / ${item.budget_limit.toLocaleString()} budget · Vendor: {item.vendor_name} ({item.vendor_score}%)
                </div>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    item.under_budget ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.min(100, item.pct * 2.2)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cost Optimization Recommendations */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            AI Cost-Saving Recommendations &amp; ROI Reports
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Approve recommendations to apply savings to the facility budget and trigger automated CFO notification.
          </p>
        </div>

        <div className="space-y-3">
          {recommendations.map((rec) => (
            <div
              key={rec.rec_id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {rec.title}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Save ${rec.annual_savings_usd.toLocaleString()}/yr
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {rec.roi_pct}% ROI · {rec.payback_months} mo payback
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{rec.rationale}</p>
              </div>

              {rec.applied ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-semibold shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                  Applied to Budget
                </span>
              ) : (
                <button
                  type="button"
                  disabled={applyingId === rec.rec_id}
                  onClick={() => handleApply(rec.rec_id)}
                  className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition cursor-pointer shrink-0 shadow-xs"
                >
                  {applyingId === rec.rec_id ? 'Applying...' : 'Approve & Apply'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
