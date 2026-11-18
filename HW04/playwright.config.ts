import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

function formatLocalIsoTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const tzOffsetMin = -date.getTimezoneOffset();
  const sign = tzOffsetMin >= 0 ? '+' : '-';
  const absMin = Math.abs(tzOffsetMin);
  const offsetHours = pad(Math.floor(absMin / 60));
  const offsetMinutes = pad(absMin % 60);

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${offsetHours}:${offsetMinutes}`
  );
}

export const ENV_CONFIG = {
  STUDENT_ID: process.env.STUDENT_ID || '23120393',
  WEB_BASE_URL: process.env.WEB_BASE_URL || 'http://localhost:5173',
  ADMIN_BASE_URL: process.env.ADMIN_BASE_URL || 'http://localhost:5174',
  API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:3000',
  TEST_USER_EMAIL: process.env.TEST_USER_EMAIL || 'test@eshop.com',
  TEST_USER_PASSWORD: process.env.TEST_USER_PASSWORD || 'Test1234!',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@eshop.com',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'Admin123!',
};

const RUN_TIMESTAMP = process.env.RUN_TIMESTAMP || formatLocalIsoTimestamp();
const HTML_OUTPUT_DIR = process.env.PLAYWRIGHT_HTML_OUTPUT_DIR || 'reports/html-report';
const RESULTS_OUTPUT_DIR = process.env.PLAYWRIGHT_RESULTS_DIR || 'evidence/runs/test-results';
const REPORT_TITLE = `Run by: ${ENV_CONFIG.STUDENT_ID} — ${RUN_TIMESTAMP}`;

export default defineConfig({
  testDir: './tests',
  outputDir: RESULTS_OUTPUT_DIR,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ...(process.env.MATRIX_JSON ? [['json', { outputFile: process.env.MATRIX_JSON }] as [string, { outputFile: string }]] : []),
    [
      'html',
      {
        outputFolder: HTML_OUTPUT_DIR,
        open: 'never',
        title: REPORT_TITLE,
      },
    ],
    [
      './scripts/html-banner-reporter.ts',
      {
        outputFolder: HTML_OUTPUT_DIR,
        studentId: ENV_CONFIG.STUDENT_ID,
        runTimestamp: RUN_TIMESTAMP,
      },
    ],
  ],
  use: {
    baseURL: ENV_CONFIG.WEB_BASE_URL,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    trace: process.env.MATRIX_JSON ? 'off' : 'retain-on-failure',
    video: process.env.MATRIX_JSON ? 'off' : 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
