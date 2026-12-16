import datetime
import uuid
from typing import Any

from ..db.database import get_conn


SCENARIOS = {
    "authorized_entry": {
        "event_type": "Staff badge entry",
        "outcome": "Granted",
        "severity": "Info",
        "person_label": "Staff Badge 204",
        "credential_ref": "BADGE-204",
        "details": "Credential verified; access granted.",
    },
    "invalid_badge": {
        "event_type": "Invalid credential",
        "outcome": "Denied",
        "severity": "Warning",
        "person_label": "Unknown Credential",
        "credential_ref": "UNKNOWN",
        "details": "Credential was not recognized by the reader.",
    },
    "after_hours": {
        "event_type": "After-hours entry",
        "outcome": "Flagged",
        "severity": "Critical",
        "person_label": "Unknown Credential",
        "credential_ref": "BADGE-REDACTED",
        "details": "Access attempt occurred outside staffed hours and was blocked for review.",
    },
    "tailgating": {
        "event_type": "Tailgating sensor trigger",
        "outcome": "Flagged",
        "severity": "Critical",
        "person_label": "Doorway Sensor",
        "credential_ref": "SENSOR-DOOR-01",
        "details": "Doorway sensor detected multiple entries for one credential.",
    },
}


class SecurityAgent:
    """Module 3 agent for access event triage and security alert workflows."""

    @classmethod
    def get_state(cls, facility_id: str) -> dict[str, Any]:
        conn = get_conn()
        facility = conn.execute(
            "SELECT * FROM FACILITIES WHERE facility_id = ?", (facility_id,)
        ).fetchone()
        if facility is None:
            facility = conn.execute("SELECT * FROM FACILITIES ORDER BY facility_id LIMIT 1").fetchone()
        if facility is None:
            conn.close()
            raise ValueError("No facility is configured.")
        fid = facility["facility_id"]
        facilities = conn.execute(
            "SELECT facility_id, facility_name, facility_type, location, square_feet FROM FACILITIES ORDER BY facility_id"
        ).fetchall()
        events = conn.execute(
            """
            SELECT e.*, z.zone_name, z.floor_label
            FROM ACCESS_EVENTS e
            LEFT JOIN OCCUPANCY_ZONES z ON z.zone_id = e.zone_id
            WHERE e.facility_id = ?
            ORDER BY e.timestamp DESC LIMIT 100
            """,
            (fid,),
        ).fetchall()
        alerts = conn.execute(
            """
            SELECT a.*, e.event_type, e.zone_id, z.zone_name
            FROM SECURITY_ALERTS a
            LEFT JOIN ACCESS_EVENTS e ON e.event_id = a.event_id
            LEFT JOIN OCCUPANCY_ZONES z ON z.zone_id = e.zone_id
            WHERE a.facility_id = ?
            ORDER BY a.created_at DESC LIMIT 100
            """,
            (fid,),
        ).fetchall()
        conn.close()
        event_data = [dict(row) for row in events]
        alert_data = [dict(row) for row in alerts]
        today = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
        today_events = [event for event in event_data if event["timestamp"][:10] == today]
        return {
            "module": {
                "id": "security",
                "title": "Access & Security Intelligence",
                "event_source": "Simulated access-control events",
                "api_keys_required": False,
            },
            "facility": dict(facility),
            "facilities": [dict(row) for row in facilities],
            "kpis": {
                "events_today": len(today_events),
                "denied_events": sum(1 for event in today_events if event["outcome"] == "Denied"),
                "flagged_events": sum(1 for event in today_events if event["outcome"] == "Flagged"),
                "open_alerts": sum(1 for alert in alert_data if not alert["is_acknowledged"]),
                "high_risk_alerts": sum(
                    1 for alert in alert_data
                    if alert["severity"] == "Critical" and not alert["is_acknowledged"]
                ),
            },
            "events": event_data,
            "alerts": alert_data,
        }

    @classmethod
    def simulate_event(cls, facility_id: str, zone_id: str, scenario: str) -> dict[str, Any]:
        if scenario not in SCENARIOS:
            raise ValueError("Unsupported access event scenario.")
        conn = get_conn()
        zone = conn.execute(
            "SELECT zone_id FROM OCCUPANCY_ZONES WHERE zone_id = ? AND facility_id = ?",
            (zone_id, facility_id),
        ).fetchone()
        if zone is None:
            conn.close()
            raise ValueError("Access zone not found for this facility.")
        definition = SCENARIOS[scenario]
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()
        event_id = f"SEC-{uuid.uuid4().hex[:12].upper()}"
        conn.execute(
            """
            INSERT INTO ACCESS_EVENTS
            (event_id, facility_id, timestamp, zone_id, event_type, credential_ref,
             person_label, outcome, severity, details)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                event_id, facility_id, now, zone_id, definition["event_type"],
                definition["credential_ref"], definition["person_label"],
                definition["outcome"], definition["severity"], definition["details"],
            ),
        )
        if definition["severity"] in ("Warning", "Critical"):
            conn.execute(
                """
                INSERT INTO SECURITY_ALERTS
                (alert_id, facility_id, event_id, severity, message, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    f"AL-{event_id}", facility_id, event_id, definition["severity"],
                    f"{definition['event_type']}: {definition['details']}", now,
                ),
            )
        conn.commit()
        conn.close()
        return cls.get_state(facility_id)

    @classmethod
    def acknowledge_alert(cls, alert_id: str) -> dict[str, Any]:
        conn = get_conn()
        alert = conn.execute(
            "SELECT facility_id FROM SECURITY_ALERTS WHERE alert_id = ?", (alert_id,)
        ).fetchone()
        if alert is None:
            conn.close()
            raise ValueError(f"Security alert '{alert_id}' was not found.")
        conn.execute(
            """
            UPDATE SECURITY_ALERTS SET is_acknowledged = 1, acknowledged_at = ?
            WHERE alert_id = ?
            """,
            (datetime.datetime.now(datetime.timezone.utc).isoformat(), alert_id),
        )
        facility_id = alert["facility_id"]
        conn.commit()
        conn.close()
        return cls.get_state(facility_id)
