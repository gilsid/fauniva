import { expect, test } from 'bun:test';
import { PULAU, SPECIES, bySlug } from './species.ts';
import { FALLBACK } from './fallback.ts';

test('daftar satwa memiliki minimal 50 entri dengan slug unik', () => {
	expect(SPECIES.length).toBeGreaterThanOrEqual(50);
	const slugs = new Set(SPECIES.map((s) => s.slug));
	expect(slugs.size).toBe(SPECIES.length);
});

test('setiap satwa memiliki wilayah pulau valid dan data fallback lengkap', () => {
	const validPulau = new Set<string>(PULAU);
	for (const s of SPECIES) {
		expect(bySlug(s.slug)?.slug).toBe(s.slug);
		expect(s.pulau.length).toBeGreaterThan(0);
		for (const p of s.pulau) expect(validPulau.has(p)).toBe(true);

		const fb = FALLBACK[s.slug];
		expect(fb).toBeDefined();
		expect(fb.photo?.url).toBeTruthy();
		expect(fb.wiki?.text).toBeTruthy();
		expect(fb.map.points.length).toBeGreaterThan(0);
	}
});
