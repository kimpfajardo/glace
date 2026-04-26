import { Iridescence } from '../backgrounds'
import CalendarBase from './CalendarBase'
import CalendarOverlay from './CalendarOverlay'

interface CalendarCardProps {
  offset: number
  daysInMonth: number
  onOverlaySettled: () => void
}

const CalendarCard = ({ offset, daysInMonth, onOverlaySettled }: CalendarCardProps) => (
  <div
    className="relative rounded-3xl bg-white/25 backdrop-blur-2xl"
    style={{
      boxShadow: [
        '-4px -4px 14px rgba(215,228,242,0.60)',
        '8px 10px 28px rgba(0,0,0,0.08)',
        '0 0 0 1px rgba(255,255,255,0.18)',
        'inset 0 1.5px 0 rgba(255,255,255,0.35)',
      ].join(', '),
    }}
  >
    <Iridescence className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl opacity-[0.12] mix-blend-overlay" />
    <div className="relative px-10 py-8">
      <div className="relative">
        <CalendarBase offset={offset} daysInMonth={daysInMonth} />
        <CalendarOverlay offset={offset} onSettled={onOverlaySettled} />
      </div>
    </div>
  </div>
)

export default CalendarCard
