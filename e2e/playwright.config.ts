import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 0,
  workers: 1, // shared backend DB — keep flows deterministic
  use: {
    // 127.0.0.1 (not localhost): Node prefers IPv6, and on dev machines the
    // IPv6 side of these ports can belong to a different app entirely.
    baseURL: 'http://127.0.0.1:5175',
    launchOptions: {
      args: [
        '--use-fake-ui-for-media-capture',
        '--use-fake-device-for-media-capture',
        '--autoplay-policy=no-user-gesture-required',
      ],
    },
  },
  webServer: [
    {
      command: 'cd ../backend && python -m uvicorn app.main:app --port 8000',
      url: 'http://127.0.0.1:8000/api/health',
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      command: 'cd ../frontend && npm run dev',
      url: 'http://127.0.0.1:5175',
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
});
