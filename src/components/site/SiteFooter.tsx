import Image from 'next/image'

import { asMedia, has } from '@/lib/cms'
import { telUrl } from '@/lib/format'
import type { Homepage, SiteSetting } from '@/payload-types'

import { navItems } from './nav'

const heading = 'text-leaf text-[11px] font-semibold tracking-[0.16em] uppercase xl:text-xs'
const link = 'text-on-dark hover:text-leaf no-underline transition-colors duration-150'

/** Footer 4 kolom: merek (2fr) · navigasi · kontak · sertifikasi. Mobile: merek, lalu navigasi + sertifikasi. */
export function SiteFooter({ settings, contact }: { settings: SiteSetting; contact: Homepage['kontak'] }) {
  const footer = settings.footer
  const logo = asMedia(settings.logoTerang)
  const items = navItems(settings.navigasi)
  const certs = (footer?.sertifikasi ?? []).filter((c) => has(c.teks))
  const brandAlt = `${settings.namaMerek ?? 'BIOSOIL'} — ${settings.namaPerusahaan ?? ''}`.trim()

  return (
    <footer data-surface="dark" className="bg-forest-950 text-on-dark">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-9 px-5 pt-14 pb-8 md:px-12 xl:gap-16 xl:px-24 xl:pt-[88px] xl:pb-10">
        <div className="grid gap-9 md:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-1 xl:gap-5">
            <Image
              src={logo?.url ?? '/brand/logo-light.png'}
              alt={brandAlt}
              width={logo?.width ?? 1487}
              height={logo?.height ?? 517}
              sizes="280px"
              className="h-[72px] w-auto self-start xl:h-24"
            />
            {has(footer?.tagline) && (
              <p className="text-leaf m-0 text-xs font-semibold tracking-[0.16em] uppercase xl:text-[13px]">{footer.tagline}</p>
            )}
            {has(footer?.deskripsi) && (
              <p className="m-0 max-w-[440px] text-sm leading-[1.7] xl:text-[15px]">{footer.deskripsi}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-7 md:col-span-2 md:grid-cols-3 lg:contents">
            {items.length > 0 && (
              <nav aria-label={footer?.judulNavigasi ?? undefined} className="flex flex-col gap-2.5 text-sm xl:gap-3.5 xl:text-[15px]">
                {has(footer?.judulNavigasi) && <p className={`m-0 ${heading}`}>{footer.judulNavigasi}</p>}
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0 xl:gap-3.5">
                  {items.map((item) => (
                    <li key={item.href}>
                      <a href={item.href} className={link}>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <div className="hidden flex-col gap-2.5 text-sm md:flex xl:gap-3.5 xl:text-[15px]">
              {has(footer?.judulKontak) && <p className={`m-0 ${heading}`}>{footer.judulKontak}</p>}
              {has(settings.telepon) && (
                <a href={telUrl(settings.telepon)} className={link}>
                  {settings.telepon}
                </a>
              )}
              {has(settings.email) && (
                <a href={`mailto:${settings.email}`} className={link}>
                  {settings.email}
                </a>
              )}
              {has(settings.mapsKantor) && (
                <a href={settings.mapsKantor} target="_blank" rel="noopener noreferrer" className={link}>
                  {contact?.labelKantor} — Google Maps
                </a>
              )}
              {has(settings.mapsPabrik) && (
                <a href={settings.mapsPabrik} target="_blank" rel="noopener noreferrer" className={link}>
                  {contact?.labelPabrik} — Google Maps
                </a>
              )}
            </div>

            {certs.length > 0 && (
              <div className="flex flex-col gap-2.5 text-sm xl:gap-3.5 xl:text-[15px]">
                {has(footer?.judulSertifikasi) && <p className={`m-0 ${heading}`}>{footer.judulSertifikasi}</p>}
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0 xl:gap-3.5">
                  {certs.map((c) => (
                    <li key={c.id}>{c.teks}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="border-forest-700 text-on-dark-3 flex flex-col gap-1.5 border-t pt-5 text-xs md:flex-row md:items-center md:justify-between xl:pt-7 xl:text-[13px]">
          {has(footer?.hakCipta) && <span>{footer.hakCipta}</span>}
          {has(footer?.lokasi) && <span>{footer.lokasi}</span>}
        </div>
      </div>
    </footer>
  )
}
