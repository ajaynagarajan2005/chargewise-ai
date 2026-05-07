"""Synthetic EV Dataset Generator for Bengaluru"""
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import random

BENGALURU_ZONES = [
    {"id": "Z001", "name": "Koramangala",   "lat": 12.9352, "lng": 77.6245, "weight": 0.18},
    {"id": "Z002", "name": "Whitefield",    "lat": 12.9698, "lng": 77.7499, "weight": 0.16},
    {"id": "Z003", "name": "Electronic City","lat": 12.8399,"lng": 77.6770, "weight": 0.15},
    {"id": "Z004", "name": "Yelahanka",     "lat": 13.1007, "lng": 77.5963, "weight": 0.10},
    {"id": "Z005", "name": "Hebbal",        "lat": 13.0358, "lng": 77.5970, "weight": 0.09},
    {"id": "Z006", "name": "Maralswaram",   "lat": 12.9601, "lng": 77.5542, "weight": 0.08},
    {"id": "Z007", "name": "Jayanagar",     "lat": 12.9308, "lng": 77.5838, "weight": 0.09},
    {"id": "Z008", "name": "Banashankari",  "lat": 12.9256, "lng": 77.5468, "weight": 0.08},
    {"id": "Z009", "name": "Indiranagar",   "lat": 12.9784, "lng": 77.6408, "weight": 0.07},
]

VEHICLE_TYPES = [
    {"type": "Two-Wheeler", "capacity_kwh": 3.0,  "charge_rate_kw": 1.5,  "share": 0.45},
    {"type": "Car",         "capacity_kwh": 40.0, "charge_rate_kw": 7.2,  "share": 0.35},
    {"type": "SUV",         "capacity_kwh": 75.0, "charge_rate_kw": 11.0, "share": 0.12},
    {"type": "Bus",         "capacity_kwh": 200.0,"charge_rate_kw": 50.0, "share": 0.04},
    {"type": "Auto",        "capacity_kwh": 5.0,  "charge_rate_kw": 2.0,  "share": 0.04},
]

def generate_stations(n: int = 1248, seed: int = 42) -> list[dict]:
    rng = np.random.default_rng(seed)
    stations = []
    for i in range(n):
        zone = rng.choice(BENGALURU_ZONES, p=[z["weight"] for z in BENGALURU_ZONES])
        lat_offset = rng.uniform(-0.04, 0.04)
        lng_offset = rng.uniform(-0.04, 0.04)
        total_ports = int(rng.choice([2, 4, 6, 8, 12], p=[0.3, 0.3, 0.2, 0.15, 0.05]))
        used = int(rng.integers(0, total_ports + 1))
        stations.append({
            "station_id": f"STN-{i+1:04d}",
            "zone_id":    zone["id"],
            "zone_name":  zone["name"],
            "lat":        float(zone["lat"] + lat_offset),
            "lng":        float(zone["lng"] + lng_offset),
            "total_ports":    total_ports,
            "available_ports": max(0, total_ports - used),
            "charging_rate_kw": float(rng.choice([3.3, 7.2, 22.0, 50.0, 150.0],
                                                  p=[0.25, 0.35, 0.25, 0.12, 0.03])),
            "queue": [],
            "status": rng.choice(["active","active","active","maintenance"], p=[0.9,0.05,0.02,0.03]),
        })
    return stations

def generate_demand_forecast(hours: int = 24) -> list[dict]:
    """24-hour demand forecast for Bengaluru EV load (GW)."""
    base = [
        0.45, 0.38, 0.32, 0.30, 0.35, 0.55,
        0.90, 1.40, 1.80, 1.95, 2.10, 2.05,
        2.00, 1.85, 1.70, 1.90, 2.20, 2.55,
        2.75, 2.85, 2.60, 2.20, 1.70, 1.10,
    ]
    noise = np.random.default_rng(7).normal(0, 0.04, 24)
    result = []
    for h in range(hours):
        result.append({
            "hour": h,
            "label": f"{h:02d}:00",
            "demand_gw": round(max(0.1, base[h] + noise[h]), 3),
            "predicted": True,
        })
    return result

def generate_kpis(stations: list[dict]) -> dict:
    total_stations = len(stations)
    active = [s for s in stations if s["status"] == "active"]
    evs_charging = sum(s["total_ports"] - s["available_ports"] for s in active)
    grid_load = evs_charging * 7.2 / 1000  # rough GW estimate
    return {
        "total_stations": total_stations,
        "evs_charging_now": evs_charging,
        "predicted_peak_gw": 2.85,
        "peak_window": "7 PM – 9 PM",
        "grid_stress": "High",
        "grid_stress_level": "critical",
        "active_zones": len(BENGALURU_ZONES),
        "live_load_gw": round(grid_load, 2),
    }

def generate_zone_demand() -> list[dict]:
    rng = np.random.default_rng(99)
    result = []
    for z in BENGALURU_ZONES:
        demand = float(rng.uniform(0.3, 1.0))
        result.append({
            "zone_id":   z["id"],
            "zone_name": z["name"],
            "lat":       z["lat"],
            "lng":       z["lng"],
            "demand":    round(demand, 3),
            "level":     "high" if demand > 0.7 else ("medium" if demand > 0.45 else "low"),
        })
    return sorted(result, key=lambda x: -x["demand"])
