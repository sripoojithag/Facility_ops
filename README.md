# FacilityOps AI

FacilityOps AI is a local demonstration platform for facility operations. A React dashboard connects to a Python backend that serves energy, maintenance, occupancy, security, cost-optimization, and executive-intelligence modules.

## Features

- **Energy intelligence:** Monitor energy use and forecasts, simulate operating scenarios, tune HVAC and lighting controls, and review recommendations.
- **Predictive maintenance:** Review asset health and failure-risk estimates, simulate equipment faults, manage alerts and work orders, and import maintenance CSV data.
- **Occupancy intelligence:** View zone utilization and forecasts, and simulate occupancy changes.
- **Security monitoring:** Review access events and alerts, simulate access scenarios, and acknowledge alerts.
- **Cost optimization:** Review operational cost summaries and recommendations.
- **Executive intelligence:** View a cross-module summary and trigger orchestration actions.
- **Dataset and CSV tools:** Explore included sample dataset information and import energy or maintenance CSV files.

The project includes sample data, a SQLite database, and trained model files for local demonstration. Simulations and seeded records are not live building-system integrations.

## Technology

- React, TypeScript, Vite, and Express
- Python and SQLite
- pandas, NumPy, scikit-learn, and joblib for data processing and model workflows

## Prerequisites

- Node.js `20.19+` or `22.12+`
- npm
- Python 3.10+
- pip

## Run locally

From the repository root:

1. Install the JavaScript dependencies:

   ```powershell
   npm install
   ```

2. Install the Python backend dependencies:

   ```powershell
   python -m pip install pandas numpy scikit-learn joblib
   ```

3. Start the application:

   ```powershell
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

The development server starts the Python API and proxies `/api` requests to it. By default, the backend uses an available local port. To choose one explicitly, set `PYTHON_PORT` before starting the app. The frontend listens on port `3000` by default; set `PORT` to change it.

Core local features do not require an API key. `.env.example` documents optional environment values for deployments or integrations.

## API overview

The Python API is available through the frontend at `/api`. Check that it is running with:

```text
GET /api/health
```

Module state endpoints:

| Module | Endpoint |
| --- | --- |
| Energy | `GET /api/energy/state` |
| Predictive maintenance | `GET /api/maintenance/state` |
| Occupancy | `GET /api/occupancy/state` |
| Security | `GET /api/security/state` |
| Cost optimization | `GET /api/cost/state` |
| Executive intelligence | `GET /api/executive/state` |

Additional endpoints support simulations, recommendations, alerts, work orders, CSV import/export, and executive orchestration. The backend route modules under `backend/routes/` define the request paths and payloads.

## Tests and checks

Run the occupancy and security backend tests:

```powershell
python -m unittest backend.tests.test_occupancy_security
```

Run the TypeScript check:

```powershell
npm run lint
```

Create a production frontend build:

```powershell
npm run build
```

## Project layout

```text
backend/
  agents/       Domain agents and analysis logic
  db/           SQLite setup and seed data
  models/       Model training scripts and saved models
  routes/       HTTP API handlers
  tests/        Backend tests
src/
  components/   React dashboards and module views
  shared/       Shared TypeScript types
server.ts       Express/Vite gateway and Python backend launcher
```
