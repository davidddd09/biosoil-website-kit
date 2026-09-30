import type { ReactNode } from 'react'

/** Lebar konten 1248 px di desktop (1440 − 2×96), padding 48 di tablet, 20 di mobile. */
export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-5 md:px-12 xl:px-24 ${className}`}>{children}</div>
}

/** Jarak vertikal bagian: 72 (mobile) · 96 (tablet) · 128 (desktop). */
export const sectionY = 'py-[72px] md:py-24 xl:py-32'

export const h2 =
  'font-display m-0 text-[32px] leading-[1.15] font-normal tracking-[-0.01em] text-balance md:text-[40px] xl:text-[52px] xl:leading-[1.12] xl:tracking-[-0.015em]'

export const lead = 'm-0 text-base leading-[1.7] xl:text-lg xl:leading-[1.75]'

/** Format label bagian: "01 —— Label" (tanpa nomor untuk Kemitraan). */
export function SectionLabel({
  number,
  children,
  tone = 'light',
}: {
  number?: string
  children: ReactNode
  tone?: 'light' | 'dark'
}) {
  const color = tone === 'dark' ? 'text-leaf' : 'text-brand'
  const line = tone === 'dark' ? 'bg-leaf' : 'bg-brand'
  return (
    <p
      className={`m-0 flex items-center gap-3 text-[11px] font-semibold tracking-[0.16em] uppercase xl:gap-4 xl:text-[13px] ${color}`}
    >
      {number && <span>{number}</span>}
      <span aria-hidden="true" className={`h-px w-8 shrink-0 xl:w-12 ${line}`} />
      <span>{children}</span>
    </p>
  )
}

/** Label kecil tanpa nomor dengan garis di kiri (eyebrow hero, pita DOBE). */
export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`text-leaf m-0 flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase xl:gap-3.5 xl:text-[13px] xl:tracking-[0.16em] ${className}`}
    >
      <span aria-hidden="true" className="bg-leaf h-px w-6 shrink-0 xl:w-10" />
      <span>{children}</span>
    </p>
  )
}
