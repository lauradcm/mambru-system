import { cn } from '@/shared/lib/cn'

// Reproducción en SVG de docs/design/referencias/login-arte-recorte.png (viewBox del recorte).
// Si el Figma exporta el SVG original, reemplazar este archivo (docs/05-design-system.md).
type Color = 'yellow' | 'green' | 'blue' | 'coral' | 'orange'

const relleno: Record<Color, string> = {
  yellow: 'fill-mosaic-yellow',
  green: 'fill-mosaic-green',
  blue: 'fill-mosaic-blue',
  coral: 'fill-mosaic-coral',
  orange: 'fill-mosaic-orange',
}

const MOSAICO: [Color, string][] = [
  ['blue', '195,0 290,0 290,175 250,80'],
  ['green', '130,40 210,28 250,80 170,95'],
  ['orange', '95,60 130,40 170,95 120,98'],
  ['coral', '55,35 90,28 95,60 75,95'],
  ['blue', '90,28 130,40 95,60'],
  ['green', '0,45 55,35 75,95 0,150'],
  ['blue', '4,96 52,80 30,128 62,166 20,204 4,192 36,166 4,134'],
  ['coral', '75,95 120,98 150,150 95,176'],
  ['orange', '120,98 170,95 210,140 150,150'],
  ['green', '150,150 210,140 200,202'],
  ['coral', '210,140 250,80 290,175 245,205'],
  ['green', '245,205 290,175 290,262 240,250'],
  ['green', '36,170 95,176 110,240 40,236'],
  ['orange', '0,204 40,236 30,300 0,290'],
  ['coral', '95,176 150,150 170,230 110,240'],
  ['orange', '150,150 200,202 170,230'],
  ['orange', '200,202 245,205 240,250 185,320 170,230'],
  ['orange', '110,240 170,230 185,320 130,290'],
  ['coral', '130,290 185,320 165,378 122,378'],
  ['blue', '45,320 130,290 122,378 45,378'],
  ['coral', '30,300 110,240 130,290 45,320'],
  ['green', '185,320 240,250 230,302'],
  ['orange', '240,250 290,262 290,282 230,302'],
  ['orange', '185,320 230,302 214,378 165,378'],
  ['green', '230,302 290,282 290,378 214,378'],
]

interface LoginArtProps {
  className?: string
  /** Solo el mosaico, sin la M ni la corona (franja superior en celular). */
  soloMosaico?: boolean
}

/** Mosaico de la marca con la "M" manuscrita y la corona (panel izquierdo del login). */
export function LoginArt({ className, soloMosaico = false }: LoginArtProps) {
  return (
    <svg
      viewBox="0 0 290 378"
      preserveAspectRatio="xMidYMid slice"
      className={cn('block', className)}
      role="img"
      aria-label="Ilustración de Mambrú"
    >
      <rect width="290" height="378" className="fill-mosaic-yellow" />
      {MOSAICO.map(([color, puntos]) => (
        <polygon key={puntos} points={puntos} className={relleno[color]} />
      ))}
      {!soloMosaico && (
        <>
          {/* "M" manuscrita: dos arcos y una cola con remate. */}
          <path
            d="M98 252 C84 258 72 246 80 230 C66 196 80 148 112 140 C134 134 142 172 142 216 C150 172 166 140 186 146 C206 152 198 208 204 238 C210 264 228 268 240 252"
            className="fill-none stroke-surface"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Corona de trazos sobre la M. */}
          <g
            className="fill-none stroke-surface"
            strokeWidth="4"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path d="M166 132 L162 102 L182 118 L200 96 L218 118 L240 100 L238 132 Z" />
            <path d="M174 128 L178 112 M192 128 L200 108 L208 128 M222 128 L230 110" />
          </g>
        </>
      )}
    </svg>
  )
}
