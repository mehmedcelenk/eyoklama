import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const sandboxPort = process.env.EYOKLAMA_PLUS_TEST_PORT;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: sandboxPort ? 'http://127.0.0.1:5173' : 'http://localhost:5173',
    trace: 'on-first-retry'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: [
    {
      command: sandboxPort ? 'npm run dev -- --host 127.0.0.1 --strictPort' : 'npm run dev',
      port: 5173,
      reuseExistingServer: !process.env.CI && !sandboxPort,
      timeout: 120000
    },
    ...(sandboxPort ? [{
      command: 'node --experimental-strip-types services/plus/sandbox.mjs',
      port: Number(sandboxPort),
      env: {
        EYOKLAMA_PLUS_FIXTURES_ONLY: '1',
        EYOKLAMA_PLUS_TEST_STATE: join(mkdtempSync(join(tmpdir(), 'eyoklama-plus-e2e-')), 'state.json')
      },
      reuseExistingServer: false,
      timeout: 10000
    }] : [])
  ]
});
