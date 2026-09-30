# Brief untuk Claude Code — Website BIOSOIL + Panel Admin

> Tempel perintah ini ke Claude Code dari root folder paket ini:
> **"Baca PROMPT.md, DESIGN.md, dan semua file di content/ serta design-reference/. Buat rencana kerja dulu, tanyakan hal di bagian 'Pertanyaan sebelum mulai', lalu bangun proyeknya per milestone."**

---

## 0. Konteks

Bangun website company profile produksi untuk **PT Biomass Soil Industry (merek: BIOSOIL)**, Dumai, Riau — pengolah limbah B3 *Spent Bleaching Earth* (SBE) dengan *solvent extraction*, menghasilkan **SBEO** (minyak hasil recovery, ISCC EU / non-ISCC) dan **DOBE** (tanah pemucat bebas minyak, non-B3 kode N108).

- Tiga bahasa: **Indonesia (default)**, **English**, **中文 (Simplified)**.
- Satu halaman beranda panjang (one-page) dengan anchor per bagian, persis mengikuti desain di `design-reference/`.
- **Panel admin** agar staf non-teknis bisa mengubah seluruh teks (3 bahasa), foto, galeri, tabel legalitas, kontak, dan membaca pesan formulir — tanpa menyentuh kode.

## 1. Isi paket (sumber kebenaran)

| File | Isi | Catatan |
|---|---|---|
| `content/site-content.json` | Semua copy 3 bahasa (`id`, `en`, `zh`), semua key yang dipakai desain, termasuk array `stats`, `steps`, `ctrl`, `p1_specs`, `p2_specs`, `flow_*`, `tr_points`, `legal_groups`, dll. | **Sumber kebenaran konten.** Pakai untuk seed database. |
| `content/gallery.json` | Urutan galeri, ukuran tile (cols/rows), titik fokus crop, key caption | Tile armada belum punya foto → sembunyikan sampai diunggah |
| `content/assets-map.json` | Pemetaan gambar di desain → file di `assets/` | |
| `assets/images/*` | 10 foto yang sudah dikompres & dipotong (watermark sudah dibuang) | Ukuran ≤ 1800 px |
| `assets/logo/*` | Logo asli (hijau, untuk latar terang) + versi terang lengkap & ringkas (untuk latar gelap) | |
| `design-reference/*.html` | Mockup desktop (1440 px, 2 bagian) & mobile (390 px, 3 bagian) | Lihat catatan di bawah |
| `DESIGN.md` | Token warna, tipografi, spacing, dan spesifikasi komponen | |

**Cara membaca `design-reference/`:**
- File itu berformat komponen desain (`<x-dc>`), bukan HTML biasa. `{{t.key}}` = key di `site-content.json`; `<sc-for list="{{t.steps}}" as="s">` = loop array; `{{accent}}` = `#085A47`.
- Semua gaya ditulis inline → jadikan acuan ukuran, warna, jarak **yang persis**, lalu terjemahkan ke komponen React yang rapi. Jangan salin mentah.
- Pembagian "part 1/2/3" hanya karena batas tinggi kanvas desain. **Website sebenarnya satu halaman kontinu** per perangkat.
- Tinggi tetap (`height: 6400px` dll.) di root **jangan** ditiru — halaman harus mengalir sesuai konten.

## 2. Stack (sudah diputuskan)

- **Next.js** (App Router, TypeScript) + **Payload CMS 3.x** terbaru yang stabil (minimal **v3.90.2**, per Sept 2026). **Jangan pakai Payload 4.0** — masih canary. Payload berjalan di dalam aplikasi Next.js yang sama, admin di `/admin`.
- **PostgreSQL** via `@payloadcms/db-postgres`.
- **Media**: penyimpanan lokal di volume Docker; siapkan adapter S3-compatible (opsional, lewat env) agar mudah pindah.
- **Styling**: Tailwind CSS dengan token dari `DESIGN.md` (atau CSS Modules — pilih satu, konsisten).
- **Font** via `next/font/google`: Fraunces (termasuk italic), IBM Plex Sans, Noto Serif SC, Noto Sans SC (muat SC hanya untuk locale `zh`).
- **Email**: adapter Nodemailer (SMTP via env) untuk notifikasi formulir kontak.
- Package manager: pnpm. Node LTS yang didukung Payload 3.x.

## 3. Rute & i18n

- `/{locale}` dengan locale `id | en | zh`; `/` → redirect ke `/id` (atau sesuai `Accept-Language` bila `en`/`zh`).
- Anchor bagian: `#top`, `#tentang`, `#proses`, `#produk`, `#pengangkutan`, `#kepatuhan` (berisi `#legalitas`), `#galeri`, `#kontak`. Pertahankan anchor saat ganti bahasa.
- Pengalih bahasa **ID · EN · 中文** di header (pill, sesuai desain), aria-pressed pada tombol aktif.
- Payload `localization: { locales: ['id','en','zh'], defaultLocale: 'id', fallback: true }`. Semua field teks yang tampil ke publik = `localized: true`. Nomor dokumen, alamat, nomor telepon = **tidak** dilokalisasi.
- `<html lang>` sesuai locale; `hreflang` alternates; sitemap.xml & robots.txt; metadata (title, description, OG image) per locale dari CMS.

