import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  BadgeDollarSign,
  Bell,
  Building2,
  Cpu,
  Database,
  Flame,
  Gauge,
  LayoutDashboard,
  Layers,
  Menu,
  Moon,
  Network,
  RefreshCw,
  Shield,
  Sun,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type {
  Asset,
  CostModuleSnapshot,
  EnergyModuleSnapshot,
  EnergyRecommendation,
  EnergyScenarioId,
  ExecutiveIntelligenceSnapshot,
  MaintenanceModuleSnapshot,
  OccupancyModuleSnapshot,
  SecurityModuleSnapshot,
  SecurityScenarioId,
  WorkOrderStatus,
} from './shared/types.ts';
import { EnergyView } from './components/EnergyView.tsx';
import { EnergyAgentControlsView } from './components/EnergyAgentControlsView.tsx';
import { KaggleEnergyDataView } from './components/KaggleEnergyDataView.tsx';
import { MaintenanceDashboardView } from './components/maintenance/MaintenanceDashboardView.tsx';
import { AssetDetailModal } from './components/maintenance/AssetDetailModal.tsx';
import { MaintenanceWorkOrdersView } from './components/maintenance/MaintenanceWorkOrdersView.tsx';
import { MaintenanceAlertsView } from './components/maintenance/MaintenanceAlertsView.tsx';
import { KaggleMaintenanceDataView } from './components/maintenance/KaggleMaintenanceDataView.tsx';
import { OccupancyDashboardView } from './components/occupancy/OccupancyDashboardView.tsx';
import { SecurityDashboardView } from './components/security/SecurityDashboardView.tsx';
import { ExecutiveDashboardView } from './components/executive/ExecutiveDashboardView.tsx';
import { CostOptimizationView } from './components/executive/CostOptimizationView.tsx';

type ActiveModule = 'energy' | 'maintenance' | 'occupancy' | 'security' | 'executive' | 'cost';
type NavTab =
  | 'energy_dashboard'
  | 'energy_agent'
  | 'energy_kaggle'
  | 'maint_dashboard'
  | 'maint_workorders'
  | 'maint_alerts'
  | 'maint_kaggle'
  | 'occupancy_dashboard'
  | 'security_dashboard'
  | 'executive_dashboard'
  | 'cost_optimization';

