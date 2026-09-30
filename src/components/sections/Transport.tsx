import { Truck } from '@/components/ui/icons'
import { Container, h2, SectionLabel, sectionY } from '@/components/ui/layout'
import { Photo } from '@/components/ui/Photo'
import { asMedia, has } from '@/lib/cms'
import type { Homepage } from '@/payload-types'

export function Transport({ data }: { data: Homepage['pengangkutan'] }) {
  const points = (data?.poin ?? []).filter((p) => has(p.label) && has(p.nilai))
  const fleetPhoto = asMedia(data?.fotoArmada)

  return (
    <section id="pengangkutan" className={sectionY}>
      <Container className="grid items-center gap-[22px] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16 xl:gap-[88px]">
        <div className="flex flex-col gap-[22px] xl:gap-6">
          {has(data?.label) && <SectionLabel number="04">{data.label}</SectionLabel>}
          {has(data?.judul) && <h2 className={h2}>{data.judul}</h2>}
          {has(data?.deskripsi) && (
            <p className="text-ink-2 m-0 text-base leading-[1.7] xl:text-lg xl:leading-[1.75]">{data.deskripsi}</p>
          )}
          {points.length > 0 && (
            <dl className="border-line m-0 flex flex-col border-t xl:mt-2">
              {points.map((p) => (
                <div
                  key={p.id}
                  className="border-line flex flex-col gap-1 border-b py-3.5 md:flex-row md:justify-between md:gap-6 md:py-4 md:text-base"
                >
                  <dt className="text-muted-2 text-xs md:text-base">{p.label}</dt>
                  <dd className="m-0 text-[15px] font-semibold md:text-right md:text-base">{p.nilai}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {fleetPhoto ? (
          <Photo
            media={fleetPhoto}
            sizes="(min-width: 1440px) 520px, (min-width: 1024px) 42vw, 100vw"
            className="h-[260px] md:h-[400px] xl:h-[520px]"
          />
        ) : (
          // Belum ada foto armada: panel hijau dengan ikon truk (sesuai mockup).
          <div
            data-surface="dark"
            className="bg-forest-900 text-ivory flex h-[220px] flex-col justify-between rounded-[6px] p-6 md:h-[320px] xl:h-[520px] xl:p-11"
          >
            <Truck className="text-leaf size-[52px] xl:size-[72px]" />
            <div className="flex flex-col gap-1.5 xl:gap-2.5">
              {has(data?.judulPanel) && (
                <span className="font-display text-[22px] font-normal xl:text-[32px]">{data.judulPanel}</span>
              )}
              {has(data?.label) && <span className="text-leaf hidden text-[15px] xl:block">{data.label}</span>}
            </div>
          </div>
        )}
      </Container>
    </section>
  )
}
