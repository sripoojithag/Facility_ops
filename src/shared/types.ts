export type FacilityType = 'Corporate Office' | 'IT Park' | 'Hospital' | 'University';

export type EnergyScenarioId =
  | 'baseline'
  | 'heatwave_peak'
  | 'lighting_waste'
  | 'hvac_degradation';

export interface Facility {
  facility_id: string;
  facility_name: string;
  facility_type: FacilityType;
  location: string;
  square_feet: number;
  year_built?: number;
  kaggle_site_ref?: string;
  active_scenario?: EnergyScenarioId;
  lighting_setback_active?: boolean;
  hvac_deadband_c?: number;
}

// Module 1 Types
export interface EnergyUsageRecord {
  energy_id: string;
  facility_id: string;
  timestamp: string;
  hour_label: string;
  electricity_usage: number;
  chilled_water_usage: number;
  water_usage: number;
  predicted_usage: number;
  outdoor_temp_c: number;
  hvac_efficiency_cop: number;
  lighting_load_pct: number;
  anomaly_score: number;
  is_anomaly: number | boolean;
}

export interface EnergyForecastPoint {
  hour_label: string;
  forecast_kwh: number;
  lower_band_kwh: number;
  upper_band_kwh: number;
  expected_temp_c: number;
}

export interface EnergyRecommendation {
  id: string;
  title: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimated_kwh_saved: number;
  estimated_usd_saved: number;
  carbon_kg_saved: number;
  rationale: string;
  action_type: 'enable_lighting_setback' | 'widen_hvac_deadband' | 'shave_peak_anomaly';
  applied: boolean;
}

export interface KaggleSourceMetadata {
  source_id: string;
  name: string;
  kaggle_slug: string;
  rows_loaded: number;
  columns_summary: string;
  ingested_at: string;
}

export interface EnergyKpis {
  total_energy_mwh: number;
  total_water_kgal: number;
  total_chilled_water_mwh: number;
  cost_savings_usd: number;
  efficiency_score_pct: number;
  carbon_reduction_pct: number;
  avg_hvac_cop: number;
  anomaly_detection_accuracy_pct: number;
  anomalies_detected_count: number;
}

export interface EnergyModuleSnapshot {
  module: {
    id: string;
    title: string;
    backend_runtime: string;
    api_keys_required: boolean;
  };
  facility: Facility;
  facilities: Facility[];
  kpis: EnergyKpis;
  energy_series: EnergyUsageRecord[];
  energy_distribution: Array<{ label: string; pct: number; kwh: number }>;
  forecast_24h: EnergyForecastPoint[];
  recommendations: EnergyRecommendation[];
  kaggle_sources: KaggleSourceMetadata[];
}

// Module 2 (Predictive Maintenance System) Types
export type AssetStatus = 'Operational' | 'Warning' | 'Critical' | 'Under Maintenance';
export type AssetCriticality = 'Low' | 'Medium' | 'High' | 'Critical';
export type WorkOrderStatus = 'Open' | 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
export type AlertSeverity = 'Critical' | 'Warning' | 'Info';

export interface Asset {
  asset_id: string;
  facility_id: string;
  asset_name: string;
  asset_type: string;
  status: AssetStatus;
  model_number: string;
  location_zone: string;
  installation_date: string;
  operating_hours: number;
  criticality: AssetCriticality;
  health_score: number;
  predicted_rul_days: number;
  failure_probability: number;
  vibration_mm_s: number;
  temperature_c: number;
  rotational_speed_rpm: number;
  torque_nm: number;
  power_draw_kw: number;
  tool_wear_min: number;
  last_inspected_at: string;
  next_scheduled_maintenance: string;
  kaggle_asset_ref: string;
  telemetry_status?: string;
}

export interface MaintenanceRecord {
  maintenance_id: string;
  asset_id: string;
  facility_id: string;
  issue_type: string;
  maintenance_date: string;
  scheduled_date: string;
  completion_date: string | null;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  technician: string;
  status: WorkOrderStatus;
  notes: string;
  estimated_cost_usd: number;
  actual_cost_usd: number;
  downtime_hours: number;
  auto_generated_by_agent: number | boolean;
}

export interface MaintenanceAlert {
  alert_id: string;
  facility_id: string;
  asset_id: string | null;
  alert_type: string;
  severity: AlertSeverity;
  message: string;
  created_at: string;
  is_acknowledged: number | boolean;
  acknowledged_at?: string | null;
}

export interface AssetTelemetryPoint {
  telemetry_id: string;
  asset_id: string;
  timestamp: string;
  vibration_rms: number;
  temperature_c: number;
  rotational_speed_rpm: number;
  torque_nm: number;
  tool_wear_min: number;
  health_score: number;
  is_anomaly: number | boolean;
}

export interface HealthDistributionTier {
  label: string;
  count: number;
  pct: number;
  color: string;
}

export interface MaintenanceKpis {
  assets_monitored: number;
  maintenance_tickets: number;
  completed_tickets: number;
  predicted_failures: number;
  downtime_reduction_pct: number;
  avg_health_score: number;
  critical_assets_count: number;
  warning_assets_count: number;
}

export interface MlAgentMetadata {
  model_type: string;
  training_dataset: string;
  accuracy: number;
  roc_auc: number;
  top_features: Array<{ feature: string; importance: number }>;
  failure_modes: string[];
}

