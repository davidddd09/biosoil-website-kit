import { Container, h2, SectionLabel, sectionY } from '@/components/ui/layout'
import { Photo } from '@/components/ui/Photo'
import { asMedia, has } from '@/lib/cms'
import type { Homepage } from '@/payload-types'

export function Process({ data }: { data: Homepage['proses'] }) {
  const steps = (data?.langkah ?? []).filter((s) => has(s.judul))
  const controls = (data?.titikKontrol ?? []).filter((c) => has(c.nama))

  return (
    <section id="proses" data-surface="dark" className={`bg-forest-900 text-ivory ${sectionY}`}>
      <Container className="flex flex-col gap-6 xl:gap-[72px]">
        <div className="grid items-end gap-6 lg:grid-cols-2 lg:gap-24">
          <div className="flex flex-col gap-6">
            {has(data?.label) && (
              <SectionLabel number="02" tone="dark">
                {data.label}
              </SectionLabel>
            )}
            {has(data?.judul) && <h2 className={h2}>{data.judul}</h2>}
          </div>
          {has(data?.intro) && <p className="text-on-dark m-0 text-base leading-[1.7] xl:text-lg xl:leading-[1.75]">{data.intro}</p>}
        </div>

        <div className="mt-2 grid gap-5 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:mt-0">
          <Photo
            media={asMedia(data?.foto1)}
            sizes="(min-width: 1440px) 720px, (min-width: 768px) 58vw, 100vw"
            className="h-[300px] md:h-[380px] xl:h-[480px]"
            caption="light"
            background="bg-forest-800"
          />
          <Photo
            media={asMedia(data?.foto2)}
            sizes="(min-width: 1440px) 520px, (min-width: 768px) 42vw, 100vw"
            className="h-[200px] md:h-[380px] xl:h-[480px]"
            caption="light"
            background="bg-forest-800"
          />
        </div>

        {steps.length > 0 && (
          <div className="relative mt-3 xl:mt-0">
            {/* Garis penghubung: vertikal (mobile/tablet), horizontal (desktop). */}
            <span
              aria-hidden="true"
              className="bg-forest-600 absolute top-[22px] bottom-[22px] left-[22px] w-px xl:top-7 xl:right-7 xl:bottom-auto xl:left-7 xl:h-px xl:w-auto"
            />
            <ol
              className="relative m-0 flex list-none flex-col gap-7 p-0 xl:grid xl:gap-8"
              style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
            >
              {steps.map((step, i) => (
                <li key={step.id} className="flex gap-[18px] xl:flex-col xl:gap-5">
                  <span
                    aria-hidden="true"
                    className="font-display border-leaf bg-forest-900 text-leaf flex size-11 shrink-0 items-center justify-center rounded-full border text-[15px] xl:size-14 xl:text-lg"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex flex-col gap-1.5 pt-2.5 xl:gap-5 xl:pt-0">
                    <h3 className="text-ivory m-0 text-[17px] leading-[1.35] font-semibold xl:text-[19px]">{step.judul}</h3>
                    {has(step.deskripsi) && (
                      <p className="text-on-dark m-0 text-sm leading-[1.7] xl:text-[15px]">{step.deskripsi}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {controls.length > 0 && (
          <div className="border-forest-600 flex flex-col gap-3 border-t pt-6 xl:flex-row xl:flex-wrap xl:items-center xl:gap-4 xl:pt-9">
            {has(data?.kontrolLabel) && (
              <span className="text-leaf text-[11px] font-semibold tracking-[0.16em] uppercase xl:mr-2 xl:text-xs">
                {data.kontrolLabel}
              </span>
            )}
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0 xl:gap-4">
              {controls.map((c) => (
                <li
                  key={c.id}
                  className="border-forest-600 rounded-full border px-3.5 py-2 text-[13px] text-[#D6E4DE] xl:px-[18px] xl:py-[9px] xl:text-sm"
                >
                  {c.nama}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  )
}
