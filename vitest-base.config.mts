import { defineConfig } from 'vitest/config';

// Shared Vitest settings for every project's `test` target (`runnerConfig: true`).
export default defineConfig({
  test: {
    // Match Jasmine: spies created with vi.spyOn are restored after each test.
    restoreMocks: true,
  },
});