## 4. Model konten di Payload

Susun agar staf mudah paham. **Semua label & deskripsi field di admin ditulis dalam Bahasa Indonesia.**

### Globals
1. **Pengaturan Situs** (`site-settings`): nama perusahaan, nama merek, logo terang/gelap/ringkas, telepon/WhatsApp, email, jam operasional (localized), alamat kantor + link Google Maps, alamat pabrik + link Google Maps, tagline & deskripsi footer (localized), SEO default (title, description, OG image; localized).
2. **Beranda** (`homepage`) — pakai **tabs** per bagian, masing-masing sesuai key di `site-content.json`:
   - Hero (eyebrow, judul + kata aksen miring, subjudul, 2 CTA, trust line, 4 anotasi ilustrasi sampel, caption ilustrasi, array statistik `{nilai, label}`)
   - Tentang (judul, 2 paragraf, foto utama, blok "Apa itu SBE" + foto, catatan regulasi, sumber)
   - Proses (judul, intro, 2 foto, array langkah `{no, judul, deskripsi}`, titik kontrol `{nama}`)
   - Produk (judul, intro, 2 produk: tag, nama, subjudul, deskripsi, foto, array spesifikasi `{label, nilai}`, teks tautan)
   - Pita Pemanfaatan DOBE (label, judul, deskripsi, foto)
   - Pengangkutan (judul, deskripsi, poin `{label, nilai}`, foto armada opsional)
   - Kepatuhan (judul, intro, keterangan ambang 3%, alur B413 → SBEO/DOBE)
   - Kemitraan (2 kartu audiens)
   - Kontak (judul, lead, label & opsi formulir)
   - Aktifkan **versions + drafts + live preview** untuk global ini agar admin bisa pratinjau sebelum publish.

### Collections
- **Dokumen Legalitas** (`legal-documents`): `dokumen` (localized), `pemegang`, `nomor` (textarea, boleh multi-baris), `penerbit` (localized), `berlakuSampai` (date, opsional) + `berlakuTeks` (localized, mis. "Selama perusahaan berdiri"), `urutan`, `tampil` (boolean), `lampiran` (upload PDF, **private — tidak publik**). Seed dari `legal_groups[0].rows`.
  - Dashboard admin: tampilkan **peringatan** untuk dokumen yang `berlakuSampai` ≤ 60 hari lagi. **Sertifikat ISCC EU EU-ISCC-Cert-MY231-20262531 berlaku s.d. 2 Juni 2027.**
- **Galeri** (`gallery`): foto, caption (localized), ukuran tile (`normal | wide | tall | wide-tall` + jumlah kolom), titik fokus (object-position), urutan, tampil. Seed dari `gallery.json`.
- **Media** (`media`): upload gambar dengan `alt` localized wajib; batasi tipe (jpg/png/webp/avif) & ukuran (≤ 10 MB); generate ukuran responsif.
- **Pesan Masuk** (`contact-submissions`): nama, perusahaan, email, peran (refinery/pembeli SBEO/lainnya), pesan, locale, waktu. Hanya bisa dibaca admin; tidak bisa dibuat dari admin.
- **Pengguna** (`users`): auth Payload, role `admin` (semua + kelola user) dan `editor` (konten saja, tanpa user & tanpa hapus dokumen legal).

## 5. Seed

Buat skrip `pnpm seed` yang **idempoten**:
- Isi semua global & collection dari `content/*.json` untuk ketiga locale.
- Unggah semua foto di `assets/` ke Media dengan alt dari key caption yang sesuai.
- Nilai berformat `[DALAM KURUNG SIKU]` (mis. `[NOMOR TELEPON]`, `[EMAIL@DOMAIN]`, `[ISI SPESIFIKASI]`, `[SEBUTKAN PENGGUNA / MITRA]`, paragraf `about_p2`) = **placeholder**: seed sebagai string kosong, **sembunyikan elemennya di frontend bila kosong**, dan cetak daftar placeholder yang belum terisi di akhir seed.
- Buat 1 akun admin dari env `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

## 6. Frontend

- Tiru desain **setepat mungkin**: urutan bagian, penomoran label (01 Tentang, 02 Proses, 03 Produk, 04 Pengangkutan, 05 Kepatuhan, 06 Galeri, 07 Kontak), warna, tipografi, grid, dan dua breakpoint acuan (1440 & 390). Tambahkan breakpoint tablet yang wajar (768–1024).
- Komponen khusus (detail di `DESIGN.md`): latar kontur topografi SVG, **ilustrasi "sampel inti"** berlapis dengan 4 anotasi, baris statistik, timeline 5 langkah, kartu produk dengan panel foto, bagan alur B3 → non-B3 dengan angka "3%" besar, **tabel legalitas** (desktop: grid 4 kolom; mobile: kartu), galeri grid dengan span, formulir bergaris bawah.
- Semua teks dari CMS; tidak ada teks hardcode kecuali fallback.
- `next/image` dengan AVIF/WebP, `sizes` yang benar, lazy load di bawah fold; logo pakai SVG/PNG yang disediakan.
- Update konten langsung tampil: pakai hook `afterChange` Payload → `revalidatePath`/`revalidateTag`.
- **Formulir kontak**: server action → validasi (zod) → simpan ke `contact-submissions` → kirim email notifikasi ke alamat di Pengaturan Situs. Anti-spam: honeypot + rate limit per IP (opsional Cloudflare Turnstile via env). Pesan sukses/gagal dalam 3 bahasa.
- Tombol WhatsApp (`https://wa.me/<nomor>`) bila nomor diisi.
- JSON-LD `Organization` (nama, merek, logo, alamat kantor & pabrik, kontak).
- Aksesibilitas: kontras teks ≥ 4.5:1 (sudah dijamin token), fokus terlihat, `alt` wajib, label form, target sentuh ≥ 44 px, tanpa klik pada `div`.
- Performa: Lighthouse mobile ≥ 90 untuk Performance, Accessibility, Best Practices, SEO.
- Jangan bergantung pada `localStorage`.

