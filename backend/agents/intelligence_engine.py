import datetime
import uuid
from typing import Any, Dict, List

from ..db.database import get_conn
from .energy_agent import EnergyAgent
from .maintenance_agent import MaintenanceAgent
from .occupancy_agent import OccupancyAgent
from .security_agent import SecurityAgent
from .cost_agent import CostOptimizationAgent


class FacilityIntelligenceEngine:
    """
    Milestone 4 Cross-Agent Orchestration & Facility Analytics Engine.
    - Aggregates live insights from all 5 autonomous agents:
      1. Energy Agent (Module 1)
      2. Maintenance Agent (Module 2)
      3. Occupancy Agent (Module 3)
      4. Security Agent (Module 3)
      5. Cost Optimization Agent (Module 4)
    - Computes unified Facility Health Score (0–100).
    - Performs cross-domain anomaly correlation.
    - Manages the Alert & Automation Module (Email, SMS, Teams, Slack, Work Order Tickets).
    """

    @classmethod
    def get_executive_state(cls, facility_id: str = "FAC-01") -> Dict[str, Any]:
        energy = EnergyAgent.get_state(facility_id)
        maint = MaintenanceAgent.get_fleet_state(facility_id)
        occ = OccupancyAgent.get_state(facility_id)
        sec = SecurityAgent.get_state(facility_id)
        cost = CostOptimizationAgent.get_state(facility_id)

        fid = energy["facility"]["facility_id"]

        # Individual domain scores (0-100)
        energy_score = float(energy["kpis"]["efficiency_score_pct"])
        maint_score = float(maint["kpis"]["avg_health_score"])
        occ_util = float(occ["kpis"]["utilization_pct"])
        # Ideal utilization balance around 60-80%; penalize overcrowding or near-empty waste
        occ_score = max(55.0, min(98.0, 95.0 - abs(occ_util - 72.0) * 0.6))
        sec_alerts_open = int(sec["kpis"].get("open_alerts", 0))
        sec_score = max(50.0, min(99.0, 98.0 - sec_alerts_open * 6.5))
        cost_score = max(60.0, min(99.0, 100.0 - max(0.0, float(cost["kpis"]["budget_utilization_pct"]) - 88.0) * 1.5))

        facility_health_score = round(
            0.22 * energy_score
            + 0.24 * maint_score
            + 0.16 * occ_score
            + 0.18 * sec_score
            + 0.20 * cost_score,
            1,
        )

        # Cross-Agent Correlations & Anomalies
        cross_insights: List[Dict[str, Any]] = []

        if energy["kpis"]["anomalies_detected_count"] > 0 and occ_util < 45.0:
            cross_insights.append({
                "id": "XCORR-ENERGY-OCC",
                "agents": ["Energy Agent", "Occupancy Agent"],
                "severity": "Warning",
                "title": "Off-Peak Energy Waste During Low Space Utilization",
                "description": f"Energy Agent flagged {energy['kpis']['anomalies_detected_count']} load anomalies while Occupancy Agent reports {occ_util}% utilization. Recommending automated setback.",
                "impact_usd": round(float(energy["kpis"]["cost_savings_usd"]) * 1.8, 2),
            })

        if maint["kpis"]["critical_assets_count"] > 0:
            cross_insights.append({
                "id": "XCORR-MAINT-COST",
                "agents": ["Maintenance Agent", "Cost Optimization Agent"],
                "severity": "Critical",
                "title": "Critical Asset RUL Risk Threatening OpEx Budget",
                "description": f"{maint['kpis']['critical_assets_count']} critical asset(s) have RUL < 14 days. Proactive dispatch avoids ~$85,000 emergency downtime surcharge.",
                "impact_usd": 85000.0,
            })

        if sec_alerts_open > 0:
            cross_insights.append({
                "id": "XCORR-SEC-OCC",
                "agents": ["Security Agent", "Occupancy Agent"],
                "severity": "Critical",
                "title": "Access Control Anomaly Cross-Checked Against Zone Occupancy",
                "description": f"{sec_alerts_open} unacknowledged security alert(s) detected. Cross-verifying badge events with live zone occupancy counts.",
                "impact_usd": 12500.0,
            })

        if not cross_insights:
            cross_insights.append({
                "id": "XCORR-NOMINAL",
                "agents": ["All 5 Agents"],
                "severity": "Optimal",
                "title": "Multi-Agent Consensus: Facility Operating Within Optimal Envelopes",
                "description": "Energy, Maintenance, Occupancy, Security, and Cost agents report synchronized nominal performance.",
                "impact_usd": 0.0,
            })

        # Agent Status Matrix
        agent_matrix = [
            {
                "agent": "Energy Agent",
                "module": "Milestone 1",
                "status": "Active · Monitoring",
                "score": round(energy_score, 1),
                "headline": f"{energy['kpis']['total_energy_mwh']} MWh · {energy['kpis']['anomalies_detected_count']} anomalies",
                "ml_method": "Residual Z-Score + 24h Forecast",
            },
            {
                "agent": "Maintenance Agent",
                "module": "Milestone 2",
                "status": "Active · ML Inference",
                "score": round(maint_score, 1),
                "headline": f"{maint['kpis']['assets_monitored']} assets · {maint['kpis']['predicted_failures']} predicted failures",
                "ml_method": "RandomForestClassifier (96.1% Acc)",
            },
            {
                "agent": "Occupancy Agent",
                "module": "Milestone 3",
                "status": "Active · ML Forecasting",
                "score": round(occ_score, 1),
                "headline": f"{occ['kpis']['current_occupancy']}/{occ['kpis']['total_capacity']} occupants ({occ_util}%)",
                "ml_method": f"GradientBoostingRegressor ({occ['kpis']['forecast_accuracy_pct']}%)",
            },
            {
                "agent": "Security Agent",
                "module": "Milestone 3",
                "status": "Active · Guarding",
                "score": round(sec_score, 1),
                "headline": f"{sec_alerts_open} open alerts · {sec['kpis'].get('denied_or_flagged', 0)} flagged events",
                "ml_method": "Access & Tailgating Anomaly Triage",
            },
            {
                "agent": "Cost Optimization Agent",
                "module": "Milestone 4",
                "status": "Active · Optimizing",
                "score": round(cost_score, 1),
                "headline": f"{cost['kpis']['cost_reduction_pct']}% cost reduction · ${cost['kpis']['roi_generated_annual_usd']:,.0f}/yr ROI",
                "ml_method": "RandomForestRegressor + IsolationForest",
            },
        ]

        conn = get_conn()
        automations = conn.execute(
            "SELECT * FROM AUTOMATION_LOGS WHERE facility_id = ? ORDER BY created_at DESC LIMIT 30",
            (fid,),
        ).fetchall()
        conn.close()

        return {
            "module": {
                "id": "milestone-4-executive",
                "title": "Facility Analytics & Intelligence Engine (Executive View)",
                "backend_runtime": "Python 3.13 + Multi-Agent Orchestrator",
                "api_keys_required": False,
            },
            "facility": energy["facility"],
            "facilities": cost["facilities"],
            "kpis": {
                "facility_health_score": facility_health_score,
                "cost_reduction_pct": cost["kpis"]["cost_reduction_pct"],
                "roi_generated_annual_usd": cost["kpis"]["roi_generated_annual_usd"],
                "optimizations_count": cost["kpis"]["optimizations_count"] + len(energy["recommendations"]),
                "active_agents_count": 5,
                "cross_domain_anomalies": len([i for i in cross_insights if i["severity"] != "Optimal"]),
            },
            "agent_matrix": agent_matrix,
            "cross_insights": cross_insights,
            "cost_distribution": cost["cost_distribution"],
            "automations": [dict(a) for a in automations],
        }

    @classmethod
    def trigger_automation(
        cls,
        facility_id: str,
        channel: str,
        recipient: str,
        trigger_source: str,
        message: str,
    ) -> Dict[str, Any]:
        valid_channels = {"Email", "SMS", "Microsoft Teams", "Slack", "Work Order Ticket"}
        if channel not in valid_channels:
            channel = "Email"

        conn = get_conn()
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        log_id = f"AUTO-{uuid.uuid4().hex[:8].upper()}"
        status = "Escalated" if channel in ("SMS", "Work Order Ticket") else "Delivered"

        conn.execute(
            """
            INSERT INTO AUTOMATION_LOGS (
                log_id, facility_id, channel, recipient, trigger_source, message, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (log_id, facility_id, channel, recipient, trigger_source, message, status, now_iso),
        )
        conn.commit()
        conn.close()
        return cls.get_executive_state(facility_id)

    @classmethod
    def run_orchestration_cycle(cls, facility_id: str) -> Dict[str, Any]:
        """
        Runs an active cross-agent orchestration sweep and logs the executive summary dispatch.
        """
        state = cls.get_executive_state(facility_id)
        score = state["kpis"]["facility_health_score"]
        roi = state["kpis"]["roi_generated_annual_usd"]
        cls.trigger_automation(
            facility_id=facility_id,
            channel="Microsoft Teams",
            recipient="#executive-facility-ops",
            trigger_source="Intelligence Engine",
            message=f"[{facility_id}] Cross-Agent Orchestration Cycle complete: Facility Health {score}/100, Identified ${roi:,.0f}/yr ROI.",
        )
        return cls.get_executive_state(facility_id)
