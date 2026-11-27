"""Benchmark public static scientific records with an isolated application database."""
import sys
import os
import tempfile
import time
import json
import hashlib
import secrets
from pathlib import Path
from unittest.mock import patch

import numpy as np
from fastapi.testclient import TestClient

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
sys.path.insert(0, str(ROOT / "backend"))


def main(label):
    with tempfile.TemporaryDirectory() as directory:
        os.environ.update(VITAGUARD_DB_PATH=str(Path(directory) / "fixture.db"),
                          VITAGUARD_ENV="development", JWT_SECRET=secrets.token_urlsafe(48),
                          VITAGUARD_APPLY_PHASE2_SCHEMA="0", CORS_ORIGINS="http://localhost:5173")
        start = time.perf_counter()
        from app.main import app
        from app.database.database import engine
        output = {"app_import_ms": 1000 * (time.perf_counter() - start)}
        with TestClient(app) as client:
            for route in ["/api/evaluation", "/api/ai/lineage"]:
                durations = []
                reads = []
                original = Path.read_text

                def counted(path, *args, **kwargs):
                    reads.append(path.name)
                    return original(path, *args, **kwargs)

                with patch.object(Path, "read_text", counted):
                    cold = time.perf_counter()
                    response = client.get(route)
                    cold = 1000 * (time.perf_counter() - cold)
                assert response.status_code == 200
                canonical = json.dumps(response.json(), sort_keys=True)
                for _ in range(150):
                    start = time.perf_counter()
                    sample = client.get(route)
                    durations.append(1000 * (time.perf_counter() - start))
                    assert sample.status_code == 200 and json.dumps(sample.json(), sort_keys=True) == canonical
                output[route] = {"samples": len(durations), "cold_ms": cold, "p50_ms": np.median(durations),
                                 "p95_ms": np.percentile(durations, 95), "p99_ms": np.percentile(durations, 99),
                                 "files_read_on_first_request": reads,
                                 "response_sha256": hashlib.sha256(canonical.encode()).hexdigest()}
        engine.dispose()
    print(json.dumps(output, indent=2))
    with (OUT / f"benchmark_{label}.json").open("x") as stream:
        json.dump(output, stream, indent=2)


if __name__ == "__main__":
    main(sys.argv[1])
