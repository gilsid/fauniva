# CODING_STANDARDS.md

Dokumen ini ditujukan untuk **agen reviewer**. Aturan mekanis (atribut SvelteKit 3, kontras token WCAG AA, lantai ukuran font `>= 12px`, istilah `_Avoid_` di `GLOSSARY.md`, a11y struktural dasar) sudah ditegakkan otomatis oleh `bun run lint`, `bun run check`, dan `bun run test:e2e` — fokus review ada pada **keputusan desain dan konsistensi lintas-file**.

## 1. Arah Visual — *Atlas Lapangan*
- Pertahankan karakter ensiklopedia cetak & panduan lapangan: permukaan kertas hangat (`--paper`, `--card`), tinta gelap (`--ink`), aksen terakota/teal (`--stamp`, `--accent`), serta tipografi `Fraunces` (judul & nama ilmiah), `Atkinson Hyperlegible` (bacaan), dan `IBM Plex Mono` (data/instrumen).
- **Satu permukaan gelap saja (`--deck`)**: hanya untuk dek pemutar rekaman suara & spektrogram Viridis. Jangan menambahkan kartu gelap dekoratif, gradien neon, *glassmorphism*, atau pola template AI generik.
- Gunakan satu bahasa state aktif yang jelas dan konsisten untuk filter/navigasi; hindari mencampur warna/gaya aktif secara acak antarhalaman.

## 2. Pengalaman Mobile-First & Aksesibilitas Nyata
- Setiap tata letak harus terasa disengaja pada layar HP `360–430px` maupun desktop `>= 980px`. Gunakan container query (`@container`) bila lebar panel tidak sejalan dengan lebar viewport (mis. kolom baca di samping sidebar).
- Pastikan seluruh alur interaktif memiliki jalur papan ketik & pembaca layar yang setara (termasuk indeks satwa alternatif untuk peta canvas dan perpindahan fokus yang jelas pada kuis/pencarian).
- Cek judul halaman (`<title>`), `canonical`, dan `og:title` agar tetap sinkron dengan satwa/filter yang benar-benar tampil.

## 3. Arsitektur SWR & Kontinuitas Media
- Data kurasi/cache ditampilkan seketika (`initialDetail` / `pointsBlob`) agar tidak memblokir render awal; data live dari upstream digabungkan di latar belakang.
- **Invarian audio**: saat rekaman suara live selesai di-stream dan digabung (`mergeRecordings`), rekaman yang sedang dipilih/diputar tidak boleh terputus atau memuat ulang kanvas spektrogram.
- Jangan memicu unduhan MP3 penuh secara agresif saat pengguna hanya memindai daftar atau berpindah satwa dengan cepat.

## 4. Atribusi & Kepatuhan Media Terbuka
- Setiap foto, rekaman suara, video, dan peta wajib menampilkan atribusi pembuat, lisensi (CC BY / CC0 / ODbL), dan tautan sumber tepat di bawah medianya tanpa duplikasi teks (mis. jangan mencetak "iNaturalist" dua kali).
- Gunakan bahasa Indonesia yang alami dan sesuai `GLOSSARY.md` di semua copy UI, pesan galat, dan locale komponen pihak ketiga (seperti kontrol MapLibre). Jangan pernah menampilkan pesan error internal/mentah ke pengguna.
