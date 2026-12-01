---
name: api-performance-testing
description: Design, generate, execute and analyze API performance experiments for Load, Stress, Spike and Soak workloads. Use with APIs, existing test plans or raw load-test results. Includes exact JMeter CSV JTL analysis; other tools require their native metric adapters.
---

# API Performance Testing

Turn an API workload into a reproducible experiment with measured evidence. Support one endpoint, an endpoint group or a multi-step journey. This skill covers technical work, not AI Audit, personal reflection or human-review verdicts.

## Select the requested mode

- **Design:** inspect contracts and propose a workload; do not execute it.
- **Build:** prepare data utilities and executable plans for the agreed workload.
- **Run:** smoke test and execute within the specified environment and load limits.
- **Analyze:** inspect existing raw results and logs; do not restart or rerun services.

Use existing project context before asking questions. Ask only for missing decisions that affect correctness, scope or load: target environment, traffic model, permitted data changes, resource budget or acceptance criteria. Creating the skill does not authorize load against a service. Do not edit application code, deploy, commit, push or publish issues unless separately requested.

## Define the experiment

Record the essential inputs in an existing project document or use [references/workload.md](references/workload.md). Do not hardcode a framework, database, endpoint grouping, dataset size, VU count, machine or coursework requirement.

Inspect code, API contracts and existing tests for method/path, auth, expected responses, writes, cleanup and dependent IDs/tokens. For a black-box API, label unknown internals as unknown. Separate intended behavior from observed application bugs.

Use the project's load tool unless it cannot express the workload. JMeter planning and CSV JTL analysis are directly supported. For k6, Locust or another tool, use native artifacts and verify metric semantics; do not feed those formats into the bundled JTL parser or claim an adapter exists. Read [references/jmeter.md](references/jmeter.md) when using JMeter.

## Prepare representative data

- Select volume, distribution, hot keys and payload sizes from the workload; fixtures are not automatically representative of production.
- Choose API seeding, direct test-database setup, snapshots or reuse according to isolation requirements. Never assume startup/reset is harmless.
- Verify records, CSV/JSON schema, relationships and auth. Distinguish full checks from sampling, and counted records from successful requests.
- Specify repeat-run behavior: reuse, clean, resume or stop. An ambiguous failed write must be reconciled before retry unless the API has safe idempotency semantics.
- Allocate accounts according to intended behavior: independent identities, shared sessions or deliberate contention. Stable unique accounts are required only when the workload assumes them; avoid accidental collisions across groups/workers. Consider token expiration and renewal.
- Use test credentials or runtime secret injection. Keep secrets out of reports and shared artifacts. No automatic publication of raw response content.

## Design the workload

- Choose closed VU concurrency or open arrival rate deliberately. VUs are not RPS; slower responses reduce offered load in a closed model.
- Select only scenarios needed: Load for expected demand, Stress for increasing pressure, Spike for abrupt demand/recovery and Soak for sustained behavior. No universal VU ceiling or 15-minute soak default.
- Specify ramp, warm-up, hold, recovery, pacing, request mix and termination. Identify whether pauses apply per request, transaction or iteration. Include retries and skips in expected traffic.
- Define timeouts and stopping limits. Monitor generator saturation separately from backend saturation; high CPU alone is not an automatic stress-test failure.
- Use product SLOs when available. Otherwise label thresholds as proposed, including measurement windows and error denominators. Localhost thresholds do not automatically transfer to real networks.
- Assert response semantics as well as status. Expected errors and known functional failures remain visible; do not weaken assertions to make runs pass.

## Execute and preserve evidence

Smoke test the actual artifact with small load. Verify auth, representative data cases, correlation defaults, skips, assertions and emitted samples. Valid syntax is not proof of correct load or plugin behavior.

For each run, record ID, tool/runtime versions, target revision, workload/data identity, command, start/end, exit status and artifact paths. Use fresh raw-result/log/report destinations. Preserve failed or incomplete runs, and never equate process exit code zero with passing assertions.

Run scenarios separately unless combined traffic is intentional. Restore the agreed initial state before comparisons, accounting for caches/warm-up explicitly rather than restarting by default. Monitor target and generator processes/containers; select the correct PID. On Windows, Working set delta is not RAM total. Peak/trend claims require time-series evidence, not a single screenshot.

For distributed generators, verify clocks, merge semantics, duplicate samples and worker failures. Async API response latency does not measure background job completion; track both when needed.

## Analyze raw results

Select one run and document excluded setup labels or warm-up windows. Do not quietly merge appended attempts or deduplicate. Keep source files unchanged. Inspect runtime logs as well as samples.

For CSV HTTP JTL with a header, use [scripts/analyze_jtl.py](scripts/analyze_jtl.py), Python 3 standard library:

```text
python <skill-directory>/scripts/analyze_jtl.py --jtl <run.jtl> --output <new-metrics.json>
```

Optional `--config <analysis.json>` maps exact labels to groups and exact known-failure fingerprints; see [references/workload.md](references/workload.md). Optional `--start` and `--end` select seconds relative to the first sample. The helper does not support XML JTL, aggregate reports, k6 output or nested parent/child transaction samples as substitutes for HTTP samples.

- Nearest-rank percentile uses `ceil(n*q)-1` in a sorted zero-based array. Never average group/worker percentiles into a global percentile. The helper retains exact elapsed histograms, not a reservoir estimate.
- Full duration is `(max(timeStamp + elapsed) - min(timeStamp))/1000`. Group throughput shares the full-run denominator. Subwindows use sample start in `[start,end)` and actual window length. The first sample is not engine startup; align phase interpretation with runtime logs and active-load data.
- Report sample counts, achieved load, req/s, avg/p95/p99/max, error totals and breakdowns by endpoint/group. A phase mean is not an instantaneous throughput peak. Tail percentiles from tiny windows have weak evidence.
- Keep failures in latency calculations. A successful 4xx is JMeter's recorded assertion outcome, not independently verified business behavior. Known defects require exact verified fingerprints; unmatched failures are unexplained, not automatically load-induced.
- The helper emits source SHA-256, method, examples and limitations. Metrics are not an automatic acceptance verdict. Failure messages may contain sensitive responses: protect outputs before sharing.
- Compare equivalent workloads, versions, data, pacing and windows. JTL alone cannot prove GC, DB lock, CPU or memory-leak causes. Separate observations, hypotheses and measurements needed.

If asked for optimization advice, tie it to code/queries or measured evidence and state how to verify benefit. A successful soak establishes a sustained operating point, not maximum capacity when saturation was never reached.

## Outputs and optional continuous testing

Deliver only requested technical artifacts: workload definition, seed/verification utility, data, test plan, raw run evidence, native report and measured summary with limitations. Follow project naming; do not overwrite unrelated report sections. Do not create personal judgments or audit paperwork.

If asked for a CI proposal, cover change detection, independent schedule triggers, isolated runs, compatible baselines, error and latency gates on initial runs and reruns, controlled baseline updates and costs. A proposal does not authorize CI implementation.

See [references/examples.md](references/examples.md) for generic invocation patterns. Only for the optional eshop example, read [references/eshop.md](references/eshop.md) and use `references/eshop-analysis.json` after rechecking the source. Never load that example as the default for a new API.
