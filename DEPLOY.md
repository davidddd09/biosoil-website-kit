# Panduan Deploy ke VPS — Website BIOSOIL

Panduan ini membawa website + panel admin online di VPS sendiri, dengan HTTPS otomatis dan backup harian.

```
Internet ──► Caddy (HTTPS, port 80/443) ──► app: Next.js + Payload (website & /admin) ──► PostgreSQL
                                              └─ volume: foto Media & lampiran PDF legal
```

Semua berjalan di Docker dari satu file: [`docker-compose.prod.yml`](docker-compose.prod.yml). Pengaturan disimpan di satu file `.env` di server.

---

## 1. Yang perlu disiapkan

| | Keterangan |
|---|---|
| **VPS** | Ubuntu 24.04 LTS, region Jakarta atau Singapura. Minimal **2 vCPU, 2 GB RAM** (disarankan 4 GB), disk 30 GB. Contoh penyedia: Biznet Gio, IDCloudHost, DigitalOcean (SGP), Vultr (SGP). |
| **Domain** | Mis. `biosoil.co.id`, dengan akses ke pengaturan DNS-nya. |
| **Akses repo** | Repo GitHub ini privat → pemilik repo menambahkan Anda sebagai *collaborator*. |
| **SMTP** (bisa menyusul) | Akun email untuk mengirim notifikasi formulir kontak (host, port, user, password). |

## 2. Arahkan domain ke VPS

Di pengaturan DNS domain, buat dua record **A** ke IP publik VPS:

| Tipe | Nama | Nilai |
|---|---|---|
| A | `@` | `IP-VPS` |
| A | `www` | `IP-VPS` |

Cek (bisa butuh beberapa menit sampai beberapa jam): `dig +short biosoil.co.id` harus menampilkan IP VPS.

## 3. Siapkan server

Login ke VPS (`ssh root@IP-VPS`), lalu:

```bash
apt update && apt upgrade -y
curl -fsSL https://get.docker.com | sh                 # Docker + Docker Compose
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# Bila RAM < 4 GB: tambah swap 2 GB agar build tidak kehabisan memori
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

## 4. Ambil kode

```bash
git clone https://github.com/davidddd09/biosoil-website-kit.git /opt/biosoil
cd /opt/biosoil
```

Repo privat: saat diminta password, gunakan **Personal Access Token** GitHub (Settings → Developer settings → Personal access tokens, izin *Contents: read*), bukan password akun.

## 5. Isi pengaturan `.env`

```bash
cp deploy/env.production.example .env
openssl rand -hex 24      # salin hasilnya → POSTGRES_PASSWORD
openssl rand -hex 32      # salin hasilnya → PAYLOAD_SECRET
nano .env
chmod 600 .env
```

Wajib diisi: `DOMAIN` (tanpa `https://`), `ACME_EMAIL`, `POSTGRES_PASSWORD`, `PAYLOAD_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` (min. 12 karakter). SMTP boleh menyusul. Penjelasan setiap baris ada di dalam file.

> `.env` berisi rahasia — jangan pernah di-commit atau dikirim lewat chat.

## 6. Build & jalankan

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Build pertama ±5–10 menit. Saat `app` start, struktur database dibuat otomatis (migrasi). Cek status — semua harus `running`/`healthy`:

```bash
docker compose -f docker-compose.prod.yml ps
```

## 7. Isi database (sekali saja)

```bash
docker compose -f docker-compose.prod.yml run --rm tools
```

