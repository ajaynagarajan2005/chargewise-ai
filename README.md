# ChargeWise AI — BESCOM EV Command Center v2.0

> Production-grade, AI-powered EV charging management platform for Bengaluru.

## Quick Start

### Option A: One-click (Windows)
```
Double-click start.bat
```

### Option B: Manual

**Backend**
```bash
cd backend
pip install -r requirements.txt
python main.py
# → http://localhost:8000
# → API docs: http://localhost:8000/docs
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

> **Note:** The frontend runs fully in simulation mode without the backend. All data is realistically mocked.

---

## Architecture

```
ChargeWise AI
├── backend/
│   ├── main.py                    FastAPI server + WebSocket live feed
│   └── modules/
│       ├── data_generator.py      Synthetic EV dataset (1,248 stations)
│       ├── demand_predictor.py    LSTM-style demand prediction
│       ├── charging_optimizer.py  Peak-shift scheduling + tariff engine
│       ├── infrastructure_planner.py  K-Means clustering for site planning
│       └── smart_allocator.py    ★ Real-time user→station allocation
└── frontend/
    └── src/
        ├── App.jsx                Root app + routing + data fetching
        ├── components/
        │   ├── Background.jsx     Animated canvas (particles + grid)
        │   ├── Sidebar.jsx        Navigation
        │   ├── Header.jsx         Top bar + live clock
        │   ├── KPICards.jsx       4 live stat cards
        │   ├── HeatMap.jsx        Animated demand heatmap (Canvas)
        │   ├── DemandForecast.jsx Recharts area chart
        │   ├── LoadDistribution.jsx  Pie chart
        │   ├── TopZones.jsx       Zone ranking list
        │   ├── AIRecommendations.jsx  AI action cards
        │   └── ChargingAllocator.jsx  ★ Real-time find-a-charger UI
        └── pages/
            ├── OverviewPage.jsx   Main dashboard (all widgets)
            ├── ForecastPage.jsx   24h forecast + tariff chart
            ├── SchedulingPage.jsx Peak-shift optimizer
            ├── InfraPage.jsx      Clustering + site planning
            ├── StationsPage.jsx   Full station table
            ├── AnalyticsPage.jsx  Radar + bar analytics
            └── AlertsPage.jsx     Live alerts feed
```

## AI Modules

| Module | Algorithm | Purpose |
|--------|-----------|---------|
| Demand Predictor | Exponential smoothing + seasonal patterns | 24h load forecast |
| Charging Optimizer | Greedy valley-first scheduling | Minimize cost + peak shifting |
| Infrastructure Planner | K-Means clustering (numpy) | Optimal new site selection |
| Smart Allocator | Weighted scoring (distance + availability + queue) | Real-time user→station matching |

## Scoring Formula

```
score = 0.35 × distance_score
      + 0.40 × availability_ratio  
      + 0.15 × charging_rate_score
      - 0.10 × queue_penalty
```

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Tailwind CSS, Recharts, Lucide React |
| Fonts | Oxanium (display), DM Sans (body) |
| Charts | Recharts (area, bar, pie, radar) |
| Maps | HTML5 Canvas (custom rendering) |
| Backend | FastAPI, Uvicorn, WebSocket |
| AI/ML | NumPy, Pandas, Scikit-learn |
| Realtime | WebSocket (5s broadcast) |
