import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BellRing,
  Bot,
  CheckCircle2,
  Mail,
  MessageSquare,
  Network,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import type { ExecutiveIntelligenceSnapshot } from '../../shared/types.ts';

interface Props {
  snapshot: ExecutiveIntelligenceSnapshot;
  onOrchestrate: () => Promise<void>;
  onTriggerAutomation: (payload: {
    channel: string;
    recipient: string;
    triggerSource: string;
    message: string;
  }) => Promise<void>;
  orchestrating: boolean;
}

export function ExecutiveDashboardView({
  snapshot,
  onOrchestrate,
  onTriggerAutomation,
  orchestrating,
}: Props) {
  const { kpis, agent_matrix, cross_insights, automations, facility } = snapshot;

  const [channel, setChannel] = useState('Microsoft Teams');
  const [recipient, setRecipient] = useState('#facility-ops-alerts');
  const [triggerSource, setTriggerSource] = useState('Intelligence Engine');
  const [message, setMessage] = useState(
    `[${facility.facility_id}] Executive escalation: Review cross-agent energy & maintenance optimization plan.`
  );
  const [sending, setSending] = useState(false);

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await onTriggerAutomation({ channel, recipient, triggerSource, message });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Milestone 4 · Enterprise Facility Intelligence Engine
            </span>
          </div>
          <h2 className="text-lg font-bold">
            Executive Operations &amp; Cross-Agent Orchestration
          </h2>
          <p className="text-xs text-slate-300">
            Unified command center aggregating Energy, Maintenance, Occupancy, Security, and Cost Optimization agents for {facility.facility_name}.
          </p>
        </div>

        <button
          type="button"
          disabled={orchestrating}
          onClick={onOrchestrate}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition cursor-pointer shadow-sm shrink-0"
        >
          <Play className="w-3.5 h-3.5" />
          {orchestrating ? 'Orchestrating...' : 'Run Cross-Agent Sweep'}
        </button>
      </div>

      {/* Executive KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Facility Health Score</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-display text-emerald-600 dark:text-emerald-400">
            {kpis.facility_health_score}/100
          </div>
          <div className="text-[11px] text-slate-500">
            Weighted across all {kpis.active_agents_count} autonomous agents
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Cost Reduction</span>
            <TrendingDown className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">
            {kpis.cost_reduction_pct}%
          </div>
          <div className="text-[11px] text-slate-500">
            ROI Generated: ${kpis.roi_generated_annual_usd.toLocaleString()}/yr
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Active AI Optimizations</span>
            <Sparkles className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">
            {kpis.optimizations_count}
          </div>
          <div className="text-[11px] text-slate-500">
            Energy + Cost &amp; Maintenance actions
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Cross-Domain Anomalies</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-display text-amber-600 dark:text-amber-400">
            {kpis.cross_domain_anomalies}
          </div>
          <div className="text-[11px] text-slate-500">
            Correlated across Energy, Maint &amp; Security
          </div>
        </div>
      </div>

      {/* 5-Agent Orchestration Matrix */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Network className="w-4 h-4 text-indigo-500" />
            Multi-Agent Network Synchronization Matrix
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live health, ML models, and telemetry status across all 5 autonomous FacilityOps agents.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {agent_matrix.map((ag) => (
            <div
              key={ag.agent}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {ag.module}
                </span>
                <span className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  {ag.score}%
                </span>
              </div>
              <div className="font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                {ag.agent}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                {ag.headline}
              </div>
              <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-700/60">
                {ag.ml_method}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cross-Domain Insights + Alert & Automation Module */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cross-Agent Correlations */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-500" />
            Cross-Agent Anomaly Correlation
          </h3>
          <div className="space-y-3">
            {cross_insights.map((ins) => (
              <div
                key={ins.id}
                className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                  ins.severity === 'Critical'
                    ? 'border-rose-200 bg-rose-50/40 dark:border-rose-900/50 dark:bg-rose-950/20'
                    : ins.severity === 'Warning'
                    ? 'border-amber-200 bg-amber-50/40 dark:border-amber-900/50 dark:bg-amber-950/20'
                    : 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {ins.title}
                  </span>
                  {ins.impact_usd > 0 && (
                    <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-white/80 dark:bg-slate-900 text-slate-700 dark:text-slate-300">
                      Impact: ${ins.impact_usd.toLocaleString()}
                    </span>
                  )}
                </div>
                <p className="text-slate-600 dark:text-slate-300">{ins.description}</p>
                <div className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400">
                  Correlated: {ins.agents.join(' ↔ ')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alert & Automation Dispatch Module */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <BellRing className="w-4 h-4 text-indigo-500" />
            Alert &amp; Automation Module (Email / SMS / Teams / Slack)
          </h3>

          <form onSubmit={handleDispatch} className="space-y-2.5 text-xs p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-3 gap-2">
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
              >
                <option value="Microsoft Teams">Microsoft Teams</option>
                <option value="Slack">Slack</option>
                <option value="Email">Email</option>
                <option value="SMS">SMS</option>
                <option value="Work Order Ticket">Work Order Ticket</option>
              </select>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Recipient / Channel"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
              />
              <select
                value={triggerSource}
                onChange={(e) => setTriggerSource(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
              >
                <option value="Intelligence Engine">Intelligence Engine</option>
                <option value="Energy Agent">Energy Agent</option>
                <option value="Maintenance Agent">Maintenance Agent</option>
                <option value="Occupancy Agent">Occupancy Agent</option>
                <option value="Security Agent">Security Agent</option>
                <option value="Cost Agent">Cost Agent</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                required
              />
              <button
                type="submit"
                disabled={sending}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                {sending ? 'Sending...' : 'Dispatch'}
              </button>
            </div>
          </form>

          <div className="space-y-2 max-h-56 overflow-y-auto">
            {automations.map((log) => (
              <div
                key={log.log_id}
                className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 text-xs flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {log.channel}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">→ {log.recipient}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {log.trigger_source}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{log.message}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
