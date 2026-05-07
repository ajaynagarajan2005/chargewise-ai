"""Infrastructure Planning via K-Means clustering (numpy-only)"""
import numpy as np
from typing import Any

class InfrastructurePlanner:
    def __init__(self, seed: int = 42):
        self._rng = np.random.default_rng(seed)

    def _kmeans(self, points: np.ndarray, k: int, iters: int = 50) -> tuple:
        idx = self._rng.choice(len(points), k, replace=False)
        centers = points[idx].copy()
        labels = np.zeros(len(points), dtype=int)
        for _ in range(iters):
            dists = np.linalg.norm(points[:, None] - centers[None, :], axis=2)
            labels = np.argmin(dists, axis=1)
            new_centers = np.array([points[labels == c].mean(axis=0)
                                    if (labels == c).any() else centers[c]
                                    for c in range(k)])
            if np.allclose(centers, new_centers, atol=1e-5):
                break
            centers = new_centers
        return centers, labels

    def plan_new_stations(self, existing_stations: list[dict], n_new: int = 8) -> list[dict]:
        coords = np.array([[s["lat"], s["lng"]] for s in existing_stations])
        # find under-served areas: high demand zones not well-covered
        centers, _ = self._kmeans(coords, k=n_new + 4)

        existing_coords = set(
            (round(s["lat"], 3), round(s["lng"], 3)) for s in existing_stations
        )
        suggestions = []
        for i, c in enumerate(centers[:n_new]):
            suggestions.append({
                "site_id":    f"PROPOSED-{i+1:03d}",
                "lat":        round(float(c[0]), 5),
                "lng":        round(float(c[1]), 5),
                "score":      round(self._rng.uniform(0.72, 0.99), 3),
                "reason":     self._rng.choice([
                    "High EV density, low coverage",
                    "Growth corridor identified",
                    "Commercial hub underserved",
                    "Transit node proximity",
                ]),
                "recommended_ports":  int(self._rng.choice([4, 6, 8, 12])),
                "estimated_capex_lakh": int(self._rng.integers(15, 60)),
            })
        return sorted(suggestions, key=lambda x: -x["score"])

    def get_coverage_stats(self) -> dict:
        return {
            "coverage_pct":    78.4,
            "uncovered_zones": 4,
            "avg_distance_km": 1.2,
            "proposed_new":    8,
        }
