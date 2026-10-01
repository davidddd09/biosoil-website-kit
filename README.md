# Website BIOSOIL + Panel Admin

Website company profile **PT Biomass Soil Industry (BIOSOIL)** — satu halaman, 3 bahasa (Indonesia, English, 中文) — dengan panel admin agar staf bisa mengubah semua teks, foto, galeri, tabel legalitas, kontak, dan membaca pesan formulir tanpa menyentuh kode.

- **Stack:** Next.js 16 (App Router, TypeScript) + Payload CMS 3.90 (admin di `/admin`) + PostgreSQL, Tailwind CSS v4.
- **Spesifikasi:** [`PROMPT.md`](PROMPT.md) (brief), [`DESIGN.md`](DESIGN.md) + [`design-system/biosoil/MASTER.md`](design-system/biosoil/MASTER.md) (desain), [`docs/plan.md`](docs/plan.md) (rencana & keputusan).

---

## Menjalankan di komputer lokal

Prasyarat: **Node.js 24 LTS** (minimal 20.9), **Docker Desktop**.

```bash
corepack enable pnpm            # sekali saja; memasang pnpm
pnpm install
cp .env.example .env            # lalu isi PAYLOAD_SECRET, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD
pnpm db:up                      # PostgreSQL (port 5433) + Mailpit di Docker
pnpm seed                       # isi database dari content/*.json & assets/
pnpm dev
```

| Alamat | Isi |
|---|---|
| http://localhost:3000 | Website (dialihkan ke `/id`, atau `/en`/`/zh` sesuai bahasa browser) |
| http://localhost:3000/admin | Panel admin — login dengan `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` |
| http://localhost:8025 | Mailpit — kotak masuk email lokal (notifikasi formulir kontak) |

> **Password admin lokal saat ini lebih pendek dari 12 karakter.** Ini hanya diizinkan di development. Di produksi `pnpm seed` menolak password < 12 karakter, dan password apa pun yang diubah lewat admin wajib ≥ 12 karakter.

### Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | Server development |
| `pnpm build` / `pnpm start` | Build & jalankan versi produksi |
| `pnpm seed` | Isi database dari JSON. **Idempoten:** data yang sudah ada tidak ditimpa; mencetak daftar konten yang belum diisi |
| `pnpm seed:force` | Kembalikan Beranda, Pengaturan Situs, Galeri, Dokumen Legalitas ke isi JSON (**menimpa perubahan dari admin**) |
| `pnpm db:up` / `pnpm db:down` | Nyalakan / matikan Postgres + Mailpit |
| `pnpm test:int` | Unit test (Vitest) |
| `pnpm test:e2e` | Tes end-to-end (Playwright) — butuh `pnpm db:up` + `pnpm seed`; dev server dinyalakan otomatis |
| `pnpm lint` / `pnpm typecheck` | ESLint / TypeScript |
| `pnpm generate:types` / `pnpm generate:importmap` | Setelah mengubah koleksi/komponen admin Payload |

---

## Panduan admin (untuk staf)

Menu admin: **Beranda · Pengaturan Situs · Galeri · Dokumen Legalitas · Pesan Masuk · Media · Lampiran Legal (PDF) · Pengguna**. Setiap field punya keterangan singkat di bawahnya yang menjelaskan di mana teks itu muncul di website.

- **Bahasa konten:** pilih *Lokal* (Bahasa Indonesia / English / 中文) di kanan atas formulir. Teks yang belum diterjemahkan otomatis memakai versi Indonesia.
- **Beranda:** satu tab per bagian halaman (Hero, Tentang, Proses, …, Kontak). Perubahan tersimpan otomatis sebagai **draf**. Klik ikon mata (**Pratinjau Langsung**) untuk melihat draf dalam ukuran mobile 390 / tablet 768 / desktop 1440, lalu **Publikasikan perubahan** agar tampil di website. Riwayat versi ada di tab *Versi*.
- **Pengaturan Situs:** nama & logo, telepon/WhatsApp, email publik & email penerima notifikasi formulir, jam operasional, alamat + link Google Maps, menu, footer, SEO (judul, deskripsi, gambar pratinjau tautan).
- **Media:** teks *alt* wajib diisi dalam 3 bahasa — dipakai juga sebagai keterangan foto. Atur *titik fokus* agar potongan foto tepat. Format jpg/png/webp/avif, maks. 10 MB.
- **Galeri:** foto, keterangan, ukuran tile (normal / lebar / tinggi / besar), urutan, tampil. Tile tanpa foto otomatis disembunyikan; susunan grid dirapikan otomatis tanpa celah.
- **Dokumen Legalitas:** baris tabel legalitas. Isi *Berlaku sampai (tanggal)* bila ada tanggal kedaluwarsa → tampil sesuai bahasa dan **muncul peringatan di dashboard ≤ 60 hari sebelum berakhir**. Lampiran PDF bersifat privat (tidak bisa diunduh publik). Editor tidak bisa menghapus dokumen legal.
- **Pesan Masuk:** pesan dari formulir kontak (hanya bisa dibaca). Notifikasi email dikirim ke email di Pengaturan Situs.
- **Pengguna:** hanya admin. Peran **admin** (semua + kelola pengguna) atau **editor** (konten saja). Login dikunci 15 menit setelah 5 kali gagal.

