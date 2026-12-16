import os
import tempfile
import unittest

from backend.agents.occupancy_agent import OccupancyAgent
from backend.agents.security_agent import SecurityAgent
from backend.db import database


class OccupancySecurityAgentTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.original_db_path = database.DB_PATH
        database.DB_PATH = os.path.join(self.temp_dir.name, "facility_test.db")
        database.init_db()

    def tearDown(self) -> None:
        database.DB_PATH = self.original_db_path
        self.temp_dir.cleanup()

    def test_occupancy_forecast_and_simulated_counts(self) -> None:
        state = OccupancyAgent.get_state("FAC-01")
        self.assertEqual(len(state["forecast"]), 12)
        self.assertGreaterEqual(state["kpis"]["forecast_accuracy_pct"], 80)

        zone = state["zones"][0]
        updated = OccupancyAgent.simulate_change("FAC-01", zone["zone_id"], 1)
        updated = OccupancyAgent.simulate_change("FAC-01", zone["zone_id"], 1)
        updated_zone = next(item for item in updated["zones"] if item["zone_id"] == zone["zone_id"])
        self.assertEqual(updated_zone["occupancy"], zone["occupancy"] + 2)

        conn = database.get_conn()
        readings = conn.execute(
            """
            SELECT COUNT(*) FROM OCCUPANCY_HISTORY
            WHERE zone_id = ? AND timestamp = ?
            """,
            (zone["zone_id"], updated_zone["updated_at"]),
        ).fetchone()[0]
        conn.close()
        self.assertEqual(readings, 1)

    def test_occupancy_rejects_counts_above_capacity(self) -> None:
        state = OccupancyAgent.get_state("FAC-01")
        zone = state["zones"][0]
        with self.assertRaisesRegex(ValueError, "zone capacity"):
            OccupancyAgent.simulate_change(
                "FAC-01", zone["zone_id"], zone["capacity"] + 1
            )

    def test_security_event_creates_acknowledgeable_alert(self) -> None:
        zone = OccupancyAgent.get_state("FAC-01")["zones"][0]
        before = SecurityAgent.get_state("FAC-01")["kpis"]["open_alerts"]
        state = SecurityAgent.simulate_event("FAC-01", zone["zone_id"], "after_hours")
        self.assertEqual(state["kpis"]["open_alerts"], before + 1)

        alert = next(
            item
            for item in state["alerts"]
            if item["event_type"] == "After-hours entry" and not item["is_acknowledged"]
        )
        updated = SecurityAgent.acknowledge_alert(alert["alert_id"])
        acknowledged = next(item for item in updated["alerts"] if item["alert_id"] == alert["alert_id"])
        self.assertEqual(acknowledged["is_acknowledged"], 1)

    def test_security_agent_rejects_unknown_scenarios(self) -> None:
        zone = OccupancyAgent.get_state("FAC-01")["zones"][0]
        with self.assertRaisesRegex(ValueError, "Unsupported"):
            SecurityAgent.simulate_event("FAC-01", zone["zone_id"], "unknown")


if __name__ == "__main__":
    unittest.main()
