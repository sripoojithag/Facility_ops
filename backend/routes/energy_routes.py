import csv
import io
from typing import Any, Callable, Dict, Optional
from ..agents.energy_agent import EnergyAgent


def handle_energy_get(
    path: str,
    params: Dict[str, list[str]],
    send_json: Callable[[int, Any], None],
    send_csv: Callable[[str, bytes], None],
) -> bool:
    if path == "/api/energy/state":
        fid = params.get("facilityId", ["FAC-01"])[0]
        send_json(200, EnergyAgent.get_state(fid))
        return True

    if path == "/api/energy/export-csv":
        fid = params.get("facilityId", ["FAC-01"])[0]
        state = EnergyAgent.get_state(fid)
        buf = io.StringIO()
        fieldnames = [
            "energy_id",
            "facility_id",
            "timestamp",
            "hour_label",
            "electricity_usage",
            "chilled_water_usage",
            "water_usage",
            "predicted_usage",
            "outdoor_temp_c",
            "hvac_efficiency_cop",
            "lighting_load_pct",
            "anomaly_score",
            "is_anomaly",
        ]
        writer = csv.DictWriter(buf, fieldnames=fieldnames)
        writer.writeheader()
        for r in state["energy_series"]:
            writer.writerow({k: r[k] for k in fieldnames})
        csv_bytes = buf.getvalue().encode("utf-8")
        send_csv(f"{fid.lower()}-energy-usage.csv", csv_bytes)
        return True

    return False


def handle_energy_post(
    path: str,
    body: Dict[str, Any],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/energy/simulate":
        fid = body.get("facilityId", "FAC-01")
        scenario = body.get("scenario", "baseline")
        send_json(200, EnergyAgent.simulate_scenario(fid, scenario))
        return True

    if path == "/api/energy/optimize-controls":
        fid = body.get("facilityId", "FAC-01")
        lighting_setback = bool(body.get("lightingSetback", False))
        deadband = float(body.get("hvacDeadbandC", 1.5))
        send_json(200, EnergyAgent.update_controls(fid, lighting_setback, deadband))
        return True

    if path == "/api/energy/apply-recommendation":
        fid = body.get("facilityId", "FAC-01")
        rec_id = body.get("id", "")
        action_type = body.get("actionType", "")
        send_json(200, EnergyAgent.apply_recommendation(fid, rec_id, action_type))
        return True

    return False