export interface MaintenanceModuleSnapshot {
  module: {
    id: string;
    title: string;
    backend_runtime: string;
    api_keys_required: boolean;
  };
  ml_agent?: MlAgentMetadata;
  facility: Facility;
  facilities: Facility[];
  kpis: MaintenanceKpis;
  health_distribution: HealthDistributionTier[];
  assets: Asset[];
  work_orders: MaintenanceRecord[];
  alerts: MaintenanceAlert[];
  kaggle_sources: KaggleSourceMetadata[];
}

export interface AssetDetailResponse {
  asset: Asset;
  telemetry: AssetTelemetryPoint[];
  work_orders: MaintenanceRecord[];
  alerts: MaintenanceAlert[];
}

// Module 3: Occupancy & Security Intelligence
export type OccupancyZoneStatus = 'Available' | 'Busy' | 'Overcrowded';

export interface OccupancyZone {
  zone_id: string;
  floor_label: string;
  zone_name: string;
  zone_type: string;
  capacity: number;
  occupancy: number;
  utilization_pct: number;
  status: OccupancyZoneStatus;
  updated_at: string;
}

export interface OccupancyModuleSnapshot {
  module: {
    id: string;
    title: string;
    forecast_method: string;
    api_keys_required: boolean;
  };
  facility: Facility;
  facilities: Facility[];
  kpis: {
    current_occupancy: number;
    total_capacity: number;
    utilization_pct: number;
    zones_monitored: number;
    overcrowded_zones: number;
    forecast_accuracy_pct: number;
  };
  zones: OccupancyZone[];
  forecast: Array<{
    timestamp: string;
    hour_label: string;
    predicted_occupancy: number;
  }>;
  insights: Array<{
    type: 'warning' | 'success' | 'info';
    title: string;
    message: string;
  }>;
}

export type SecurityScenarioId =
  | 'authorized_entry'
  | 'invalid_badge'
  | 'after_hours'
  | 'tailgating';

export interface SecurityEvent {
  event_id: string;
  facility_id: string;
  timestamp: string;
  zone_id: string;
  zone_name: string | null;
  floor_label: string | null;
  event_type: string;
  credential_ref: string;
  person_label: string;
  outcome: 'Granted' | 'Denied' | 'Flagged';
  severity: 'Info' | 'Warning' | 'Critical';
  details: string;
}

export interface SecurityAlert {
  alert_id: string;
  facility_id: string;
  event_id: string;
  severity: 'Warning' | 'Critical';
  message: string;
  created_at: string;
  is_acknowledged: number | boolean;
  acknowledged_at: string | null;
  event_type: string | null;
  zone_id: string | null;
  zone_name: string | null;
}

export interface SecurityModuleSnapshot {
  module: {
    id: string;
    title: string;
    event_source: string;
    api_keys_required: boolean;
  };
  facility: Facility;
  facilities: Facility[];
  kpis: {
    events_today: number;
    denied_events: number;
    flagged_events: number;
    open_alerts: number;
    high_risk_alerts: number;
  };
  events: SecurityEvent[];
  alerts: SecurityAlert[];
}


// Module 4 (Cost Optimization & Executive Intelligence) Types
export interface CostDistributionItem {
  report_id: string;
  category: string;
  amount: number;
  budget_limit: number;
  pct: number;
  projected_savings: number;
  vendor_name: string;
  vendor_score: number;
  under_budget: boolean;
}

export interface CostRecommendation {
  rec_id: string;
  title: string;
  category: string;
  annual_savings_usd: number;
  roi_pct: number;
  payback_months: number;
  rationale: string;
  applied: boolean;
}

export interface CostModuleSnapshot {
  module: {
    id: string;
    title: string;
    backend_runtime: string;
    api_keys_required: boolean;
  };
  ml_agent: {
    model_type: string;
    r2_score: number;
    ml_forecast_monthly_usd: number;
    spend_anomaly_detected: boolean;
  };
  facility: Facility;
  facilities: Facility[];
  kpis: {
    monthly_opex_usd: number;
    monthly_budget_usd: number;
    budget_utilization_pct: number;
    cost_reduction_pct: number;
    roi_generated_annual_usd: number;
    realized_annual_savings_usd: number;
    avg_vendor_score: number;
    optimizations_count: number;
  };
  cost_distribution: CostDistributionItem[];
  recommendations: CostRecommendation[];
}

export interface AgentMatrixItem {
  agent: string;
  module: string;
  status: string;
  score: number;
  headline: string;
  ml_method: string;
}

export interface CrossAgentInsight {
  id: string;
  agents: string[];
  severity: 'Critical' | 'Warning' | 'Optimal';
  title: string;
  description: string;
  impact_usd: number;
}

export interface AutomationLog {
  log_id: string;
  facility_id: string;
  channel: 'Email' | 'SMS' | 'Microsoft Teams' | 'Slack' | 'Work Order Ticket';
  recipient: string;
  trigger_source: string;
  message: string;
  status: string;
  created_at: string;
}

export interface ExecutiveIntelligenceSnapshot {
  module: {
    id: string;
    title: string;
    backend_runtime: string;
    api_keys_required: boolean;
  };
  facility: Facility;
  facilities: Facility[];
  kpis: {
    facility_health_score: number;
    cost_reduction_pct: number;
    roi_generated_annual_usd: number;
    optimizations_count: number;
    active_agents_count: number;
    cross_domain_anomalies: number;
  };
  agent_matrix: AgentMatrixItem[];
  cross_insights: CrossAgentInsight[];
  cost_distribution: CostDistributionItem[];
  automations: AutomationLog[];
}
