import datetime
import json
import math
import sqlite3

FACILITIES_SEED = [
    {
        "facility_id": "FAC-01",
        "facility_name": "Meridian Corporate Tower",
        "facility_type": "Corporate Office",
        "location": "San Jose, CA",
        "square_feet": 185000,
        "year_built": 2016,
        "kaggle_site_ref": "ASHRAE Site 0 · Bldg 104",
        "base_kwh": 520.0,
    },
    {
        "facility_id": "FAC-02",
        "facility_name": "Nexus Innovation IT Park",
        "facility_type": "IT Park",
        "location": "Austin, TX",
        "square_feet": 310000,
        "year_built": 2019,
        "kaggle_site_ref": "ASHRAE Site 2 · Bldg 247",
        "base_kwh": 890.0,
    },
    {
        "facility_id": "FAC-03",
        "facility_name": "St. Jude Research Hospital",
        "facility_type": "Hospital",
        "location": "Boston, MA",
        "square_feet": 240000,
        "year_built": 2014,
        "kaggle_site_ref": "ASHRAE Site 3 · Bldg 512",
        "base_kwh": 740.0,
    },
    {
        "facility_id": "FAC-04",
        "facility_name": "Horizon University Science Hall",
        "facility_type": "University",
        "location": "Seattle, WA",
        "square_feet": 142000,
        "year_built": 2018,
        "kaggle_site_ref": "ASHRAE Site 5 · Bldg 809",
        "base_kwh": 410.0,
    },
]

