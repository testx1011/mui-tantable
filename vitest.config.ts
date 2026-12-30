import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';

export default defineConfig({
  test: {
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances:
        process.env.TEST_ALL_BROWSERS === '1'
          ? [{ browser: 'chromium' }, { browser: 'firefox' }, { browser: 'webkit' }]
          : [{ browser: 'chromium' }],
    },
  },
});
