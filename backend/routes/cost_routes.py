import csv
import io
from typing import Any, Callable, Dict
from ..agents.cost_agent import CostOptimizationAgent


def handle_cost_get(
    path: str,
    params: Dict[str, list[str]],
    send_json: Callable[[int, Any], None],
    send_csv: Callable[[str, bytes], None],
) -> bool:
    if path == "/api/cost/state":
        fid = params.get("facilityId", ["FAC-01"])[0]
        send_json(200, CostOptimizationAgent.get_state(fid))
        return True

    if path == "/api/cost/export-csv":
        fid = params.get("facilityId", ["FAC-01"])[0]
        state = CostOptimizationAgent.get_state(fid)
        buf = io.StringIO()
        fieldnames = [
            "report_id",
            "category",
            "amount",
            "budget_limit",
            "pct",
            "projected_savings",
            "vendor_name",
            "vendor_score",
            "under_budget",
        ]
        writer = csv.DictWriter(buf, fieldnames=fieldnames)
        writer.writeheader()
        for row in state["cost_distribution"]:
            writer.writerow({k: row.get(k, "") for k in fieldnames})
        send_csv(f"{fid.lower()}-cost-roi-report.csv", buf.getvalue().encode("utf-8"))
        return True

    return False


def handle_cost_post(
    path: str,
    body: Dict[str, Any],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/cost/apply-recommendation":
        fid = body.get("facilityId", "FAC-01")
        rec_id = body.get("recId", "")
        try:
            send_json(200, CostOptimizationAgent.apply_recommendation(fid, rec_id))
        except ValueError as exc:
            send_json(400, {"error": str(exc)})
        return True

    return False