ASSETS_SEED = [
    # FAC-01: Meridian Corporate Tower
    {
        "asset_id": "AST-01-CHILLER-A",
        "facility_id": "FAC-01",
        "asset_name": "Chiller Unit A (Centrifugal 500-Ton)",
        "asset_type": "Centrifugal Chiller",
        "status": "Warning",
        "model_number": "York YK-500C",
        "location_zone": "Basement Mechanical Plant B1",
        "installation_date": "2018-04-12",
        "operating_hours": 32410.5,
        "criticality": "Critical",
        "health_score": 68.4,
        "predicted_rul_days": 24.5,
        "failure_probability": 0.32,
        "vibration_mm_s": 4.82,
        "temperature_c": 56.4,
        "rotational_speed_rpm": 2980.0,
        "torque_nm": 42.6,
        "power_draw_kw": 182.4,
        "tool_wear_min": 178.0,
        "last_inspected_at": "2026-10-15T09:30:00Z",
        "next_scheduled_maintenance": "2026-11-28",
        "kaggle_asset_ref": "AI4I-2020-M-3418 (HDF Risk)",
    },
    {
        "asset_id": "AST-01-AHU-04",
        "facility_id": "FAC-01",
        "asset_name": "Primary Floor 4 VAV AHU",
        "asset_type": "Air Handling Unit",
        "status": "Operational",
        "model_number": "Trane Climate-Pak 40",
        "location_zone": "Floor 4 Mechanical Loft",
        "installation_date": "2019-08-20",
        "operating_hours": 18950.0,
        "criticality": "Medium",
        "health_score": 93.8,
        "predicted_rul_days": 185.0,
        "failure_probability": 0.05,
        "vibration_mm_s": 1.15,
        "temperature_c": 24.2,
        "rotational_speed_rpm": 1420.0,
        "torque_nm": 18.2,
        "power_draw_kw": 34.2,
        "tool_wear_min": 35.0,
        "last_inspected_at": "2026-11-01T14:00:00Z",
        "next_scheduled_maintenance": "2027-02-15",
        "kaggle_asset_ref": "AI4I-2020-L-1024 (Nominal)",
    },
    {
        "asset_id": "AST-01-PUMP-02",
        "facility_id": "FAC-01",
        "asset_name": "Condenser Water Circulation Pump 2",
        "asset_type": "Circulation Pump",
        "status": "Warning",
        "model_number": "Grundfos NK-125-250",
        "location_zone": "Basement Hydronic Vault",
        "installation_date": "2017-03-10",
        "operating_hours": 41200.0,
        "criticality": "High",
        "health_score": 58.2,
        "predicted_rul_days": 14.0,
        "failure_probability": 0.44,
        "vibration_mm_s": 5.75,
        "temperature_c": 64.8,
        "rotational_speed_rpm": 1780.0,
        "torque_nm": 38.5,
        "power_draw_kw": 45.0,
        "tool_wear_min": 215.0,
        "last_inspected_at": "2026-10-22T11:00:00Z",
        "next_scheduled_maintenance": "2026-11-26",
        "kaggle_asset_ref": "AI4I-2020-M-4890 (Cavitation/OSF)",
    },
    {
        "asset_id": "AST-01-GEN-01",
        "facility_id": "FAC-01",
        "asset_name": "Cummins 1250kVA Emergency Generator",
        "asset_type": "Backup Generator",
        "status": "Operational",
        "model_number": "Cummins QSK50-G4",
        "location_zone": "Exterior Service Pad East",
        "installation_date": "2016-11-05",
        "operating_hours": 1240.0,
        "criticality": "Critical",
        "health_score": 91.0,
        "predicted_rul_days": 310.0,
        "failure_probability": 0.07,
        "vibration_mm_s": 1.40,
        "temperature_c": 38.0,
        "rotational_speed_rpm": 1500.0,
        "torque_nm": 85.0,
        "power_draw_kw": 12.0,
        "tool_wear_min": 28.0,
        "last_inspected_at": "2026-11-10T10:00:00Z",
        "next_scheduled_maintenance": "2027-05-10",
        "kaggle_asset_ref": "AI4I-2020-H-802 (Standby Ready)",
    },
    {
        "asset_id": "AST-01-ELEV-03",
        "facility_id": "FAC-01",
        "asset_name": "Express Passenger Elevator Motor 3",
        "asset_type": "Traction Motor",
        "status": "Critical",
        "model_number": "Otis ReGen-160",
        "location_zone": "Roof Machine Room East",
        "installation_date": "2016-05-18",
        "operating_hours": 48920.0,
        "criticality": "Critical",
        "health_score": 41.5,
        "predicted_rul_days": 4.8,
        "failure_probability": 0.78,
        "vibration_mm_s": 7.45,
        "temperature_c": 79.2,
        "rotational_speed_rpm": 1240.0,
        "torque_nm": 64.2,
        "tool_wear_min": 242.0,
        "power_draw_kw": 58.0,
        "last_inspected_at": "2026-11-14T16:15:00Z",
        "next_scheduled_maintenance": "2026-11-24",
        "kaggle_asset_ref": "AI4I-2020-H-6712 (TWF/PWF Failure Risk)",
    },

    # FAC-02: Nexus Innovation IT Park
    {
        "asset_id": "AST-02-CRAC-01",
        "facility_id": "FAC-02",
        "asset_name": "Data Center Precision CRAC Unit 1",
        "asset_type": "Precision CRAC",
        "status": "Operational",
        "model_number": "Liebert Deluxe HPM-60",
        "location_zone": "Server Hall Alpha",
        "installation_date": "2020-02-15",
        "operating_hours": 24100.0,
        "criticality": "Critical",
        "health_score": 89.5,
        "predicted_rul_days": 120.0,
        "failure_probability": 0.08,
        "vibration_mm_s": 1.62,
        "temperature_c": 21.8,
        "rotational_speed_rpm": 1820.0,
        "torque_nm": 24.0,
        "power_draw_kw": 62.0,
        "tool_wear_min": 60.0,
        "last_inspected_at": "2026-11-05T08:00:00Z",
        "next_scheduled_maintenance": "2027-01-20",
        "kaggle_asset_ref": "AI4I-2020-M-2104 (Optimal)",
    },
    {
        "asset_id": "AST-02-CRAC-02",
        "facility_id": "FAC-02",
        "asset_name": "Data Center Precision CRAC Unit 2",
        "asset_type": "Precision CRAC",
        "status": "Critical",
        "model_number": "Liebert Deluxe HPM-60",
        "location_zone": "Server Hall Beta",
        "installation_date": "2019-11-10",
        "operating_hours": 31050.0,
        "criticality": "Critical",
        "health_score": 36.8,
        "predicted_rul_days": 3.2,
        "failure_probability": 0.84,
        "vibration_mm_s": 8.10,
        "temperature_c": 82.5,
        "rotational_speed_rpm": 1150.0,
        "torque_nm": 72.8,
        "power_draw_kw": 88.5,
        "tool_wear_min": 251.0,
        "last_inspected_at": "2026-11-15T15:20:00Z",
        "next_scheduled_maintenance": "2026-11-23",
        "kaggle_asset_ref": "AI4I-2020-H-5120 (HDF/Overstrain Anomaly)",
    },
    {
        "asset_id": "AST-02-COOL-TWR",
        "facility_id": "FAC-02",
        "asset_name": "Cooling Tower Fan Cell B",
        "asset_type": "Cooling Tower",
        "status": "Warning",
        "model_number": "Marley NC-Everest 8414",
        "location_zone": "Roof Cooling Deck",
        "installation_date": "2019-05-12",
        "operating_hours": 26800.0,
        "criticality": "High",
        "health_score": 64.0,
        "predicted_rul_days": 21.0,
        "failure_probability": 0.38,
        "vibration_mm_s": 5.20,
        "temperature_c": 46.5,
        "rotational_speed_rpm": 980.0,
        "torque_nm": 52.0,
        "power_draw_kw": 42.0,
        "tool_wear_min": 182.0,
        "last_inspected_at": "2026-10-28T13:45:00Z",
        "next_scheduled_maintenance": "2026-12-02",
        "kaggle_asset_ref": "AI4I-2020-L-3901 (Fan Imbalance)",
    },
    {
        "asset_id": "AST-02-UPS-01",
        "facility_id": "FAC-02",
        "asset_name": "Flywheel Active Power UPS 1MW",
        "asset_type": "UPS Energy System",
        "status": "Operational",
        "model_number": "Active Power CleanSource 1000",
        "location_zone": "Substation Room B",
        "installation_date": "2020-01-18",
        "operating_hours": 29800.0,
        "criticality": "Critical",
        "health_score": 95.4,
        "predicted_rul_days": 260.0,
        "failure_probability": 0.04,
        "vibration_mm_s": 0.85,
        "temperature_c": 26.0,
        "rotational_speed_rpm": 7700.0,
        "torque_nm": 14.5,
        "power_draw_kw": 18.0,
        "tool_wear_min": 20.0,
        "last_inspected_at": "2026-11-12T11:00:00Z",
        "next_scheduled_maintenance": "2027-04-18",
        "kaggle_asset_ref": "AI4I-2020-H-104 (Flywheel Nominal)",
    },

    # FAC-03: St. Jude Research Hospital
    {
        "asset_id": "AST-03-MED-AIR",
        "facility_id": "FAC-03",
        "asset_name": "Surgical Cleanroom Medical Air Compressor",
        "asset_type": "Medical Air Compressor",
        "status": "Operational",
        "model_number": "BeaconMedaes Scroll-Air 15",
        "location_zone": "Surgical Wing Basement",
        "installation_date": "2015-09-14",
        "operating_hours": 37600.0,
        "criticality": "Critical",
        "health_score": 91.2,
        "predicted_rul_days": 160.0,
        "failure_probability": 0.06,
        "vibration_mm_s": 1.35,
        "temperature_c": 42.0,
        "rotational_speed_rpm": 1750.0,
        "torque_nm": 22.0,
        "power_draw_kw": 28.5,
        "tool_wear_min": 52.0,
        "last_inspected_at": "2026-11-08T09:00:00Z",
        "next_scheduled_maintenance": "2027-02-08",
        "kaggle_asset_ref": "AI4I-2020-M-1845 (Cleanroom Cert)",
    },
    {
        "asset_id": "AST-03-ISOL-EXH",
        "facility_id": "FAC-03",
        "asset_name": "Biosafety Level-3 Isolation Exhaust Fan",
        "asset_type": "Isolation Exhaust Blower",
        "status": "Critical",
        "model_number": "Greenheck Vektor-MD 42",
        "location_zone": "Roof Bio-Containment Deck",
        "installation_date": "2015-03-22",
        "operating_hours": 46200.0,
        "criticality": "Critical",
        "health_score": 45.2,
        "predicted_rul_days": 6.5,
        "failure_probability": 0.72,
        "vibration_mm_s": 6.95,
        "temperature_c": 74.0,
        "rotational_speed_rpm": 1410.0,
        "torque_nm": 61.0,
        "power_draw_kw": 44.0,
        "tool_wear_min": 236.0,
        "last_inspected_at": "2026-11-13T10:30:00Z",
        "next_scheduled_maintenance": "2026-11-25",
        "kaggle_asset_ref": "AI4I-2020-H-4991 (Bearing Degradation)",
    },
    {
        "asset_id": "AST-03-CHILLER",
        "facility_id": "FAC-03",
        "asset_name": "Trane 450-Ton Duplex Screw Chiller",
        "asset_type": "Centrifugal Chiller",
        "status": "Operational",
        "model_number": "Trane RTHD 450",
        "location_zone": "Central Plant B2",
        "installation_date": "2016-06-30",
        "operating_hours": 39500.0,
        "criticality": "Critical",
        "health_score": 86.0,
        "predicted_rul_days": 115.0,
        "failure_probability": 0.11,
        "vibration_mm_s": 2.10,
        "temperature_c": 49.5,
        "rotational_speed_rpm": 2940.0,
        "torque_nm": 36.0,
        "power_draw_kw": 164.0,
        "tool_wear_min": 95.0,
        "last_inspected_at": "2026-10-30T15:00:00Z",
        "next_scheduled_maintenance": "2027-01-15",
        "kaggle_asset_ref": "AI4I-2020-M-3200 (Nominal Chiller)",
    },

    # FAC-04: Horizon University Science Hall
    {
        "asset_id": "AST-04-FUME-01",
        "facility_id": "FAC-04",
        "asset_name": "Chemistry Lab Variable Fume Hood Blower Bank",
        "asset_type": "Lab Exhaust System",
        "status": "Operational",
        "model_number": "Labconco Protector Premier",
        "location_zone": "Science Penthouse B4",
        "installation_date": "2018-07-25",
        "operating_hours": 21400.0,
        "criticality": "High",
        "health_score": 92.5,
        "predicted_rul_days": 175.0,
        "failure_probability": 0.05,
        "vibration_mm_s": 1.25,
        "temperature_c": 26.5,
        "rotational_speed_rpm": 1650.0,
        "torque_nm": 21.0,
        "power_draw_kw": 29.0,
        "tool_wear_min": 44.0,
        "last_inspected_at": "2026-11-02T13:00:00Z",
        "next_scheduled_maintenance": "2027-03-10",
        "kaggle_asset_ref": "AI4I-2020-L-882 (Lab Exhaust Nominal)",
    },
    {
        "asset_id": "AST-04-HVAC-CTR",
        "facility_id": "FAC-04",
        "asset_name": "Auditorium Main Air Handling Unit 1",
        "asset_type": "Air Handling Unit",
        "status": "Warning",
        "model_number": "Carrier WeatherMaker 50TC",
        "location_zone": "Auditorium Roof Deck",
        "installation_date": "2018-01-15",
        "operating_hours": 33200.0,
        "criticality": "Medium",
        "health_score": 55.4,
        "predicted_rul_days": 16.5,
        "failure_probability": 0.46,
        "vibration_mm_s": 5.45,
        "temperature_c": 62.0,
        "rotational_speed_rpm": 1280.0,
        "torque_nm": 49.5,
        "power_draw_kw": 51.0,
        "tool_wear_min": 208.0,
        "last_inspected_at": "2026-10-18T10:00:00Z",
        "next_scheduled_maintenance": "2026-11-27",
        "kaggle_asset_ref": "AI4I-2020-M-4190 (Belt Friction / Heat)",
    },
    {
        "asset_id": "AST-04-BOILER",
        "facility_id": "FAC-04",
        "asset_name": "Low-NOx Hydronic Condensing Boiler",
        "asset_type": "Hydronic Boiler",
        "status": "Operational",
        "model_number": "Aerco Benchmark 3000",
        "location_zone": "Central Boiler House",
        "installation_date": "2018-09-02",
        "operating_hours": 19800.0,
        "criticality": "High",
        "health_score": 84.0,
        "predicted_rul_days": 110.0,
        "failure_probability": 0.12,
        "vibration_mm_s": 1.70,
        "temperature_c": 68.0,
        "rotational_speed_rpm": 850.0,
        "torque_nm": 28.0,
        "power_draw_kw": 22.0,
        "tool_wear_min": 78.0,
        "last_inspected_at": "2026-10-25T14:30:00Z",
        "next_scheduled_maintenance": "2027-01-28",
        "kaggle_asset_ref": "AI4I-2020-L-1290 (Condensing Nominal)",
    },
]

