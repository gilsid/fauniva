import { describe, expect, it } from 'bun:test';
import {
	checkContrastTokens,
	checkDeprecatedSvelteKit,
	checkGlossaryCompliance,
	checkMechanicalA11y,
	checkTypographyFloor,
	contrastRatio,
	parseGlossaryAvoidTerms
} from './lint.ts';

describe('guardrail lint rules', () => {
	it('menghitung kontras WCAG AA dan menangkap token yang gagal 4.5:1', () => {
		expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
		const badCss = `
			:root {
				--paper: #f3eee3; --paper-2: #e9e2d2; --card: #fbf8f1;
				--ink: #1b211e; --ink-2: #3f4841; --ink-3: #6a6c60;
				--accent: #196460; --accent-tint: #d9eae4;
				--stamp: #a63815; --stamp-tint: #f5e2d8;
				--deck: #170f20; --deck-2: #241a30; --deck-ink: #f2ede3; --deck-dim: #c3bad1; --vir-4: #fde725;
				--atlas-sea: #dce5e1; --atlas-land: #f5edda;
			}
		`;
		const issues = checkContrastTokens(badCss);
		expect(issues.some((i) => i.rule === 'wcag-contrast' && i.message.includes('--ink-3'))).toBe(true);
	});

	it('menangkap atribut dan API SvelteKit 2 / Svelte 4 usang', () => {
		const bad = `<script>import { page } from '$app/stores'; export let x; goto('/', { noScroll: true });</script><a data-sveltekit-noscroll on:click={fn}>x</a>`;
		const rules = checkDeprecatedSvelteKit(bad, 'src/routes/+page.svelte').map((i) => i.rule);
		expect(rules).toContain('sveltekit3-attrs');
		expect(rules).toContain('sveltekit3-stores');
		expect(rules).toContain('sveltekit3-goto');
		expect(rules).toContain('svelte5-events');
	});

	it('menangkap ukuran font di bawah 12px / 0.75rem', () => {
		const svelte = `<style>.k { font-size: 11px; } .m { font: 500 9.5px/1 monospace; } .r { font-size: 0.65rem; }</style>`;
		const issues = checkTypographyFloor(svelte, 'src/lib/components/Demo.svelte');
		expect(issues.length).toBe(3);
	});

	it('menegakkan istilah _Avoid_ dari GLOSSARY.md tanpa false positive pada frasa kanonik', () => {
		const avoid = parseGlossaryAvoidTerms('_Avoid_: Hewan, spesies, Suara, Skor, Pin');
		const ok = `<p>Rekaman suara satwa. Skor terbaik: 8.</p>`;
		expect(checkGlossaryCompliance(ok, 'Demo.svelte', avoid)).toEqual([]);

		const bad = `<a aria-label="Kuis suara">Pilih hewan atau spesies di pin ini</a>`;
		const issues = checkGlossaryCompliance(bad, 'Demo.svelte', avoid);
		expect(issues.length).toBe(4);
	});

	it('menangkap pelanggaran a11y mekanis (div aria-label tanpa role, .seg overflow hidden, rel noopener)', () => {
		expect(checkMechanicalA11y('<div aria-label="Peta"></div>', 'Map.svelte').length).toBe(1);
		expect(checkMechanicalA11y('<div role="region" aria-label="Peta"></div>', 'Map.svelte').length).toBe(0);
		expect(checkMechanicalA11y('<a href="https://x.test" target="_blank">x</a>', 'A.svelte').length).toBe(1);
		expect(checkMechanicalA11y('.seg { overflow: hidden; }', 'src/app.css').length).toBe(1);
	});
});
