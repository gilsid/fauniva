import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export interface LintIssue {
	file: string;
	line?: number;
	rule: string;
	message: string;
}

const ROOT = process.cwd();

function walkFiles(dir: string, exts: string[], out: string[] = []): string[] {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
		const full = join(dir, entry.name);
		if (entry.isDirectory()) walkFiles(full, exts, out);
		else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
	}
	return out;
}

function lineAt(source: string, index: number): number {
	let line = 1;
	for (let i = 0; i < index; i++) {
		if (source.charCodeAt(i) === 10) line++;
	}
	return line;
}

/** Hitung rasio kontras WCAG 2.1 antara dua warna hex #rrggbb. */
export function contrastRatio(hexA: string, hexB: string): number {
	const lum = (hex: string) => {
		const clean = hex.replace('#', '');
		const ch = [0, 2, 4].map((o) => {
			const c = parseInt(clean.slice(o, o + 2), 16) / 255;
			return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
		});
		return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
	};
	const l1 = lum(hexA);
	const l2 = lum(hexB);
	return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** Cek kontras WCAG AA (>= 4.5:1) untuk pasangan token permukaan/teks di src/app.css. */
export function checkContrastTokens(cssText: string, file = 'src/app.css'): LintIssue[] {
	const issues: LintIssue[] = [];
	const tokens = new Map<string, string>();
	for (const m of cssText.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/g)) {
		tokens.set(m[1], m[2].toLowerCase());
	}

	const pairs: [fg: string, bg: string, min?: number][] = [
		['--ink', '--paper'],
		['--ink-2', '--paper'],
		['--ink-3', '--paper'],
		['--accent', '--paper'],
		['--stamp', '--paper'],
		['--ink', '--paper-2'],
		['--ink-2', '--paper-2'],
		['--ink-3', '--paper-2'],
		['--accent', '--paper-2'],
		['--ink', '--card'],
		['--ink-2', '--card'],
		['--ink-3', '--card'],
		['--accent', '--card'],
		['--ink', '--accent-tint'],
		['--ink-2', '--accent-tint'],
		['--ink-3', '--accent-tint'],
		['--accent', '--accent-tint'],
		['--stamp', '--stamp-tint'],
		['--ink', '--stamp-tint'],
		['--ink', '--atlas-sea'],
		['--ink-3', '--atlas-sea'],
		['--ink', '--atlas-land'],
		['--ink-3', '--atlas-land'],
		['--paper', '--ink'],
		['--paper', '--accent'],
		['--deck-ink', '--deck'],
		['--deck-dim', '--deck'],
		['--vir-4', '--deck'],
		['--deck-ink', '--deck-2'],
		['--deck-dim', '--deck-2'],
		['--deck', '--vir-4'],
		['--deck', '--deck-ink']
	];

	for (const [fg, bg, min = 4.5] of pairs) {
		const a = tokens.get(fg);
		const b = tokens.get(bg);
		if (!a || !b) {
			issues.push({ file, rule: 'wcag-contrast', message: `Token warna hilang: ${!a ? fg : bg}` });
			continue;
		}
		const ratio = contrastRatio(a, b);
		if (ratio < min) {
			issues.push({
				file,
				rule: 'wcag-contrast',
				message: `Kontras ${fg} (${a}) di atas ${bg} (${b}) hanya ${ratio.toFixed(2)}:1 (minimum AA ${min}:1).`
			});
		}
	}
	return issues;
}

