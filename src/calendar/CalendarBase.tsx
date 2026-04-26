type Cell = { date: number; dual?: number }

const D = (date: number, dual?: number): Cell =>
  dual != null ? { date, dual } : { date }

const grid: (Cell | null)[][] = [
  [null, null, null, null, null, null, D(1), D(2), D(3), D(4), D(5), D(6), D(7)],
  [D(2), D(3), D(4), D(5), D(6), D(7), D(8), D(9), D(10), D(11), D(12), D(13), D(14)],
  [D(9), D(10), D(11), D(12), D(13), D(14), D(15), D(16), D(17), D(18), D(19), D(20), D(21)],
  [D(16), D(17), D(18), D(19), D(20), D(21), D(22), D(23), D(24), D(25), D(26), D(27), D(28)],
  [D(23, 30), D(24, 31), D(25), D(26), D(27), D(28), D(29), D(30), D(31), null, null, null, null],
]

const num = 'text-[length:var(--cell-font-size)] font-light leading-none text-text-h opacity-50 tabular-nums tracking-[-1px]'

interface Props {
  offset?: number
  daysInMonth?: number
}

const CalendarBase = ({ offset = 0, daysInMonth = 31 }: Props) => (
  <div className="grid grid-cols-[repeat(13,var(--cell-w))] grid-rows-[repeat(5,var(--cell-h))]">
    {grid.flatMap((row, r) =>
      row.map((cell, c) => {
        const dateHidden = cell != null && cell.date > daysInMonth
        const isUnderHole = c >= offset && c <= offset + 6
        const dualHidden = cell != null && cell.dual != null && isUnderHole && cell.dual > daysInMonth
        const dimmed = cell != null && !dateHidden && !isUnderHole

        return (
          <div
            key={`${r}-${c}`}
            className="relative flex flex-col items-center justify-center gap-0.5"
            style={cell != null ? {
              opacity: dateHidden ? 0 : dimmed ? 0.3 : 1,
              filter: dimmed ? 'blur(1.5px)' : 'blur(0px)',
              transition: 'opacity 500ms ease-out, filter 500ms ease-out',
            } : undefined}
          >
            {cell != null && cell.dual == null && (
              <span className={num}>{cell.date}</span>
            )}
            {cell != null && cell.dual != null && (
              <div className="absolute inset-0">
                <svg
                  className="absolute"
                  preserveAspectRatio="none"
                  style={{
                    top: '27.5%', left: '27.5%', width: '45%', height: '45%',
                    opacity: dualHidden ? 0 : 1,
                    transition: 'opacity 200ms ease-out',
                  }}
                >
                  <line x1="85%" y1="10%" x2="15%" y2="90%" stroke="currentColor" strokeWidth="1" className="text-text-h opacity-15" />
                </svg>
                <span
                  className="absolute font-light leading-none text-text-h tabular-nums"
                  style={{
                    top: dualHidden ? '50%' : '27.5%',
                    left: dualHidden ? '50%' : '27.5%',
                    transform: dualHidden ? 'translate(-50%, -50%)' : 'translate(0, 0)',
                    fontSize: dualHidden ? 'var(--cell-font-size)' : 'calc(var(--cell-font-size)*0.45)',
                    opacity: dualHidden ? 0.50 : 0.36,
                    letterSpacing: dualHidden ? '-1px' : '-0.5px',
                    lineHeight: 1,
                    transition: 'top 300ms ease-out, left 300ms ease-out, transform 300ms ease-out, font-size 300ms ease-out, opacity 300ms ease-out',
                  }}
                >
                  {cell.date}
                </span>
                <span
                  className="absolute font-light leading-none text-text-h tabular-nums"
                  style={{
                    bottom: '27.5%',
                    right: '27.5%',
                    fontSize: 'calc(var(--cell-font-size)*0.45)',
                    opacity: dualHidden ? 0 : 0.36,
                    letterSpacing: '-0.5px',
                    lineHeight: 1,
                    transition: 'opacity 200ms ease-out',
                  }}
                >
                  {cell.dual}
                </span>
              </div>
            )}
          </div>
        )
      })
    )}
  </div>
)

export default CalendarBase
