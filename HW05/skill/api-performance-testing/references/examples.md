# Example invocations

## Design

> Use api-performance-testing for this OpenAPI spec and staging URL. Design a search/order workload with independent accounts and a target of 80 requests/s. Explain data and pacing. Do not run it yet.

The tool must support the required arrival model; 80 requests/s does not mean 80 VUs.

## Build and execute

> Read this skill and the agreed workload definition. Prepare data verification and a JMeter plan, smoke test my local test backend, then run the agreed Load scenario. Save fresh evidence and preserve application code.

Follow the specified data-mutation scope. Do not assume restarting every backend resets its database or is always safe.

## Analyze existing JTL

> Analyze this CSV JTL and runtime log using api-performance-testing. Report p95/p99, throughput and failures by endpoint. Do not rerun anything. No known issues are configured; retain failures as unexplained until inspected.

```text
python <skill-directory>/scripts/analyze_jtl.py --jtl <run.jtl> --output <new-metrics.json>
```

Optionally supply `--config <analysis.json>` and a documented `--start 60 --end 300` window relative to the first sample.

## Other load tools

> Use the workflow to assess my k6 plan and existing output. Use k6 native metric semantics for the installed version; do not pass this output to the JTL helper.

## Demonstration

If a course/team needs a demo, show skill invocation, contract/data preparation, plan generation, a small authorized execution and metric extraction. An analysis-only demo does not demonstrate full generation and execution. Video, personal evaluation and AI Audit are outside this skill.