/** Cek pola SvelteKit 2 / Svelte 4 usang yang tidak selalu ditangkap svelte-check. */
export function checkDeprecatedSvelteKit(source: string, file: string): LintIssue[] {
	const issues: LintIssue[] = [];
	const checks: { re: RegExp; rule: string; message: string; svelteOnly?: boolean }[] = [
		{
			re: /\bdata-sveltekit-(?:noscroll|keepfocus)\b/g,
			rule: 'sveltekit3-attrs',
			message: 'Atribut navigasi SvelteKit 2 usang. Gunakan `data-sveltekit-reset="false"` di SvelteKit 3.'
		},
		{
			re: /from\s+['"]\$app\/stores['"]/g,
			rule: 'sveltekit3-stores',
			message: '`$app/stores` usang di SvelteKit 3. Gunakan `$app/state`.'
		},
		{
			re: /\binvalidateAll\b/g,
			rule: 'sveltekit3-refresh',
			message: '`invalidateAll` usang di SvelteKit 3. Gunakan `refreshAll` dari `$app/navigation`.'
		},
		{
			re: /\bgoto\s*\([^)]*\{[^}]*\b(?:replaceState|noScroll|keepFocus)\b/gs,
			rule: 'sveltekit3-goto',
			message: 'Opsi `goto()` gaya SvelteKit 2 (`replaceState`/`noScroll`/`keepFocus`). Gunakan `replace`/`reset`.'
		},
		{
			re: /<svelte:component\b/g,
			rule: 'svelte5-runes',
			message: '`<svelte:component>` usang di Svelte 5. Render komponen secara dinamis langsung.'
		},
		{
			re: /^\s*export\s+let\s+/gm,
			rule: 'svelte5-runes',
			message: '`export let` usang di Svelte 5. Gunakan `$props()`.',
			svelteOnly: true
		},
		{
			re: /\bon:(?:click|input|change|submit|keydown|pointerdown)=/g,
			rule: 'svelte5-events',
			message: 'Direktif `on:*` usang di Svelte 5. Gunakan atribut event standar (`onclick`, `oninput`, dst.).',
			svelteOnly: true
		}
	];

	for (const c of checks) {
		if (c.svelteOnly && !file.endsWith('.svelte')) continue;
		for (const m of source.matchAll(c.re)) {
			issues.push({
				file,
				line: lineAt(source, m.index ?? 0),
				rule: c.rule,
				message: c.message
			});
		}
	}
	return issues;
}

/** Cek lantai ukuran font minimum global (>= 12px / >= 0.75rem) pada CSS. */
export function checkTypographyFloor(source: string, file: string): LintIssue[] {
	const issues: LintIssue[] = [];
	let cssBlocks: { text: string; offset: number }[] = [];

	if (file.endsWith('.css')) {
		cssBlocks = [{ text: source, offset: 0 }];
	} else if (file.endsWith('.svelte')) {
		for (const m of source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
			cssBlocks.push({ text: m[1], offset: (m.index ?? 0) + m[0].indexOf(m[1]) });
		}
	}

	for (const block of cssBlocks) {
		// Ganti komentar dengan spasi seukuran asli agar nomor baris tetap akurat.
		const clean = block.text.replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, ' '));
		for (const m of clean.matchAll(/font-size\s*:\s*(\d+(?:\.\d+)?)(px|rem)\b/g)) {
			const val = Number(m[1]);
			const unit = m[2];
			if ((unit === 'px' && val < 12) || (unit === 'rem' && val < 0.75)) {
				issues.push({
					file,
					line: lineAt(source, block.offset + (m.index ?? 0)),
					rule: 'min-font-size',
					message: `Ukuran font \`${val}${unit}\` melanggar minimum global 12px / 0.75rem (\`var(--t-xs)\`).`
				});
			}
		}
		for (const m of clean.matchAll(/\bfont\s*:\s*[^;\n]*?\b(\d+(?:\.\d+)?)px(?:\s*\/|\s)/g)) {
			const val = Number(m[1]);
			if (val < 12) {
				issues.push({
					file,
					line: lineAt(source, block.offset + (m.index ?? 0)),
					rule: 'min-font-size',
					message: `Shorthand font \`${val}px\` melanggar minimum global 12px (\`var(--t-xs)\`).`
				});
			}
		}
	}
	return issues;
}

