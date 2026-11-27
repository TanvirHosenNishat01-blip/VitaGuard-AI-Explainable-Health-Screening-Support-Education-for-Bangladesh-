# Concurrent synthetic requests and public endpoint profiling

| Target | Workers | Calls/s | p50 ms | p95 ms | p99 ms* | CPU % of one core | End working set MiB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| /api/ai/lineage | 1 | 485.23 | 1.94 | 2.42 | 2.81 | 107.41 | 204.82 |
| /api/ai/lineage | 5 | 607.44 | 8.08 | 9.83 | 11.51 | 102.82 | 205.97 |
| /api/ai/lineage | 10 | 558.28 | 16.88 | 25.5 | 29.78 | 109.04 | 207.35 |
| /api/ai/lineage | 20 | 582.28 | 31.72 | 38.4 | 40.18 | 128.89 | 208.74 |
| /api/ai/lineage | 1 | 499.4 | 1.92 | 2.24 | 3.24 | 97.54 | 208.12 |
| /api/evaluation | 1 | 342.61 | 2.8 | 3.36 | 4.25 | 107.07 | 208.18 |
| /api/evaluation | 5 | 279.32 | 16.6 | 26.0 | 46.47 | 123.66 | 208.89 |
| /api/evaluation | 10 | 228.81 | 42.6 | 55.07 | 64.22 | 140.02 | 211.73 |
| /api/evaluation | 20 | 227.55 | 82.7 | 107.4 | 113.02 | 130.37 | 216.18 |
| /api/evaluation | 1 | 245.65 | 3.91 | 5.44 | 5.7 | 102.35 | 216.55 |
| cardio_service | 1 | 479.52 | 1.88 | 3.16 | 4.28 | 99.9 | 216.7 |
| cardio_service | 5 | 566.22 | 1.63 | 3.06 | 118.99 | 103.22 | 216.91 |
| cardio_service | 10 | 648.26 | 1.45 | 16.65 | 71.14 | 101.29 | 217.14 |
| cardio_service | 20 | 620.13 | 1.52 | 1.8 | 4.99 | 96.89 | 217.54 |
| cardio_service | 1 | 612.3 | 1.5 | 2.18 | 2.66 | 103.64 | 216.87 |

There were zero failures in 1,800 calls. Each row represents 120 calls, including a repeated single-client round after the concurrency ramp. *The p99 depends on roughly two observations and is descriptive only. CPU includes the in-process client, framework and service. Working set is sampled at round boundaries. TestClient public routes include ASGI dispatch and serialization. The Cleveland service timings exclude HTTP and persistence. Response bytes matched within every run and canonical public JSON hashes matched the prior benchmark. No OS page cache was flushed. Requests were synthetic and local, capped at 20 workers on the eight-logical-CPU host. These results do not establish production capacity.

The prior lineage median increase from 1.96 to 2.80 ms did not persist here (1.94 and 1.92 ms). The two evaluation medians (2.80 and 3.91 ms) straddled the prior 3.22 ms value. Regressions cannot be attributed to an individual code change without interleaving old and new versions on the same host. In 30 instrumented warm requests per route, file reads and JSON parsing averaged 0.184 and 0.022 ms for lineage, 0.601 and 0.082 ms for evaluation. Standalone encoding averaged 0.015 and 0.077 ms. Most of the round trip occurred outside measured read/parse work. No new cache or response transformation was introduced.

[Raw runs](load_results.json) · [Latency figure](local_load.png) · [Benchmark script](local_load.py)
