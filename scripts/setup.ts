/**
 * `pnpm run setup` — persiapan development lokal sekali jalan:
 *   1. buat `.env` dari `.env.example` (secret acak, email lokal ke Mailpit)
 *   2. tanyakan email & password akun admin pertama
 *   3. nyalakan PostgreSQL + Mailpit (Docker) dan isi database (`pnpm seed`)
 *
 * Aman dijalankan ulang: nilai di `.env` yang sudah terisi tidak diubah, seed tidak membuat duplikat.
 * Opsi: `--env-only` (hanya buat/lengkapi .env). Tanpa terminal interaktif, isi
 * SETUP_ADMIN_EMAIL dan SETUP_ADMIN_PASSWORD sebagai variabel lingkungan.
 *
 * Catatan: panggil dengan `pnpm run setup` — `pnpm setup` adalah perintah bawaan pnpm yang lain.
 */
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import { isValidEmail, readEnvValue, setEnvValues } from './env-file'

const ROOT = path.resolve(import.meta.dirname, '..')
const ENV = path.join(ROOT, '.env')
const EXAMPLE = path.join(ROOT, '.env.example')
const PASSWORD_MIN = 12
const ENV_ONLY = process.argv.includes('--env-only')

const ok = (msg: string) => console.log(`  ✓ ${msg}`)
const step = (msg: string) => console.log(`\n▸ ${msg}`)
const fail = (msg: string): never => {
  console.error(`\n✗ ${msg}\n`)
  process.exit(1)
}

/**
 * Pembaca baris dari terminal (mode raw): mendukung input yang diketik/di-paste lebih dulu,
 * input tersembunyi untuk password, Backspace, dan Ctrl+C / Ctrl+D (batal dengan rapi).
 */
class Prompter {
  private queued: string[] = []
  private current = ''
  private lastWasCR = false
  private waiting: ((line: string) => void) | null = null
  private hidden = false

  constructor() {
    process.stdin.setRawMode(true)
    process.stdin.setEncoding('utf8')
    process.stdin.on('data', this.onData)
    process.stdin.resume()
  }

  private onData = (chunk: string) => {
    for (const ch of chunk) this.feed(ch)
  }

  private feed(ch: string) {
    if (ch === '\u0003' || ch === '\u0004') {
      this.close()
      console.log('\n\nDibatalkan — .env tidak dibuat/diubah.')
      process.exit(130)
    }
    if (ch === '\n' && this.lastWasCR) {
      this.lastWasCR = false
      return
    }
    this.lastWasCR = ch === '\r'
    if (ch === '\r' || ch === '\n') {
      const line = this.current
      this.current = ''
      if (this.waiting) {
        process.stdout.write('\n')
        const resolve = this.waiting
        this.waiting = null
        resolve(line)
      } else {
        this.queued.push(line)
      }
      return
    }
    if (ch === '\u007f' || ch === '\b') {
      if (!this.current) return
      this.current = this.current.slice(0, -1)
      if (this.waiting && !this.hidden) process.stdout.write('\b \b')
      return
    }
    this.current += ch
    if (this.waiting && !this.hidden) process.stdout.write(ch)
  }

  ask(question: string, { hidden = false } = {}): Promise<string> {
    process.stdout.write(question)
    this.hidden = hidden
    const next = this.queued.shift()
    if (next !== undefined) {
      process.stdout.write(`${hidden ? '' : next}\n`)
      return Promise.resolve(next)
    }
    if (!hidden) process.stdout.write(this.current)
    return new Promise((resolve) => {
      this.waiting = resolve
    })
  }

  close() {
    process.stdin.setRawMode(false)
    process.stdin.off('data', this.onData)
    process.stdin.pause()
  }
}

async function askAdmin(): Promise<{ email: string; password: string }> {
  const fromEnv = { email: process.env.SETUP_ADMIN_EMAIL ?? '', password: process.env.SETUP_ADMIN_PASSWORD ?? '' }
  if (fromEnv.email || fromEnv.password || !process.stdin.isTTY) {
    if (!isValidEmail(fromEnv.email)) fail('Isi SETUP_ADMIN_EMAIL dengan email yang valid (atau jalankan di terminal biasa).')
    if (fromEnv.password.length < PASSWORD_MIN) fail(`SETUP_ADMIN_PASSWORD minimal ${PASSWORD_MIN} karakter.`)
    return fromEnv
  }

  console.log('  Akun ini dipakai untuk login di http://localhost:3000/admin.')
  const prompt = new Prompter()
  try {
    let email = ''
    while (!isValidEmail(email)) {
      email = (await prompt.ask('  Email admin: ')).trim()
      if (!isValidEmail(email)) console.log('    Email tidak valid, coba lagi.')
    }
    for (;;) {
      const password = await prompt.ask(`  Password admin (min. ${PASSWORD_MIN} karakter, tidak terlihat saat diketik): `, {
        hidden: true,
      })
      if (password.length < PASSWORD_MIN) {
        console.log(`    Terlalu pendek (${password.length} karakter), coba lagi.`)
        continue
      }
      if ((await prompt.ask('  Ulangi password: ', { hidden: true })) !== password) {
        console.log('    Password tidak sama, coba lagi.')
        continue
      }
      return { email, password }
    }
  } finally {
    prompt.close()
  }
}

