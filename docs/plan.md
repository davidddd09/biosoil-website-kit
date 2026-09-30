# Rencana kerja — Website BIOSOIL + Panel Admin

Disetujui: 30 Sept 2026. Spesifikasi lengkap ada di `PROMPT.md` (brief) dan `DESIGN.md` (token & komponen). Dokumen ini hanya mencatat keputusan, jawaban pemilik, dan milestone.

## Tujuan & kriteria selesai

- Website company profile one-page 3 bahasa (id default, en, zh) untuk PT Biomass Soil Industry (BIOSOIL), pembaca: refinery sawit (pemasok SBE) dan pembeli SBEO domestik/ekspor.
- Panel admin Payload agar staf non-teknis bisa mengubah semua teks, foto, galeri, tabel legalitas, kontak, dan membaca pesan.
- Selesai bila: tampilan setepat mungkin dengan mockup 1440/390 px, semua teks dari CMS, formulir tersimpan + email terkirim, Lighthouse mobile ≥ 90 (4 kategori), `pnpm build` lulus, smoke test Playwright lulus.

## Jawaban pemilik (30 Sept 2026)

| Topik | Jawaban |
|---|---|
| Domain & hosting | Lokal dulu. Opsi deploy (VPS / Vercel) ditanyakan lagi sebelum M7. |
| Akun awal | 1 admin, dari env `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (nilai ada di `.env` lokal, tidak di-commit). Password lokal lebih pendek dari 12 karakter → hanya diizinkan di development; di produksi seed menolak password < 12 karakter. |
| NPWP | Boleh tampil publik. |
| Analitik | Plausible (tanpa cookie → tanpa banner). Aktif hanya bila env `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` diisi. |
| Bata di pita DOBE | Benar dibuat dari campuran DOBE — teks pita tetap. |
| Konten kosong | Telepon/WA, email, hari operasional, `about_p2`, spesifikasi SBEO (FFA, M&I), pengguna/mitra DOBE, foto armada: belum ada → seed kosong, elemen disembunyikan di frontend. |
| Asumsi teknis | Semua disetujui tanpa perubahan (lihat di bawah). |

## Keputusan teknis

- Payload **3.90.2** (latest stabil; 4.0 masih canary) + Next **16.3.x** (syarat peer `@payloadcms/next`), App Router, TypeScript, pnpm (via corepack), Node 24 LTS.
- PostgreSQL via `@payloadcms/db-postgres`. Media lokal (volume Docker), adapter S3 opsional lewat env.
- Tailwind CSS v4, token DESIGN.md di `@theme`. Font via `next/font/google`; Noto SC hanya dipakai pada locale `zh` (`preload: false`).
- Admin UI Bahasa Indonesia (`@payloadcms/translations` punya `id`).
- Dev lokal: Postgres + Mailpit di Docker, Next di host. `docker-compose.prod.yml` untuk image produksi.
- Header/nav/footer/label formulir disimpan di Pengaturan Situs & tab Beranda (tidak ada teks hardcode kecuali fallback).
- Tabel legalitas: nama grup & peran di tab Kepatuhan (Beranda); baris dari koleksi `legal-documents`. Lampiran PDF di koleksi upload terpisah `legal-files` yang hanya bisa dibaca user login.
- Nomor dokumen **tidak** dilokalisasi (sesuai brief) → "1547 Tahun 2025" tampil sama di 3 bahasa.
- Masa berlaku: ISCC diisi tanggal 2027-06-02 dan diformat per locale; dokumen lain memakai teks `berlakuTeks`.
- Rate limit formulir: in-memory per IP (1 instance VPS). Bila Vercel dipilih → pindah ke tabel Postgres.
- `design-system/biosoil/MASTER.md` dibuat dari DESIGN.md (DESIGN.md menang bila bertentangan) dan ditinjau pemilik sebelum M3.

## Milestone

| | Isi | Selesai bila |
|---|---|---|
| M1 | Scaffold Next + Payload + Postgres, Tailwind + token + font, Dockerfile, `.env.example`, MASTER.md | `/admin` bisa login lokal, `pnpm build` lulus |
| M2 | Collections & globals (label/deskripsi Indonesia), role, lokalisasi, `pnpm seed` idempoten + upload media + daftar placeholder | Seed 2× tanpa duplikat, 3 bahasa terlihat di admin |
| ⏸ | Pemilik meninjau `design-system/biosoil/MASTER.md` | |
| M3 | Semua bagian 3 bahasa (desktop, tablet, mobile), language switcher + anchor, `next/image`, revalidate | Screenshot vs mockup, ganti bahasa mempertahankan anchor |
| M4 | Formulir: server action + zod + honeypot + rate limit + Turnstile opsional + email + pesan 3 bahasa; tombol WhatsApp | Pesan tersimpan & email masuk Mailpit |
| M5 | Nav admin & branding, live preview desktop/mobile, drafts, peringatan dokumen ≤ 60 hari, keamanan login | Uji Playwright admin lulus |
| M6 | Metadata, hreflang, sitemap, robots, JSON-LD, OG, header keamanan, a11y, Plausible | Lighthouse mobile ≥ 90 ×4 |
| ⏸ | Pemilik mengonfirmasi opsi deploy | |
| M7 | Deploy (VPS compose + Caddy + backup harian rotasi 14 hari, atau Vercel), README, laporan akhir | |

Commit git per milestone. Di luar dua jeda (⏸), laporan di akhir tiap milestone lalu lanjut.
