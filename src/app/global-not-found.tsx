import type { Metadata } from 'next'
import Link from 'next/link'

import { fraunces, plexSans } from './(frontend)/fonts'
import './(frontend)/globals.css'

export const metadata: Metadata = {
  title: '404 — BIOSOIL',
  robots: { index: false },
}

// Halaman 404 untuk URL yang tidak cocok dengan rute mana pun (teks cadangan 3 bahasa, di luar CMS).
export default function GlobalNotFound() {
  return (
    <html lang="id" className={`${fraunces.variable} ${plexSans.variable}`}>
      <body data-surface="dark" className="bg-forest-900 text-ivory">
        <main className="mx-auto flex min-h-dvh max-w-[720px] flex-col justify-center gap-6 px-5 py-16">
          <p className="text-leaf m-0 text-[13px] font-semibold tracking-[0.16em] uppercase">404</p>
          <h1 className="font-display m-0 text-[40px] leading-[1.08] font-normal md:text-[52px]">
            Halaman tidak ditemukan.
          </h1>
          <p className="text-on-dark m-0 text-base leading-[1.7]">
            Page not found · 页面未找到
          </p>
          <nav aria-label="Pilih bahasa / Choose language" className="flex flex-wrap gap-3 pt-2">
            <Link href="/id" className="bg-leaf text-forest-900 hover:bg-leaf-hover rounded-[4px] px-6 py-3.5 font-semibold no-underline">
              Beranda
            </Link>
            <Link href="/en" lang="en" className="text-ivory hover:border-ivory rounded-[4px] border border-[#6FA08F] px-6 py-3.5 font-semibold no-underline">
              Home
            </Link>
            <Link href="/zh" lang="zh-Hans" className="text-ivory hover:border-ivory rounded-[4px] border border-[#6FA08F] px-6 py-3.5 font-semibold no-underline">
              首页
            </Link>
          </nav>
        </main>
      </body>
    </html>
  )
}