MAINTENANCE_RECORDS_SEED = [
    {
        "maintenance_id": "WO-2026-8901",
        "asset_id": "AST-01-ELEV-03",
        "facility_id": "FAC-01",
        "issue_type": "Thermal Overstrain & Motor Bearing Failure",
        "maintenance_date": "2026-11-23T08:00:00Z",
        "scheduled_date": "2026-11-24",
        "completion_date": None,
        "priority": "Critical",
        "technician": "Marcus Vance (Elevator Specialist)",
        "status": "In Progress",
        "notes": "Predictive Maintenance Agent flagged RUL < 5 days with vibration 7.45 mm/s and stator core temp 79.2°C. Dispatched emergency rewinding & bearing overhaul.",
        "estimated_cost_usd": 4250.0,
        "actual_cost_usd": 0.0,
        "downtime_hours": 4.5,
        "auto_generated_by_agent": 1,
    },
    {
        "maintenance_id": "WO-2026-8902",
        "asset_id": "AST-01-PUMP-02",
        "facility_id": "FAC-01",
        "issue_type": "Impeller Cavitation & Mechanical Seal Wear",
        "maintenance_date": "2026-11-22T14:15:00Z",
        "scheduled_date": "2026-11-26",
        "completion_date": None,
        "priority": "High",
        "technician": "Sarah Lin (Hydronic Systems Lead)",
        "status": "Scheduled",
        "notes": "Agent detected acoustic vibration spike (5.75 mm/s) corresponding to AI4I overstrain failure signature. Seal kit ordered.",
        "estimated_cost_usd": 1850.0,
        "actual_cost_usd": 0.0,
        "downtime_hours": 2.0,
        "auto_generated_by_agent": 1,
    },
    {
        "maintenance_id": "WO-2026-8903",
        "asset_id": "AST-01-CHILLER-A",
        "facility_id": "FAC-01",
        "issue_type": "Refrigerant Pressure Differential & Oil Filter Inspection",
        "maintenance_date": "2026-11-20T10:00:00Z",
        "scheduled_date": "2026-11-28",
        "completion_date": None,
        "priority": "Medium",
        "technician": "Carlos Mendez (HVAC Master)",
        "status": "Open",
        "notes": "Health score dropped to 68.4. Predictive agent scheduled semi-annual compressor inspection before peak cooling demand.",
        "estimated_cost_usd": 1200.0,
        "actual_cost_usd": 0.0,
        "downtime_hours": 0.0,
        "auto_generated_by_agent": 1,
    },
    {
        "maintenance_id": "WO-2026-8840",
        "asset_id": "AST-01-AHU-04",
        "facility_id": "FAC-01",
        "issue_type": "MERV-14 Filter Replacement & Belt Tensioning",
        "maintenance_date": "2026-11-01T09:00:00Z",
        "scheduled_date": "2026-11-01",
        "completion_date": "2026-11-01T15:30:00Z",
        "priority": "Low",
        "technician": "Derrick Shaw",
        "status": "Completed",
        "notes": "Quarterly preventative service completed. Differential pressure restored to 0.18 in. w.g. Health score restored to 94.",
        "estimated_cost_usd": 450.0,
        "actual_cost_usd": 420.0,
        "downtime_hours": 1.5,
        "auto_generated_by_agent": 0,
    },
    {
        "maintenance_id": "WO-2026-8904",
        "asset_id": "AST-02-CRAC-02",
        "facility_id": "FAC-02",
        "issue_type": "Heat Dissipation Failure (HDF) & Compressor Overheating",
        "maintenance_date": "2026-11-23T06:30:00Z",
        "scheduled_date": "2026-11-23",
        "completion_date": None,
        "priority": "Critical",
        "technician": "Elena Rostova (Data Center MEP)",
        "status": "In Progress",
        "notes": "CRAC-02 compressor temperature exceeded 82°C with torque surge (72.8 Nm). Server rack cooling at risk. Immediate condenser flush required.",
        "estimated_cost_usd": 3800.0,
        "actual_cost_usd": 0.0,
        "downtime_hours": 3.0,
        "auto_generated_by_agent": 1,
    },
    {
        "maintenance_id": "WO-2026-8905",
        "asset_id": "AST-03-ISOL-EXH",
        "facility_id": "FAC-03",
        "issue_type": "Exhaust Motor Bearing Breakdown & Unbalance",
        "maintenance_date": "2026-11-22T16:00:00Z",
        "scheduled_date": "2026-11-25",
        "completion_date": None,
        "priority": "Critical",
        "technician": "Avery Chen (Hospital Compliance Tech)",
        "status": "Scheduled",
        "notes": "Negative room pressure warning; vibration at 6.95 mm/s. Agent triggered Priority-1 work order.",
        "estimated_cost_usd": 2900.0,
        "actual_cost_usd": 0.0,
        "downtime_hours": 0.0,
        "auto_generated_by_agent": 1,
    },
]

