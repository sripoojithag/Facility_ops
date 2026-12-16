from typing import Any, Callable, Dict
from ..agents.intelligence_engine import FacilityIntelligenceEngine


def handle_intelligence_get(
    path: str,
    params: Dict[str, list[str]],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/executive/state":
        fid = params.get("facilityId", ["FAC-01"])[0]
        send_json(200, FacilityIntelligenceEngine.get_executive_state(fid))
        return True

    return False


def handle_intelligence_post(
    path: str,
    body: Dict[str, Any],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/executive/orchestrate":
        fid = body.get("facilityId", "FAC-01")
        send_json(200, FacilityIntelligenceEngine.run_orchestration_cycle(fid))
        return True

    if path == "/api/executive/trigger-automation":
        fid = body.get("facilityId", "FAC-01")
        channel = body.get("channel", "Email")
        recipient = body.get("recipient", "facilities-ops@enterprise.io")
        trigger_source = body.get("triggerSource", "Intelligence Engine")
        message = body.get("message", "Automated escalation triggered by FacilityOps AI.")
        send_json(
            200,
            FacilityIntelligenceEngine.trigger_automation(
                facility_id=fid,
                channel=channel,
                recipient=recipient,
                trigger_source=trigger_source,
                message=message,
            ),
        )
        return True

    return False
