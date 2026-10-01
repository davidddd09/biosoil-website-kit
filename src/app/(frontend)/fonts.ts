import { Fraunces, IBM_Plex_Sans } from 'next/font/google'

// Fraunces dengan sumbu optical size (opsz) agar judul besar tampil seperti mockup.
export const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-fraunces',
})

// Italic hanya untuk kata aksen di judul hero → tidak di-preload agar tidak bersaing dengan sumber kritis.
export const frauncesItalic = Fraunces({
  subsets: ['latin'],
  style: ['italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--font-fraunces-italic',
})

export const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-plex',
})