ALERTS_SEED = [
    {
        "alert_id": "ALT-2026-091",
        "facility_id": "FAC-01",
        "asset_id": "AST-01-ELEV-03",
        "alert_type": "Critical Failure Risk (RUL < 5 Days)",
        "severity": "Critical",
        "message": "Passenger Traction Motor 3 health index dropped to 41.5% with high vibration (7.45 mm/s) and thermal anomaly (79.2°C). Work order WO-2026-8901 auto-generated.",
        "created_at": "2026-11-23T08:00:00Z",
        "is_acknowledged": 0,
    },
    {
        "alert_id": "ALT-2026-092",
        "facility_id": "FAC-01",
        "asset_id": "AST-01-PUMP-02",
        "alert_type": "Abnormal Vibration Detected",
        "severity": "Warning",
        "message": "Condenser Circulation Pump 2 vibration reached 5.75 mm/s RMS (threshold: 4.50 mm/s). Impeller cavitation signature identified.",
        "created_at": "2026-11-22T14:15:00Z",
        "is_acknowledged": 0,
    },
    {
        "alert_id": "ALT-2026-093",
        "facility_id": "FAC-01",
        "asset_id": "AST-01-CHILLER-A",
        "alert_type": "Condition Degradation Warning",
        "severity": "Warning",
        "message": "Centrifugal Chiller Unit A operating hours crossed 32,400 hrs. Health score 68.4%. Preventative inspection scheduled for Nov 28.",
        "created_at": "2026-11-20T10:00:00Z",
        "is_acknowledged": 1,
    },
    {
        "alert_id": "ALT-2026-094",
        "facility_id": "FAC-02",
        "asset_id": "AST-02-CRAC-02",
        "alert_type": "Thermal Runaway / Heat Dissipation Failure",
        "severity": "Critical",
        "message": "Precision CRAC 2 reached 82.5°C process temperature. AI4I Heat Dissipation Failure flag active. Server Hall Beta redundancy compromised.",
        "created_at": "2026-11-23T06:30:00Z",
        "is_acknowledged": 0,
    },
    {
        "alert_id": "ALT-2026-095",
        "facility_id": "FAC-03",
        "asset_id": "AST-03-ISOL-EXH",
        "alert_type": "Critical Hospital Life-Safety Alert",
        "severity": "Critical",
        "message": "Biosafety Exhaust Blower health score 45.2%; high bearing wear detected. Failure probability 72%. Immediate servicing mandated.",
        "created_at": "2026-11-22T16:00:00Z",
        "is_acknowledged": 0,
    },
]


