import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Filter,
  Plus,
  User,
  Wrench,
} from 'lucide-react';
import type {
  Asset,
  MaintenanceModuleSnapshot,
  MaintenanceRecord,
  WorkOrderStatus,
} from '../../shared/types.ts';

interface Props {
  snapshot: MaintenanceModuleSnapshot;
  onUpdateStatus: (maintenanceId: string, status: WorkOrderStatus) => Promise<void>;
  onCreateWorkOrder: (order: {
    assetId: string;
    issueType: string;
    priority: string;
    technician: string;
    notes: string;
    estimatedCostUsd: number;
    scheduledDate: string;
  }) => Promise<void>;
  preselectedAsset?: Asset | null;
}

export function MaintenanceWorkOrdersView({
  snapshot,
  onUpdateStatus,
  onCreateWorkOrder,
  preselectedAsset,
}: Props) {
  const { work_orders, assets, facility } = snapshot;
  const [filter, setFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [assetId, setAssetId] = useState(preselectedAsset?.asset_id || assets[0]?.asset_id || '');
  const [issueType, setIssueType] = useState('Bearing Cage Overhaul & Precision Balancing');
  const [priority, setPriority] = useState('High');
  const [technician, setTechnician] = useState('Marcus Vance (Vibration Analyst)');
  const [notes, setNotes] = useState('Autonomous agent detected anomalous high vibration; overhaul required.');
  const [cost, setCost] = useState('1850');
  const [scheduledDate, setScheduledDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10)
  );

  const filteredOrders = work_orders.filter((wo) => {
    if (filter === 'all') return true;
    return wo.status.toLowerCase() === filter.toLowerCase();
  });

  const totalCost = work_orders.reduce((acc, w) => acc + (w.estimated_cost_usd || 0), 0);
  const openCount = work_orders.filter((w) => w.status === 'Open').length;
  const inProgressCount = work_orders.filter((w) => w.status === 'In Progress').length;
  const completedCount = work_orders.filter((w) => w.status === 'Completed').length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreateWorkOrder({
        assetId,
        issueType,
        priority,
        technician,
        notes,
        estimatedCostUsd: parseFloat(cost) || 500,
        scheduledDate,
      });
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'Critical':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
            Critical
          </span>
        );
      case 'High':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            High
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
            Medium
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Low
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-indigo-500" />
            Maintenance Work Orders &amp; Dispatch
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage autonomous agent-generated and manual repair tickets for {facility.facility_name}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Create Work Order
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 font-medium">Total Work Orders</div>
          <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {work_orders.length}
          </div>
          <div className="text-[10px] text-slate-400">Tracked across fleet</div>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 font-medium">In Progress</div>
          <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
            {inProgressCount}
          </div>
          <div className="text-[10px] text-slate-400">Active technician repairs</div>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 font-medium">Completed</div>
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {completedCount}
          </div>
          <div className="text-[10px] text-slate-400">Assets fully restored</div>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 font-medium">Est. Fleet Spend</div>
          <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
            ${totalCost.toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-400">vs $85K+ catastrophic outage</div>
        </div>
      </div>

      {/* Filter Tabs & Table */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-xs">
            {['all', 'open', 'scheduled', 'in progress', 'completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`px-3 py-1 rounded-md transition cursor-pointer capitalize font-medium ${
                  filter === st
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500">
            Showing {filteredOrders.length} of {work_orders.length} tickets
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                <th className="pb-3 px-3">Ticket ID</th>
                <th className="pb-3 px-3">Asset</th>
                <th className="pb-3 px-3">Issue Description</th>
                <th className="pb-3 px-3">Priority</th>
                <th className="pb-3 px-3">Technician</th>
                <th className="pb-3 px-3">Scheduled</th>
                <th className="pb-3 px-3">Est. Cost</th>
                <th className="pb-3 px-3">Status</th>
                <th className="pb-3 px-3 text-right">Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
              {filteredOrders.map((wo) => {
                const targetAsset = assets.find((a) => a.asset_id === wo.asset_id);
                return (
                  <tr
                    key={wo.maintenance_id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-3 font-mono font-medium text-slate-700 dark:text-slate-300">
                      {wo.maintenance_id}
                      {wo.auto_generated_by_agent ? (
                        <span className="block text-[9px] text-indigo-500 font-sans">Agent Auto</span>
                      ) : null}
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {targetAsset?.asset_name || wo.asset_id}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">{wo.asset_id}</div>
                    </td>

                    <td className="py-3 px-3 max-w-xs">
                      <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {wo.issue_type}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{wo.notes}</div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      {getPriorityBadge(wo.priority)}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                      {wo.technician}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap font-mono text-slate-600 dark:text-slate-400">
                      {wo.scheduled_date}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap font-mono font-medium text-slate-800 dark:text-slate-200">
                      ${wo.estimated_cost_usd}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          wo.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : wo.status === 'In Progress'
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                            : wo.status === 'Scheduled'
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {wo.status}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      {wo.status !== 'Completed' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          {wo.status !== 'In Progress' && (
                            <button
                              type="button"
                              onClick={() => onUpdateStatus(wo.maintenance_id, 'In Progress')}
                              className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-[11px] font-medium transition cursor-pointer"
                            >
                              Start
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(wo.maintenance_id, 'Completed')}
                            className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium transition cursor-pointer"
                          >
                            Resolve
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                          ✓ Asset Restored
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Work Order Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-indigo-500" />
                Dispatch New Maintenance Ticket
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                  Target Asset
                </label>
                <select
                  value={assetId}
                  onChange={(e) => setAssetId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-900 dark:text-slate-100"
                >
                  {assets.map((a) => (
                    <option key={a.asset_id} value={a.asset_id}>
                      {a.asset_name} ({a.asset_id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                  Issue Type
                </label>
                <input
                  type="text"
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-900 dark:text-slate-100"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                    Scheduled Date
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                    Technician
                  </label>
                  <input
                    type="text"
                    value={technician}
                    onChange={(e) => setTechnician(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                    Estimated Cost ($)
                  </label>
                  <input
                    type="number"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                  Technician Notes &amp; Scope
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-xs"
                >
                  {submitting ? 'Creating...' : 'Submit Work Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
