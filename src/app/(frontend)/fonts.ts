import { Fraunces, IBM_Plex_Sans, Noto_Sans_SC, Noto_Serif_SC } from 'next/font/google'

export const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-fraunces',
})

export const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-plex',
})

// CJK: tanpa preload. @font-face-nya hanya diunduh bila karakter Tionghoa benar-benar dirender (locale zh).
export const notoSerifSC = Noto_Serif_SC({
  weight: ['400', '500'],
  display: 'swap',
  preload: false,
  variable: '--font-noto-serif-sc',
})

export const notoSansSC = Noto_Sans_SC({
  weight: ['400', '500', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-noto-sans-sc',
})
