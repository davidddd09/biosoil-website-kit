import { APIError, type CollectionConfig } from 'payload'

import { isAdmin, isAdminField, isAdminOrSelf } from '@/access'

export const PASSWORD_MIN_LENGTH = 12

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Pengguna', plural: 'Pengguna' },
  admin: {
    group: 'Akses',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    description: 'Akun yang bisa masuk ke panel admin. Admin: semua akses + kelola pengguna. Editor: ubah konten saja.',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data, context }) => {
        // Seed boleh melewati aturan ini hanya di development (lihat src/seed/run.ts).
        if (context.skipPasswordPolicy) return data
        const password = (data as { password?: unknown } | undefined)?.password
        if (typeof password === 'string' && password.length < PASSWORD_MIN_LENGTH) {
          throw new APIError(`Password minimal ${PASSWORD_MIN_LENGTH} karakter.`, 400, undefined, true)
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nama',
      admin: { description: 'Nama staf pemilik akun (hanya tampil di admin).' },
    },
    {
      name: 'role',
      type: 'select',
      label: 'Peran',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      options: [
        { label: 'Admin — semua akses & kelola pengguna', value: 'admin' },
        { label: 'Editor — ubah konten saja', value: 'editor' },
      ],
      access: {
        create: isAdminField,
        update: isAdminField,
      },
      admin: { description: 'Hanya admin yang dapat mengubah peran.' },
    },
  ],
}
