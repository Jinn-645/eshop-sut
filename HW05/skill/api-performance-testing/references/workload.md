# Workload definition and JTL analysis configuration

Use existing project configuration or a short document. Do not ask for every field if already known.

| Area | Information that affects the experiment |
|---|---|
| Target | URL/environment, revision, affected services, permitted side effects |
| Contract | Journey, expected responses, auth renewal, correlation, setup labels |
| Data | Volume/distribution, fixtures/seed, identity allocation, cleanup and reruns |
| Demand | Closed VUs or open arrivals, pacing, traffic mix, payloads, load cap |
| Schedule | Ramp, warm-up, hold, recovery, observation duration, stopping limits |
| Resources | Target/generator placement, tool/runtime versions, telemetry |
| Acceptance | Product SLO or proposed threshold, window, denominator |
| Evidence | Unique run, raw result/log paths, format, baseline identity |

Groups are domain-specific, not always Auth-heavy/Read-heavy/Transactional. Async APIs may need completion latency in addition to response latency. Do not assume existing example data represents another API.

## Optional analyze_jtl.py JSON config

```json
{
  "groups": {
    "Catalog": ["GET /items", "GET /items/{id}"],
    "Orders": ["POST /orders"]
  },
  "known_failures": []
}
```

Both keys can be omitted. Labels must match the actual JTL exactly, with no label in two groups. Each known failure, when verified, contains exact `label`, `responseCode` (string) and `failureMessage`. A 500 sharing the message of a known 200 assertion failure must remain unexpected. Do not reuse eshop fingerprints elsewhere.

Without config, per-label metrics still work and group is `Unmapped`. `unexpected_failures` means unmatched, not proven infrastructure failure. `successful_4xx` means successful according to the original assertions. The helper does not inspect request bodies or database state.

Analyze one file/run at a time. Keep original files if multiple executions were appended; identify and document run windows before interpreting them. Parent transaction samples plus child HTTP samples can double-count traffic: prepare an explicitly documented HTTP-only input first. XML JTL and aggregate CSV are not supported.

CPU/RAM telemetry is separate from normal JTL. Mark it as continuous or snapshot; never infer a memory peak from a single screenshot.
