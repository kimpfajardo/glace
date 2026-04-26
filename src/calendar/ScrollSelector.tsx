import { useEffect, useRef, useState } from 'react'
import './ScrollSelector.css'

interface ScrollSelectorProps {
  value: string
  onChange: (value: string) => void
  getNext: (current: string) => string
  getPrev: (current: string) => string
  debounceMs?: number
}

interface AnimState {
  from: string
  to: string
  direction: 1 | -1
  key: number
}

const ScrollSelector = ({
  value,
  onChange,
  getNext,
  getPrev,
  debounceMs = 500,
}: ScrollSelectorProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const animTimerRef = useRef<number | undefined>(undefined)
  const displayRef = useRef(value)
  const animKeyRef = useRef(0)
  const getNextRef = useRef(getNext)
  const getPrevRef = useRef(getPrev)
  const onChangeRef = useRef(onChange)

  const [displayValue, setDisplayValue] = useState(value)
  const [syncedValue, setSyncedValue] = useState(value)
  const [anim, setAnim] = useState<AnimState | null>(null)

  if (value !== syncedValue) {
    setSyncedValue(value)
    setDisplayValue(value)
  }

  useEffect(() => {
    getNextRef.current = getNext
    getPrevRef.current = getPrev
    onChangeRef.current = onChange
    displayRef.current = displayValue
  })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      const dir: 1 | -1 = e.deltaY > 0 ? 1 : -1

      setDisplayValue(prev => {
        const next = dir === 1 ? getNextRef.current(prev) : getPrevRef.current(prev)
        displayRef.current = next

        window.clearTimeout(animTimerRef.current)
        animKeyRef.current += 1
        const len = Math.max(prev.length, next.length)
        setAnim({ from: prev, to: next, direction: dir, key: animKeyRef.current })
        const exitDone = (len - 1) * 50 + 150
        animTimerRef.current = window.setTimeout(
          () => setAnim(null),
          exitDone + (len - 1) * 50 + 150,
        )

        return next
      })

      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        onChangeRef.current(displayRef.current)
      }, debounceMs)
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [debounceMs])

  useEffect(() => () => {
    window.clearTimeout(timerRef.current)
    window.clearTimeout(animTimerRef.current)
  }, [])

  const dirClass = anim?.direction === 1 ? 'up' : 'down'

  const exitTotal = anim
    ? (Math.max(anim.from.length, anim.to.length) - 1) * 50 + 150
    : 0

  return (
    <div ref={containerRef} className="ss">
      {displayValue.split('').map((char, i) => (
        <div key={i} className="ss__slot">
          {anim ? (
            <span key={anim.key} className="ss__swap">
              <span
                className={`ss__char ss__char--exit-${dirClass}`}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                {anim.from[i]}
              </span>
              <span
                className={`ss__char ss__char--enter-${dirClass}`}
                style={{ animationDelay: `${exitTotal + i * 50}ms` }}
              >
                {anim.to[i]}
              </span>
            </span>
          ) : (
            <span className="ss__char">{char}</span>
          )}
        </div>
      ))}
    </div>
  )
}

export default ScrollSelector
