import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

export const TILE_SIZES = ['normal', 'wide', 'tall', 'wide-tall'] as const
export type TileSize = (typeof TILE_SIZES)[number]

const isWide = (ukuran: unknown) => ukuran === 'wide' || ukuran === 'wide-tall'

export const Gallery: CollectionConfig = {
  slug: 'gallery',
  labels: { singular: 'Foto Galeri', plural: 'Galeri' },
  admin: {
    group: 'Konten',
    useAsTitle: 'caption',
    defaultColumns: ['foto', 'caption', 'ukuran', 'urutan', 'tampil'],
    description:
      'Foto di bagian 06 Galeri. Grid desktop 4 kolom (mobile 2 kolom). Foto tanpa gambar atau yang tidak dicentang "Tampil" disembunyikan.',
  },
  defaultSort: 'urutan',
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: 'foto',
      type: 'upload',
      relationTo: 'media',
      label: 'Foto',
      admin: { description: 'Kosongkan bila foto belum ada — tile tidak ditampilkan sampai foto diunggah.' },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Keterangan',
      required: true,
      localized: true,
      admin: { description: 'Teks di pill gelap pojok kiri bawah foto.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ukuran',
          type: 'select',
          label: 'Ukuran tile',
          required: true,
          defaultValue: 'normal',
          options: [
            { label: 'Normal (1 kolom × 1 baris)', value: 'normal' },
            { label: 'Lebar (beberapa kolom × 1 baris)', value: 'wide' },
            { label: 'Tinggi (1 kolom × 2 baris)', value: 'tall' },
            { label: 'Besar (beberapa kolom × 2 baris)', value: 'wide-tall' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'kolom',
          type: 'select',
          label: 'Lebar (jumlah kolom)',
          defaultValue: '2',
          options: [
            { label: '2 kolom', value: '2' },
            { label: '3 kolom', value: '3' },
          ],
          admin: {
            width: '50%',
            condition: (_, siblingData) => isWide(siblingData?.ukuran),
            description: 'Dari 4 kolom di desktop. Di mobile tile lebar selalu 2 kolom.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'fokus',
          type: 'text',
          label: 'Titik fokus (opsional)',
          admin: {
            width: '50%',
            placeholder: '50% 50%',
            description:
              'Posisi potongan foto: "horizontal% vertikal%". Kosongkan untuk memakai titik fokus foto di Media.',
          },
        },
        {
          name: 'urutan',
          type: 'number',
          label: 'Urutan',
          defaultValue: 0,
          admin: { width: '25%', description: 'Angka kecil tampil lebih dulu.' },
        },
        {
          name: 'tampil',
          type: 'checkbox',
          label: 'Tampil',
          defaultValue: true,
          admin: { width: '25%' },
        },
      ],
    },
  ],
}
