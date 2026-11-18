import type { FullConfig, FullResult, Reporter } from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

export interface HtmlBannerReporterOptions {
  outputFolder: string;
  studentId: string;
  runTimestamp: string;
}

/**
 * Custom Playwright Reporter hậu xử lý file `index.html` của HTML Report:
 * Chèn thanh header hiển thị rõ `"Run by: 23120393"` kèm `ISO 8601 timestamp`
 * ngay phía trên `<div id="root">` mà không chạm vào dữ liệu Base64/ZIP nội tại của Playwright.
 */
class HtmlBannerReporter implements Reporter {
  private readonly outputFolder: string;
  private readonly studentId: string;
  private readonly runTimestamp: string;
  private rootDir = process.cwd();

  constructor(options: HtmlBannerReporterOptions) {
    this.outputFolder = options?.outputFolder || 'reports/html-report';
    this.studentId = options?.studentId || '23120393';
    this.runTimestamp = options?.runTimestamp || new Date().toISOString();
  }

  onBegin(config: FullConfig): void {
    this.rootDir = config.rootDir || process.cwd();
  }

  onEnd(_result: FullResult): void {
    const resolvedDir = path.isAbsolute(this.outputFolder)
      ? this.outputFolder
      : path.resolve(this.rootDir, this.outputFolder);
    const indexPath = path.join(resolvedDir, 'index.html');

    // Chạy đồng bộ khi tiến trình chuẩn bị thoát để đảm bảo HTML reporter mặc định đã ghi xong index.html
    process.once('exit', () => {
      stampHtmlReport(indexPath, this.studentId, this.runTimestamp);
    });
  }
}

export function stampHtmlReport(
  indexPath: string,
  studentId: string,
  runTimestamp: string,
): boolean {
  if (!fs.existsSync(indexPath)) {
    return false;
  }

  const rawHtml = fs.readFileSync(indexPath, 'utf-8');
  if (rawHtml.includes('id="hw04-audit-banner"')) {
    return true;
  }

  const bannerHtml = [
    '<div id="hw04-audit-banner" style="background:#0f172a;color:#f8fafc;padding:10px 18px;font-family:system-ui,-apple-system,sans-serif;font-size:14px;font-weight:600;display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #38bdf8;z-index:9999;">',
    `  <span>Run by: ${escapeHtml(studentId)}</span>`,
    `  <span>ISO Timestamp: ${escapeHtml(runTimestamp)}</span>`,
    '</div>',
  ].join('\n');

  const updatedHtml = rawHtml.replace(/<body[^>]*>/i, (match) => `${match}\n${bannerHtml}`);
  if (updatedHtml !== rawHtml) {
    fs.writeFileSync(indexPath, updatedHtml, 'utf-8');
    return true;
  }
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default HtmlBannerReporter;
