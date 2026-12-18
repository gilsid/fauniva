# Fauniva: Ensiklopedia Satwa Indonesia

Website multimedia untuk mengenal satwa Indonesia lewat **foto, rekaman suara, spektrogram, video, peta persebaran, teks, dan kuis tebak suara**. Dibuat dengan SvelteKit 3 dan Bun, tanpa database, siap deploy gratis ke Vercel.

## Menjalankan di laptop

Butuh **Bun 1.1 atau lebih baru**. Proyek ini dikembangkan dengan Bun 1.4.5. Tidak perlu Node, database, Docker, atau emulator.

```bash
bun install
cp .env.example .env     # isi XENO_CANTO_API_KEY kalau punya
bun run dev              # buka http://localhost:5173
```

Perintah lain:

```bash
bun run check      # sinkron SvelteKit + svelte-check
bun test           # unit test dengan bun:test
bun run build      # build produksi lewat adapter-vercel
bun run preview    # cek hasil build
```

Dependensi terkunci di `bun.lock`. Jangan pakai `npm install`, karena akan membuat `package-lock.json` dan lockfile dobel.

### Key Xeno-canto

Tanpa key, rekaman tetap tersedia dari iNaturalist dan data fallback. Dengan key, rekaman Xeno-canto dipakai lebih dulu.

1. Daftar di https://xeno-canto.org dan verifikasi email
2. Ambil key di https://xeno-canto.org/account
3. Isi `XENO_CANTO_API_KEY` di `.env`

File `.env` sudah masuk `.gitignore`. Jangan pernah commit key.

## Fitur

- Daftar 74 satwa Indonesia dengan filter pulau, tipe (Burung/Mamalia), dan filter **Ada rekaman suara**.
- Panel detail berisi foto, rekaman dengan pemutar dan spektrogram, video, deskripsi Wikipedia, dan peta persebaran.
- Halaman **/peta** memakai MapLibre GL JS dengan tile OpenFreeMap dari data OpenStreetMap. Ada fallback SVG kalau browser tidak mendukung WebGL2.
- Kuis tebak suara 10 pertanyaan. Skor terbaik tersimpan di `localStorage`.
- Thumbnail daftar memakai data fallback supaya cepat. Detail memakai API live dulu, lalu fallback kalau gagal.
- Metadata SEO, `robots.txt`, `sitemap.xml`, dan header keamanan dasar sudah disiapkan.
- Vercel Analytics dan Speed Insights aktif otomatis di lingkungan produksi.

## Deploy ke Vercel

Repo: `https://github.com/gilsid/fauniva`.

1. Push repo ke GitHub. GitHub Actions menjalankan `bun run check`, `bun test`, dan `bun run build` tiap push.
2. Di vercel.com pilih *Add New → Project*, import `gilsid/fauniva`. Vercel mendeteksi Bun dari `bun.lock`.
3. Settingan build biasanya terisi otomatis. Kalau perlu, isi *Build Command* dengan `bun run build` dan *Output Directory* kosongkan saja.
4. Di *Settings → Environment Variables*, tambah `XENO_CANTO_API_KEY` dengan nilai yang sama seperti di `.env` lokal.
5. Deploy. Link `*.vercel.app` bisa langsung dibagikan ke dosen. Custom domain belum dipakai.

Kalau mengganti domain, update juga canonical dan `<loc>` di `static/sitemap.xml`.

## Sumber data

| Media | Sumber | Key? | Dipakai di |
|---|---|---|---|
| Foto dan id takson | iNaturalist API v1 | tidak | `src/lib/server/inaturalist.ts` |
| Rekaman cadangan | iNaturalist API v1, lisensi terbuka | tidak | `src/lib/server/inaturalist.ts` |
| Rekaman utama dan sonogram | Xeno-canto API v3 | ya, gratis | `src/lib/server/xenocanto.ts` |
| Video | Wikimedia Commons | tidak | `src/lib/server/commons.ts` |
| Deskripsi | Wikipedia REST API | tidak | `src/lib/server/wikipedia.ts` |
| Titik persebaran | GBIF Occurrence API | tidak | `src/lib/server/gbif.ts` |
| Peta dasar | OpenFreeMap dan OpenStreetMap | tidak | `src/routes/peta` |

Atribusi dan lisensi setiap foto, rekaman, dan video tampil di bawah medianya. Pertahankan ini, karena lisensi CC BY mewajibkannya. Tulis juga sumber data di makalah.

## Arsitektur singkat

- `src/lib/server/http.ts` menyimpan respons di cache memori terbatas, menggabungkan request bersamaan ke URL yang sama, dan memberi negative cache 60 detik saat upstream gagal. Log menyembunyikan parameter `key` dan `token`.
- `src/lib/data/fallback.ts` berisi data kurasi untuk 74 satwa. Lihat `docs/adr/0002-live-api-plus-fallback-statis.md`.
- Tidak ada database. Lihat `docs/adr/0001-tanpa-database.md`.
- Istilah kanonik ada di `GLOSSARY.md`: Satwa, Nama ilmiah, Rekaman suara, Skor terbaik.

## Struktur

```
src/
  app.html, app.css, app.d.ts, env.ts
  lib/
    index.ts                barrel untuk alias #lib
    data/                   species.ts, fallback.ts
    server/                 klien API + cache HTTP
    components/             Player, Spectrogram, DistMap, MapView, Detail, SpeciesRow
    format.ts, shuffle.ts, spectrogram.ts
    *.test.ts               unit test
  routes/
    +page.*                 daftar + panel detail
    peta/                   peta persebaran
    kuis/                   kuis tebak suara
    api/audio/              proxy audio dengan allowlist host
static/                     favicon, robots.txt, sitemap.xml
docs/adr/                   catatan keputusan arsitektur
```

Alias `#lib` didefinisikan di `package.json` lewat `imports`. Import lokal harus menyertakan ekstensi, misalnya `#lib/types.ts`.

## Keterbatasan

- Daftar satwa saat ini mencakup 74 entri kurasi (53 burung dan 21 mamalia).
- Skor kuis hanya di perangkat masing-masing. Belum ada papan peringkat.
- Cache API berada di memori tiap instance, bukan storage bersama.
- Video dari Wikimedia Commons berformat WebM/Ogg. Safari lama bisa gagal memutar.
- Filter Ada suara memakai ketersediaan rekaman di data fallback. Satwa baru tanpa rekaman otomatis tersembunyi saat filter aktif.
- Peta bergantung pada layanan OpenFreeMap. Kalau WebGL2 tidak ada, dipakai SVG statis.
