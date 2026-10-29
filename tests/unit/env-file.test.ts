import { describe, expect, it } from 'vitest'

import { isValidEmail, readEnvValue, setEnvValues } from '../../scripts/env-file'

const example = `# Komentar
DATABASE_URL=postgres://biosoil:biosoil@localhost:5433/biosoil
PAYLOAD_SECRET=
SMTP_HOST=
SEED_ADMIN_EMAIL=
`

describe('readEnvValue', () => {
  it('membaca nilai, kosong bila tidak diisi atau tidak ada', () => {
    expect(readEnvValue(example, 'DATABASE_URL')).toBe('postgres://biosoil:biosoil@localhost:5433/biosoil')
    expect(readEnvValue(example, 'PAYLOAD_SECRET')).toBe('')
    expect(readEnvValue(example, 'TIDAK_ADA')).toBe('')
  })

  it('mengabaikan baris komentar dengan nama yang sama', () => {
    expect(readEnvValue('# PAYLOAD_SECRET=lama\nPAYLOAD_SECRET=baru\n', 'PAYLOAD_SECRET')).toBe('baru')
  })
})

describe('setEnvValues', () => {
  it('mengganti baris yang ada tanpa mengubah urutan & komentar', () => {
    const out = setEnvValues(example, { PAYLOAD_SECRET: 'abc', SMTP_HOST: '127.0.0.1' })
    expect(out).toBe(example.replace('PAYLOAD_SECRET=', 'PAYLOAD_SECRET=abc').replace('SMTP_HOST=', 'SMTP_HOST=127.0.0.1'))
  })

  it('menambahkan kunci baru di akhir', () => {
    const out = setEnvValues('A=1\n', { B: '2' })
    expect(out).toBe('A=1\nB=2\n')
  })

  it('nilai dengan karakter $ atau = tetap utuh', () => {
    const out = setEnvValues('SEED_ADMIN_PASSWORD=\n', { SEED_ADMIN_PASSWORD: 'p$a=ss word' })
    expect(readEnvValue(out, 'SEED_ADMIN_PASSWORD')).toBe('p$a=ss word')
  })
})

describe('isValidEmail', () => {
  it('menerima email biasa dan menolak yang salah', () => {
    expect(isValidEmail('teman@contoh.co.id')).toBe(true)
    expect(isValidEmail('bukan-email')).toBe(false)
    expect(isValidEmail('a@b')).toBe(false)
    expect(isValidEmail('')).toBe(false)
  })
})
