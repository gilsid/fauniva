# AGENTS.md

Fauniva adalah ensiklopedia multimedia satwa Indonesia (SvelteKit 3, Svelte 5, Vite 8, Bun, deploy Vercel `sin1`).

## Fakta Stack & Jebakan Utama
- **SvelteKit 3**: konfigurasi adapter ada di `vite.config.ts` (tidak ada `svelte.config.js`). Pakai `$app/state`, `refreshAll`, `goto(url, { replace, reset, refreshAll })`, dan `data-sveltekit-reset="false"` (bukan `$app/stores`, `invalidateAll`, `noScroll`, `keepFocus`, atau `data-sveltekit-noscroll`).
- **Svelte 5**: gunakan runes (`$props`, `$state`, `$derived`, `$effect`) dan atribut event standar (`onclick`, `oninput`).
- **Bun & Import**: dependensi terkunci di `bun.lock` (jangan jalankan `npm install`). Alias `#lib/*` wajib menyertakan ekstensi (mis. `#lib/types.ts`). `@types/geojson` tidak terpasang.
- **Rahasia**: `.env` bersifat lokal; jangan pernah commit atau cetak nilainya.

## Perintah Verifikasi
```bash
bun run lint        # guardrail mekanis (SvelteKit 3, kontras WCAG AA, font >=12px, GLOSSARY.md, a11y)
bun run check       # svelte-kit sync + svelte-check --fail-on-warnings
bun test            # unit test (src + scripts)
bun run build       # build produksi adapter-vercel
bun run test:e2e    # smoke test Playwright + audit a11y axe-core (desktop 1280 & HP 360)
```

## Pointer Navigasi
- Terminologi kanonik UI & dokumentasi: `GLOSSARY.md`
- Keputusan arsitektur (tanpa DB, SWR + fallback statis): `docs/adr/`
- Standar penilaian untuk agen review (judgement calls): `CODING_STANDARDS.md`
- Konfigurasi deploy & region Vercel: `vercel.json`, `vite.config.ts`
