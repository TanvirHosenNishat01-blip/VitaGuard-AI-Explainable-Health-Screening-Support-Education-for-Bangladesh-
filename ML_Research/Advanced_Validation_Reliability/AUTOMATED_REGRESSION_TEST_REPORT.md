# Acceptance evidence

| Status | Verification | Evidence |
| --- | --- | --- |
| PASS | Backend phases A–G, including CORS, role authorization, TOTP and privacy | 49 tests passed; [per-module results](tests.json). Each module ran with a separate database path. |
| PASS | Existing research invariants, grouping, training-only imputation, chart lookup, artifact loading | Five previous research tests passed. |
| PASS | Reconstructed metrics, feature ordering, preprocessing equivalence, subgroup and calibration arithmetic, historical integrity | [Verifier](verify.py), original DiaBD AP, confusion matrix and Brier recovered. |
| PASS | Booking conflicts, blocked time handling, database row count and partial overlap | [Concurrency regression](booking_regression.py). Previously failing blocked booking now returns 409. |
| PASS | Concurrent public responses and synthetic Cleveland output | 1,800 calls, zero content mismatches or failed requests. |
| PASS | Frontend build and bilingual integration | Vite build succeeded with its existing chunk-size warning. 76 route/language checks, zero exceptions or flagged routes; four screening requests returned 200. [Browser summary](browser_summary.json) |
| BLOCKED | Independent clinical validation | No authorized dataset confirmed compatible with all six fields and endpoint. |
| NOT RUN | Production deployment, multi-process prolonged load, recruitment | No production or participant activity. |
| NOT APPLICABLE | Training or calibrating the WHO chart | Deterministic lookup. |

Run verify.py, booking_regression.py and the previous phase's test_research.py with the backend Python environment. For phase suites set VITAGUARD_DB_PATH to a fresh temporary file per test process. local_load.py creates a temporary database and writes its benchmark result with exclusive creation. For a replay run it in a separate copy of the phase directory under the same repository layout. No automatic deployment, background telemetry or independent validation was performed.
