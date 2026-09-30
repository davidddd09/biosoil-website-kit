'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { ArrowRight, CloseIcon, MenuIcon } from '@/components/ui/icons'

import type { NavItem } from './nav'

type Props = {
  items: NavItem[]
  cta?: string | null
  openLabel?: string | null
  closeLabel?: string | null
  navLabel?: string | null
}

/** Tombol menu + panel navigasi untuk layar < 1280 px. */
export function MobileNav({ items, cta, openLabel, closeLabel, navLabel }: Props) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onResize = () => window.matchMedia('(min-width: 1280px)').matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={(open ? closeLabel : openLabel) ?? undefined}
        onClick={() => setOpen((v) => !v)}
        className="text-ivory hover:bg-forest-700 flex size-11 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent transition-colors duration-150 xl:hidden"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="bg-forest-900 border-forest-600 absolute top-full right-0 left-0 z-40 border-b xl:hidden"
      >
        <nav aria-label={navLabel ?? undefined} className="mx-auto flex max-w-[1440px] flex-col px-5 pt-2 pb-6 md:px-12">
          <ul className="m-0 list-none p-0">
            {items.map((item) => (
              <li key={item.href} className="border-forest-600 border-b">
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="text-ivory hover:text-leaf flex min-h-12 items-center text-[17px] font-medium no-underline transition-colors duration-150"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          {cta && (
            <a
              href="#kontak"
              onClick={() => setOpen(false)}
              className="bg-leaf text-forest-900 hover:bg-leaf-hover mt-6 flex h-[54px] items-center justify-center gap-2.5 rounded-[4px] text-[15px] font-semibold no-underline transition-colors duration-150 md:hidden"
            >
              {cta}
              <ArrowRight />
            </a>
          )}
        </nav>
      </div>
    </>
  )
}