Ini mengunggah foto, mengisi semua teks 3 bahasa, dokumen legalitas, galeri, dan membuat akun admin dari `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. Di akhir dicetak daftar konten yang masih harus diisi. Aman dijalankan ulang (tidak membuat duplikat, tidak menimpa perubahan dari admin).

Setelah berhasil, **hapus nilai `SEED_ADMIN_PASSWORD`** dari `.env` (hanya dipakai sekali).

## 8. Cek hasilnya

- `https://DOMAIN` → website (dialihkan ke `/id`, `/en`, atau `/zh`). Gembok HTTPS muncul otomatis.
- `https://DOMAIN/admin` → login dengan `SEED_ADMIN_EMAIL` + password tadi.
- Di admin: isi **Pengaturan Situs → Kontak** (telepon, email, email penerima notifikasi), lalu buat akun **editor** untuk staf di menu **Pengguna**.
- Kirim pesan uji lewat formulir Kontak → harus muncul di **Pesan Masuk** (dan terkirim ke email bila SMTP sudah diisi).

## 9. Backup harian (wajib)

```bash
./deploy/backup.sh                        # uji sekali → file baru di ./backups
crontab -e                                # tambahkan baris berikut:
0 2 * * * cd /opt/biosoil && ./deploy/backup.sh >> backups/backup.log 2>&1
```

Setiap hari pukul 02.00: dump database + arsip foto/lampiran ke `./backups`, backup > 14 hari dihapus otomatis. **Disarankan** menyalin folder `backups/` secara berkala ke tempat lain (mis. Google Drive/S3 dengan `rclone`) — backup di server yang sama tidak melindungi bila server rusak.

**Memulihkan** (menimpa data sekarang, diminta konfirmasi):

```bash
./deploy/restore.sh                      # daftar backup
./deploy/restore.sh 20261029-020000      # pulihkan backup tertentu
```

## 10. Memperbarui website

Bila ada perubahan kode baru di GitHub:

```bash
cd /opt/biosoil
./deploy/backup.sh                                     # backup dulu
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

Perubahan struktur konten (koleksi/global Payload) ikut dalam bentuk file migrasi di `src/migrations/` dan dijalankan otomatis saat `app` start. Konten yang diubah lewat admin **tidak** hilang saat update.

Mengubah `DOMAIN`, `NEXT_PUBLIC_PLAUSIBLE_*`, atau `NEXT_PUBLIC_TURNSTILE_SITE_KEY` di `.env` juga perlu perintah `up -d --build` di atas (nilai itu ditanam saat build).

## 11. Perintah berguna

```bash
docker compose -f docker-compose.prod.yml ps                 # status
docker compose -f docker-compose.prod.yml logs -f app        # log website/admin
docker compose -f docker-compose.prod.yml logs -f caddy      # log HTTPS
docker compose -f docker-compose.prod.yml restart app        # restart website
```

## 12. Bila ada masalah

| Gejala | Penyebab & solusi |
|---|---|
| HTTPS tidak muncul / "connection refused" | DNS belum mengarah ke VPS, atau port 80/443 tertutup. Cek `dig +short DOMAIN` dan `logs caddy`. |
| Build berhenti / "Killed" | RAM kurang → tambah swap (langkah 3). |
| `/admin` error 500 "missing secret key" | `PAYLOAD_SECRET` kosong di `.env` → isi, lalu `up -d`. |
| Login admin kembali ke halaman login | `DOMAIN` di `.env` berbeda dengan alamat yang dibuka (mis. dibuka lewat `www.` atau IP). Buka lewat `https://DOMAIN`. |
| Seed: "SEED_ADMIN_PASSWORD minimal 12 karakter" | Ganti password di `.env` dengan yang lebih panjang. |
| `app` tidak *healthy* | `logs app` — biasanya `.env` belum lengkap atau database belum siap (tunggu 1 menit). |
| Email notifikasi tidak terkirim | Isi `SMTP_*` di `.env`, lalu `up -d`. Pesan tetap tersimpan di admin → Pesan Masuk. |

## Keamanan

- Login SSH memakai SSH key; matikan login password (`PasswordAuthentication no` di `/etc/ssh/sshd_config`).
- Aktifkan update keamanan otomatis: `apt install unattended-upgrades`.
- Admin website: password minimal 12 karakter, login terkunci 15 menit setelah 5 kali gagal, cookie login hanya lewat HTTPS.
- Database tidak dibuka ke internet (hanya bisa diakses container `app`).
