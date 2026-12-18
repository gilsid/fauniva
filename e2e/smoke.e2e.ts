import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function assertNoHorizontalOverflow(page: Page) {
	const overflow = await page.evaluate(() => ({
		scrollWidth: document.documentElement.scrollWidth,
		innerWidth: window.innerWidth
	}));
	expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);
}

async function assertSingleVisibleH1(page: Page) {
	const visibleH1s = await page.evaluate(() => {
		return [...document.querySelectorAll('h1')].filter((el) => {
			const style = window.getComputedStyle(el);
			const rect = el.getBoundingClientRect();
			return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
		}).length;
	});
	expect(visibleH1s).toBe(1);
}

async function assertAxeClean(page: Page, exclude: string[] = []) {
	let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']);
	for (const selector of exclude) builder = builder.exclude(selector);
	const results = await builder.analyze();
	const blocking = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
	expect(
		blocking.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.html).slice(0, 3) }))
	).toEqual([]);
}

test.describe('Fauniva runtime & a11y smoke checks', () => {
	test('beranda (/): logo tajam, 1 h1 terlihat, tanpa overflow, pencarian menjaga fokus, lolos axe AA', async ({
		page
	}, testInfo) => {
		const pageErrors: string[] = [];
		page.on('pageerror', (err) => pageErrors.push(err.message));

		const res = await page.goto('/', { waitUntil: 'domcontentloaded' });
		expect(res?.status()).toBe(200);
		await expect(page.locator('header img[src="/logo.svg"]')).toBeVisible();
		await expect(page.locator('#q')).toBeVisible();

		await assertSingleVisibleH1(page);
		await assertNoHorizontalOverflow(page);

		// Pastikan logo vektor SVG termuat utuh tanpa pecah/broken image.
		const logoOk = await page.evaluate(() => {
			const img = document.querySelector<HTMLImageElement>('header img[src="/logo.svg"]');
			return !!img && img.complete && img.naturalWidth > 0;
		});
		expect(logoOk).toBe(true);

		if (testInfo.project.name === 'desktop') {
			// Desktop: panel detail langsung tampil via SWR (tanpa menunggu skeleton).
			await expect(page.locator('.skel')).toHaveCount(0);
			await expect(page.locator('article.plate')).toBeVisible();
		} else {
			// HP tanpa ?s=: daftar tampil tanpa menandai baris pertama sebagai aria-current.
			await expect(page.locator('.row[aria-current="true"]')).toHaveCount(0);
		}

		await assertAxeClean(page);

		// Submit form pencarian harus mempertahankan fokus di input #q (SvelteKit 3 reset="false").
		const search = page.locator('#q');
		await search.fill('elang');
		await search.press('Enter');
		await expect(page).toHaveURL(/\?q=elang/);
		await expect(search).toBeFocused();
		expect(pageErrors).toEqual([]);
	});

	test('detail satwa (/?s=elang-jawa): muat instan tanpa skeleton, label DistMap tidak terpotong, lolos axe AA', async ({
		page
	}) => {
		const pageErrors: string[] = [];
		page.on('pageerror', (err) => pageErrors.push(err.message));

		const res = await page.goto('/?s=elang-jawa', { waitUntil: 'domcontentloaded' });
		expect(res?.status()).toBe(200);

		await expect(page.locator('#plate-title')).toHaveText('Elang Jawa');
		await expect(page.locator('.skel')).toHaveCount(0);
		await assertSingleVisibleH1(page);
		await assertNoHorizontalOverflow(page);

		// Pastikan seluruh label sumbu bujur (termasuk 140°BT) berada di dalam .frame tanpa terpotong.
		const clipped = await page.evaluate(() => {
			const frame = document.querySelector('.atlas .frame')?.getBoundingClientRect();
			if (!frame) return ['frame-missing'];
			const bad: string[] = [];
			for (const span of document.querySelectorAll<HTMLElement>('.atlas .axis span')) {
				const st = window.getComputedStyle(span);
				if (st.display === 'none') continue;
				const r = span.getBoundingClientRect();
				if (r.left < frame.left - 1 || r.right > frame.right + 1) {
					bad.push(`${span.textContent?.trim()} (left=${r.left.toFixed(1)}, right=${r.right.toFixed(1)}, frame=${frame.left.toFixed(1)}..${frame.right.toFixed(1)})`);
				}
			}
			return bad;
		});
		expect(clipped).toEqual([]);

		await assertAxeClean(page);
		expect(pageErrors).toEqual([]);
	});

	test('peta (/peta): 1 h1 terlihat, indeks papan ketik tersedia, tanpa overflow, lolos axe AA', async ({
		page
	}) => {
		const pageErrors: string[] = [];
		page.on('pageerror', (err) => pageErrors.push(err.message));

		const res = await page.goto('/peta', { waitUntil: 'domcontentloaded' });
		expect(res?.status()).toBe(200);

		await assertSingleVisibleH1(page);
		await assertNoHorizontalOverflow(page);

		const indexToggle = page.locator('details.map-index summary');
		await expect(indexToggle).toBeVisible();
		await indexToggle.click();
		await expect(page.locator('details.map-index li').first()).toBeVisible();

		// Kecualikan kontrol internal canvas MapLibre pihak ketiga agar tidak flakey di lingkungan tanpa GPU.
		await assertAxeClean(page, ['.maplibregl-control-container']);
		expect(pageErrors).toEqual([]);
	});

	test('kuis (/kuis): 1 h1 terlihat, 4 opsi tampil, menjawab memunculkan hasil & fokus ke Lanjut, lolos axe AA', async ({
		page
	}) => {
		const pageErrors: string[] = [];
		page.on('pageerror', (err) => pageErrors.push(err.message));

		const res = await page.goto('/kuis', { waitUntil: 'domcontentloaded' });
		expect(res?.status()).toBe(200);

		await assertSingleVisibleH1(page);
		await assertNoHorizontalOverflow(page);
		await assertAxeClean(page);

		const options = page.locator('.tiles button');
		await expect(options).toHaveCount(4);
		await options.first().click();

		await expect(page.locator('.result.shown')).toBeVisible();
		await expect(page.locator('.result.shown button')).toBeFocused();
		expect(pageErrors).toEqual([]);
	});

	test('halaman galat 404: status 404, logo tampil, copy Indonesia bersih', async ({ page }) => {
		const res = await page.goto('/rute-yang-tidak-ada', { waitUntil: 'domcontentloaded' });
		expect(res?.status()).toBe(404);
		await assertSingleVisibleH1(page);
		await assertNoHorizontalOverflow(page);
		await expect(page.locator('main h1')).toHaveText('Halaman tidak ditemukan');
		await expect(page.locator('main img[src="/logo.svg"]')).toBeVisible();
	});
});
