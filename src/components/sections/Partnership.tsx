import { ArrowRight } from '@/components/ui/icons'
import { Container, h2, SectionLabel } from '@/components/ui/layout'
import { has } from '@/lib/cms'
import type { Homepage } from '@/payload-types'

type Card = NonNullable<NonNullable<Homepage['kemitraan']>['kartu1']>

function AudienceCard({ letter, card }: { letter: string; card: Card | undefined }) {
  if (!has(card?.judul)) return null
  return (
    <div className="border-forest-600 flex flex-col gap-3.5 rounded-[6px] border px-6 py-7 xl:gap-5 xl:p-12">
      <span aria-hidden="true" className="text-on-dark-3 hidden text-xs font-semibold tracking-[0.16em] md:block">
        {letter}
      </span>
      <h3 className="font-display m-0 text-[26px] font-normal xl:text-4xl">{card.judul}</h3>
      {has(card.deskripsi) && (
        <p className="text-on-dark m-0 text-[15px] leading-[1.7] xl:text-[17px] xl:leading-[1.75]">{card.deskripsi}</p>
      )}
      {has(card.tautan) && (
        <a
          href="#kontak"
          className="text-leaf flex min-h-11 items-center gap-2.5 text-[15px] font-semibold tracking-[0.02em] no-underline transition-colors duration-150 hover:text-[#8CF0AA]"
        >
          {card.tautan}
          <ArrowRight />
        </a>
      )}
    </div>
  )
}

/** "Bekerja sama dengan BIOSOIL" — dua kartu audiens (refinery & pembeli SBEO). */
export function Partnership({ data }: { data: Homepage['kemitraan'] }) {
  if (!has(data?.judul)) return null
  return (
    <section data-surface="dark" aria-labelledby="kemitraan-judul" className="bg-forest-900 text-ivory py-[72px] md:py-24 xl:py-[120px]">
      <Container className="flex flex-col gap-5 xl:gap-14">
        <div className="flex flex-col gap-5 xl:gap-6">
          {has(data?.label) && <SectionLabel tone="dark">{data.label}</SectionLabel>}
          <h2 id="kemitraan-judul" className={`${h2} mb-2 xl:mb-0`}>
            {data.judul}
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:gap-6">
          <AudienceCard letter="A" card={data?.kartu1} />
          <AudienceCard letter="B" card={data?.kartu2} />
        </div>
      </Container>
    </section>
  )
}
