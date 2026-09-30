import type { SiteSetting } from '@/payload-types'

export type NavItem = { href: string; label: string }

/** Anchor bagian publik, berurutan dari atas. `legalitas` ada di dalam `kepatuhan`. */
export const SECTION_IDS = ['top', 'tentang', 'proses', 'produk', 'pengangkutan', 'kepatuhan', 'legalitas', 'galeri', 'kontak']

export function navItems(nav: SiteSetting['navigasi']): NavItem[] {
  const items: [string, string | null | undefined][] = [
    ['#tentang', nav?.tentang],
    ['#proses', nav?.proses],
    ['#produk', nav?.produk],
    ['#kepatuhan', nav?.legalitas],
    ['#galeri', nav?.galeri],
    ['#kontak', nav?.kontak],
  ]
  return items.filter((i): i is [string, string] => Boolean(i[1]?.trim())).map(([href, label]) => ({ href, label }))
}
