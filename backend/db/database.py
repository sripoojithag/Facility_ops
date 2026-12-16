import os
import sqlite3

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "facility_energy.db")


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_conn()
    cur = conn.cursor()

    # 1. FACILITIES table
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS FACILITIES (
            facility_id TEXT PRIMARY KEY,
            facility_name TEXT NOT NULL,
            facility_type TEXT NOT NULL,
            location TEXT NOT NULL,
            square_feet INTEGER NOT NULL,
            year_built INTEGER NOT NULL,
            kaggle_site_ref TEXT NOT NULL,
            base_kwh REAL NOT NULL,
            active_scenario TEXT NOT NULL DEFAULT 'baseline',
            lighting_setback_active INTEGER NOT NULL DEFAULT 0,
            hvac_deadband_c REAL NOT NULL DEFAULT 1.5,
            applied_recs TEXT NOT NULL DEFAULT '[]'
        )
        """
    )

    # 2. ENERGY_USAGE table (Module 1)
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS ENERGY_USAGE (
            energy_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            hour_label TEXT NOT NULL,
            electricity_usage REAL NOT NULL,
            chilled_water_usage REAL NOT NULL,
            water_usage REAL NOT NULL,
            predicted_usage REAL NOT NULL,
            outdoor_temp_c REAL NOT NULL,
            hvac_efficiency_cop REAL NOT NULL,
            lighting_load_pct REAL NOT NULL,
            anomaly_score REAL NOT NULL,
            is_anomaly INTEGER NOT NULL,
            ground_truth_anomaly INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id)
        )
        """
    )

    # 3. ASSETS table (Module 2: Equipment Monitoring & Health Scoring)
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS ASSETS (
            asset_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            asset_name TEXT NOT NULL,
            asset_type TEXT NOT NULL,
            status TEXT NOT NULL,
            model_number TEXT NOT NULL,
            location_zone TEXT NOT NULL,
            installation_date TEXT NOT NULL,
            operating_hours REAL NOT NULL,
            criticality TEXT NOT NULL,
            health_score REAL NOT NULL,
            predicted_rul_days REAL NOT NULL,
            failure_probability REAL NOT NULL,
            vibration_mm_s REAL NOT NULL,
            temperature_c REAL NOT NULL,
            rotational_speed_rpm REAL NOT NULL,
            torque_nm REAL NOT NULL,
            power_draw_kw REAL NOT NULL,
            tool_wear_min REAL NOT NULL DEFAULT 0.0,
            last_inspected_at TEXT NOT NULL,
            next_scheduled_maintenance TEXT NOT NULL,
            kaggle_asset_ref TEXT NOT NULL,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id)
        )
        """
    )

    # 4. MAINTENANCE_RECORDS table (Module 2: Work Orders & Asset History)
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS MAINTENANCE_RECORDS (
            maintenance_id TEXT PRIMARY KEY,
            asset_id TEXT NOT NULL,
            facility_id TEXT NOT NULL,
            issue_type TEXT NOT NULL,
            maintenance_date TEXT NOT NULL,
            scheduled_date TEXT NOT NULL,
            completion_date TEXT,
            priority TEXT NOT NULL,
            technician TEXT NOT NULL,
            status TEXT NOT NULL,
            notes TEXT NOT NULL,
            estimated_cost_usd REAL NOT NULL,
            actual_cost_usd REAL NOT NULL DEFAULT 0.0,
            downtime_hours REAL NOT NULL DEFAULT 0.0,
            auto_generated_by_agent INTEGER NOT NULL DEFAULT 1,
            FOREIGN KEY (asset_id) REFERENCES ASSETS(asset_id),
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id)
        )
        """
    )

    # 5. ALERTS table (Module 2: Predictive Maintenance Alerts)
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS ALERTS (
            alert_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            asset_id TEXT,
            alert_type TEXT NOT NULL,
            severity TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL,
            is_acknowledged INTEGER NOT NULL DEFAULT 0,
            acknowledged_at TEXT,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id)
        )
        """
    )

    # 6. ASSET_TELEMETRY table (Module 2: Time-series sensor history & Kaggle readings)
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS ASSET_TELEMETRY (
            telemetry_id TEXT PRIMARY KEY,
            asset_id TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            vibration_rms REAL NOT NULL,
            temperature_c REAL NOT NULL,
            rotational_speed_rpm REAL NOT NULL,
            torque_nm REAL NOT NULL,
            tool_wear_min REAL NOT NULL,
            health_score REAL NOT NULL,
            is_anomaly INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY (asset_id) REFERENCES ASSETS(asset_id)
        )
        """
    )

    # 7. KAGGLE_SOURCES table
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS KAGGLE_SOURCES (
            source_id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            kaggle_slug TEXT NOT NULL,
            rows_loaded INTEGER NOT NULL,
            columns_summary TEXT NOT NULL,
            ingested_at TEXT NOT NULL
        )
        """
    )

    # 8. OCCUPANCY_ZONES and OCCUPANCY_HISTORY (Module 3: Space Intelligence)
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS OCCUPANCY_ZONES (
            zone_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            floor_label TEXT NOT NULL,
            zone_name TEXT NOT NULL,
            zone_type TEXT NOT NULL,
            capacity INTEGER NOT NULL,
            current_occupancy INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS OCCUPANCY_HISTORY (
            reading_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            zone_id TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            occupancy INTEGER NOT NULL,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id),
            FOREIGN KEY (zone_id) REFERENCES OCCUPANCY_ZONES(zone_id)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS ACCESS_EVENTS (
            event_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            zone_id TEXT NOT NULL,
            event_type TEXT NOT NULL,
            credential_ref TEXT NOT NULL,
            person_label TEXT NOT NULL,
            outcome TEXT NOT NULL,
            severity TEXT NOT NULL,
            details TEXT NOT NULL,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS SECURITY_ALERTS (
            alert_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            event_id TEXT NOT NULL,
            severity TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL,
            is_acknowledged INTEGER NOT NULL DEFAULT 0,
            acknowledged_at TEXT,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id),
            FOREIGN KEY (event_id) REFERENCES ACCESS_EVENTS(event_id)
        )
        """
    )

    # 9. COST_REPORTS, COST_RECOMMENDATIONS & AUTOMATION_LOGS (Module 4: Cost & Executive Intelligence)
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS COST_REPORTS (
            report_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            category TEXT NOT NULL,
            amount REAL NOT NULL,
            budget_limit REAL NOT NULL,
            projected_savings REAL NOT NULL,
            vendor_name TEXT NOT NULL,
            vendor_score REAL NOT NULL,
            report_date TEXT NOT NULL,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS COST_RECOMMENDATIONS (
            rec_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            annual_savings_usd REAL NOT NULL,
            roi_pct REAL NOT NULL,
            payback_months REAL NOT NULL,
            rationale TEXT NOT NULL,
            applied INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS AUTOMATION_LOGS (
            log_id TEXT PRIMARY KEY,
            facility_id TEXT NOT NULL,
            channel TEXT NOT NULL,
            recipient TEXT NOT NULL,
            trigger_source TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (facility_id) REFERENCES FACILITIES(facility_id)
        )
        """
    )

    conn.commit()

    # Import seed logic dynamically to avoid circular dependencies
    from .seed_data import seed_all_if_needed
    seed_all_if_needed(conn)
    from .occupancy_security_seed import seed_occupancy_security
    seed_occupancy_security(conn)
    from .cost_seed import seed_cost_and_automation
    seed_cost_and_automation(conn)

    conn.close()
