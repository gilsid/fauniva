import { defineConfig } from '@playwright/test';

const PORT = 4173;
const BASE_URL = process.env.SMOKE_URL ?? `http://127.0.0.1:${PORT}`;

export default defineConfig({
	testDir: './e2e',
	testMatch: '**/*.e2e.ts',
	timeout: 30_000,
	expect: { timeout: 10_000 },
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: {
		baseURL: BASE_URL,
		trace: 'on-first-retry'
	},
	projects: [
		{
			name: 'desktop',
			use: { viewport: { width: 1280, height: 800 } }
		},
		{
			name: 'mobile',
			use: { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true }
		}
	],
	webServer: process.env.SMOKE_URL
		? undefined
		: {
				command: `PATH="$HOME/.bun/bin:$PATH" bun run preview -- --host 127.0.0.1 --port ${PORT} --strictPort`,
				url: `${BASE_URL}/robots.txt`,
				reuseExistingServer: !process.env.CI,
				timeout: 30_000
			}
});
