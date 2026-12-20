# Fauniva

Ensiklopedia multimedia satwa Indonesia yang menampilkan foto, rekaman suara, spektrogram, video, peta persebaran, ringkasan, dan kuis tebak rekaman suara.

**Live:** [fauniva.gilangnurakbar.my.id](https://fauniva.gilangnurakbar.my.id)

## Fitur

- **Katalog 74 satwa Indonesia** (53 burung dan 21 mamalia) dengan pencarian serta filter pulau, tipe, dan ketersediaan rekaman suara.
- **Detail satwa** lengkap dengan foto, pemutar rekaman suara dan spektrogram, video, ringkasan Wikipedia, serta peta persebaran.
- **Peta persebaran (`/peta`)** interaktif berbasis MapLibre GL JS dan OpenFreeMap (OpenStreetMap), dengan fallback SVG.
- **Kuis tebak rekaman suara (`/kuis`)** berisi 10 pertanyaan dengan penyimpanan skor terbaik lokal (`localStorage`).
- **Pola Stale-While-Revalidate (SWR)** yang menggabungkan data fallback statis dan API live.

## Tech Stack

- **Framework:** SvelteKit 3, Svelte 5, TypeScript, Vite 8
- **Runtime:** Bun (`>= 1.1`)
- **Peta:** MapLibre GL JS, OpenFreeMap
- **Pengujian:** `bun:test`, Playwright, `@axe-core/playwright`

## Pengembangan Lokal

Membutuhkan [Bun](https://bun.sh) `>= 1.1`.

```bash
bun install
cp .env.example .env
bun run dev
```

| Variabel Lingkungan | Wajib | Keterangan |
|---|---|---|
| `XENO_CANTO_API_KEY` | Tidak | API key Xeno-canto v3 untuk rekaman suara utama dan sonogram. |

| Skrip | Deskripsi |
|---|---|
| `bun run dev` | Menjalankan server pengembangan |
| `bun run build` | Build produksi |
| `bun run preview` | Pratinjau hasil build |
| `bun run lint` | Menjalankan guardrail lint proyek |
| `bun run check` | Sinkronisasi SvelteKit dan `svelte-check` |
| `bun test` | Menjalankan unit test |
| `bun run test:e2e` | Menjalankan smoke test Playwright dan audit axe-core |

## Sumber Data

| Data | Sumber | Modul |
|---|---|---|
| Foto & ID takson | iNaturalist API v1 | `src/lib/server/inaturalist.ts` |
| Rekaman suara cadangan | iNaturalist API v1 | `src/lib/server/inaturalist.ts` |
| Rekaman suara utama & sonogram | Xeno-canto API v3 | `src/lib/server/xenocanto.ts` |
| Video | Wikimedia Commons | `src/lib/server/commons.ts` |
| Ringkasan | Wikipedia REST API | `src/lib/server/wikipedia.ts` |
| Titik pengamatan | GBIF Occurrence API | `src/lib/server/gbif.ts` |
| Peta dasar | OpenFreeMap / OpenStreetMap | `src/routes/peta` |

Atribusi dan lisensi setiap media ditampilkan langsung bersama medianya.

## Struktur Proyek

```text
├── src/
│   ├── lib/
│   │   ├── components/   # Komponen UI (Detail, DistMap, MapView, Player, Spectrogram, dll.)
│   │   ├── data/         # Daftar satwa, data fallback, dan peta Indonesia
│   │   └── server/       # Klien API upstream dan HTTP cache
│   └── routes/
│       ├── +page.*       # Katalog dan detail satwa
│       ├── peta/         # Peta persebaran interaktif
│       ├── kuis/         # Kuis tebak rekaman suara
│       └── api/audio/    # Proxy streaming rekaman suara dengan allowlist host
├── static/               # Aset statis, ikon PWA, robots.txt, sitemap.xml
├── scripts/              # Guardrail lint proyek
├── e2e/                  # Smoke test Playwright dan audit axe-core
└── docs/adr/             # Architecture Decision Records
```

Dokumentasi arsitektur tersedia di [`docs/adr/`](docs/adr/) dan standar istilah proyek di [`GLOSSARY.md`](GLOSSARY.md).
