from typing import Any, Callable

from ..agents.security_agent import SecurityAgent


def handle_security_get(
    path: str,
    params: dict[str, list[str]],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/security/state":
        facility_id = params.get("facilityId", ["FAC-01"])[0]
        try:
            send_json(200, SecurityAgent.get_state(facility_id))
        except ValueError as err:
            send_json(404, {"error": str(err)})
        return True
    return False


def handle_security_post(
    path: str,
    body: dict[str, Any],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/security/simulate-event":
        try:
            send_json(
                200,
                SecurityAgent.simulate_event(
                    str(body.get("facilityId", "FAC-01")),
                    str(body.get("zoneId", "")),
                    str(body.get("scenario", "invalid_badge")),
                ),
            )
        except ValueError as err:
            send_json(400, {"error": str(err)})
        return True

    if path == "/api/security/alert/acknowledge":
        try:
            send_json(200, SecurityAgent.acknowledge_alert(str(body.get("alertId", ""))))
        except ValueError as err:
            send_json(400, {"error": str(err)})
        return True
    return False
