'use client'

import { useRouter } from 'next/navigation'

import { localeLabels, locales, type Locale } from '@/i18n/config'

import { SECTION_IDS } from './nav'

/**
 * Anchor yang dibawa ke bahasa lain: bagian yang sedang dibaca (bagian terakhir yang atasnya melewati
 * 30% tinggi layar). Di posisi paling atas halaman — tempat pengalih bahasa berada — dipakai anchor
 * di URL (hasil klik menu/tautan), mis. /id#kontak → /en#kontak.
 */
function currentAnchor(): string {
  let current = ''
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.3) current = id
  }
  if (!current || current === 'top') return window.location.hash
  return `#${current}`
}

/** Pill ID · EN · 中文. Ganti bahasa tetap membuka bagian yang sama (anchor dipertahankan). */
export function LanguageSwitcher({ current, label }: { current: Locale; label?: string | null }) {
  const router = useRouter()
  const go = (locale: Locale) => {
    if (locale === current) return
    router.push(`/${locale}${window.location.search}${currentAnchor()}`)
  }

  return (
    <div
      role="group"
      aria-label={label ?? undefined}
      className="border-forest-600 flex gap-px rounded-full border p-0.5 xl:gap-0.5 xl:p-[3px]"
    >
      {locales.map((locale) => {
        const active = locale === current
        return (
          <button
            key={locale}
            type="button"
            lang={localeLabels[locale].htmlLang}
            title={localeLabels[locale].full}
            aria-pressed={active}
            onClick={() => go(locale)}
            className={`h-10 min-w-11 cursor-pointer rounded-full border-0 px-2 text-xs transition-colors duration-150 xl:min-w-12 xl:px-3.5 xl:text-[13px] xl:tracking-[0.04em] ${
              active ? 'bg-leaf text-forest-900 font-semibold' : 'text-ivory hover:bg-forest-700 bg-transparent font-medium'
            }`}
          >
            {localeLabels[locale].short}
          </button>
        )
      })}
    </div>
  )
}