def seed_all_if_needed(conn: sqlite3.Connection) -> None:
    cur = conn.cursor()

    # Check FACILITIES
    fac_count = cur.execute("SELECT COUNT(*) FROM FACILITIES").fetchone()[0]
    if fac_count == 0:
        for fac in FACILITIES_SEED:
            cur.execute(
                """
                INSERT INTO FACILITIES (
                    facility_id, facility_name, facility_type, location,
                    square_feet, year_built, kaggle_site_ref, base_kwh,
                    active_scenario, lighting_setback_active, hvac_deadband_c, applied_recs
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'baseline', 0, 1.5, '[]')
                """,
                (
                    fac["facility_id"],
                    fac["facility_name"],
                    fac["facility_type"],
                    fac["location"],
                    fac["square_feet"],
                    fac["year_built"],
                    fac["kaggle_site_ref"],
                    fac["base_kwh"],
                ),
            )

    # Check ASSETS
    asset_count = cur.execute("SELECT COUNT(*) FROM ASSETS").fetchone()[0]
    if asset_count == 0:
        for a in ASSETS_SEED:
            cur.execute(
                """
                INSERT INTO ASSETS (
                    asset_id, facility_id, asset_name, asset_type, status,
                    model_number, location_zone, installation_date, operating_hours,
                    criticality, health_score, predicted_rul_days, failure_probability,
                    vibration_mm_s, temperature_c, rotational_speed_rpm, torque_nm,
                    power_draw_kw, tool_wear_min, last_inspected_at,
                    next_scheduled_maintenance, kaggle_asset_ref
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    a["asset_id"],
                    a["facility_id"],
                    a["asset_name"],
                    a["asset_type"],
                    a["status"],
                    a["model_number"],
                    a["location_zone"],
                    a["installation_date"],
                    a["operating_hours"],
                    a["criticality"],
                    a["health_score"],
                    a["predicted_rul_days"],
                    a["failure_probability"],
                    a["vibration_mm_s"],
                    a["temperature_c"],
                    a["rotational_speed_rpm"],
                    a["torque_nm"],
                    a["power_draw_kw"],
                    a["tool_wear_min"],
                    a["last_inspected_at"],
                    a["next_scheduled_maintenance"],
                    a["kaggle_asset_ref"],
                ),
            )
            # Seed 24 telemetry points for this asset
            seed_telemetry_for_asset(conn, a)

    # Check MAINTENANCE_RECORDS
    maint_count = cur.execute("SELECT COUNT(*) FROM MAINTENANCE_RECORDS").fetchone()[0]
    if maint_count == 0:
        for m in MAINTENANCE_RECORDS_SEED:
            cur.execute(
                """
                INSERT INTO MAINTENANCE_RECORDS (
                    maintenance_id, asset_id, facility_id, issue_type,
                    maintenance_date, scheduled_date, completion_date,
                    priority, technician, status, notes, estimated_cost_usd,
                    actual_cost_usd, downtime_hours, auto_generated_by_agent
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    m["maintenance_id"],
                    m["asset_id"],
                    m["facility_id"],
                    m["issue_type"],
                    m["maintenance_date"],
                    m["scheduled_date"],
                    m["completion_date"],
                    m["priority"],
                    m["technician"],
                    m["status"],
                    m["notes"],
                    m["estimated_cost_usd"],
                    m["actual_cost_usd"],
                    m["downtime_hours"],
                    m["auto_generated_by_agent"],
                ),
            )

    # Check ALERTS
    alert_count = cur.execute("SELECT COUNT(*) FROM ALERTS").fetchone()[0]
    if alert_count == 0:
        for al in ALERTS_SEED:
            cur.execute(
                """
                INSERT INTO ALERTS (
                    alert_id, facility_id, asset_id, alert_type, severity,
                    message, created_at, is_acknowledged, acknowledged_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    al["alert_id"],
                    al["facility_id"],
                    al["asset_id"],
                    al["alert_type"],
                    al["severity"],
                    al["message"],
                    al["created_at"],
                    al["is_acknowledged"],
                    None,
                ),
            )

    # Check KAGGLE_SOURCES
    cur.execute(
        """
        INSERT OR IGNORE INTO KAGGLE_SOURCES (source_id, name, kaggle_slug, rows_loaded, columns_summary, ingested_at)
        VALUES (
            'ai4i-2020-pm',
            'AI4I 2020 Predictive Maintenance Dataset',
            'kaggle.com/datasets/stephanmatzka/predictive-maintenance-dataset-ai4i-2020',
            10000,
            'UDI, Product ID, Type, Air temp [K], Process temp [K], Rotational speed [rpm], Torque [Nm], Tool wear [min], Machine failure, TWF, HDF, PWF, OSF, RNF',
            ?
        )
        """,
        (datetime.datetime.now(datetime.timezone.utc).isoformat(),),
    )
    conn.commit()


def seed_telemetry_for_asset(conn: sqlite3.Connection, asset: dict) -> None:
    base_time = datetime.datetime(2026, 11, 23, 18, 0, tzinfo=datetime.timezone.utc)
    base_health = float(asset["health_score"])
    base_vib = float(asset["vibration_mm_s"])
    base_temp = float(asset["temperature_c"])
    base_rpm = float(asset["rotational_speed_rpm"])
    base_torque = float(asset["torque_nm"])
    base_wear = float(asset.get("tool_wear_min", 40.0))

    is_degraded = base_health < 70.0

    for i in range(23, -1, -1):
        t = base_time - datetime.timedelta(hours=i)
        progress = (24 - i) / 24.0

        # Simulate gradual wear and telemetry variation
        if is_degraded:
            vib = round(base_vib * (0.85 + 0.18 * progress + 0.05 * math.sin(i * 1.2)), 2)
            temp = round(base_temp * (0.92 + 0.10 * progress + 0.02 * math.cos(i)), 1)
            health = round(max(20.0, base_health + (5.0 - 7.0 * progress)), 1)
            anom = 1 if (vib >= 4.5 or temp >= 65.0 or (is_degraded and i < 8)) else 0
        else:
            vib = round(base_vib * (0.95 + 0.10 * math.sin(i * 0.8)), 2)
            temp = round(base_temp * (0.98 + 0.04 * math.cos(i * 0.5)), 1)
            health = round(min(100.0, base_health + math.sin(i) * 0.8), 1)
            anom = 0

        rpm = round(base_rpm * (0.98 + 0.04 * math.sin(i)), 0)
        torque = round(base_torque * (0.97 + 0.06 * math.cos(i)), 1)
        wear = round(base_wear + progress * 8.5, 1)

        conn.execute(
            """
            INSERT OR REPLACE INTO ASSET_TELEMETRY (
                telemetry_id, asset_id, timestamp, vibration_rms, temperature_c,
                rotational_speed_rpm, torque_nm, tool_wear_min, health_score, is_anomaly
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                f"TEL-{asset['asset_id']}-{24 - i:02d}",
                asset["asset_id"],
                t.isoformat().replace("+00:00", "Z"),
                vib,
                temp,
                rpm,
                torque,
                wear,
                health,
                anom,
            ),
        )