export default function App() {
  const [activeModule, setActiveModule] = useState<ActiveModule>('executive');
  const [activeTab, setActiveTab] = useState<NavTab>('executive_dashboard');
  const [facilityId, setFacilityId] = useState<string>('FAC-01');

  // Module 1 Snapshot
  const [energySnapshot, setEnergySnapshot] = useState<EnergyModuleSnapshot | null>(null);

  // Module 2 Snapshot
  const [maintSnapshot, setMaintSnapshot] = useState<MaintenanceModuleSnapshot | null>(null);

  // Module 3 Snapshots
  const [occupancySnapshot, setOccupancySnapshot] = useState<OccupancyModuleSnapshot | null>(null);
  const [securitySnapshot, setSecuritySnapshot] = useState<SecurityModuleSnapshot | null>(null);

  // Module 4 Snapshots
  const [executiveSnapshot, setExecutiveSnapshot] = useState<ExecutiveIntelligenceSnapshot | null>(null);
  const [costSnapshot, setCostSnapshot] = useState<CostModuleSnapshot | null>(null);

  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Asset detail modal
  const [inspectedAsset, setInspectedAsset] = useState<Asset | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const fetchStates = useCallback(async (targetId: string) => {
    setLoading(true);
    setErrorBanner(null);
    try {
      const [energyRes, maintRes, occupancyRes, securityRes, execRes, costRes] = await Promise.all([
        fetch(`/api/energy/state?facilityId=${encodeURIComponent(targetId)}`),
        fetch(`/api/maintenance/state?facilityId=${encodeURIComponent(targetId)}`),
        fetch(`/api/occupancy/state?facilityId=${encodeURIComponent(targetId)}`),
        fetch(`/api/security/state?facilityId=${encodeURIComponent(targetId)}`),
        fetch(`/api/executive/state?facilityId=${encodeURIComponent(targetId)}`),
        fetch(`/api/cost/state?facilityId=${encodeURIComponent(targetId)}`),
      ]);

      if (energyRes.ok) {
        setEnergySnapshot((await energyRes.json()) as EnergyModuleSnapshot);
      }
      if (maintRes.ok) {
        setMaintSnapshot((await maintRes.json()) as MaintenanceModuleSnapshot);
      }
      if (occupancyRes.ok) {
        setOccupancySnapshot((await occupancyRes.json()) as OccupancyModuleSnapshot);
      }
      if (securityRes.ok) {
        setSecuritySnapshot((await securityRes.json()) as SecurityModuleSnapshot);
      }
      if (execRes.ok) {
        setExecutiveSnapshot((await execRes.json()) as ExecutiveIntelligenceSnapshot);
      }
      if (costRes.ok) {
        setCostSnapshot((await costRes.json()) as CostModuleSnapshot);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to connect to FacilityOps backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStates(facilityId);
  }, [facilityId, fetchStates]);

  // Module 4 Handlers
  const handleApplyCostRecommendation = async (recId: string) => {
    setErrorBanner(null);
    const res = await fetch('/api/cost/apply-recommendation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ facilityId, recId }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to apply cost recommendation.');
    }
    setCostSnapshot((await res.json()) as CostModuleSnapshot);
    const execRes = await fetch(`/api/executive/state?facilityId=${encodeURIComponent(facilityId)}`);
    if (execRes.ok) setExecutiveSnapshot((await execRes.json()) as ExecutiveIntelligenceSnapshot);
  };

  const handleOrchestrate = async () => {
    setSimulating(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/executive/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facilityId }),
      });
      if (!res.ok) throw new Error('Cross-agent orchestration failed.');
      setExecutiveSnapshot((await res.json()) as ExecutiveIntelligenceSnapshot);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Orchestration failed.');
    } finally {
      setSimulating(false);
    }
  };

  const handleTriggerAutomation = async (payload: {
    channel: string;
    recipient: string;
    triggerSource: string;
    message: string;
  }) => {
    setErrorBanner(null);
    const res = await fetch('/api/executive/trigger-automation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ facilityId, ...payload }),
    });
    if (!res.ok) throw new Error('Failed to trigger automation.');
    setExecutiveSnapshot((await res.json()) as ExecutiveIntelligenceSnapshot);
  };

  // Module 1 Handlers
  const handleSimulateEnergy = async (scenario: EnergyScenarioId) => {
    setSimulating(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/energy/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facilityId, scenario }),
      });
      if (!res.ok) throw new Error('Scenario simulation failed.');
      setEnergySnapshot((await res.json()) as EnergyModuleSnapshot);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Simulation failed.');
    } finally {
      setSimulating(false);
    }
  };

  const handleUpdateEnergyControls = async (lightingSetback: boolean, hvacDeadbandC: number) => {
    const res = await fetch('/api/energy/optimize-controls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ facilityId, lightingSetback, hvacDeadbandC }),
    });
    if (!res.ok) throw new Error('Failed to update energy controls.');
    setEnergySnapshot((await res.json()) as EnergyModuleSnapshot);
  };

  const handleApplyRecommendation = async (rec: EnergyRecommendation) => {
    const res = await fetch('/api/energy/apply-recommendation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ facilityId, id: rec.id, actionType: rec.action_type }),
    });
    if (!res.ok) throw new Error('Failed to apply recommendation.');
    setEnergySnapshot((await res.json()) as EnergyModuleSnapshot);
  };

  const handleImportEnergyCsv = async (fileName: string, csvText: string) => {
    const res = await fetch('/api/kaggle/import-csv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ facilityId, fileName, csvText }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'CSV ingestion failed.');
    if (body.state) setEnergySnapshot(body.state as EnergyModuleSnapshot);
    return {
      rows_imported: body.rows_imported as number,
      detected_columns: body.detected_columns as string[],
    };
  };

  // Module 2 Handlers
  const handleSimulateMaintenanceFault = async (assetId: string, faultType: string) => {
    setSimulating(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/maintenance/simulate-fault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetId, faultType }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Fault simulation failed.');
      }
      const updatedState = (await res.json()) as MaintenanceModuleSnapshot;
      setMaintSnapshot(updatedState);
      // Refresh inspected asset if open
      if (inspectedAsset && inspectedAsset.asset_id === assetId) {
        const found = updatedState.assets.find((a) => a.asset_id === assetId);
        if (found) setInspectedAsset(found);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Fault simulation failed.');
    } finally {
      setSimulating(false);
    }
  };

  const handleCreateWorkOrder = async (order: {
    assetId: string;
    issueType: string;
    priority: string;
    technician: string;
    notes: string;
    estimatedCostUsd: number;
    scheduledDate: string;
  }) => {
    setErrorBanner(null);
    const res = await fetch('/api/maintenance/work-order/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to create work order.');
    }
    setMaintSnapshot((await res.json()) as MaintenanceModuleSnapshot);
  };

  const handleUpdateWorkOrderStatus = async (maintenanceId: string, status: WorkOrderStatus) => {
    setErrorBanner(null);
    const res = await fetch('/api/maintenance/work-order/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ maintenanceId, status }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to update work order status.');
    }
    setMaintSnapshot((await res.json()) as MaintenanceModuleSnapshot);
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    setErrorBanner(null);
    const res = await fetch('/api/maintenance/alert/acknowledge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alertId }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to acknowledge alert.');
    }
    setMaintSnapshot((await res.json()) as MaintenanceModuleSnapshot);
  };

  const handleImportMaintenanceCsv = async (fileName: string, csvText: string) => {
    const res = await fetch('/api/kaggle/import-csv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ facilityId, fileName, csvText }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'CSV ingestion failed.');
    if (body.state) setMaintSnapshot(body.state as MaintenanceModuleSnapshot);
    return {
      rows_imported: body.rows_imported as number,
      detected_columns: body.detected_columns as string[],
    };
  };

  // Module 3 Handlers
  const handleOccupancyChange = async (zoneId: string, delta: number) => {
    setErrorBanner(null);
    try {
      const res = await fetch('/api/occupancy/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facilityId, zoneId, delta }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Occupancy update failed.');
      setOccupancySnapshot(data as OccupancyModuleSnapshot);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Occupancy update failed.');
    }
  };

  const handleSimulateSecurityEvent = async (zoneId: string, scenario: SecurityScenarioId) => {
    setSimulating(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/security/simulate-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facilityId, zoneId, scenario }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Access event simulation failed.');
      setSecuritySnapshot(data as SecurityModuleSnapshot);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Access event simulation failed.');
    } finally {
      setSimulating(false);
    }
  };

  const handleAcknowledgeSecurityAlert = async (alertId: string) => {
    setErrorBanner(null);
    try {
      const res = await fetch('/api/security/alert/acknowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to acknowledge security alert.');
      setSecuritySnapshot(data as SecurityModuleSnapshot);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to acknowledge security alert.');
    }
  };

  const facilitiesList =
    occupancySnapshot?.facilities ||
    securitySnapshot?.facilities ||
    maintSnapshot?.facilities ||
    energySnapshot?.facilities ||
    [];
  const activeFacility =
    occupancySnapshot?.facility ||
    securitySnapshot?.facility ||
    maintSnapshot?.facility ||
    energySnapshot?.facility || {
      facility_id: 'FAC-01',
      facility_name: 'Meridian Corporate Tower',
      facility_type: 'Corporate Office',
      location: 'San Jose, CA',
      square_feet: 185000,
    };

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        {/* Logo */}
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div className="leading-tight">
              <span className="font-display font-bold text-base tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
                FacilityOps AI
              </span>
              <span className="block text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold tracking-wider uppercase">
                Agent Network
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Facility Site Picker */}
        <div className="space-y-1.5">
          <div className="px-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Select Facility Site
          </div>
          <div className="space-y-1">
            {facilitiesList.map((fac) => {
              const selected = fac.facility_id === facilityId;
              return (
                <button
                  key={fac.facility_id}
                  type="button"
                  onClick={() => {
                    setFacilityId(fac.facility_id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="truncate">{fac.facility_name}</div>
                  <div className="text-[11px] opacity-75 truncate">
                    {fac.facility_type} · {fac.location}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Milestone Navigation */}
        <div className="space-y-4">
          {/* Milestone 4: Cost Optimization & Executive Intelligence */}
          <div className="space-y-1">
            <div className="px-2 text-[11px] font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
              Milestone 4 · Executive &amp; Cost
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveModule('executive');
                setActiveTab('executive_dashboard');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'executive_dashboard' && activeModule === 'executive'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Executive Intelligence</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveModule('cost');
                setActiveTab('cost_optimization');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'cost_optimization' && activeModule === 'cost'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <BadgeDollarSign className="w-3.5 h-3.5" />
              <span>Cost Optimization Agent</span>
            </button>
          </div>

          {/* Milestone 3: Occupancy & Security Intelligence */}
          <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="px-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
              Milestone 3 · Occupancy &amp; Security
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveModule('occupancy');
                setActiveTab('occupancy_dashboard');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'occupancy_dashboard' && activeModule === 'occupancy'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Occupancy Intelligence</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveModule('security');
                setActiveTab('security_dashboard');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'security_dashboard' && activeModule === 'security'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Security &amp; Access Events</span>
            </button>
          </div>

          {/* Milestone 2: Predictive Maintenance */}
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">
              <span>Milestone 2 · Maintenance Agent</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveModule('maintenance');
                setActiveTab('maint_dashboard');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'maint_dashboard' && activeModule === 'maintenance'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>Fleet Health Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveModule('maintenance');
                setActiveTab('maint_workorders');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'maint_workorders' && activeModule === 'maintenance'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Work Orders &amp; Dispatch</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveModule('maintenance');
                setActiveTab('maint_alerts');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'maint_alerts' && activeModule === 'maintenance'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Predictive Alerts Feed</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveModule('maintenance');
                setActiveTab('maint_kaggle');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'maint_kaggle' && activeModule === 'maintenance'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Kaggle AI4I Maintenance Data</span>
            </button>
          </div>

          {/* Milestone 1: Energy Intelligence */}
          <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="px-2 text-[11px] font-bold text-sky-700 dark:text-sky-300 uppercase tracking-wider">
              Milestone 1 · Energy Agent
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveModule('energy');
                setActiveTab('energy_dashboard');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'energy_dashboard' && activeModule === 'energy'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Energy Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveModule('energy');
                setActiveTab('energy_agent');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'energy_agent' && activeModule === 'energy'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Energy Agent &amp; Controls</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveModule('energy');
                setActiveTab('energy_kaggle');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                activeTab === 'energy_kaggle' && activeModule === 'energy'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Kaggle ASHRAE Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 px-2 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
        <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
          <Building2 className="w-3.5 h-3.5" />
          <span>Autonomous Multi-Agent Ops</span>
        </div>
        <div>Python 3.13 + SQLite · Zero API Keys</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full overflow-y-auto z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Body */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeFacility.facility_name}
              </span>
              <span className="text-slate-400">/</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium">
                {activeModule === 'executive' || activeModule === 'cost'
                  ? 'Milestone 4: Cost Optimization & Executive Intelligence'
                  : activeModule === 'maintenance'
                    ? 'Milestone 2: Predictive Maintenance'
                    : activeModule === 'occupancy' || activeModule === 'security'
                      ? 'Milestone 3: Occupancy & Security Intelligence'
                      : 'Milestone 1: Energy Intelligence'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchStates(facilityId)}
              disabled={loading}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Refresh Telemetry State"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Error Banner */}
        {errorBanner && (
          <div className="mx-4 sm:mx-8 mt-4 p-3 rounded-lg bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 text-xs flex items-center justify-between">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="text-xs font-bold px-2 py-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* Content View */}
        <main className="p-4 sm:p-8 flex-1">
          {/* Milestone 4: Executive & Cost Optimization Views */}
          {activeModule === 'executive' && executiveSnapshot && (
            <ExecutiveDashboardView
              snapshot={executiveSnapshot}
              onOrchestrate={handleOrchestrate}
              onTriggerAutomation={handleTriggerAutomation}
              orchestrating={simulating}
            />
          )}

          {activeModule === 'cost' && costSnapshot && (
            <CostOptimizationView
              snapshot={costSnapshot}
              onApplyRecommendation={handleApplyCostRecommendation}
            />
          )}

          {/* Milestone 3: Occupancy & Security Views */}
          {activeModule === 'occupancy' && occupancySnapshot && (
            <OccupancyDashboardView
              snapshot={occupancySnapshot}
              onChangeOccupancy={handleOccupancyChange}
            />
          )}

          {activeModule === 'security' && securitySnapshot && (
            <SecurityDashboardView
              snapshot={securitySnapshot}
              zones={occupancySnapshot?.zones || []}
              onSimulateEvent={handleSimulateSecurityEvent}
              onAcknowledgeAlert={handleAcknowledgeSecurityAlert}
              simulating={simulating}
            />
          )}

          {/* Milestone 2: Maintenance Views */}
          {activeModule === 'maintenance' && maintSnapshot && (
            <>
              {activeTab === 'maint_dashboard' && (
                <MaintenanceDashboardView
                  snapshot={maintSnapshot}
                  onSelectAsset={(asset) => setInspectedAsset(asset)}
                  onSimulateFault={handleSimulateMaintenanceFault}
                  simulating={simulating}
                  onOpenCreateWorkOrder={(asset) => {
                    if (asset) setInspectedAsset(asset);
                    setActiveTab('maint_workorders');
                  }}
                />
              )}

              {activeTab === 'maint_workorders' && (
                <MaintenanceWorkOrdersView
                  snapshot={maintSnapshot}
                  onUpdateStatus={handleUpdateWorkOrderStatus}
                  onCreateWorkOrder={handleCreateWorkOrder}
                  preselectedAsset={inspectedAsset}
                />
              )}

              {activeTab === 'maint_alerts' && (
                <MaintenanceAlertsView
                  snapshot={maintSnapshot}
                  onAcknowledgeAlert={handleAcknowledgeAlert}
                />
              )}

              {activeTab === 'maint_kaggle' && (
                <KaggleMaintenanceDataView
                  snapshot={maintSnapshot}
                  onImportCsv={handleImportMaintenanceCsv}
                />
              )}
            </>
          )}

          {/* Milestone 1: Energy Views */}
          {activeModule === 'energy' && energySnapshot && (
            <>
              {activeTab === 'energy_dashboard' && (
                <EnergyView snapshot={energySnapshot} />
              )}

              {activeTab === 'energy_agent' && (
                <EnergyAgentControlsView
                  snapshot={energySnapshot}
                  onSimulateScenario={handleSimulateEnergy}
                  onUpdateControls={handleUpdateEnergyControls}
                  onApplyRecommendation={handleApplyRecommendation}
                  simulating={simulating}
                />
              )}

              {activeTab === 'energy_kaggle' && (
                <KaggleEnergyDataView
                  snapshot={energySnapshot}
                  onImportCsv={handleImportEnergyCsv}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Asset Telemetry Diagnostics Modal */}
      <AssetDetailModal
        asset={inspectedAsset}
        onClose={() => setInspectedAsset(null)}
        onOpenCreateWorkOrder={(asset) => {
          setActiveModule('maintenance');
          setActiveTab('maint_workorders');
        }}
      />
    </div>
  );
}
