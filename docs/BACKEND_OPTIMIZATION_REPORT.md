# Appointment availability and public metadata performance

On the local synthetic SQLite fixture, the patient appointment availability endpoint reduced its statement count by 90%. Each of 100 authenticated requests returned the same expected 16 slots, including five unavailable slots.

| Warm TestClient request | Before | After |
| --- | ---: | ---: |
| SQL statements per availability request | 50 | 5 |
| Availability median | 25.03 ms | 9.60 ms |
| Availability p95 | 35.09 ms | 12.83 ms |
| Availability p99 | 37.69 ms | 21.73 ms |
| Evaluation median / p95 | 3.015 / 4.769 ms | 3.218 / 5.520 ms |
| Lineage median / p95 | 1.956 / 2.635 ms | 2.798 / 4.780 ms |

Availability now reads the relevant doctor and patient reservations for the day and the doctor's active blocks in bulk. The same overlap rule is applied to each returned slot. The booking endpoint retains its conflict checks. The fixture covers another doctor's booking for the same patient, another patient's reservation for the doctor, off-grid overlap and irrelevant records. No schema migration was introduced.

The lineage service reads the artifact manifest once per full response, previously three times. Both public endpoints retained their response hashes across the benchmark. Their observed wall times increased. Request-level disk-read reduction is the only demonstrated benefit on those paths.

Runs used separate local processes with temporary test databases. The public route runs used 150 sequential warm requests each. These timings include framework overhead and host variability. Concurrent production traffic, remote database contention, multi-worker tail latency and capacity limits remain unmeasured. [Availability fixture](../ML_Research/ML_Engineering_Optimization/slot_benchmark.py) · [Public route benchmark](../ML_Research/ML_Engineering_Optimization/benchmark.py) · [Latency plot](../ML_Research/ML_Engineering_Optimization/figures/slots_latency.png)

## Inference concurrency observation

The Cleveland service returned identical output on 100 synthetic requests per setting. The median / p95 call duration was 0.581 / 0.815 ms with one thread and 0.749 / 2.503 ms with two. Cold service import took 1854.5 ms. The scaler emitted a feature-name warning because serving passes an ordered array. These timings include warning overhead and exclude HTTP, authentication and persistence. [Raw measurements](../ML_Research/ML_Engineering_Optimization/inference.json)
