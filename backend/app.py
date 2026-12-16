"""
Agentic FacilityOps AI Platform - Backend Gateway & Autonomous Agent Network
Modular architecture supporting:
- Milestone 1: Energy Intelligence & Monitoring (Energy Agent)
- Milestone 2: Predictive Maintenance System (Maintenance Agent)
- Milestone 3: Occupancy & Security Intelligence (Occupancy and Security Agents)
- Milestone 4: Cost Optimization & Enterprise Intelligence Engine
"""
import io
import json
import os
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from .db.database import init_db
from .routes.energy_routes import handle_energy_get, handle_energy_post
from .routes.maintenance_routes import handle_maintenance_get, handle_maintenance_post
from .routes.kaggle_routes import handle_kaggle_get, handle_kaggle_post
from .routes.occupancy_routes import handle_occupancy_get, handle_occupancy_post
from .routes.security_routes import handle_security_get, handle_security_post
from .routes.cost_routes import handle_cost_get, handle_cost_post
from .routes.intelligence_routes import handle_intelligence_get, handle_intelligence_post


class FacilityOpsHandler(BaseHTTPRequestHandler):
    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, default=str).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _send_csv(self, filename: str, csv_bytes: bytes) -> None:
        self.send_response(200)
        self.send_header("Content-Type", "text/csv; charset=utf-8")
        self.send_header("Content-Disposition", f'attachment; filename="{filename}"')
        self.send_header("Content-Length", str(len(csv_bytes)))
        self.end_headers()
        self.wfile.write(csv_bytes)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw)

    def log_message(self, format: str, *args) -> None:
        return

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        params = urllib.parse.parse_qs(parsed.query)

        if parsed.path == "/api/health":
            self._send_json(
                200,
                {
                    "ok": True,
                    "platform": "Agentic FacilityOps AI Platform",
                    "runtime": "Python 3.13 + SQLite",
                    "modules": [
                        "Milestone 1: Energy Intelligence & Monitoring (Energy Agent)",
                        "Milestone 2: Predictive Maintenance System (Maintenance Agent)",
                        "Milestone 3: Occupancy & Security Intelligence (Occupancy and Security Agents)",
                        "Milestone 4: Cost Optimization & Executive Intelligence Engine",
                    ],
                    "kaggle_datasets": [
                        "ASHRAE - Great Energy Predictor III",
                        "AI4I 2020 Predictive Maintenance Dataset",
                        "UCI / Kaggle Building Occupancy Detection",
                    ],
                    "api_keys_required": False,
                },
            )
            return

        if handle_energy_get(parsed.path, params, self._send_json, self._send_csv):
            return

        if handle_maintenance_get(parsed.path, params, self._send_json, self._send_csv):
            return

        if handle_occupancy_get(parsed.path, params, self._send_json):
            return

        if handle_security_get(parsed.path, params, self._send_json):
            return

        if handle_cost_get(parsed.path, params, self._send_json, self._send_csv):
            return

        if handle_intelligence_get(parsed.path, params, self._send_json):
            return

        if handle_kaggle_get(parsed.path, params, self._send_json):
            return

        self._send_json(404, {"error": f"Endpoint not found: {parsed.path}"})

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        try:
            body = self._read_json()
        except Exception:
            self._send_json(400, {"error": "Invalid JSON body format."})
            return

        if handle_energy_post(parsed.path, body, self._send_json):
            return

        if handle_maintenance_post(parsed.path, body, self._send_json):
            return

        if handle_occupancy_post(parsed.path, body, self._send_json):
            return

        if handle_security_post(parsed.path, body, self._send_json):
            return

        if handle_cost_post(parsed.path, body, self._send_json):
            return

        if handle_intelligence_post(parsed.path, body, self._send_json):
            return

        if handle_kaggle_post(parsed.path, body, self._send_json):
            return

        self._send_json(404, {"error": f"Endpoint not found: {parsed.path}"})


def run_server() -> None:
    init_db()
    port = int(os.environ.get("PYTHON_PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), FacilityOpsHandler)
    print(f"FacilityOps Agentic Backend running on http://127.0.0.1:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    run_server()
