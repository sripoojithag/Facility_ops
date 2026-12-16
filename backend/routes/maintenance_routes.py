import csv
import io
from typing import Any, Callable, Dict
from ..agents.maintenance_agent import MaintenanceAgent


def handle_maintenance_get(
    path: str,
    params: Dict[str, list[str]],
    send_json: Callable[[int, Any], None],
    send_csv: Callable[[str, bytes], None],
) -> bool:
    if path == "/api/maintenance/state":
        fid = params.get("facilityId", ["FAC-01"])[0]
        send_json(200, MaintenanceAgent.get_fleet_state(fid))
        return True

    if path == "/api/maintenance/asset-detail":
        asset_id = params.get("assetId", [""])[0]
        detail = MaintenanceAgent.get_asset_detail(asset_id)
        if not detail:
            send_json(404, {"error": f"Asset '{asset_id}' not found."})
        else:
            send_json(200, detail)
        return True

    if path == "/api/maintenance/export-csv":
        fid = params.get("facilityId", ["FAC-01"])[0]
        state = MaintenanceAgent.get_fleet_state(fid)
        buf = io.StringIO()
        fieldnames = [
            "asset_id",
            "asset_name",
            "asset_type",
            "status",
            "criticality",
            "health_score",
            "predicted_rul_days",
            "failure_probability",
            "vibration_mm_s",
            "temperature_c",
            "rotational_speed_rpm",
            "torque_nm",
            "operating_hours",
            "kaggle_asset_ref",
        ]
        writer = csv.DictWriter(buf, fieldnames=fieldnames)
        writer.writeheader()
        for a in state["assets"]:
            writer.writerow({k: a.get(k, "") for k in fieldnames})
        csv_bytes = buf.getvalue().encode("utf-8")
        send_csv(f"{fid.lower()}-assets-maintenance.csv", csv_bytes)
        return True

    return False


def handle_maintenance_post(
    path: str,
    body: Dict[str, Any],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/maintenance/simulate-fault":
        asset_id = body.get("assetId", "")
        fault_type = body.get("faultType", "bearing_wear")
        try:
            state = MaintenanceAgent.simulate_fault(asset_id, fault_type)
            send_json(200, state)
        except ValueError as err:
            send_json(400, {"error": str(err)})
        return True

    if path == "/api/maintenance/work-order/create":
        try:
            asset_id = body.get("assetId", "")
            issue_type = body.get("issueType", "Inspection Required")
            priority = body.get("priority", "Medium")
            technician = body.get("technician", "Field Technician")
            notes = body.get("notes", "")
            cost = float(body.get("estimatedCostUsd", 500.0))
            scheduled_date = body.get("scheduledDate", None)
            state = MaintenanceAgent.create_work_order(
                asset_id=asset_id,
                issue_type=issue_type,
                priority=priority,
                technician=technician,
                notes=notes,
                estimated_cost_usd=cost,
                scheduled_date=scheduled_date,
            )
            send_json(200, state)
        except ValueError as err:
            send_json(400, {"error": str(err)})
        return True

    if path == "/api/maintenance/work-order/status":
        maintenance_id = body.get("maintenanceId", "")
        status = body.get("status", "In Progress")
        try:
            state = MaintenanceAgent.update_work_order_status(maintenance_id, status)
            send_json(200, state)
        except ValueError as err:
            send_json(400, {"error": str(err)})
        return True

    if path == "/api/maintenance/alert/acknowledge":
        alert_id = body.get("alertId", "")
        try:
            state = MaintenanceAgent.acknowledge_alert(alert_id)
            send_json(200, state)
        except ValueError as err:
            send_json(400, {"error": str(err)})
        return True

    return False
