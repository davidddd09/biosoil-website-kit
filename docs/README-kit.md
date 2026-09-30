# Paket Build Website BIOSOIL

Paket ini berisi semua bahan yang dibutuhkan Claude Code untuk membangun website PT Biomass Soil Industry (BIOSOIL) beserta panel admin.

## Cara pakai

1. Ekstrak zip ke folder kosong, misalnya `biosoil-website/`.
2. Buka terminal di folder itu, lalu jalankan `claude`.
3. Tempel perintah berikut:

   > Baca PROMPT.md, DESIGN.md, dan semua file di content/ serta design-reference/. Buat rencana kerja dulu, tanyakan hal di bagian 'Pertanyaan sebelum mulai', lalu bangun proyeknya per milestone.

4. Jawab pertanyaan Claude Code: domain, hosting, email/SMTP, nomor WhatsApp, dan akun admin.
5. Setujui rencananya. Claude Code akan mengerjakan per milestone (M1–M7) dan melapor di tiap tahap.

## Isi

- `PROMPT.md`: brief teknis lengkap (stack, model konten, admin, deploy, dan kriteria selesai).
- `DESIGN.md`: token warna, tipografi, dan spesifikasi komponen.
- `content/site-content.json`: seluruh teks dalam 3 bahasa.
- `content/gallery.json`: susunan galeri.
- `content/assets-map.json`: daftar foto dan logo.
- `assets/`: foto yang sudah dirapikan, plus logo.
- `design-reference/`: mockup desktop dan mobile sebagai acuan visual.

## Setelah jadi

Staf mengelola isi website lewat `https://<domain>/admin`:

- Semua teks bisa diubah dalam 3 bahasa.
- Foto dan galeri bisa diganti atau ditambah.
- Tabel legalitas bisa diperbarui, termasuk peringatan otomatis saat dokumen mendekati masa berlaku. Sertifikat ISCC EU berlaku sampai 2 Juni 2027.
- Pesan dari formulir kontak masuk ke menu Pesan Masuk.
