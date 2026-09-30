import type { Homepage } from '@/payload-types'

export type ContactFieldError = 'required' | 'email'

export type ContactActionState =
  | { status: 'idle' }
  | { status: 'success' }
  | {
      status: 'error'
      /** `failed` = gagal menyimpan; `rate` = terlalu sering; `invalid` = ada field salah. */
      message: 'failed' | 'rate' | 'invalid'
      fieldErrors?: Partial<Record<'nama' | 'perusahaan' | 'email' | 'pesan', ContactFieldError>>
    }

type Form = NonNullable<NonNullable<Homepage['kontak']>['formulir']>

export type ContactFormLabels = { [K in keyof Omit<Form, 'id'>]-?: string }

export function contactFormLabels(form: Form | undefined): ContactFormLabels {
  const f = form ?? {}
  return {
    judul: f.judul ?? '',
    nama: f.nama ?? '',
    perusahaan: f.perusahaan ?? '',
    email: f.email ?? '',
    peran: f.peran ?? '',
    opsiRefinery: f.opsiRefinery ?? '',
    opsiPembeli: f.opsiPembeli ?? '',
    opsiLainnya: f.opsiLainnya ?? '',
    pesan: f.pesan ?? '',
    kirim: f.kirim ?? '',
    mengirim: f.mengirim ?? f.kirim ?? '',
    sukses: f.sukses ?? '',
    gagal: f.gagal ?? '',
    errorWajib: f.errorWajib ?? '',
    errorEmail: f.errorEmail ?? '',
    errorTerlaluSering: f.errorTerlaluSering ?? '',
  }
}