Perubahan yang dipublikasikan langsung tampil di website (cache dibersihkan otomatis).

### Konten yang masih harus diisi

Elemen berikut **disembunyikan** di website sampai diisi di admin (`pnpm seed` juga mencetak daftarnya):

| Di admin | Isi |
|---|---|
| Pengaturan Situs → Kontak | Telepon, (WhatsApp bila berbeda), email publik, email penerima notifikasi formulir, hari operasional pada *Jam operasional* |
| Beranda → Tentang | *Paragraf sejarah perusahaan* (tahun berdiri, kapasitas olah, visi) — 3 bahasa |
| Beranda → Produk → Produk 01 | Nilai spesifikasi FFA dan M&I |
| Beranda → Produk → Produk 02 | Pengguna / mitra DOBE |
| Media + Beranda → Pengangkutan + Galeri | Foto armada (unggah ke Media, pilih di *Foto armada*, dan di tile galeri "Armada khusus limbah B3") |
| File `.env` (bukan di admin) | Akun SMTP produksi (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, …) |

Teks berikut **ditulis saat pembangunan** (tidak ada di `content/site-content.json`) dan sebaiknya ditinjau: judul SEO, pesan sukses/gagal/validasi formulir, label tombol WhatsApp, label aksesibilitas (*Tutup menu*, *Langsung ke konten*) — lihat [`src/seed/extras.ts`](src/seed/extras.ts); semuanya bisa diubah di admin.

---

## Fitur teknis

- **i18n:** `/{id|en|zh}`; `/` dialihkan sesuai `Accept-Language`. Ganti bahasa mempertahankan anchor (`#kepatuhan`, `#kontak`, …). `hreflang`, `sitemap.xml`, `robots.txt`, metadata & gambar OG per bahasa, JSON-LD `Organization`.
- **Formulir kontak:** server action → validasi zod → simpan ke *Pesan Masuk* → email (Nodemailer, Reply-To pengirim). Anti-spam: honeypot + rate limit per IP (default 5 / 10 menit, di memori — cukup untuk satu server) + Cloudflare Turnstile opsional (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`).
- **Keamanan:** CSP dengan nonce per request untuk halaman publik, X-Frame-Options SAMEORIGIN, nosniff, Referrer-Policy, Permissions-Policy, HSTS (produksi). `PAYLOAD_SECRET` ≥ 32 karakter wajib di produksi; cookie login `secure` di produksi; CSRF/CORS hanya domain sendiri.
- **Analitik:** Plausible (tanpa cookie → tanpa banner), aktif bila `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` diisi.
- **Font:** Fraunces (dengan optical size) + IBM Plex Sans via `next/font`. Halaman 中文 memakai font CJK bawaan sistem (PingFang SC / Microsoft YaHei / Noto CJK) — lihat [`docs/plan.md`](docs/plan.md#keputusan-selama-pengerjaan).
- **Kualitas (terakhir diukur 1 Okt 2026, build produksi lokal):** Lighthouse mobile (median 5 run) Performance /id 93 · /en 93 · /zh 93; Accessibility, Best Practices, SEO 100. Audit axe WCAG 2.2 AA tanpa pelanggaran.

### Struktur

```
src/
  app/(frontend)/[locale]/   halaman one-page /id /en /zh
  app/(frontend)/next/       rute pratinjau draf (live preview, khusus admin)
  app/(payload)/             admin & API Payload
  app/global-not-found.tsx   halaman 404, sitemap.ts, robots.ts
  collections/ globals/      model konten Payload (label Bahasa Indonesia)
  components/sections/       bagian halaman (Hero, Tentang, …, Kontak)
  components/site/           header, pengalih bahasa, footer, dokumen per locale
  components/admin/          logo, menu "Halaman", dashboard & peringatan dokumen
  lib/                       data CMS + cache, SEO, CSP, formulir, galeri, tanggal
  seed/                      pnpm seed
  proxy.ts                   redirect bahasa + CSP
tests/unit  tests/e2e        Vitest & Playwright
content/ assets/             sumber seed (dari paket brief)
```

---

## Deploy (M7 — belum dikerjakan)

Sesuai keputusan pemilik, deploy ditunda sampai domain & hosting ditentukan. Brief menyiapkan dua opsi:

1. **VPS (disarankan)** — Jakarta/Singapura; `docker compose` berisi app (image dari [`Dockerfile`](Dockerfile)), PostgreSQL, dan Caddy (HTTPS otomatis); volume media & database; backup harian Postgres + media, rotasi 14 hari.
2. **Vercel + Postgres terkelola (Neon/Supabase) + penyimpanan S3-compatible** (adapter S3 sudah siap lewat env `S3_*`; rate limit formulir perlu dipindah ke database).

Sebelum produksi:

- Ganti skema database development (*push*) ke **migrasi Payload**: `pnpm payload migrate:create`, lalu jalankan `pnpm payload migrate` di server.
- Isi `.env` produksi (`NEXT_PUBLIC_SERVER_URL` = domain, `PAYLOAD_SECRET` baru, SMTP, akun admin dengan password ≥ 12 karakter).
