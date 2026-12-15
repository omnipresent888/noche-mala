import { masks, palette } from './pixels'
import type { Family } from '../engine'

const art = { ...masks, reno: masks.jauria }
export type IconName = keyof typeof art
export const familyIcon: Record<Family, IconName> = {
  CARBON: 'fire',
  AZUCAR: 'candy',
  JUGUETE: 'gift',
  ESPIRITU: 'ghost',
  MALDICION: 'skull',
}

function pixels(mask: string) {
  const rows = mask.trim().split('\n')
  const paths: Record<string, string> = {}
  rows.forEach((row, y) =>
    [...row].forEach((ink, x) => {
      if (ink !== '.') paths[ink] = (paths[ink] ?? '') + `M${x} ${y}h1v1h-1z`
    }),
  )
  return { viewBox: `0 0 ${Math.max(...rows.map((row) => row.length))} ${rows.length}`, paths }
}
const icons = new Map(Object.entries(art).map(([key, mask]) => [key, pixels(mask)]))
export function Icon({
  name,
  size = 18,
  className,
}: {
  name: IconName
  size?: number
  className?: string
}) {
  const { viewBox, paths } = icons.get(name)!
  return (
    <svg
      className={className}
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={viewBox}
      shapeRendering="crispEdges"
    >
      {Object.entries(paths).map(([color, d]) => (
        <path key={color} fill={palette[color]} d={d} />
      ))}
    </svg>
  )
}

const glyphs = {
  N: ['11001', '11101', '11101', '11111', '10111', '10111', '10011'],
  O: ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
  C: ['01111', '11001', '11000', '11000', '11000', '11001', '01111'],
  H: ['11011', '11011', '11011', '11111', '11011', '11011', '11011'],
  E: ['11111', '11000', '11000', '11110', '11000', '11000', '11111'],
  M: ['110011', '111111', '111111', '110111', '110011', '110011', '110011'],
  A: ['01110', '11011', '11011', '11011', '11111', '11011', '11011'],
  L: ['11000', '11000', '11000', '11000', '11000', '11000', '11111'],
}
function word(text: string) {
  let offset = 0
  return [...text]
    .map((c) => {
      const letter = glyphs[c as keyof typeof glyphs]
      const path = letter
        .map((row, y) =>
          [...row].map((p, x) => (p === '1' ? `M${offset + x} ${y}h1v1h-1z` : '')).join(''),
        )
        .join('')
      offset += letter[0].length + 1
      return path
    })
    .join('')
}
const noche = word('NOCHE'),
  mala = word('MALA')
export function Logo() {
  return (
    <h1 aria-label="Noche Mala · La Lista Negra">
      <svg aria-hidden="true" viewBox="0 0 56 8" shapeRendering="crispEdges">
        <path d={noche} fill="#806758" transform="translate(0 0.65)" />
        <path d={noche} fill="#f5ead7" />
        <g transform="translate(32 0)">
          <path d={mala} fill="#881525" transform="translate(0 0.65)" />
          <path d={mala} fill="#f53848" />
        </g>
      </svg>
      <span>LA LISTA NEGRA</span>
    </h1>
  )
}

// Static procedural winter silhouettes framing the phone on wide displays.
function pine(x: number, y: number, h: number) {
  const sides = [-1, 1].map((sign) => {
    const points = [`${x},${y - h}`]
    for (let i = 1; i <= 9; i++) {
      const w = h * (0.034 + i * 0.024)
      const level = y - h + (h * i) / 10
      points.push(`${x + sign * w},${level}`, `${x + sign * w * 0.54},${level - h * 0.017}`)
    }
    points.push(`${x + sign * h * 0.03},${y - h * 0.12}`, `${x + sign * h * 0.03},${y}`)
    return points
  })
  return 'M' + [...sides[0], ...sides[1].reverse()].join(' ') + 'Z'
}
export function Winter() {
  return (
    <svg className="winter" aria-hidden="true" viewBox="0 0 1440 960" preserveAspectRatio="none">
      {['#25171c', '#190f14', '#0e0b0e'].map((fill, j) => (
        <path
          key={j}
          fill={fill}
          d={Array.from({ length: 26 }, (_, i) =>
            pine(
              i * 58 + j * 25,
              1005,
              130 + (2 - j) * 86 + ((i * 117 + j * 13) % 160) + (180 * Math.abs(i - 12)) / 12,
            ),
          ).join(' ')}
        />
      ))}
      <rect y="945" width="1440" height="15" fill="#0e0b0e" />
      {Array.from({ length: 420 }, (_, i) => (
        <rect
          key={i}
          x={(123 * i * i + 373 * i) % 1441}
          y={(83 * i * i + 421 * i) % 967}
          width={1 + (i % 3)}
          height={1 + (i % 3)}
          opacity={0.06 + (i % 6) / 40}
          fill="#ffdec0"
        />
      ))}
    </svg>
  )
}
