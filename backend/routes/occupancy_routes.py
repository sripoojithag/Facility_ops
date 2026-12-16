from typing import Any, Callable

from ..agents.occupancy_agent import OccupancyAgent


def handle_occupancy_get(
    path: str,
    params: dict[str, list[str]],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/occupancy/state":
        facility_id = params.get("facilityId", ["FAC-01"])[0]
        try:
            send_json(200, OccupancyAgent.get_state(facility_id))
        except ValueError as err:
            send_json(404, {"error": str(err)})
        return True
    return False


def handle_occupancy_post(
    path: str,
    body: dict[str, Any],
    send_json: Callable[[int, Any], None],
) -> bool:
    if path == "/api/occupancy/simulate":
        try:
            facility_id = str(body.get("facilityId", "FAC-01"))
            zone_id = str(body.get("zoneId", ""))
            delta = int(body.get("delta", 0))
            send_json(200, OccupancyAgent.simulate_change(facility_id, zone_id, delta))
        except (ValueError, TypeError) as err:
            send_json(400, {"error": str(err)})
        return True
    return False
