import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield,
} from 'lucide-react';
import type {
  OccupancyZone,
  SecurityModuleSnapshot,
  SecurityScenarioId,
} from '../../shared/types.ts';

interface Props {
  snapshot: SecurityModuleSnapshot;
  zones: OccupancyZone[];
  onSimulateEvent: (zoneId: string, scenario: SecurityScenarioId) => Promise<void>;
  onAcknowledgeAlert: (alertId: string) => Promise<void>;
  simulating: boolean;
}

const SCENARIOS: Array<{ value: SecurityScenarioId; label: string }> = [
  { value: 'authorized_entry', label: 'Authorized staff entry' },
  { value: 'invalid_badge', label: 'Invalid badge attempt' },
  { value: 'after_hours', label: 'After-hours entry attempt' },
  { value: 'tailgating', label: 'Tailgating sensor trigger' },
];

export function SecurityDashboardView({
  snapshot,
  zones,
  onSimulateEvent,
  onAcknowledgeAlert,
  simulating,
}: Props) {
  const { kpis, events, alerts, facility } = snapshot;
  const [scenario, setScenario] = useState<SecurityScenarioId>('invalid_badge');
  const [zoneId, setZoneId] = useState(zones[0]?.zone_id || '');
  const [busyAlert, setBusyAlert] = useState<string | null>(null);

  const outcomeStyle = (outcome: string) => {
    if (outcome === 'Granted') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
    if (outcome === 'Denied') return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
    return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
  };

  const handleAcknowledge = async (alertId: string) => {
    setBusyAlert(alertId);
    try {
      await onAcknowledgeAlert(alertId);
    } finally {
      setBusyAlert(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            Milestone 3 · Security Agent
          </div>
          <h2 className="text-lg font-bold">Access Monitoring &amp; Security Alerts</h2>
          <p className="text-xs text-slate-300">
            Review access outcomes, investigate flagged events, and acknowledge alerts for {facility.facility_name}.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-indigo-100">
          <Shield className="w-4 h-4" />
          {snapshot.module.event_source}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {[
          { label: 'Events today', value: kpis.events_today, icon: <Clock className="w-4 h-4 text-sky-500" /> },
          { label: 'Denied events', value: kpis.denied_events, icon: <AlertTriangle className="w-4 h-4 text-amber-500" /> },
          { label: 'Flagged events', value: kpis.flagged_events, icon: <AlertOctagon className="w-4 h-4 text-rose-500" /> },
          { label: 'Open alerts', value: kpis.open_alerts, icon: <Shield className="w-4 h-4 text-indigo-500" /> },
          { label: 'High-risk open', value: kpis.high_risk_alerts, icon: <AlertOctagon className="w-4 h-4 text-rose-600" /> },
        ].map((item) => (
          <div key={item.label} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              {item.label}
              {item.icon}
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">{item.value}</div>
          </div>
        ))}
      </div>

      <section className="p-5 rounded-xl border border-indigo-200 dark:border-indigo-950 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Access Monitoring Workflow</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Submit a sample access signal to exercise the decision, event logging, and alert acknowledgement workflow.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex-1 space-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Zone / reader
            <select
              value={zoneId}
              onChange={(event) => setZoneId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            >
              {zones.map((zone) => (
                <option key={zone.zone_id} value={zone.zone_id}>{zone.floor_label} · {zone.zone_name}</option>
              ))}
            </select>
          </label>
          <label className="flex-1 space-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Event scenario
            <select
              value={scenario}
              onChange={(event) => setScenario(event.target.value as SecurityScenarioId)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            >
              {SCENARIOS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <button
            type="button"
            disabled={simulating || !zoneId}
            onClick={() => void onSimulateEvent(zoneId, scenario)}
            className="self-end rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {simulating ? 'Processing…' : 'Process access event'}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400">
          Demonstration data only: this build does not connect to live access-control panels or CCTV.
        </p>
      </section>

      <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Security Alert Queue</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Risk-based triage generated from denied or flagged access events.</p>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">{alerts.length} alerts</span>
        </div>
        {alerts.length === 0 ? (
          <div className="p-5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500">
            No security alerts recorded for this facility.
          </div>
        ) : (
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div key={alert.alert_id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="flex items-start gap-2.5">
                  {alert.severity === 'Critical'
                    ? <AlertOctagon className="w-4 h-4 mt-0.5 text-rose-500 shrink-0" />
                    : <AlertTriangle className="w-4 h-4 mt-0.5 text-amber-500 shrink-0" />}
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{alert.message}</div>
                    <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                      {alert.zone_name || 'Unknown zone'} · {new Date(alert.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
                {alert.is_acknowledged ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledged
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={busyAlert === alert.alert_id}
                    onClick={() => void handleAcknowledge(alert.alert_id)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-[11px] font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
                  >
                    {busyAlert === alert.alert_id ? 'Saving…' : 'Acknowledge'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Recent Access Events</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Credential references are pseudonymous demo identifiers.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Event</th>
                <th className="px-4 py-3 font-semibold">Zone</th>
                <th className="px-4 py-3 font-semibold">Credential</th>
                <th className="px-4 py-3 font-semibold">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {events.map((event) => (
                <tr key={event.event_id}>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500 dark:text-slate-400">{new Date(event.timestamp).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{event.event_type}</div>
                    <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">{event.details}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{event.zone_name || 'Unknown zone'}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{event.credential_ref}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${outcomeStyle(event.outcome)}`}>
                      {event.outcome}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