/** Parse daftar istilah `_Avoid_` langsung dari GLOSSARY.md sebagai single source of truth. */
export function parseGlossaryAvoidTerms(glossaryText: string): string[] {
	const terms: string[] = [];
	for (const m of glossaryText.matchAll(/_Avoid_\s*:\s*([^\n]+)/gi)) {
		for (const raw of m[1].split(',')) {
			const term = raw.trim().toLowerCase();
			if (term) terms.push(term);
		}
	}
	return terms;
}

/** Cek teks UI terlihat pada komponen Svelte terhadap daftar `_Avoid_` di GLOSSARY.md. */
export function checkGlossaryCompliance(source: string, file: string, avoidTerms: string[]): LintIssue[] {
	const issues: LintIssue[] = [];
	// Buang blok <script>, <style>, dan komentar HTML sambil menjaga posisi baris.
	const templateOnly = source
		.replace(/<script[\s\S]*?<\/script>/g, (s) => s.replace(/[^\n]/g, ' '))
		.replace(/<style[\s\S]*?<\/style>/g, (s) => s.replace(/[^\n]/g, ' '))
		.replace(/<!--[\s\S]*?-->/g, (s) => s.replace(/[^\n]/g, ' '));

	// Ambil segmen teks yang terlihat pengguna: isi antar-tag + atribut label UI.
	const segments: { text: string; offset: number }[] = [];
	for (const m of templateOnly.matchAll(/>([^<>{}]+)</g)) {
		if (m[1].trim()) segments.push({ text: m[1], offset: (m.index ?? 0) + 1 });
	}
	for (const m of templateOnly.matchAll(/\b(?:aria-label|placeholder|title|alt)="([^"{}]+)"/g)) {
		if (m[1].trim()) segments.push({ text: m[1], offset: (m.index ?? 0) + m[0].indexOf(m[1]) });
	}

	const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

	for (const seg of segments) {
		for (const term of avoidTerms) {
			if (term === 'suara') {
				// Izinkan "rekaman suara", larang "suara" berdiri sendiri atau "bersuara".
				for (const m of seg.text.matchAll(/\b(?:ber)?suara\b/gi)) {
					const before = seg.text.slice(0, m.index ?? 0).toLowerCase();
					if (m[0].toLowerCase() === 'suara' && /\brekaman\s+$/.test(before)) continue;
					issues.push({
						file,
						line: lineAt(source, seg.offset + (m.index ?? 0)),
						rule: 'glossary-avoid',
						message: `Istilah UI "${m[0]}" melanggar GLOSSARY.md (gunakan "rekaman suara").`
					});
				}
				continue;
			}
			if (term === 'skor') {
				// Izinkan "skor terbaik", larang "skor" berdiri sendiri.
				for (const m of seg.text.matchAll(/\bskor\b/gi)) {
					const after = seg.text.slice((m.index ?? 0) + m[0].length).toLowerCase();
					if (/^\s+terbaik\b/.test(after)) continue;
					issues.push({
						file,
						line: lineAt(source, seg.offset + (m.index ?? 0)),
						rule: 'glossary-avoid',
						message: `Istilah UI "${m[0]}" melanggar GLOSSARY.md (gunakan "skor terbaik").`
					});
				}
				continue;
			}
			const re = new RegExp(`\\b${escapeRe(term)}\\b`, 'gi');
			for (const m of seg.text.matchAll(re)) {
				issues.push({
					file,
					line: lineAt(source, seg.offset + (m.index ?? 0)),
					rule: 'glossary-avoid',
					message: `Istilah UI "${m[0]}" masuk daftar _Avoid_ di GLOSSARY.md.`
				});
			}
		}
	}
	return issues;
}

