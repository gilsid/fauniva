# Live API plus fallback statis

Media satwa diambil live dari iNaturalist, Xeno-canto, Wikipedia, Commons, dan GBIF. Di samping itu, `src/lib/data/fallback.ts` menyimpan satu foto, satu rekaman, ringkasan, dan sekumpulan titik per satwa, lengkap dengan atribusi lisensinya.

Tanpa fallback, kegagalan atau rate limit salah satu API membuat halaman kosong. Fallback dipakai untuk thumbnail daftar dan sebagai pengganti saat permintaan live gagal. Biayanya adalah data yang bisa kedaluwarsa, jadi fallback tidak pernah dipakai kalau live API merespons.
