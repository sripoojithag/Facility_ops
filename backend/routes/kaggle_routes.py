import csv
import datetime
import io
import statistics
from typing import Any, Callable, Dict
from ..db.database import get_conn
from ..agents.energy_agent import EnergyAgent
from ..agents.maintenance_agent import MaintenanceAgent

SAMPLE_AI4I_ROWS = [
    {"UDI": 1, "Product_ID": "M14860", "Type": "M", "Air_Temp_K": 298.1, "Process_Temp_K": 308.6, "Rotational_Speed_rpm": 1551, "Torque_Nm": 42.8, "Tool_Wear_min": 0, "Machine_Failure": 0, "TWF": 0, "HDF": 0, "PWF": 0, "OSF": 0, "RNF": 0},
    {"UDI": 51, "Product_ID": "L47230", "Type": "L", "Air_Temp_K": 298.9, "Process_Temp_K": 309.1, "Rotational_Speed_rpm": 1410, "Torque_Nm": 65.7, "Tool_Wear_min": 191, "Machine_Failure": 1, "TWF": 1, "HDF": 0, "PWF": 0, "OSF": 0, "RNF": 0},
    {"UDI": 161, "Product_ID": "L47340", "Type": "L", "Air_Temp_K": 298.4, "Process_Temp_K": 308.2, "Rotational_Speed_rpm": 1282, "Torque_Nm": 60.7, "Tool_Wear_min": 216, "Machine_Failure": 1, "TWF": 0, "HDF": 0, "PWF": 0, "OSF": 1, "RNF": 0},
    {"UDI": 169, "Product_ID": "M15028", "Type": "M", "Air_Temp_K": 298.3, "Process_Temp_K": 308.1, "Rotational_Speed_rpm": 1412, "Torque_Nm": 52.3, "Tool_Wear_min": 172, "Machine_Failure": 0, "TWF": 0, "HDF": 0, "PWF": 0, "OSF": 0, "RNF": 0},
    {"UDI": 195, "Product_ID": "H29614", "Type": "H", "Air_Temp_K": 298.6, "Process_Temp_K": 308.5, "Rotational_Speed_rpm": 1334, "Torque_Nm": 67.8, "Tool_Wear_min": 242, "Machine_Failure": 1, "TWF": 0, "HDF": 1, "PWF": 0, "OSF": 1, "RNF": 0},
    {"UDI": 208, "Product_ID": "L47387", "Type": "L", "Air_Temp_K": 298.7, "Process_Temp_K": 308.7, "Rotational_Speed_rpm": 1435, "Torque_Nm": 48.2, "Tool_Wear_min": 42, "Machine_Failure": 0, "TWF": 0, "HDF": 0, "PWF": 0, "OSF": 0, "RNF": 0},
    {"UDI": 320, "Product_ID": "M15179", "Type": "M", "Air_Temp_K": 299.1, "Process_Temp_K": 309.4, "Rotational_Speed_rpm": 1250, "Torque_Nm": 75.0, "Tool_Wear_min": 225, "Machine_Failure": 1, "TWF": 0, "HDF": 1, "PWF": 1, "OSF": 0, "RNF": 0},
    {"UDI": 400, "Product_ID": "H29819", "Type": "H", "Air_Temp_K": 299.4, "Process_Temp_K": 309.8, "Rotational_Speed_rpm": 1540, "Torque_Nm": 38.5, "Tool_Wear_min": 85, "Machine_Failure": 0, "TWF": 0, "HDF": 0, "PWF": 0, "OSF": 0, "RNF": 0},
]


