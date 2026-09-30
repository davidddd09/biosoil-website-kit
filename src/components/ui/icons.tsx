import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

const base = (size: number, strokeWidth: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
})

export function ArrowRight({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size, 2)} {...props}>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  )
}

export function ShieldCheck({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size, 1.75)} {...props}>
      <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}

export function MapPin({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size, 2)} {...props}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
}

export function Truck({ size = 72, ...props }: IconProps) {
  return (
    <svg {...base(size, 1)} {...props}>
      <path d="M2 6h11v10H2z" />
      <path d="M13 9h4l3 3v4h-7z" />
      <circle cx="6" cy="17.5" r="1.8" />
      <circle cx="16.5" cy="17.5" r="1.8" />
    </svg>
  )
}

export function MenuIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg {...base(size, 1.75)} {...props}>
      <path d="M4 8h16" />
      <path d="M4 16h16" />
    </svg>
  )
}

export function CloseIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg {...base(size, 1.75)} {...props}>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  )
}

export function ChatIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size, 1.75)} {...props}>
      <path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.4A8.5 8.5 0 1 1 21 12z" />
    </svg>
  )
}
