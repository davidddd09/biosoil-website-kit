'use client'

import { Link, NavGroup, useConfig } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'

const PAGES = [
  { slug: 'homepage', label: 'Beranda' },
  { slug: 'site-settings', label: 'Pengaturan Situs' },
]

/**
 * Menu "Halaman" di atas navigasi admin. Payload selalu menaruh koleksi sebelum global,
 * jadi kedua global disembunyikan dari grup bawaan (`admin.group: false`) dan ditampilkan di sini
 * agar urutannya: Beranda, Pengaturan Situs, lalu Galeri, Dokumen Legalitas, dst.
 */
export function PageNavLinks() {
  const pathname = usePathname()
  const { config } = useConfig()
  const adminRoute = config.routes.admin

  return (
    <NavGroup label="Halaman">
      {PAGES.map(({ slug, label }) => {
        const href = `${adminRoute}/globals/${slug}`
        const active = pathname === href || pathname.startsWith(`${href}/`)
        const content = (
          <>
            {active && <div className="nav__link-indicator" />}
            <span className="nav__link-label">{label}</span>
          </>
        )
        return pathname === href ? (
          <div key={slug} className="nav__link" id={`nav-global-${slug}`}>
            {content}
          </div>
        ) : (
          <Link key={slug} href={href} className="nav__link" id={`nav-global-${slug}`} prefetch={false}>
            {content}
          </Link>
        )
      })}
    </NavGroup>
  )
}
