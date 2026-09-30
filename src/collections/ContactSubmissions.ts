import type { CollectionConfig } from 'payload'

import { authenticated, isAdmin, nobody } from '@/access'
import { locales } from '@/i18n/config'

export const CONTACT_ROLES = ['refinery', 'buyer', 'other'] as const
export type ContactRole = (typeof CONTACT_ROLES)[number]

/** Pesan dari formulir kontak. Dibuat hanya oleh server action (overrideAccess), tidak dari admin. */
export const ContactSubmissions: CollectionConfig = {
  slug: 'contact-submissions',
  labels: { singular: 'Pesan Masuk', plural: 'Pesan Masuk' },
  admin: {
    group: 'Konten',
    useAsTitle: 'nama',
    defaultColumns: ['nama', 'perusahaan', 'email', 'peran', 'createdAt'],
    listSearchableFields: ['nama', 'perusahaan', 'email'],
    description: 'Pesan dari formulir "Kirim pesan" di bagian 07 Kontak. Hanya bisa dibaca; tidak bisa dibuat dari admin.',
  },
  defaultSort: '-createdAt',
  access: {
    create: nobody,
    read: authenticated,
    update: nobody,
    delete: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'nama', type: 'text', label: 'Nama', required: true, admin: { width: '50%' } },
        { name: 'perusahaan', type: 'text', label: 'Perusahaan', admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email', label: 'Email', required: true, admin: { width: '50%' } },
        {
          name: 'peran',
          type: 'select',
          label: 'Pengirim adalah',
          required: true,
          options: [
            { label: 'Refinery / pemasok SBE', value: 'refinery' },
            { label: 'Pembeli SBEO', value: 'buyer' },
            { label: 'Lainnya', value: 'other' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'pesan', type: 'textarea', label: 'Pesan', required: true, admin: { rows: 8 } },
    {
      type: 'row',
      fields: [
        {
          name: 'locale',
          type: 'select',
          label: 'Bahasa halaman',
          options: locales.map((code) => ({ label: code.toUpperCase(), value: code })),
          admin: { width: '50%' },
        },
        {
          name: 'emailTerkirim',
          type: 'checkbox',
          label: 'Notifikasi email terkirim',
          admin: { width: '50%', readOnly: true },
        },
      ],
    },
  ],
}