def handle_kaggle_get(
    path: str,
    params: Dict[str, list[str]],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/kaggle/datasets":
        conn = get_conn()
        sources = conn.execute("SELECT * FROM KAGGLE_SOURCES ORDER BY ingested_at DESC").fetchall()
        conn.close()
        send_json(
            200,
            {
                "catalog": [
                    {
                        "source_id": "ashrae-pred-3",
                        "name": "ASHRAE - Great Energy Predictor III",
                        "module": "Module 1: Energy Intelligence",
                        "slug": "kaggle.com/c/ashrae-energy-prediction",
                        "description": "Hourly meter reading, electricity, chilled water, and weather features for building energy forecasting.",
                    },
                    {
                        "source_id": "ai4i-2020-pm",
                        "name": "AI4I 2020 Predictive Maintenance Dataset",
                        "module": "Module 2: Maintenance Agent",
                        "slug": "kaggle.com/datasets/stephanmatzka/predictive-maintenance-dataset-ai4i-2020",
                        "description": "10,000 synthetic machine instances reflecting real industrial milling and rotary equipment failure modes: Tool Wear (TWF), Heat Dissipation (HDF), Power (PWF), and Overstrain (OSF).",
                    },
                ],
                "active_sources": [dict(s) for s in sources],
            },
        )
        return True

    if path == "/api/kaggle/ai4i-sample":
        send_json(200, {"sample_rows": SAMPLE_AI4I_ROWS})
        return True

    return False


def handle_kaggle_post(
    path: str,
    body: Dict[str, Any],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/kaggle/import-csv":
        facility_id = body.get("facilityId", "FAC-01")
        file_name = body.get("fileName", "kaggle_data.csv")
        csv_text = body.get("csvText", "").strip()

        if not csv_text:
            send_json(400, {"error": "CSV text payload is empty."})
            return True

        reader = csv.DictReader(io.StringIO(csv_text))
        if not reader.fieldnames:
            send_json(400, {"error": "Missing CSV headers."})
            return True

        lower_headers = {h.lower().strip(): h for h in reader.fieldnames}

        # Check if this is an AI4I / Maintenance CSV (contains torque, wear, speed, or failure)
        is_maintenance = any(k in lower_headers for k in ["torque", "wear", "rotational", "failure", "vibration"])

        if is_maintenance:
            # Process AI4I Predictive Maintenance CSV
            try:
                result = ingest_kaggle_maintenance_csv(facility_id, file_name, reader, list(reader))
                send_json(200, result)
            except Exception as exc:
                send_json(400, {"error": str(exc)})
            return True
        else:
            # Fall back to Module 1 Energy CSV ingestion
            try:
                result = ingest_kaggle_energy_csv(facility_id, file_name, reader.fieldnames, csv_text)
                send_json(200, result)
            except Exception as exc:
                send_json(400, {"error": str(exc)})
            return True

    return False


def ingest_kaggle_maintenance_csv(
    facility_id: str,
    file_name: str,
    reader: csv.DictReader,
    rows: list[dict],
) -> Dict[str, Any]:
    if not rows:
        raise ValueError("CSV contains zero data rows.")

    headers_lower = {h.lower().strip(): h for h in reader.fieldnames or []}
    torque_col = next((headers_lower[k] for k in headers_lower if "torque" in k), None)
    rpm_col = next((headers_lower[k] for k in headers_lower if "rotat" in k or "speed" in k or "rpm" in k), None)
    wear_col = next((headers_lower[k] for k in headers_lower if "wear" in k), None)
    temp_col = next((headers_lower[k] for k in headers_lower if "temp" in k), None)
    fail_col = next((headers_lower[k] for k in headers_lower if "fail" in k), None)

    conn = get_conn()
    assets = conn.execute("SELECT asset_id FROM ASSETS WHERE facility_id = ?", (facility_id,)).fetchall()
    asset_ids = [a["asset_id"] for a in assets]

    # Map sample rows into telemetry and asset condition updates
    for idx, target_aid in enumerate(asset_ids):
        row = rows[idx % len(rows)]
        rpm = float(row[rpm_col]) if rpm_col and row.get(rpm_col) else 1500.0
        torque = float(row[torque_col]) if torque_col and row.get(torque_col) else 45.0
        wear = float(row[wear_col]) if wear_col and row.get(wear_col) else 60.0
        # AI4I temperatures are in Kelvin (e.g. 308.6 K = 35.4 C)
        raw_temp = float(row[temp_col]) if temp_col and row.get(temp_col) else 305.0
        temp_c = round(raw_temp - 273.15, 1) if raw_temp > 200 else round(raw_temp, 1)
        machine_fail = int(row[fail_col]) if fail_col and row.get(fail_col) else 0

        vib = 6.8 if machine_fail == 1 else round(1.2 + (torque / 80.0) * 3.1, 2)
        score = MaintenanceAgent.calculate_health_score(vib, temp_c, wear, 20000.0, rpm, torque)
        if machine_fail == 1:
            score = min(score, 42.0)
        fail_prob, rul = MaintenanceAgent.calculate_failure_risk(score, vib, temp_c)

        status = "Critical" if score < 50 else ("Warning" if score < 70 else "Operational")

        conn.execute(
            """
            UPDATE ASSETS
            SET status = ?, health_score = ?, predicted_rul_days = ?, failure_probability = ?,
                vibration_mm_s = ?, temperature_c = ?, rotational_speed_rpm = ?,
                torque_nm = ?, tool_wear_min = ?, kaggle_asset_ref = ?
            WHERE asset_id = ?
            """,
            (status, score, rul, fail_prob, vib, temp_c, rpm, torque, wear, f"AI4I-{file_name}", target_aid),
        )
        MaintenanceAgent.append_telemetry_reading(conn, target_aid, vib, temp_c, rpm, torque, wear, score)

    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    conn.execute(
        """
        INSERT OR REPLACE INTO KAGGLE_SOURCES (source_id, name, kaggle_slug, rows_loaded, columns_summary, ingested_at)
        VALUES (?, ?, 'uploaded-kaggle-pm-csv', ?, ?, ?)
        """,
        (
            f"pm-csv-{int(datetime.datetime.now().timestamp())}",
            file_name,
            len(rows),
            ", ".join((reader.fieldnames or [])[:6]),
            now_iso,
        ),
    )
    conn.commit()
    conn.close()

    return {
        "dataset_type": "Predictive Maintenance (AI4I)",
        "rows_imported": len(rows),
        "detected_columns": (reader.fieldnames or [])[:6],
        "state": MaintenanceAgent.get_fleet_state(facility_id),
    }


def ingest_kaggle_energy_csv(facility_id: str, file_name: str, headers: list[str], csv_text: str) -> Dict[str, Any]:
    reader = csv.DictReader(io.StringIO(csv_text.strip()))
    parsed_rows = list(reader)[:240]
    if not parsed_rows:
        raise ValueError("CSV contains headers but zero data rows.")

    headers_lower = {h.lower().strip(): h for h in headers}
    reading_col = next(
        (headers_lower[k] for k in headers_lower if "meter_reading" in k or "electricity" in k or "kwh" in k),
        None,
    )
    if not reading_col:
        raise ValueError(
            "CSV must include an energy column like 'meter_reading', 'electricity_usage', or 'kwh'."
        )

    temp_col = next((headers_lower[k] for k in headers_lower if "temp" in k), None)
    time_col = next((headers_lower[k] for k in headers_lower if "time" in k or "date" in k), None)
    water_col = next((headers_lower[k] for k in headers_lower if "water" in k), None)

    slice_rows = parsed_rows[-24:]
    values = []
    for row in slice_rows:
        try:
            values.append(max(5.0, float(row[reading_col])))
        except (ValueError, TypeError):
            values.append(420.0)

    baseline_mean = statistics.mean(values)
    baseline_std = statistics.stdev(values) if len(values) > 1 else 25.0
    baseline_std = max(baseline_std, 10.0)

    conn = get_conn()
    fac = conn.execute("SELECT * FROM FACILITIES WHERE facility_id = ?", (facility_id,)).fetchone()
    fid = fac["facility_id"] if fac else "FAC-01"

    conn.execute("DELETE FROM ENERGY_USAGE WHERE facility_id = ?", (fid,))
    for idx, (row, val) in enumerate(zip(slice_rows, values)):
        ts = str(row[time_col]) if time_col and row.get(time_col) else f"2026-11-16T{idx % 24:02d}:00:00Z"
        hour_label = ts[11:16] if len(ts) >= 16 and (ts[10] in (" ", "T")) else f"{idx % 24:02d}:00"
        temp = 21.5
        if temp_col and row.get(temp_col):
            try:
                temp = round(float(row[temp_col]), 1)
            except ValueError:
                pass
        water = round(val * 1.8, 1)
        if water_col and row.get(water_col):
            try:
                water = round(float(row[water_col]), 1)
            except ValueError:
                pass

        z = abs(val - baseline_mean) / baseline_std
        anom_score = round(min(0.99, max(0.06, z * 0.36)), 2)
        is_anom = 1 if z >= 1.25 else 0

        conn.execute(
            """
            INSERT INTO ENERGY_USAGE (
                energy_id, facility_id, timestamp, hour_label,
                electricity_usage, chilled_water_usage, water_usage,
                predicted_usage, outdoor_temp_c, hvac_efficiency_cop,
                lighting_load_pct, anomaly_score, is_anomaly, ground_truth_anomaly
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                f"CSV-{fid}-{idx + 1:02d}",
                fid,
                ts,
                hour_label,
                round(val, 1),
                round(val * 0.43, 1),
                water,
                round(baseline_mean, 1),
                temp,
                round(max(2.1, 4.1 - max(0.0, temp - 20.0) * 0.06), 2),
                64.0,
                anom_score,
                is_anom,
                is_anom,
            ),
        )

    conn.execute(
        """
        INSERT OR REPLACE INTO KAGGLE_SOURCES (source_id, name, kaggle_slug, rows_loaded, columns_summary, ingested_at)
        VALUES (?, ?, 'uploaded-kaggle-energy-csv', ?, ?, ?)
        """,
        (
            f"csv-{int(datetime.datetime.now().timestamp())}",
            file_name,
            len(parsed_rows),
            ", ".join(headers[:6]),
            datetime.datetime.now(datetime.timezone.utc).isoformat(),
        ),
    )
    conn.commit()
    conn.close()

    return {
        "dataset_type": "ASHRAE Energy Predictor",
        "rows_imported": len(parsed_rows),
        "detected_columns": headers[:6],
        "state": EnergyAgent.get_state(fid),
    }