function run(command: string, args: string[]) {
  return spawnSync(command, args, { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' })
}

async function main() {
  console.log('BIOSOIL — persiapan development lokal')

  const [major, minor] = process.versions.node.split('.').map(Number)
  if (major! < 20 || (major === 20 && minor! < 9)) fail(`Butuh Node.js 20.9 atau lebih baru (sekarang ${process.versions.node}).`)

  step('File .env')
  // Disusun di memori dan baru ditulis di akhir → membatalkan (Ctrl+C) tidak meninggalkan .env setengah jadi.
  const created = !existsSync(ENV)
  let text = readFileSync(created ? EXAMPLE : ENV, 'utf8')
  ok(created ? '.env baru akan dibuat dari .env.example' : '.env sudah ada — hanya nilai yang kosong yang dilengkapi')

  const updates: Record<string, string> = {}
  if (readEnvValue(text, 'PAYLOAD_SECRET').length < 32) updates.PAYLOAD_SECRET = randomBytes(32).toString('hex')
  if (!readEnvValue(text, 'DATABASE_URL')) updates.DATABASE_URL = 'postgres://biosoil:biosoil@localhost:5433/biosoil'
  if (!readEnvValue(text, 'NEXT_PUBLIC_SERVER_URL')) updates.NEXT_PUBLIC_SERVER_URL = 'http://localhost:3000'
  if (created) {
    // Email lokal ditangkap Mailpit (http://localhost:8025), tidak benar-benar terkirim.
    Object.assign(updates, {
      SMTP_HOST: '127.0.0.1',
      SMTP_PORT: '1025',
      SMTP_SECURE: 'false',
      SMTP_FROM_ADDRESS: 'website@biosoil.local',
      CONTACT_NOTIFY_TO: 'notifikasi@biosoil.local',
    })
  }
  if (updates.PAYLOAD_SECRET) ok('PAYLOAD_SECRET acak dibuat')

  if (!readEnvValue(text, 'SEED_ADMIN_EMAIL') || !readEnvValue(text, 'SEED_ADMIN_PASSWORD')) {
    step('Akun admin pertama')
    const admin = await askAdmin()
    updates.SEED_ADMIN_EMAIL = admin.email
    updates.SEED_ADMIN_PASSWORD = admin.password
  }

  text = setEnvValues(text, updates)
  writeFileSync(ENV, text)
  chmodSync(ENV, 0o600)
  ok('.env disimpan (hanya bisa dibaca akun Anda; tidak ikut ke Git)')

  if (ENV_ONLY) {
    console.log('\nSelesai (--env-only). Lanjutkan dengan: pnpm db:up && pnpm seed && pnpm dev\n')
    return
  }

  step('Database (Docker)')
  if (!existsSync(path.join(ROOT, 'node_modules', 'payload'))) fail('Dependensi belum terpasang. Jalankan dulu: pnpm install')
  const docker = spawnSync('docker', ['info'], { cwd: ROOT, stdio: 'ignore', shell: process.platform === 'win32' })
  if (docker.status !== 0) {
    fail('Docker belum berjalan. Buka aplikasi Docker Desktop, tunggu sampai siap, lalu jalankan lagi: pnpm run setup')
  }
  if (run('docker', ['compose', 'up', '-d', '--wait']).status !== 0) fail('Gagal menyalakan PostgreSQL/Mailpit (docker compose).')
  ok('PostgreSQL (port 5433) & Mailpit (http://localhost:8025) berjalan')

  step('Isi database (pnpm seed)')
  if (run('pnpm', ['seed']).status !== 0) fail('Seed gagal — lihat pesan di atas.')

  const email = readEnvValue(text, 'SEED_ADMIN_EMAIL')
  const site = readEnvValue(text, 'NEXT_PUBLIC_SERVER_URL').replace(/\/$/, '')
  console.log(`
────────────────────────────────────────────────────────────
Siap! Jalankan:  pnpm dev

  Website  ${site}
  Admin    ${site}/admin   (login: ${email} + password yang Anda isi)
  Email    http://localhost:8025   (notifikasi formulir lokal)
`)
}

await main()
