import datetime
import sqlite3


def seed_cost_and_automation(conn: sqlite3.Connection) -> None:
    cur = conn.cursor()
    existing_cost = cur.execute("SELECT COUNT(*) FROM COST_REPORTS").fetchone()[0]
    if existing_cost > 0:
        return

    facilities = cur.execute("SELECT facility_id, facility_name, base_kwh FROM FACILITIES ORDER BY facility_id").fetchall()
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    report_date = "2026-12-01"

    for idx, fac in enumerate(facilities):
        fid = fac["facility_id"]
        scale = float(fac["base_kwh"]) / 520.0

        # Cost distribution aligned with PDF (Energy 38%, Maintenance 25%, Security 18%, Admin 19%)
        categories = [
            ("Energy Costs", round(38400 * scale, 2), round(41000 * scale, 2), round(5800 * scale, 2), "Pacific Grid & HVAC Utility Co.", 89.0),
            ("Maintenance", round(25200 * scale, 2), round(27500 * scale, 2), round(4900 * scale, 2), "Apex MEP & Reliability Partners", 92.5),
            ("Security Operations", round(18150 * scale, 2), round(19000 * scale, 2), round(2100 * scale, 2), "Sentinel Access & CCTV Systems", 94.0),
            ("Administrative", round(19150 * scale, 2), round(20000 * scale, 2), round(1850 * scale, 2), "Metro Facility Services Group", 86.5),
        ]

        for c_idx, (cat, amt, budget, savings, vendor, vscore) in enumerate(categories):
            cur.execute(
                """
                INSERT INTO COST_REPORTS (
                    report_id, facility_id, category, amount, budget_limit,
                    projected_savings, vendor_name, vendor_score, report_date
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (f"COST-{fid}-{c_idx + 1:02d}", fid, cat, amt, budget, savings, vendor, vscore, report_date),
            )

        recs = [
            (
                f"CREC-{fid}-01",
                fid,
                "Consolidate Off-Peak HVAC & Lighting via Occupancy-Linked Schedules",
                "Energy Costs",
                round(68400 * scale, 2),
                312.0,
                3.8,
                "Cross-agent correlation shows 28% excess HVAC runtime during <15% floor occupancy hours (20:00–06:00).",
                0,
            ),
            (
                f"CREC-{fid}-02",
                fid,
                "Shift Chiller & Pump Servicing from Emergency Callouts to Predictive Contracts",
                "Maintenance",
                round(54200 * scale, 2),
                245.0,
                4.9,
                "Predictive RUL scheduling eliminates 3.2x overtime vendor surcharges on catastrophic bearing/motor failures.",
                0,
            ),
            (
                f"CREC-{fid}-03",
                fid,
                "Consolidate Low-Utilization Floor Zones & Renegotiate Janitorial/Security SLA",
                "Administrative",
                round(26500 * scale, 2),
                185.0,
                6.2,
                "Consolidating underutilized wings after 18:00 reduces security patrol & custodial vendor hours by 14%.",
                0,
            ),
        ]
        for rec in recs:
            cur.execute(
                """
                INSERT INTO COST_RECOMMENDATIONS (
                    rec_id, facility_id, title, category, annual_savings_usd,
                    roi_pct, payback_months, rationale, applied
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                rec,
            )

        automations = [
            (
                f"AUTO-{fid}-01",
                fid,
                "Microsoft Teams",
                "#facility-ops-alerts",
                "Maintenance Agent",
                f"[{fid}] Critical RUL warning escalated to MEP Lead with auto-dispatched work order.",
                "Delivered",
                now_iso,
            ),
            (
                f"AUTO-{fid}-02",
                fid,
                "Email",
                "facilities-director@enterprise.io",
                "Cost Agent",
                f"[{fid}] Monthly Executive ROI & Budget Compliance digest generated (23% cost reduction opportunity).",
                "Delivered",
                now_iso,
            ),
            (
                f"AUTO-{fid}-03",
                fid,
                "Slack",
                "#sec-ops-soc",
                "Security Agent",
                f"[{fid}] After-hours badge anomaly correlated with zone occupancy = 0; SOC incident ticket opened.",
                "Escalated",
                now_iso,
            ),
        ]
        for auto in automations:
            cur.execute(
                """
                INSERT INTO AUTOMATION_LOGS (
                    log_id, facility_id, channel, recipient, trigger_source, message, status, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                auto,
            )

    conn.commit()
