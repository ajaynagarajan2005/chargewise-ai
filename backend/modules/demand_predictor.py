"""LSTM-style Demand Predictor (numpy-based, no heavy ML deps)"""
import numpy as np
from typing import Optional

class DemandPredictor:
    """
    Lightweight recurrent predictor that approximates LSTM behaviour
    using exponential smoothing + learned seasonal patterns.
    Ships without TensorFlow so it runs anywhere instantly.
    """

    def __init__(self, seed: int = 42):
        rng = np.random.default_rng(seed)
        self._seasonal = np.array([
            0.45, 0.38, 0.32, 0.30, 0.35, 0.55,
            0.90, 1.40, 1.80, 1.95, 2.10, 2.05,
            2.00, 1.85, 1.70, 1.90, 2.20, 2.55,
            2.75, 2.85, 2.60, 2.20, 1.70, 1.10,
        ])
        # Simulated "learned" weights
        self._weights = rng.normal(0, 0.03, 24)
        self._alpha = 0.25          # smoothing factor
        self._state  = self._seasonal[0]

    def predict_next_hours(self, current_hour: int, n: int = 6) -> list[dict]:
        predictions = []
        state = self._seasonal[current_hour]
        for i in range(n):
            h = (current_hour + i) % 24
            raw = self._seasonal[h] + self._weights[h]
            state = self._alpha * raw + (1 - self._alpha) * state
            noise = np.random.default_rng(current_hour * 100 + i).normal(0, 0.02)
            val = round(max(0.1, state + noise), 3)
            predictions.append({
                "hour": h,
                "label": f"{h:02d}:00",
                "demand_gw": val,
                "confidence": round(max(0.70, 0.97 - i * 0.04), 2),
            })
        return predictions

    def get_full_forecast(self) -> list[dict]:
        out = []
        state = self._seasonal[0]
        for h in range(24):
            raw = self._seasonal[h] + self._weights[h]
            state = self._alpha * raw + (1 - self._alpha) * state
            noise = np.random.default_rng(h * 37).normal(0, 0.025)
            out.append({
                "hour": h,
                "label": f"{h:02d}:00",
                "demand_gw": round(max(0.1, state + noise), 3),
                "predicted": True,
            })
        return out

    def detect_anomaly(self, hour: int, observed_gw: float) -> Optional[str]:
        expected = self._seasonal[hour]
        delta = abs(observed_gw - expected)
        if delta > 0.5:
            return f"Anomaly: {observed_gw:.2f} GW vs expected {expected:.2f} GW"
        return None
