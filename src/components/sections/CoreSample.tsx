import type { CSSProperties } from 'react'

import { has } from '@/lib/cms'

/** Lapisan tabung dari atas ke bawah (proporsi flex & warna dari DESIGN.md). Lapisan ke-3 = minyak (amber). */
const LAYERS = [
  { grow: 17, color: '#2B2A24' },
  { grow: 11, color: '#3E3B31' },
  { grow: 22, color: 'var(--color-amber)' },
  { grow: 10, color: '#8C8471' },
  { grow: 18, color: '#B9AE97' },
  { grow: 22, color: '#D8CFBC' },
]

/** Pusat lapisan ke-1, 3, 4, 6 sebagai fraksi tinggi tabung → posisi 4 anotasi. */
const total = LAYERS.reduce((sum, l) => sum + l.grow, 0)
const centerOf = (index: number) =>
  (LAYERS.slice(0, index).reduce((sum, l) => sum + l.grow, 0) + LAYERS[index]!.grow / 2) / total
const ANNOTATION_ANCHORS = [0, 2, 3, 5].map(centerOf)

type Annotation = { label?: string | null; nilai?: string | null }

/**
 * Ilustrasi "sampel inti" di hero kanan. Tabung 100×400 (< 1280 px) / 150×540 (desktop ≥ 1280 px),
 * dengan 4 anotasi sejajar pusat lapisan. Ukuran diatur lewat CSS variable.
 */
export function CoreSample({ annotations, caption }: { annotations: Annotation[]; caption?: string | null }) {
  return (
    <figure
      className="relative m-0 h-[450px] [--tube-h:400px] [--tube-left:0px] [--tube-top:10px] [--tube-w:100px] xl:h-[600px] xl:[--tube-h:540px] xl:[--tube-left:40px] xl:[--tube-top:20px] xl:[--tube-w:150px]"
    >
      <div
        aria-hidden="true"
        className="absolute top-[var(--tube-top)] left-[var(--tube-left)] flex h-[var(--tube-h)] w-[var(--tube-w)] flex-col overflow-hidden rounded-full border border-[#2A6B58]"
      >
        {LAYERS.map((layer, i) => (
          <div key={i} style={{ flexGrow: layer.grow, background: layer.color }} />
        ))}
      </div>

      <ul className="m-0 list-none p-0">
        {annotations.slice(0, 4).map((a, i) => {
          if (!has(a.label) && !has(a.nilai)) return null
          const style = {
            top: `calc(var(--tube-top) + var(--tube-h) * ${ANNOTATION_ANCHORS[i]!.toFixed(4)})`,
          } as CSSProperties
          return (
            <li
              key={i}
              style={style}
              className="absolute right-0 left-[calc(var(--tube-left)+var(--tube-w))] flex -translate-y-1/2 items-center"
            >
              <span aria-hidden="true" className="h-px w-6 shrink-0 bg-[#4F8A76] xl:w-16" />
              <span aria-hidden="true" className="bg-leaf size-1.5 shrink-0 rounded-full xl:size-[7px]" />
              <span className="flex flex-col gap-0.5 pl-3 xl:pl-4">
                {has(a.label) && (
                  <span className="text-leaf text-[10px] font-semibold tracking-[0.14em] uppercase xl:text-[11px] xl:tracking-[0.16em]">
                    {a.label}
                  </span>
                )}
                {has(a.nilai) && <span className="text-ivory text-[15px] xl:text-[17px]">{a.nilai}</span>}
              </span>
            </li>
          )
        })}
      </ul>

      {has(caption) && (
        <figcaption className="text-on-dark-3 absolute top-[calc(var(--tube-top)+var(--tube-h)+16px)] left-[var(--tube-left)] text-[11px] xl:top-[calc(var(--tube-top)+var(--tube-h)+14px)] xl:text-xs">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
