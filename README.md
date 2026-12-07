# Railway Crowd Pressure Predictor

**AI-Based Predictive Crowd Pressure and Risk Management System for Railway Stations** *(Frontend Demonstration Prototype)*

> **Disclaimer:** This repository is a **working demonstration prototype** designed to illustrate short-term platform overcrowding prediction and control-room visualization. All passenger counts, train schedules, and CCTV camera panels use **simulated demonstration data** stored locally in the browser. This project is **not** a validated machine-learning model or a production railway safety system.

---

## 1. Project Overview

**Railway Crowd Pressure Predictor** is a browser-based railway control-room dashboard prototype that forecasts potential platform overcrowding **5 to 10 minutes before it occurs**. It enables station staff and operators to inspect current platform occupancy, test inflow/outflow and delay scenarios interactively, review automated threshold alerts with human decision-support recommendations, and export demonstration reports.

## 2. Problem Statement

Railway platforms can quickly become dangerously overcrowded during commuter rush hours, service disruptions, or train delays. Traditional passive monitoring often reveals congestion only after platforms, escalators, and stairwells are already saturated—leaving station staff with minimal lead time to implement crowd-control measures.

## 3. Proposed Solution

This prototype demonstrates an early-warning approach that combines:
- Current platform passenger counts and maximum safe platform capacities
- Expected 10-minute passenger arrivals and exits
- Incoming train delay information
- A modular, decoupled prediction and vision adapter layer ready for future computer-vision CCTV and live schedule integrations

By projecting occupancy 5 and 10 minutes ahead and computing a composite risk score, the dashboard highlights High and Critical risk platforms early and provides clear **decision-support recommendations for human railway staff**.

## 4. Main Features

- **Station Control Overview:** Summary metrics (monitored platforms, total passengers, high-risk platforms, upcoming trains, average crowd pressure, system status) and individual platform telemetry cards.
- **Interactive Platform Monitoring:** Select any sample platform and adjust current passengers, capacity, expected arrivals, expected exits, and train delay with immediate recalculation, plus a **Reset Demo Data** button.
- **CCTV Simulation Panels:** Four platform camera cards clearly labelled **DEMO SIMULATION**, backed by a modular `VisionProvider` interface (`src/prediction/visionAdapter.ts`) for future computer-vision integration.
- **Crowd Prediction Graphs:** Interactive Recharts visualizations for current vs. predicted counts, 5m/10m risk trajectories, platform-wise comparisons, arrival vs. exit trends, and illustrative historical pressure curves.
- **Train Schedule Board:** Sample train timetable with platform and status filters (explicitly marked as simulated demo data).
- **Decision-Support Alert Center:** Automatically generates High (60–79) and Critical (80–100) alerts, supports Acknowledge, Resolve, and Reopen actions persisted in `localStorage`, and includes risk-level filters.
- **Data & Analytics:** Platform comparison, risk distribution, arrival trends, peak period profiles, and **CSV export** of demonstration telemetry.
- **About Project & Methodology:** Transparent documentation of formulas, limitations, target users, and implemented vs. proposed future features.

## 5. Technology Stack

- **React 18** + **TypeScript**
- **Vite** (fast development server and production bundler)
- **Modern CSS** (dark navy/black glassmorphism control-room theme with responsive layout)
- **Recharts** (interactive charts and threshold visualizations)
- **Lucide React** (UI icons)
- **Browser `localStorage`** (persistence for demo edits and alert acknowledgements/resolutions; no backend or paid APIs required)

## 6. How the Prediction Logic Works

The prediction engine lives in [`src/prediction/crowdPredictionEngine.ts`](src/prediction/crowdPredictionEngine.ts), completely decoupled from React UI components.

1. **Passenger Flow Forecasts (never negative):**
   - `5-minute estimate  = max(0, current + 0.5 × expectedArrivals10m − 0.5 × expectedExits10m)`
   - `10-minute estimate = max(0, current + expectedArrivals10m − expectedExits10m)`
2. **Predicted Occupancy (%):**
   - `predictedOccupancy = (predictedPassengers / platformCapacity) × 100`
3. **Normalized Risk Components (0–100):**
   - `occupancyComponent = clamp(predictedOccupancy, 0, 100)`
   - `normalizedDelayScore = clamp((trainDelayMinutes / 30) × 100, 0, 100)`
   - `normalizedIncomingPressure = clamp((expectedArrivals / (platformCapacity × 0.5)) × 100, 0, 100)`
4. **Composite Crowd-Risk Score (clamped 0–100):**
   - `riskScore = round(clamp(0.70 × occupancyComponent + 0.15 × normalizedDelayScore + 0.15 × normalizedIncomingPressure, 0, 100))`
5. **Risk Categories:**
   - `0–39`: **Low**
   - `40–59`: **Moderate**
   - `60–79`: **High**
   - `80–100`: **Critical**

## 7. How to Install and Run

### Prerequisites
- Node.js 18+ (tested with Node.js v24)
- npm 9+

### Setup Commands

```bash
git clone <your-repository-url>
cd railway-crowd-pressure-predictor
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in Chrome or any modern browser.

### Production Build

```bash
npm run build
npm run preview
```

## 8. Screenshots

> Replace the placeholders below with captures from your local run before publishing.

| Dashboard Overview | Interactive Monitoring & CCTV Simulation |
| --- | --- |
| `![Overview Screenshot](docs/screenshots/overview-placeholder.png)` | `![Monitoring Screenshot](docs/screenshots/monitoring-placeholder.png)` |

| Crowd Prediction Charts | Decision-Support Alert Center |
| --- | --- |
| `![Prediction Charts Screenshot](docs/screenshots/prediction-placeholder.png)` | `![Alert Center Screenshot](docs/screenshots/alerts-placeholder.png)` |

## 9. Current Limitations

- **Prototype Heuristic Only:** Forecasts rely on deterministic linear flow arithmetic and fixed heuristic weights (70/15/15), not an empirically trained or validated machine-learning model.
- **Simulated Data & CCTV:** Passenger counts, train schedules, historical curves, and CCTV panels are local demonstration data; no live railway APIs or real camera feeds are connected.
- **Simplified Station Physics:** Platform geometry, stairwell/escalator bottlenecks, and uneven boarding distribution along coaches are not modeled.

## 10. Future Improvements

- Real CCTV-based passenger counting via edge computer-vision models (implementing `VisionProvider`)
- Live railway schedule and delay API integration (GTFS-RT / station signaling feeds)
- Machine-learning time-series forecasting trained on historical station occupancy logs
- SMS, push, and radio-dispatch notifications for station personnel
- Multi-station network monitoring and inter-station crowd spillover modeling

## 11. Development Status

**Active Prototype (v1.0)** — Frontend application, transparent prediction engine, interactive simulation controls, charts, alerts, and CSV export are implemented and runnable locally without external services.
