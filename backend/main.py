"""
ChargeWise AI – FastAPI Backend
================================
Serves all AI modules and real-time WebSocket updates.
"""
import asyncio
import json
import random
import time
from datetime import datetime

import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from modules.data_generator import (
    generate_stations, generate_demand_forecast,
    generate_kpis, generate_zone_demand, BENGALURU_ZONES
)
from modules.demand_predictor import DemandPredictor
from modules.charging_optimizer import ChargingOptimizer
from modules.infrastructure_planner import InfrastructurePlanner
from modules.smart_allocator import SmartAllocator, EVUser

# ── Bootstrap ──────────────────────────────────────────────────────────────── #
app = FastAPI(title="ChargeWise AI", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Shared singletons
_stations = generate_stations(1248)
_predictor   = DemandPredictor()
_optimizer   = ChargingOptimizer()
_planner     = InfrastructurePlanner()
_allocator   = SmartAllocator(_stations)

# WebSocket connection pool
_ws_clients: list[WebSocket] = []

# ── Helper ─────────────────────────────────────────────────────────────────── #
def _jitter(value: float, pct: float = 0.02) -> float:
    return round(value * (1 + random.uniform(-pct, pct)), 3)

# ── REST Endpoints ─────────────────────────────────────────────────────────── #

@app.get("/")
def root():
    return {"service": "ChargeWise AI", "version": "2.0.0", "status": "operational"}

@app.get("/api/kpis")
def get_kpis():
    kpis = generate_kpis(_stations)
    # add small live jitter
    kpis["evs_charging_now"]  = int(_jitter(kpis["evs_charging_now"], 0.03))
    kpis["live_load_gw"]      = _jitter(kpis["live_load_gw"], 0.05)
    return kpis

@app.get("/api/demand-forecast")
def get_demand_forecast():
    return _predictor.get_full_forecast()

@app.get("/api/zones")
def get_zones():
    return generate_zone_demand()

@app.get("/api/zones/list")
def list_zones():
    return BENGALURU_ZONES

@app.get("/api/stations")
def get_stations(limit: int = 100, zone: str | None = None):
    result = _stations
    if zone:
        result = [s for s in result if s["zone_id"] == zone or s["zone_name"] == zone]
    return result[:limit]

@app.get("/api/optimizer/recommendations")
def get_recommendations():
    return _optimizer.get_recommendations()

@app.get("/api/optimizer/tariff")
def get_tariff():
    return _optimizer.get_tariff()

@app.get("/api/optimizer/schedule")
def get_schedule(required_kwh: float = 30.0, deadline_hour: int = 8):
    return _optimizer.get_optimal_schedule(required_kwh, deadline_hour)

@app.get("/api/infrastructure/planned")
def get_planned_stations():
    return _planner.plan_new_stations(_stations)

@app.get("/api/infrastructure/coverage")
def get_coverage():
    return _planner.get_coverage_stats()

@app.get("/api/allocator/metrics")
def get_allocator_metrics():
    return _allocator.get_live_metrics()

# ── Pydantic Models ────────────────────────────────────────────────────────── #
class FindChargerRequest(BaseModel):
    user_id: str = "USR-DEMO"
    zone_id: str = "Z001"
    battery_level: float = 30.0
    required_charge: float = 60.0
    vehicle_type: str = "Car"
    battery_capacity_kwh: float = 40.0

class StartChargingRequest(BaseModel):
    user_id: str
    station_id: str
    zone_id: str
    battery_level: float
    required_charge: float
    vehicle_type: str
    battery_capacity_kwh: float = 40.0

# ── Allocation Endpoints ───────────────────────────────────────────────────── #

@app.post("/api/allocator/find")
def find_charger(req: FindChargerRequest):
    # resolve zone coordinates
    zone_info = next((z for z in BENGALURU_ZONES if z["id"] == req.zone_id), BENGALURU_ZONES[0])
    rng = np.random.default_rng(int(time.time()) % 1000)
    user = EVUser(
        user_id=req.user_id,
        zone_id=req.zone_id,
        lat=float(zone_info["lat"] + rng.uniform(-0.02, 0.02)),
        lng=float(zone_info["lng"] + rng.uniform(-0.02, 0.02)),
        battery_level=req.battery_level,
        required_charge=req.required_charge,
        vehicle_type=req.vehicle_type,
        battery_capacity_kwh=req.battery_capacity_kwh,
    )
    result = _allocator.find_best_station(user)
    result["user_lat"] = user.lat
    result["user_lng"] = user.lng
    return result

@app.post("/api/allocator/start")
def start_charging(req: StartChargingRequest):
    zone_info = next((z for z in BENGALURU_ZONES if z["id"] == req.zone_id), BENGALURU_ZONES[0])
    user = EVUser(
        user_id=req.user_id,
        zone_id=req.zone_id,
        lat=float(zone_info["lat"]),
        lng=float(zone_info["lng"]),
        battery_level=req.battery_level,
        required_charge=req.required_charge,
        vehicle_type=req.vehicle_type,
        battery_capacity_kwh=req.battery_capacity_kwh,
    )
    return _allocator.start_charging(user, req.station_id)

@app.post("/api/allocator/end/{user_id}")
def end_charging(user_id: str):
    return _allocator.end_charging(user_id)

# ── WebSocket Live Feed ────────────────────────────────────────────────────── #

@app.websocket("/ws/live")
async def live_feed(websocket: WebSocket):
    await websocket.accept()
    _ws_clients.append(websocket)
    try:
        while True:
            now = datetime.now()
            hour = now.hour
            forecast = _predictor.predict_next_hours(hour, n=3)
            metrics  = _allocator.get_live_metrics()
            payload  = {
                "ts":               now.isoformat(),
                "evs_charging_now": int(metrics["active_sessions"] + random.randint(3400, 3500)),
                "live_load_gw":     _jitter(forecast[0]["demand_gw"], 0.04),
                "utilisation_pct":  metrics["utilisation_pct"],
                "available_ports":  metrics["available_ports"],
                "forecast_next_3h": forecast,
                "grid_stress":      "High" if forecast[0]["demand_gw"] > 2.0 else "Medium",
            }
            await websocket.send_json(payload)
            await asyncio.sleep(5)
    except WebSocketDisconnect:
        _ws_clients.remove(websocket)
    except Exception:
        if websocket in _ws_clients:
            _ws_clients.remove(websocket)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
