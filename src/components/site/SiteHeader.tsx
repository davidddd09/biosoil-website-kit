import Image from 'next/image'

import { asMedia } from '@/lib/cms'
import type { Locale } from '@/i18n/config'
import type { SiteSetting } from '@/payload-types'

import { LanguageSwitcher } from './LanguageSwitcher'
import { MobileNav } from './MobileNav'
import { navItems } from './nav'

/** Header transparan di atas hero hijau: tinggi 68 (mobile) / 96 (desktop), border bawah forest-600. */
export function SiteHeader({ settings, locale }: { settings: SiteSetting; locale: Locale }) {
  const nav = settings.navigasi
  const items = navItems(nav)
  const logo = asMedia(settings.logoRingkas)
  const brandAlt = `${settings.namaMerek ?? 'BIOSOIL'} — ${settings.namaPerusahaan ?? ''}`.trim()

  return (
    <header data-surface="dark" className="border-forest-600 absolute inset-x-0 top-0 z-30 border-b">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between pr-3 pl-5 md:h-20 md:px-12 xl:h-24 xl:px-24">
        <a href="#top" className="flex items-center">
          <Image
            src={logo?.url ?? '/brand/logo-light-compact.png'}
            alt={brandAlt}
            width={logo?.width ?? 1467}
            height={logo?.height ?? 504}
            priority
            sizes="160px"
            className="h-[38px] w-auto xl:h-[50px]"
          />
        </a>

        <nav aria-label={nav?.labelNavigasi ?? undefined} className="hidden xl:block">
          <ul className="m-0 flex list-none gap-10 p-0 text-[15px] font-medium">
            {items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="hover:text-leaf py-3 text-[#D6E4DE] no-underline transition-colors duration-150"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 md:gap-3 xl:gap-5">
          <LanguageSwitcher current={locale} label={nav?.labelBahasa} />
          {nav?.ctaKontak && (
            <a
              href="#kontak"
              className="border-leaf text-leaf hover:bg-leaf hover:text-forest-900 hidden h-[46px] items-center rounded-[4px] border px-[22px] text-sm font-semibold tracking-[0.03em] no-underline transition-colors duration-150 md:flex"
            >
              {nav.ctaKontak}
            </a>
          )}
          <MobileNav
            items={items}
            cta={nav?.ctaKontak}
            openLabel={nav?.bukaMenu}
            closeLabel={nav?.tutupMenu}
            navLabel={nav?.labelNavigasi}
          />
        </div>
      </div>
    </header>
  )
}
