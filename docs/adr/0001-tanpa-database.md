# Tetap tanpa database

Fauniva berjalan di Vercel gratis sebagai tugas multimedia sekolah. Kami memilih tidak memakai database atau storage berbayar: skor kuis tersimpan di `localStorage`, dan cache API hidup di memori tiap instance.

Alternatifnya KV atau Blob memberi skor lintas perangkat dan cache bersama, tapi menambah biaya, konfigurasi, dan urusan kredensial. Untuk rilis ini, kesederhanaan operasional lebih penting. Papan peringkat ditunda sampai ada kebutuhan nyata.
