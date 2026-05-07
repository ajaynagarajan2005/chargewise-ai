"""Peak-Shift Charging Optimizer"""
import numpy as np

PEAK_HOURS  = list(range(17, 22))   # 5 PM – 10 PM
VALLEY_HOURS = list(range(0, 7))    # midnight – 7 AM

class ChargingOptimizer:
    def __init__(self):
        self._tariff = self._build_tariff()

    def _build_tariff(self) -> list[float]:
        """₹/kWh by hour — peak pricing to encourage off-peak charging."""
        base = [
            4.0, 3.5, 3.2, 3.0, 3.2, 4.0,
            5.5, 6.5, 7.0, 7.2, 7.5, 7.2,
            7.0, 6.8, 6.5, 7.0, 7.8, 8.5,
            9.0, 9.5, 9.0, 8.0, 6.5, 5.0,
        ]
        return base

    def get_optimal_schedule(self, required_kwh: float, deadline_hour: int) -> dict:
        """
        Given energy needed and latest acceptable hour, return
        optimal charging windows to minimise cost + grid stress.
        """
        slots = []
        remaining = required_kwh
        # prefer valley, then mid, then peak
        priority = VALLEY_HOURS + [h for h in range(7, 17)] + PEAK_HOURS
        schedule = {h: 0.0 for h in range(24)}

        for h in priority:
            if h >= deadline_hour or remaining <= 0:
                break
            can_charge = min(remaining, 11.0)   # max 11 kW per slot
            schedule[h] = can_charge
            remaining -= can_charge

        cost = sum(schedule[h] * self._tariff[h] for h in range(24))
        savings_vs_peak = sum(
            schedule[h] * (self._tariff[h] - self._tariff[PEAK_HOURS[0]])
            for h in range(24)
        )
        return {
            "schedule": [{"hour": h, "kwh": round(v, 2), "tariff": self._tariff[h]}
                         for h, v in schedule.items() if v > 0],
            "total_cost_inr": round(cost, 2),
            "savings_inr":    round(abs(savings_vs_peak), 2),
            "peak_load_shifted_gw": round(required_kwh * 0.001, 4),
        }

    def get_recommendations(self) -> list[dict]:
        return [
            {
                "id": "R001",
                "type": "load_shift",
                "icon": "zap",
                "title": "Shift 1.2 GW of load from 6 PM – 10 PM",
                "description": "Potential reduction in grid stress across 3 high-demand zones.",
                "priority": "high",
                "action": "Apply Smart Schedule",
            },
            {
                "id": "R002",
                "type": "alert",
                "icon": "alert-triangle",
                "title": "High demand expected in Koramangala, Whitefield, Electronic City",
                "description": "Pre-position mobile chargers and enable demand-response tariffs.",
                "priority": "high",
                "action": "View Zones",
            },
            {
                "id": "R003",
                "type": "infrastructure",
                "icon": "map-pin",
                "title": "Recommend 8 new stations in Sarjapur Road & North Bengaluru",
                "description": "ML clustering identified under-served growth corridors.",
                "priority": "medium",
                "action": "Plan Infrastructure",
            },
            {
                "id": "R004",
                "type": "savings",
                "icon": "trending-up",
                "title": "Valley charging incentive: Save ₹2.50/kWh midnight–6 AM",
                "description": "14,000 opted-in users can reduce bills by ₹180/month average.",
                "priority": "low",
                "action": "Send Notifications",
            },
        ]

    def get_tariff(self) -> list[dict]:
        return [{"hour": h, "label": f"{h:02d}:00", "tariff_inr": self._tariff[h]}
                for h in range(24)]
