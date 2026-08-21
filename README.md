# TALUS Frontend — Risk-Aware Decision Support for Open-Pit Mine Safety

> **SIH 2026 Project Prototype**
> Core Philosophy: **Detect → Understand → Escalate → Decide → Act**
> From *"What is the risk?"* → *"What should we do now?"*

---

## 1. Quick Start

### Prerequisites
- Node.js 18+ (Node v20+ recommended)
- npm 9+

### Run Locally
```bash
# 1. Navigate to directory
cd talus-frontend

# 2. Install dependencies (if not already installed)
npm install

# 3. Start the development command center
npm run dev
```

The application will launch at `http://localhost:3000`.

---

## 2. System Architecture & Model-Agnostic Design

Talus decouples model execution (Random Forest / SHAP / CV / Dijkstra) from decision support:

```text
Mine Telemetry / Synthetic Feed
            ↓
    Feature Processing
            ↓
  Risk Engine (ML / SHAP)
            ↓
  Risk + Confidence + SHAP
            ↓
      Decision Engine
            ↓
┌───────────────────────────────────────────────┐
│               TALUS FRONTEND                  │
│                                               │
│ • Interactive Mine GIS Map (React-Leaflet)    │
│ • Zone Intelligence & SHAP Feature Bars       │
│ • Temporal Risk Escalation Timeline           │
│ • Missing Evidence & Uncertainty Warning      │
│ • Role-Specific Adaptive Directives           │
│ • Risk-Aware Safe Routing Comparison          │
│ • Real-time What-If Condition Simulator       │
│ • Computer Vision Geotechnical Crack Profiler │
└───────────────────────────────────────────────┘
```

---

## 3. SIH Judge Demo Flow (Step-by-Step)

1. **Detect (Mine Map & KPIs)**:
   - Observe the 5 terraced pit sectors: **Zone A, B, C, D, E**.
   - Note the **Risk Summary Cards** indicating 1 High / Critical zone (Zone B) and Data Quality (82%).

2. **Understand (Zone B Intelligence & SHAP)**:
   - Click **Zone B** on the map or top sector tab.
   - Inspect the **Risk Score (82 / 100)** and **Confidence (76%)**.
   - Review the **SHAP Explanation horizontal bars**: Slope Angle (+18), Rock Type (+16), Crack Density (+14), Rainfall (+11).
   - Review the **Risk Escalation Timeline** (41 → 53 → 68 → 82).
   - Note the **Missing Evidence Warning** regarding stale seismograph telemetry #B01.

3. **Decide (Role-Based Perspective Switching)**:
   - Switch the Role selector in the top header:
     - **Frontline Worker**: Advises immediate evacuation of East Haulage and directs to Route 4.
     - **Safety Officer**: Advises drone inspection and exclusion cordon at Bench 06.
     - **Mine Manager**: Prompts haul fleet re-routing and evaluates shift suspension.
     - **Rescue Team**: Recommends safe approach via South Ramp (Route C).

4. **Act (Risk-Aware Safe Routing)**:
   - Click **"Safe Route"** in the top navigation.
   - Compare **Shortest Route (1.2 km / High Exposure 0.76)** through hazardous Zone B vs. **Risk-Aware Safe Route (1.5 km / Low Exposure 0.18)** diverting around the perimeter.

5. **Simulate (What-If Condition Engine)**:
   - Click **"What-If Simulator"**.
   - Select **"🌧️ Heavy Monsoon Downpour"** preset or adjust the Rainfall slider (95mm).
   - Click **"Run What-If Simulation"** to observe real-time risk score escalation (82 → 89 CRITICAL), instant map color shift, and dynamic SHAP recalculated weights.

6. **CV Crack Inspector**:
   - Click **"CV Crack Analysis"** to inspect how drone imagery is segmented into measurable geotechnical parameters (crack length, density, strike orientation) feeding directly into the risk engine.

---

## 4. Proposed Backend Data Contracts

All UI components consume a clean service layer in `src/services/`.

- `GET /api/zones` — Returns all zone summaries & GIS polygons.
- `GET /api/zones/{id}` — Returns full zone intelligence (Risk, Confidence, SHAP, Trends, Missing Evidence, Role Actions).
- `POST /api/simulate` — Calculates updated risk and SHAP under modified geotechnical parameters.
- `POST /api/routes` — Computes Dijkstra shortest path vs risk-penalized path.
- `GET /api/cv/analysis/{zone_id}` — Returns segmented crack parameters.

To switch to a live FastAPI server, update `.env`:
```env
VITE_USE_LIVE_API=true
VITE_API_URL=http://localhost:8000/api
```
