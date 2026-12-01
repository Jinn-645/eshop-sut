# JMeter-specific checks

- Inspect installed version and plugins. Validate JMX then execute a small smoke; XML validity does not validate plugin classes or expressions.
- Standard Thread Group duration includes ramp. For additive groups, expected end is delay plus duration; concurrent groups create cumulative load, serialized groups do not. Check actual active-thread curves.
- Use real booleans in `boolProp`; a property expression there is not necessarily evaluated like `stringProp`. Verify saved/loaded behavior.
- CSV Data Set reads new rows per iteration. Shared mode and recycle do not ensure one stable account per VU. When identities must be distinct, allocate once per thread with group offsets or a global allocator. For intentional contention, document shared identities instead.
- Check fixture capacity before launch; do not silently wrap indices unless cyclic allocation is intended. A stop request from one preprocessor is not global preflight validation.
- State timer scope and whether setup/login is paced. Preserve scope across comparisons. An open arrival-rate workload needs suitable scheduling, not simply more sleeping threads.
- Reset stale extracted IDs/tokens and gate dependent requests on valid setup. Verify expected HTTP errors semantically before marking them successful. Keep real defects in raw evidence.
- Finite loops and scheduler duration both constrain smoke. Allow enough time or use a dedicated smoke configuration. Check skipped samples and error messages, not only totals.
- Run load in CLI with lightweight collection. Distinct listener types are an optional project requirement, not a universal rule.
- Use fresh JTL/log/HTML destinations. Confirm completion and report generation; zero process exit code is not a pass verdict.

```text
jmeter -n -t <plan.jmx> -l <new-run.jtl> -j <new-run.log> -e -o <new-empty-html-directory>
```

Record worker clocks, duplicate results and partial failures for distributed tests. The bundled analyzer is a single-run HTTP CSV reader, not a distributed coordinator.
