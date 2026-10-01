import { ArrowRight, ShieldCheck } from '@/components/ui/icons'
import { Container, Eyebrow } from '@/components/ui/layout'
import { TopoBackground } from '@/components/ui/TopoBackground'
import { has } from '@/lib/cms'
import type { Homepage } from '@/payload-types'

import { CoreSample } from './CoreSample'

export function Hero({ hero }: { hero: Homepage['hero'] }) {
  const stats = (hero?.statistik ?? []).filter((s) => has(s.nilai) || has(s.label))

  return (
    <section id="top" data-surface="dark" className="bg-forest-900 text-ivory relative overflow-hidden pt-[68px] md:pt-20 xl:pt-24">
      <TopoBackground />
      <Container className="relative flex flex-col gap-[22px] pt-11 pb-14 md:pt-16 md:pb-20 xl:gap-[88px] xl:pt-[88px] xl:pb-24">
        <div className="grid items-center gap-[22px] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          <div className="flex flex-col gap-[22px] xl:gap-7">
            {has(hero?.eyebrow) && <Eyebrow>{hero.eyebrow}</Eyebrow>}
            <h1 className="font-display m-0 text-[40px] leading-[1.08] font-normal tracking-[-0.015em] text-balance md:text-[52px] xl:text-[68px] xl:leading-[1.06] xl:tracking-[-0.02em]">
              {hero?.judul}
              {has(hero?.judulAksen) && (
                <>
                  {' '}
                  <em className="text-leaf font-display-italic italic">{hero.judulAksen}</em>
                </>
              )}
            </h1>
            {has(hero?.subjudul) && (
              <p className="text-on-dark m-0 max-w-[620px] text-base leading-[1.7] xl:text-[19px]">{hero.subjudul}</p>
            )}

            <div className="flex flex-col gap-2.5 pt-1 md:flex-row md:gap-3.5 xl:pt-2">
              {has(hero?.cta1) && (
                <a
                  href="#kontak"
                  className="bg-leaf text-forest-900 hover:bg-leaf-hover flex h-[54px] items-center justify-center gap-2.5 rounded-[4px] px-7 text-[15px] font-semibold tracking-[0.02em] no-underline transition-colors duration-150 xl:h-14 xl:gap-3"
                >
                  {hero.cta1}
                  <ArrowRight />
                </a>
              )}
              {has(hero?.cta2) && (
                <a
                  href="#produk"
                  className="text-ivory hover:border-ivory flex h-[54px] items-center justify-center rounded-[4px] border border-[#6FA08F] px-7 text-[15px] font-semibold tracking-[0.02em] no-underline transition-colors duration-150 hover:text-white xl:h-14"
                >
                  {hero.cta2}
                </a>
              )}
            </div>

            {has(hero?.trust) && (
              <p className="text-on-dark-2 m-0 flex items-start gap-2.5 text-[13px] leading-normal xl:items-center xl:text-sm">
                <ShieldCheck className="text-leaf shrink-0" />
                {hero.trust}
              </p>
            )}
          </div>

          <div className="mt-5 lg:mt-0">
            <CoreSample annotations={hero?.anotasi ?? []} caption={hero?.captionIlustrasi} />
          </div>
        </div>

        {stats.length > 0 && (
          <ul className="border-forest-600 m-0 grid list-none grid-cols-2 gap-x-5 gap-y-7 border-t p-0 pt-7 lg:grid-cols-4 lg:gap-0 lg:pt-0">
            {stats.map((s) => (
              <li key={s.id} className="lg:border-forest-600 flex flex-col gap-2 lg:gap-2.5 lg:border-l lg:px-8 lg:pt-9">
                <span className="font-display text-leaf text-[34px] leading-none font-light xl:text-5xl">{s.nilai}</span>
                <span className="text-on-dark text-[13px] leading-normal xl:text-[15px]">{s.label}</span>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