## 7. Panel admin

- Bahasa UI admin: Indonesia bila tersedia di `@payloadcms/translations`, jika tidak English.
- Branding admin: logo BIOSOIL & warna `#085A47`.
- Urutan navigasi admin: Beranda, Pengaturan Situs, Galeri, Dokumen Legalitas, Pesan Masuk, Media, Pengguna.
- Setiap field: deskripsi singkat (Bahasa Indonesia) yang menjelaskan di mana teks itu muncul di website.
- Live preview Beranda di desktop & mobile.
- Keamanan: `PAYLOAD_SECRET` kuat, batas percobaan login, password minimal 12 karakter, cookie secure di produksi.

## 8. Deploy

Siapkan **dua opsi** dan **tanyakan dulu** mana yang dipakai sebelum deploy:
1. **VPS (disarankan)** — region Jakarta/Singapura, `docker compose` berisi app (Next+Payload), PostgreSQL, dan Caddy (HTTPS otomatis). Volume untuk media & database, **backup harian** Postgres + folder media (skrip + cron), rotasi 14 hari.
2. **Vercel + Postgres terkelola (Neon/Supabase) + S3-compatible storage.**

Sertakan `.env.example` lengkap, `README.md` cara install/seed/deploy/backup/restore, dan header keamanan (CSP, HSTS, X-Frame-Options untuk halaman publik).

## 9. Cara kerja

1. Buat rencana & struktur repo, tunjukkan ke saya, baru mulai.
2. Milestone: **(M1)** scaffold Next+Payload+Postgres via Docker lokal → **(M2)** model konten + seed → **(M3)** frontend semua bagian 3 bahasa → **(M4)** formulir kontak & email → **(M5)** admin polish, live preview, peringatan dokumen → **(M6)** SEO, performa, aksesibilitas → **(M7)** deploy.
3. Commit git per milestone dengan pesan jelas.
4. Tes: Playwright smoke test (3 locale render, ganti bahasa, anchor, formulir terkirim, login admin, ubah teks di admin → muncul di website). `pnpm build` harus lulus tanpa error TypeScript.
5. Di akhir: laporan singkat berisi apa yang dibuat, cara menjalankan, dan daftar placeholder/konten yang masih harus diisi.

## 10. Pertanyaan sebelum mulai (tanyakan ke saya)

- Domain yang dipakai? Hosting: VPS (sebutkan penyedia) atau Vercel?
- Nomor telepon / WhatsApp dan email perusahaan untuk website & penerima notifikasi formulir? Akun SMTP?
- Hari operasional (jam sudah: 08.30–17.30 WIB)?
- Siapa saja akun admin/editor awal?
- NPWP perusahaan boleh tampil publik di tabel legalitas? (Saat ini di-seed & tampil.)
- Pakai analitik (GA4 / Plausible)? Cookie banner diperlukan?

## 11. Hal konten yang sudah diputuskan (jangan diubah tanpa izin)

- Singkatan merek di teks: **BIOSOIL** (bukan BSI). Singkatan "BSILHK" di sumber data **bukan** nama perusahaan — biarkan.
- Pengangkutan: sebut "armada khusus limbah B3 yang telah berizin sesuai regulasi" — **jangan menyebut nama perusahaan pengangkut mana pun**.
- Warna amber `#C8963E` **hanya** untuk representasi minyak/SBEO; aksen lain hijau.
- Label bahaya "Limbah B3 · B413" tetap merah-coklat.
- Klaim regulasi (B413, N108, ambang 3%, PP 22/2021) sudah diverifikasi — jangan ditambah klaim baru tanpa sumber.

## 12. Konten yang masih kosong

Telepon/WhatsApp, email, hari operasional, spesifikasi SBEO (FFA, M&I), pengguna/mitra DOBE, paragraf sejarah perusahaan (`about_p2`), foto armada. Konfirmasi juga: apakah bata di pita "Pemanfaatan DOBE" memang dibuat dari campuran DOBE.
