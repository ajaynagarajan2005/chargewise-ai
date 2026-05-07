"""
Real-Time Smart Charging Allocation Module
==========================================
Scores stations for a user and manages dynamic slot lifecycle.
"""
import math
import time
import threading
import numpy as np
from typing import Optional
from dataclasses import dataclass, field

@dataclass
class EVUser:
    user_id: str
    zone_id: str
    lat: float
    lng: float
    battery_level: float        # 0–100 %
    required_charge: float      # % to add
    vehicle_type: str
    battery_capacity_kwh: float = 40.0

    @property
    def energy_needed_kwh(self) -> float:
        return (self.required_charge / 100) * self.battery_capacity_kwh

@dataclass
class ChargingSession:
    user_id: str
    station_id: str
    start_time: float = field(default_factory=time.time)
    charging_time_min: float = 0.0
    energy_kwh: float = 0.0

class SmartAllocator:
    def __init__(self, stations: list[dict], seed: int = 7):
        self._stations = {s["station_id"]: dict(s) for s in stations}
        self._sessions: dict[str, ChargingSession] = {}
        self._lock = threading.Lock()
        self._rng = np.random.default_rng(seed)

    # ------------------------------------------------------------------ #
    #  Scoring                                                              #
    # ------------------------------------------------------------------ #

    @staticmethod
    def _haversine(lat1, lng1, lat2, lng2) -> float:
        """Returns distance in km."""
        R = 6371
        phi1, phi2 = math.radians(lat1), math.radians(lat2)
        dphi = math.radians(lat2 - lat1)
        dlambda = math.radians(lng2 - lng1)
        a = math.sin(dphi / 2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2)**2
        return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    def _score_station(self, station: dict, user: EVUser) -> float:
        dist_km = self._haversine(user.lat, user.lng, station["lat"], station["lng"])
        avail_ratio = station["available_ports"] / max(1, station["total_ports"])
        queue_len = len(station.get("queue", []))

        dist_score      = max(0, 1 - dist_km / 10)   # 0–1, closer = better
        avail_score     = avail_ratio                 # 0–1
        rate_score      = min(1.0, station["charging_rate_kw"] / 150)
        queue_penalty   = min(1.0, queue_len * 0.15)

        score = (0.35 * dist_score
                 + 0.40 * avail_score
                 + 0.15 * rate_score
                 - 0.10 * queue_penalty)
        return round(score, 4)

    # ------------------------------------------------------------------ #
    #  Allocation                                                           #
    # ------------------------------------------------------------------ #

    def find_best_station(self, user: EVUser, max_radius_km: float = 8.0) -> dict:
        candidates = []
        with self._lock:
            for sid, station in self._stations.items():
                if station["status"] != "active":
                    continue
                dist = self._haversine(user.lat, user.lng, station["lat"], station["lng"])
                if dist > max_radius_km:
                    continue
                score = self._score_station(station, user)
                wait_min = self._estimate_wait(station)
                charge_min = round(user.energy_needed_kwh / (station["charging_rate_kw"] / 60), 1)
                candidates.append({
                    **station,
                    "score":          score,
                    "distance_km":    round(dist, 2),
                    "wait_time_min":  wait_min,
                    "charge_time_min": charge_min,
                })

        if not candidates:
            return {"error": "No stations found within radius"}

        candidates.sort(key=lambda x: -x["score"])
        best = candidates[0]
        return {
            "recommended": best,
            "alternatives": candidates[1:5],
            "total_candidates": len(candidates),
        }

    def _estimate_wait(self, station: dict) -> float:
        if station["available_ports"] > 0:
            return 0.0
        queue = station.get("queue", [])
        avg_remaining = self._rng.uniform(10, 45)
        return round(len(queue) * avg_remaining, 1)

    # ------------------------------------------------------------------ #
    #  Session Management                                                   #
    # ------------------------------------------------------------------ #

    def start_charging(self, user: EVUser, station_id: str) -> dict:
        with self._lock:
            st = self._stations.get(station_id)
            if not st:
                return {"error": "Station not found"}
            if st["available_ports"] <= 0:
                st.setdefault("queue", []).append(user.user_id)
                return {"status": "queued", "position": len(st["queue"])}

            st["available_ports"] -= 1
            charge_min = round(user.energy_needed_kwh / (st["charging_rate_kw"] / 60), 1)
            session = ChargingSession(
                user_id=user.user_id,
                station_id=station_id,
                charging_time_min=charge_min,
                energy_kwh=user.energy_needed_kwh,
            )
            self._sessions[user.user_id] = session
            return {"status": "charging", "charge_time_min": charge_min, "session": session}

    def end_charging(self, user_id: str) -> dict:
        with self._lock:
            session = self._sessions.pop(user_id, None)
            if not session:
                return {"error": "No active session"}
            st = self._stations.get(session.station_id)
            if st:
                st["available_ports"] = min(st["total_ports"], st["available_ports"] + 1)
                # auto-assign next in queue
                queue = st.get("queue", [])
                if queue:
                    next_user = queue.pop(0)
                    st["available_ports"] -= 1
                    return {"status": "freed", "next_user_assigned": next_user}
            return {"status": "freed"}

    def get_station_status(self, station_id: str) -> Optional[dict]:
        return self._stations.get(station_id)

    def get_live_metrics(self) -> dict:
        with self._lock:
            total = len(self._stations)
            active_sessions = len(self._sessions)
            available = sum(s["available_ports"] for s in self._stations.values())
            total_ports = sum(s["total_ports"] for s in self._stations.values())
            utilisation = round((total_ports - available) / max(1, total_ports) * 100, 1)
            return {
                "total_stations":  total,
                "active_sessions": active_sessions,
                "utilisation_pct": utilisation,
                "available_ports": available,
                "queued_users":    sum(len(s.get("queue", [])) for s in self._stations.values()),
            }
