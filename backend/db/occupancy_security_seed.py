import datetime
import sqlite3


ZONE_TEMPLATES = [
    ("L1", "Main Lobby", "Lobby", 80),
    ("L1", "Conference Suite", "Meeting", 32),
    ("L1", "East Open Office", "Workspace", 110),
    ("L2", "West Open Office", "Workspace", 96),
    ("L2", "Cafeteria", "Amenity", 70),
    ("L2", "Restricted IT Room", "Restricted", 16),
]

ACCESS_EVENT_TEMPLATES = [
    ("Staff badge entry", "Granted", "Info", "Entry approved at staff entrance."),
    ("Visitor check-in", "Granted", "Info", "Visitor pass verified at reception."),
    ("Invalid credential", "Denied", "Warning", "Credential was not recognized by the reader."),
    ("Restricted-zone attempt", "Denied", "Critical", "Access denied at a restricted zone."),
    ("After-hours entry", "Flagged", "Critical", "Entry attempt occurred outside staffed hours."),
    ("Staff badge exit", "Granted", "Info", "Exit recorded by the access reader."),
    ("Repeated denied attempt", "Denied", "Critical", "Multiple denied reads detected at one door."),
    ("Visitor escort check", "Granted", "Info", "Visitor escort requirement verified."),
]


def _occupancy_for_hour(zone_index: int, hour: int, day_offset: int, is_weekend: bool) -> int:
    capacities = [80, 32, 110, 96, 70, 16]
    capacity = capacities[zone_index]
    if is_weekend:
        activity = 0.06 if hour < 8 or hour > 18 else 0.2
    elif hour < 7 or hour > 20:
        activity = 0.05
    elif 9 <= hour <= 16:
        activity = [0.35, 0.78, 0.82, 0.72, 0.54, 0.16][zone_index]
    elif hour in (8, 17, 18):
        activity = [0.25, 0.35, 0.5, 0.5, 0.38, 0.12][zone_index]
    else:
        activity = [0.1, 0.08, 0.16, 0.14, 0.12, 0.08][zone_index]
    variation = ((day_offset * 11 + hour * 7 + zone_index * 13) % 9 - 4) * 0.006
    return max(0, min(capacity, round(capacity * (activity + variation))))


def seed_occupancy_security(conn: sqlite3.Connection) -> None:
    now = datetime.datetime.now(datetime.timezone.utc).replace(minute=0, second=0, microsecond=0)
    facilities = conn.execute("SELECT facility_id FROM FACILITIES ORDER BY facility_id").fetchall()

    for facility in facilities:
        facility_id = facility["facility_id"]
        zone_count = conn.execute(
            "SELECT COUNT(*) FROM OCCUPANCY_ZONES WHERE facility_id = ?", (facility_id,)
        ).fetchone()[0]
        if zone_count == 0:
            for index, (floor, name, zone_type, capacity) in enumerate(ZONE_TEMPLATES):
                zone_id = f"{facility_id}-{floor}-{index + 1:02d}"
                current = _occupancy_for_hour(index, now.hour, 0, now.weekday() >= 5)
                conn.execute(
                    """
                    INSERT INTO OCCUPANCY_ZONES
                    (zone_id, facility_id, floor_label, zone_name, zone_type, capacity, current_occupancy, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (zone_id, facility_id, floor, name, zone_type, capacity, current, now.isoformat()),
                )
                for day_offset in range(7, -1, -1):
                    for hour in range(24):
                        timestamp = (now - datetime.timedelta(days=day_offset)).replace(hour=hour)
                        occupancy = _occupancy_for_hour(
                            index, hour, day_offset, timestamp.weekday() >= 5
                        )
                        if day_offset == 0 and hour == now.hour:
                            occupancy = current
                        conn.execute(
                            """
                            INSERT INTO OCCUPANCY_HISTORY
                            (reading_id, facility_id, zone_id, timestamp, occupancy)
                            VALUES (?, ?, ?, ?, ?)
                            """,
                            (
                                f"{zone_id}-{day_offset}-{hour:02d}",
                                facility_id,
                                zone_id,
                                timestamp.isoformat(),
                                occupancy,
                            ),
                        )

        event_count = conn.execute(
            "SELECT COUNT(*) FROM ACCESS_EVENTS WHERE facility_id = ?", (facility_id,)
        ).fetchone()[0]
        if event_count == 0:
            zones = conn.execute(
                "SELECT zone_id FROM OCCUPANCY_ZONES WHERE facility_id = ? ORDER BY zone_id",
                (facility_id,),
            ).fetchall()
            for index, (event_type, outcome, severity, details) in enumerate(ACCESS_EVENT_TEMPLATES):
                event_id = f"SEC-{facility_id}-{index + 1:03d}"
                zone_id = zones[index % len(zones)]["zone_id"]
                timestamp = (now - datetime.timedelta(minutes=index * 17)).isoformat()
                credential_ref = f"BADGE-{(index * 37 + 104):03d}"
                person = "Visitor Pass" if "Visitor" in event_type else (
                    "Unknown Credential" if outcome == "Denied" else f"Staff Badge {index + 1:03d}"
                )
                conn.execute(
                    """
                    INSERT INTO ACCESS_EVENTS
                    (event_id, facility_id, timestamp, zone_id, event_type, credential_ref,
                     person_label, outcome, severity, details)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        event_id,
                        facility_id,
                        timestamp,
                        zone_id,
                        event_type,
                        credential_ref,
                        person,
                        outcome,
                        severity,
                        details,
                    ),
                )
                if severity in ("Warning", "Critical"):
                    conn.execute(
                        """
                        INSERT INTO SECURITY_ALERTS
                        (alert_id, facility_id, event_id, severity, message, created_at)
                        VALUES (?, ?, ?, ?, ?, ?)
                        """,
                        (
                            f"AL-{event_id}",
                            facility_id,
                            event_id,
                            severity,
                            f"{event_type}: {details}",
                            timestamp,
                        ),
                    )

    conn.commit()
