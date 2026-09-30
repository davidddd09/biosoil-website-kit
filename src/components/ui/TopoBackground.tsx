const CONTOUR =
  'M550 160 C720 150 880 290 890 470 C900 660 760 830 560 840 C360 850 190 720 180 520 C170 330 360 170 550 160 Z'

/** Kurva konsentris: [rotasi°, skala]. Desktop 8 kurva (mockup desktop), mobile 5 kurva (mockup mobile). */
const DESKTOP = Array.from({ length: 8 }, (_, i) => [i * 6, 1 - i * 0.12] as const)
const MOBILE = Array.from({ length: 5 }, (_, i) => [i * 8, 1 - i * 0.2] as const)

function Contours({ rings, className }: { rings: readonly (readonly [number, number])[]; className: string }) {
  return (
    <svg viewBox="0 0 1100 1100" aria-hidden="true" focusable="false" className={`pointer-events-none absolute ${className}`}>
      <g fill="none" className="stroke-forest-700" strokeWidth="1">
        {rings.map(([rotate, scale]) => (
          <path
            key={rotate}
            vectorEffect="non-scaling-stroke"
            transform={
              rotate === 0 ? undefined : `translate(540 500) rotate(${rotate}) scale(${scale}) translate(-540 -500)`
            }
            d={CONTOUR}
          />
        ))}
      </g>
    </svg>
  )
}

/** Latar kontur topografi, keluar dari kanan atas hero. */
export function TopoBackground() {
  return (
    <>
      <Contours rings={MOBILE} className="-top-[120px] -right-[380px] h-[700px] w-[700px] lg:hidden" />
      <Contours rings={DESKTOP} className="-top-[160px] -right-[300px] hidden h-[1100px] w-[1100px] lg:block" />
    </>
  )
}
