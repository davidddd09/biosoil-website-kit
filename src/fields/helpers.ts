import type { ArrayField, Field, GroupField, TextareaField, TextField, UploadField } from 'payload'

/** Teks satu baris, dilokalisasi (id/en/zh). `where` = di mana teks tampil di website. */
export const text = (name: string, label: string, where: string, extra: Partial<TextField> = {}): TextField =>
  ({
    name,
    type: 'text',
    label,
    localized: true,
    ...extra,
    admin: { description: where, ...extra.admin },
  }) as TextField

/** Paragraf, dilokalisasi. */
export const paragraph = (
  name: string,
  label: string,
  where: string,
  extra: Partial<TextareaField> = {},
): TextareaField =>
  ({
    name,
    type: 'textarea',
    label,
    localized: true,
    ...extra,
    admin: { rows: 3, description: where, ...extra.admin },
  }) as TextareaField

/** Foto dari koleksi Media. Keterangan foto memakai teks alt di Media. */
export const photo = (name: string, label: string, where: string, extra: Partial<UploadField> = {}): UploadField =>
  ({
    name,
    type: 'upload',
    relationTo: 'media',
    label,
    ...extra,
    admin: {
      description: `${where} Keterangan foto diambil dari teks alt di Media.`,
      ...extra.admin,
    },
  }) as UploadField

/** Label kecil bagian (format "01 —— Label"). Nomor bagian tetap, diatur oleh tata letak. */
export const sectionLabel = (where: string): TextField =>
  text('label', 'Label bagian', `Label kecil huruf kapital di atas judul ${where}. Nomor bagian diatur otomatis.`)

export const sectionTitle = (where: string): TextareaField =>
  paragraph('judul', 'Judul bagian', `Judul besar ${where}.`, { admin: { rows: 2 } })

/** Pasangan label–nilai (spesifikasi, poin, statistik). Baris tidak dilokalisasi; teksnya dilokalisasi. */
export const labelValueList = (
  name: string,
  label: string,
  where: string,
  opts: { labelTitle?: string; valueTitle?: string; minRows?: number; maxRows?: number } = {},
): ArrayField => ({
  name,
  type: 'array',
  label,
  minRows: opts.minRows,
  maxRows: opts.maxRows,
  labels: { singular: 'Baris', plural: 'Baris' },
  admin: {
    description: `${where} Baris dengan nilai kosong tidak ditampilkan.`,
    initCollapsed: true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        text('label', opts.labelTitle ?? 'Label', '', { admin: { width: '50%', description: undefined } }),
        text('nilai', opts.valueTitle ?? 'Nilai', '', { admin: { width: '50%', description: undefined } }),
      ],
    },
  ],
})

export const group = (name: string, label: string, fields: Field[], description?: string): GroupField => ({
  name,
  type: 'group',
  label,
  admin: description ? { description } : undefined,
  fields,
})
