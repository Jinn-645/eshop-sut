const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('@playwright/test');
const logs = process.argv[2];
const relative = file => path.relative(process.cwd(), file).split(path.sep).join('/');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (name, data) => fs.writeFileSync('reports/' + name, JSON.stringify(data, null, 2) + '\n');
const features = ['fr04-profile', 'fr09-coupon', 'fr15-products'];
const browsers = ['chromium', 'firefox', 'webkit'];
function specs(suite) {
  return [...(suite.specs || []), ...(suite.suites || []).flatMap(specs)];
}
async function main() {
  const runs = [];
  const html = await chromium.launch();
  const audits = [];
  try {
    const page = await html.newPage();
    for (const file of fs.readdirSync('reports', { recursive: true }).filter(f => path.basename(f) === 'index.html')) {
      const index = path.join('reports', file);
      await page.goto(pathToFileURL(path.resolve(index)).href);
      const banner = page.locator('#hw04-audit-banner');
      const visible = await banner.isVisible();
      const labels = visible ? await banner.locator('span:visible').allTextContents() : [];
      const timestamp = labels[1]?.replace(/^ISO Timestamp: /, '');
      const valid = labels[0] === 'Run by: 23120393' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/.test(timestamp) && Number.isFinite(Date.parse(timestamp));
      audits.push({ index: relative(index), visible, timestamp, valid });
    }
  } finally { await html.close(); }
  for (const feature of features) {
    const expected = read('data/' + feature + '.json').map(row => row.tcId).sort();
    for (const browser of browsers) {
      const name = feature + '-' + browser;
      const source = path.join(logs, name);
      const report = read(source + '.json');
      const tests = report.suites.flatMap(specs).flatMap(spec => spec.tests.map(test => {
        const result = test.results[0];
        if (test.projectName !== browser || test.results.length !== 1) throw Error('Unexpected project/attempt count: ' + spec.title);
        return { id: spec.title.match(/HW04-FR\d+-TC\d+/)[0], status: result.status, durationMs: result.duration,
          screenshots: result.attachments.filter(a => a.contentType === 'image/png' && a.path).map(a => relative(a.path)) };
      }));
      const count = status => tests.filter(t => t.status === status).length;
      const audit = audits.find(a => a.index === 'reports/' + name + '/index.html');
      const failed = count('failed') + count('timedOut');
      const exitCode = Number(fs.readFileSync(source + '.exit','utf8').replace(/^\uFEFF/,'').trim());
      const complete = JSON.stringify(expected) === JSON.stringify(tests.map(t => t.id).sort()) &&
        !report.errors.length && tests.every(t => t.status !== 'skipped' || t.id === 'HW04-FR09-TC13') && tests.length === failed + count('passed') + count('skipped') && exitCode === (failed ? 1 : 0);
      runs.push({ feature, browser, scheduled: tests.length, executions: tests.length - count('skipped'), passed: count('passed'), failed, skipped: count('skipped'),
        startTime: report.stats.startTime, durationMs: report.stats.duration, exitCode, complete,
        index: audit?.index, timestamp: audit?.timestamp, verified: audit?.valid === true && Math.abs(Date.parse(audit.timestamp) - Date.parse(report.stats.startTime)) < 30000,
        log: relative(source + '.log'), json: relative(source + '.json'), tests });
    }
  }
  const sum = (rows, key) => rows.reduce((acc,r) => acc + r[key],0);
  const totals = rows => Object.fromEntries(['scheduled','executions','passed','failed','skipped','durationMs'].map(k => [k,sum(rows,k)]));
  const summary = { status: runs.every(r => r.complete && r.verified) && audits.every(a => a.valid) ? 'complete' : 'incomplete',
    automatedCases: new Set(runs.flatMap(r => r.tests.map(t => t.id))).size, browserRuns: runs.length, ...totals(runs),
    verifiedHtml: audits.filter(a => a.valid).length, totalHtml: audits.length,
    browsers: browsers.map(browser => ({browser,...totals(runs.filter(r => r.browser === browser))})),
    runs: runs.map(({tests,...row}) => row) };
  write('execution-summary.json',summary);
  write('run-manifest.json',{ ...summary,runs,audits });
  const table = rows => rows.map(r => '| ' + [r.feature || 'Tổng',r.browser,r.executions,r.passed,r.failed,r.skipped,(r.durationMs/1000).toFixed(2),r.index ? '[HTML](' + r.index.slice(8) + ')' : '—'].join(' | ') + ' |').join('\n');
  fs.writeFileSync('reports/README.md', '# Kết quả thực thi Playwright\n\n' +
    summary.automatedCases + ' TC độc lập × 3 trình duyệt. ' + summary.browserRuns + ' lượt chạy riêng, ' + summary.executions + ' lượt TC thực thi, ' + summary.passed + ' passed, ' + summary.failed + ' failed, ' + summary.skipped + ' skipped.\n\n' +
    'Đã mở HTML bằng Chromium và kiểm tra banner hiển thị Run by: 23120393 cùng ISO timestamp trên ' + summary.verifiedHtml + '/' + audits.length + ' trang index.html.\n\n' +
    '| Feature | Browser | TC | Passed | Failed | Skipped | Giây | Report |\n|---|---|---:|---:|---:|---:|---:|---|\n' + table(runs) + '\n' + table(summary.browsers) +
    '\n\nThời gian lấy từ Playwright stats.duration. Manifest lưu timestamp, kết quả từng TC, đường dẫn log và ảnh theo thư mục gốc HW04. Video và trace tắt cho ma trận. Khi chạy lại, FR09-TC13 được đánh dấu skipped trong chế độ ma trận; số liệu trên phản ánh JSON thực tế của đợt đang xem.\n');
  process.exitCode = summary.status !== 'complete' ? 2 : summary.failed ? 1 : 0;
}
main().catch(error => { console.error(error); process.exitCode = 2; });
