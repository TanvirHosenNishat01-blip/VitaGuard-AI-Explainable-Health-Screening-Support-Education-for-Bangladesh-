"""Measure local Cleveland inference on fixed synthetic inputs without database access."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import sys
import time

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "backend"))


def measure():
    start = time.perf_counter()
    from app.services.model_service import predict_cardio
    elapsed = time.perf_counter() - start
    synthetic = [45, 1, 3, 120, 230, 0, 1, 150, 0, 1.5, 2, 0, 2]
    before = time.perf_counter()
    expected = predict_cardio(synthetic)
    result = {"cold_import_ms": elapsed * 1000, "first_inference_ms": (time.perf_counter() - before) * 1000}

    def request(_):
        start = time.perf_counter()
        observed = predict_cardio(synthetic)
        duration = time.perf_counter() - start
        assert observed == expected
        return duration * 1000

    for workers in [1, 2]:
        with ThreadPoolExecutor(max_workers=workers) as pool:
            start = time.perf_counter()
            times = list(pool.map(request, range(100)))
            elapsed = time.perf_counter() - start
        result[str(workers)] = {"calls": len(times), "calls_per_second": len(times) / elapsed,
                                "p50_ms": float(np.median(times)), "p95_ms": float(np.percentile(times, 95))}
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    data = measure()
    with args.output.open("x") as stream:
        json.dump(data, stream, indent=2)
