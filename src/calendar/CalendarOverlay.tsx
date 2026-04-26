import { useEffect, useState } from 'react'

const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const CELL = 80
const COLS = 7
const ROWS = 5
const PX = 24
const PY_TOP = 4
const PY_BOT = 44
const HEADER = 40
const GAP = 6
const R = 12
const CARD_R = 24

const W = PX * 2 + COLS * CELL
const H = PY_TOP + HEADER + ROWS * CELL + PY_BOT

const holePositions = Array.from({ length: ROWS * COLS }, (_, i) => ({
  col: i % COLS,
  row: Math.floor(i / COLS),
}))

const holeRects = holePositions
  .map(({ col, row }) => {
    const x = PX + col * CELL + GAP
    const y = PY_TOP + HEADER + row * CELL + GAP
    return `<rect x="${x}" y="${y}" width="${CELL - GAP * 2}" height="${CELL - GAP * 2}" rx="${R}" fill="black"/>`
  })
  .join('')

const punchMask = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">` +
  `<defs><mask id="m"><rect width="${W}" height="${H}" fill="white"/>${holeRects}</mask></defs>` +
  `<rect width="${W}" height="${H}" rx="${CARD_R}" fill="white" mask="url(#m)"/>` +
  `</svg>`
)}")`

const EASE = 'cubic-bezier(0.16,1,0.3,1)'

type Phase = 'idle' | 'winding-up' | 'sliding'

const phaseTransition: Record<Phase, string> = {
  idle: `left 500ms ${EASE}, filter 300ms ease-out, scale 300ms ease-out`,
  'winding-up': `filter 100ms ease-out, scale 100ms ease-out 60ms`,
  sliding: `left 500ms ${EASE}, scale 300ms ease-out, filter 300ms ease-out`,
}

const WINDUP_MS = 150

const CalendarOverlay = ({ offset = 0, onSettled }: { offset?: number; onSettled?: () => void }) => {
  const [phase, setPhase] = useState<Phase>('idle')
  const [activeOffset, setActiveOffset] = useState(offset)
  const [prevOffset, setPrevOffset] = useState(offset)

  if (offset !== prevOffset) {
    setPrevOffset(offset)
    if (phase === 'sliding') {
      setActiveOffset(offset)
    } else if (phase !== 'winding-up') {
      setPhase('winding-up')
    }
  }

  useEffect(() => {
    if (phase !== 'winding-up') return
    const id = window.setTimeout(() => {
      setPhase('sliding')
      setActiveOffset(offset)
    }, WINDUP_MS)
    return () => window.clearTimeout(id)
  }, [phase, offset])

  const isBlurred = phase === 'winding-up'
  const isScaled = phase === 'winding-up'

  return (
    <div
      onTransitionEnd={e => {
        if (e.propertyName === 'left' && phase === 'sliding') {
          setPhase('idle')
          onSettled?.()
        }
      }}
      className="pointer-events-none absolute top-1/2 -translate-y-1/2 backdrop-blur-2xl"
      style={{
        width: W,
        height: H,
        left: -PX + activeOffset * CELL,
        borderRadius: CARD_R,
        WebkitMaskImage: punchMask,
        maskImage: punchMask,
        filter: isBlurred ? 'blur(4px)' : 'blur(0px)',
        scale: isScaled ? 0.97 : 1,
        transition: phaseTransition[phase],
        background: 'linear-gradient(162deg, rgba(255,255,255,0.80) 0%, rgba(245,248,255,0.52) 48%, rgba(255,255,255,0.70) 100%)',
        border: '1px solid rgba(255,255,255,0.52)',
        boxShadow: [
          'inset 0 1.5px 0 rgba(215,228,242,0.90)',
          'inset 1px 0 0 rgba(215,228,242,0.45)',
          'inset -1px 0 0 rgba(255,255,255,0.15)',
          'inset 0 -1px 0 rgba(0,0,0,0.03)',
          '0 6px 28px rgba(0,0,0,0.09)',
          '0 1.5px 5px rgba(0,0,0,0.05)',
        ].join(', '),
      }}
    >
      {/* Glass sheen sweep */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(122deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 36%, transparent 56%)',
          pointerEvents: 'none',
        }}
      />

      <div
        className="relative grid grid-cols-[repeat(7,var(--cell-w))]"
        style={{ paddingTop: PY_TOP, paddingLeft: PX, paddingRight: PX }}
      >
        {weekdays.map(day => (
          <div key={day} className="flex items-end justify-center" style={{ height: HEADER, paddingBottom: 8 }}>
            <span
              className="text-[10.5px] font-semibold uppercase tracking-widest"
              style={{
                color: 'rgba(10,8,20,0.38)',
                textShadow: '0 1px 0 rgba(255,255,255,0.85)',
              }}
            >
              {day}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CalendarOverlay
