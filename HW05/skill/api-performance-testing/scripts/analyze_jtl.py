"""Read-only exact CSV JTL metrics. Python 3 standard library; one run per input."""
import argparse
import csv
import hashlib
import json
import math
from collections import Counter, defaultdict
from pathlib import Path


def rows(path):
    required = {'timeStamp', 'elapsed', 'label', 'responseCode', 'success'}
    with Path(path).open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream)
        if not required.issubset(reader.fieldnames or []):
            raise ValueError('CSV JTL header missing required columns: ' + ', '.join(sorted(required)))
        for number, row in enumerate(reader, 2):
            try:
                row['_ts'] = int(row['timeStamp'])
                row['_elapsed'] = int(row['elapsed'])
                if row['_elapsed'] < 0 or row['success'].lower() not in ('true', 'false'):
                    raise ValueError('invalid elapsed/success')
                row['_threads'] = int(row.get('allThreads') or 0)
            except (ValueError, TypeError, AttributeError) as exc:
                raise ValueError(f'Invalid JTL row {number}: {exc}') from exc
            yield row


class Metrics:
    def __init__(self):
        self.histogram = Counter()
        self.counts = Counter()
        self.codes = Counter()

    def add(self, row, known):
        self.histogram[row['_elapsed']] += 1
        self.counts['samples'] += 1
        self.codes[row['responseCode']] += 1
        if row['success'].lower() == 'false':
            self.counts['failures'] += 1
            key = (row['label'], row['responseCode'], row.get('failureMessage', ''))
            self.counts['known_failures' if key in known else 'unexpected_failures'] += 1
        elif row['responseCode'].startswith('4'):
            self.counts['successful_4xx'] += 1

    def result(self, duration):
        n = self.counts['samples']
        if not n:
            return {'samples': 0}
        ordered = sorted(self.histogram.items())
        def percentile(q):
            target, cumulative = math.ceil(n * q), 0
            for elapsed, count in ordered:
                cumulative += count
                if cumulative >= target:
                    return elapsed
        result = {k: self.counts[k] for k in ('samples', 'failures', 'known_failures', 'unexpected_failures', 'successful_4xx')}
        result.update(throughput_rps=n / duration,
                      avg_ms=sum(v * count for v, count in ordered) / n,
                      p95_ms=percentile(.95), p99_ms=percentile(.99),
                      max_ms=ordered[-1][0], response_codes=dict(self.codes))
        for key in ('failures', 'known_failures', 'unexpected_failures'):
            result[key + '_percent'] = 100 * self.counts[key] / n
        return result


def analyze(path, config=None, start=None, end=None):
    config = config or {}
    low, high, total = None, None, 0
    for row in rows(path):
        low = row['_ts'] if low is None else min(low, row['_ts'])
        high = row['_ts'] + row['_elapsed'] if high is None else max(high, row['_ts'] + row['_elapsed'])
        total += 1
    if not total:
        raise ValueError('JTL contains no samples')
    duration = (high - low) / 1000
    a = 0 if start is None else start
    b = duration if end is None else min(end, duration)
    if not math.isfinite(a) or not math.isfinite(b) or a < 0 or b <= a:
        raise ValueError('Requested window is empty or invalid')
    known = {(x['label'], str(x['responseCode']), x['failureMessage']) for x in config.get('known_failures', [])}
    mapping = {}
    for group, labels in config.get('groups', {}).items():
        for label in labels:
            if label in mapping:
                raise ValueError('A label belongs to multiple groups: ' + label)
            mapping[label] = group
    overall, labels, groups = Metrics(), defaultdict(Metrics), defaultdict(Metrics)
    failures, examples, max_threads = Counter(), [], 0
    for row in rows(path):
        offset = (row['_ts'] - low) / 1000
        if start is not None or end is not None:
            if not a <= offset < b:
                continue
        overall.add(row, known)
        labels[row['label']].add(row, known)
        groups[mapping.get(row['label'], 'Unmapped')].add(row, known)
        max_threads = max(max_threads, row['_threads'])
        if row['success'].lower() == 'false':
            key = (row['label'], row['responseCode'], row.get('failureMessage', ''))
            failures[key] += 1
            if failures[key] == 1 and len(examples) < 20:
                examples.append({k: row.get(k, '') for k in ('timeStamp', 'label', 'elapsed', 'responseCode', 'success', 'failureMessage')})
    if not overall.counts['samples']:
        raise ValueError('No samples in requested window')
    return {
        'source': str(Path(path).resolve()), 'file_samples': total,
        'origin_timestamp_ms': low, 'file_duration_seconds': duration,
        'window_seconds_from_first_sample': [a, b], 'duration_seconds': b-a,
        'max_observed_allThreads': max_threads,
        'method': 'Exact nearest-rank; window by sample start; all latency samples retained; no run deduplication.',
        'overall': overall.result(b-a),
        'labels': {key: value.result(b-a) for key, value in labels.items()},
        'groups': {key: value.result(b-a) for key, value in groups.items()},
        'failure_types': [dict(label=k[0], responseCode=k[1], failureMessage=k[2], count=v) for k, v in failures.most_common()],
        'failure_examples': examples,
        'limitations': ['successful_4xx means marked successful by JMeter, not independently verified business behavior.',
                        'Unmatched failures are unexplained, not automatically load-induced.',
                        'One JTL must represent one run; inspect log for appended runs.',
                        'Raw JTL has no reliable process CPU/RAM history.']
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--jtl', type=Path, required=True)
    parser.add_argument('--config', type=Path)
    parser.add_argument('--start', type=float)
    parser.add_argument('--end', type=float)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    try:
        if args.output.exists():
            raise ValueError('Output already exists; choose a new filename')
        config = json.loads(args.config.read_text(encoding='utf-8-sig')) if args.config else {}
        result = analyze(args.jtl, config, args.start, args.end)
        with args.jtl.open('rb') as stream:
            digest = hashlib.sha256()
            for chunk in iter(lambda: stream.read(1024 * 1024), b''):
                digest.update(chunk)
        result['source_sha256'] = digest.hexdigest()
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with args.output.open('x', encoding='utf-8') as stream:
            json.dump(result, stream, ensure_ascii=False, indent=2)
        print(json.dumps({'output': str(args.output), 'overall': result['overall']}, ensure_ascii=True))
    except (OSError, ValueError, KeyError, csv.Error) as exc:
        parser.exit(1, 'Analysis failed: ' + str(exc) + '\n')


if __name__ == '__main__':
    main()
