import Image from 'next/image'

import { Eyebrow } from '@/components/ui/layout'
import { asMedia, has } from '@/lib/cms'
import { objectPosition } from '@/lib/format'
import type { Homepage } from '@/payload-types'

/** Pita "Pemanfaatan DOBE": foto selebar layar + kartu hijau (mobile: foto di atas, teks di bawah). */
export function DobeBand({ data }: { data: Homepage['pitaDobe'] }) {
  if (!has(data?.judul)) return null
  const photo = asMedia(data?.foto)
  const labelledBy = 'pita-dobe-judul'

  return (
    <section
      aria-labelledby={labelledBy}
      data-surface="dark"
      className="bg-forest-900 text-ivory relative flex flex-col overflow-hidden md:block md:min-h-[520px] xl:min-h-[640px]"
    >
      {photo?.url && (
        <div className="relative h-[300px] md:absolute md:inset-0 md:h-auto">
          <Image
            src={photo.url}
            alt={photo.alt}
            fill
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: objectPosition(photo) }}
          />
        </div>
      )}
      <div className="mx-auto w-full max-w-[1440px] md:absolute md:inset-x-0 md:bottom-12 md:px-12 xl:bottom-[72px] xl:px-24">
        <div className="bg-forest-900 flex flex-col gap-3.5 px-5 pt-9 pb-14 md:w-[520px] md:rounded-[6px] md:p-10 xl:w-[560px] xl:gap-4 xl:p-11">
          {has(data?.label) && <Eyebrow className="xl:text-xs">{data.label}</Eyebrow>}
          <h2 id={labelledBy} className="font-display m-0 text-[28px] leading-[1.15] font-normal xl:text-[38px]">
            {data.judul}
          </h2>
          {has(data?.deskripsi) && (
            <p className="text-on-dark m-0 text-[15px] leading-[1.7] xl:text-base">{data.deskripsi}</p>
          )}
        </div>
      </div>
    </section>
  )
}