/** Cek pelanggaran aksesibilitas & higiene HTML mekanis yang pernah lolos ke review. */
export function checkMechanicalA11y(source: string, file: string): LintIssue[] {
	const issues: LintIssue[] = [];

	if (file.endsWith('.svelte')) {
		// 1. <div aria-label=...> tanpa role eksplisit diabaikan screen reader.
		for (const m of source.matchAll(/<div\b[^>]*\baria-label=[^>]*>/g)) {
			if (!/\brole=/.test(m[0])) {
				issues.push({
					file,
					line: lineAt(source, m.index ?? 0),
					rule: 'a11y-div-aria-label',
					message: '`aria-label` pada `<div>` tanpa `role` tidak dibaca screen reader. Tambahkan `role="region"` atau gunakan elemen semantik.'
				});
			}
		}

		// 2. target="_blank" wajib disertai rel="noopener..."
		for (const m of source.matchAll(/<a\b[^>]*\btarget=["']_blank["'][^>]*>/g)) {
			if (!/\brel=["'][^"']*noopener/.test(m[0])) {
				issues.push({
					file,
					line: lineAt(source, m.index ?? 0),
					rule: 'security-noopener',
					message: 'Tautan `target="_blank"` harus menyertakan `rel="noopener noreferrer"`.'
				});
			}
		}
	}

	if (file === 'src/app.css') {
		// 3. Cegah overflow: hidden pada .seg / .strip yang memotong outline :focus-visible.
		const clean = source.replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, ' '));
		for (const m of clean.matchAll(/\.(?:seg|strip)\s*\{[^}]*\boverflow\s*:\s*hidden\b/g)) {
			issues.push({
				file,
				line: lineAt(source, m.index ?? 0),
				rule: 'a11y-focus-clip',
				message: '`overflow: hidden` pada `.seg`/`.strip` memotong cincin fokus `:focus-visible`.'
			});
		}
	}

	if (file === 'src/app.html') {
		// 4. Preconnect non-CORS image host tidak boleh memakai crossorigin.
		for (const m of source.matchAll(/<link\b[^>]*rel=["']preconnect["'][^>]*inaturalist[^>]*>/gi)) {
			if (/\bcrossorigin\b/i.test(m[0])) {
				issues.push({
					file,
					line: lineAt(source, m.index ?? 0),
					rule: 'perf-preconnect-cors',
					message: '`<link rel="preconnect">` ke host foto `<img>` non-CORS tidak boleh memakai `crossorigin`.'
				});
			}
		}
	}

	return issues;
}

export function runAllChecks(root = ROOT): LintIssue[] {
	const issues: LintIssue[] = [];
	const appCssPath = join(root, 'src/app.css');
	const appCss = readFileSync(appCssPath, 'utf8');
	issues.push(...checkContrastTokens(appCss, 'src/app.css'));
	issues.push(...checkTypographyFloor(appCss, 'src/app.css'));
	issues.push(...checkMechanicalA11y(appCss, 'src/app.css'));

	const appHtml = readFileSync(join(root, 'src/app.html'), 'utf8');
	issues.push(...checkMechanicalA11y(appHtml, 'src/app.html'));

	const avoidTerms = parseGlossaryAvoidTerms(readFileSync(join(root, 'GLOSSARY.md'), 'utf8'));
	const files = walkFiles(join(root, 'src'), ['.svelte', '.ts']);

	for (const full of files) {
		const rel = relative(root, full).replace(/\\/g, '/');
		const content = readFileSync(full, 'utf8');
		issues.push(...checkDeprecatedSvelteKit(content, rel));
		if (rel.endsWith('.svelte')) {
			issues.push(...checkTypographyFloor(content, rel));
			issues.push(...checkGlossaryCompliance(content, rel, avoidTerms));
			issues.push(...checkMechanicalA11y(content, rel));
		}
	}
	return issues;
}

if (import.meta.main) {
	const started = performance.now();
	const issues = runAllChecks();
	const ms = (performance.now() - started).toFixed(1);
	if (issues.length) {
		for (const i of issues) {
			const loc = i.line ? `${i.file}:${i.line}` : i.file;
			console.error(`[${i.rule}] ${loc} — ${i.message}`);
		}
		console.error(`\nlint gagal: ${issues.length} pelanggaran (${ms}ms)`);
		process.exit(1);
	}
	console.log(`lint lolos: 0 pelanggaran (${ms}ms)`);
}
