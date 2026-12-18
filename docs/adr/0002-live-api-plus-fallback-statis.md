# Live API plus fallback statis (pola SWR)

Media satwa diambil live dari iNaturalist, Xeno-canto, Wikipedia, Wikimedia Commons, dan GBIF. Di samping itu, `src/lib/data/fallback.ts` menyimpan satu foto, satu rekaman suara, ringkasan, dan sekumpulan titik pengamatan terkurasi untuk setiap satwa, lengkap dengan atribusi lisensinya.

Untuk kecepatan muat awal dan ketahanan terhadap gangguan/rate limit upstream, Fauniva menerapkan pola **Stale-While-Revalidate (SWR)**:
- Saat cache memori server belum hangat, halaman detail (`/?s=...`), peta (`/peta?s=...`), dan kuis (`/kuis`) langsung menyajikan data fallback kurasi pada render pertama (0 ms tunggu skeleton).
- Pembaruan live (rekaman suara tambahan, video Wikimedia Commons, titik pengamatan GBIF & ringkasan terbaru) tetap diambil di latar belakang, di-cache di memori server, dan digabungkan mulus tanpa memutus rekaman suara yang sedang diputar.
- Jika salah satu API gagal, pengguna tetap melihat data kurasi lengkap tanpa halaman kosong.
