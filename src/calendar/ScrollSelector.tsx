import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import './ScrollSelector.css'

interface ScrollSelectorProps {
  label: string
  value: string
  onChange: (value: string) => void
  getNext: (current: string) => string
  getPrev: (current: string) => string
  getValueNow?: (current: string) => number
  valueMin?: number
  valueMax?: number
  debounceMs?: number
}

interface AnimState {
  from: string
  to: string
  direction: 1 | -1
  key: number
}

const WHEEL_THRESHOLD = 120
const WHEEL_IDLE_MS = 250
const WHEEL_COOLDOWN_MS = 80
const TRACKPAD_COOLDOWN_MS = 220
const TRACKPAD_DAMPING = 0.45
const TRACKPAD_DELTA_CAP = 36
const TRACKPAD_DELTA_MAX = 90
const TRACKPAD_MODE_MS = 400
const LINE_DELTA = 16
const PAGE_DELTA = 300

const normalizeWheelDelta = (e: WheelEvent) => {
  if (e.deltaMode === WheelEvent.DOM_DELTA_LINE) return e.deltaY * LINE_DELTA
  if (e.deltaMode === WheelEvent.DOM_DELTA_PAGE) return e.deltaY * PAGE_DELTA
  return e.deltaY
}

const isTrackpadLikeWheel = (e: WheelEvent, delta: number) =>
  e.deltaMode === WheelEvent.DOM_DELTA_PIXEL && Math.abs(delta) < TRACKPAD_DELTA_MAX

const dampenTrackpadDelta = (delta: number) =>
  Math.sign(delta) * Math.min(Math.abs(delta), TRACKPAD_DELTA_CAP) * TRACKPAD_DAMPING

const ScrollSelector = ({
  label,
  value,
  onChange,
  getNext,
  getPrev,
  getValueNow,
  valueMin,
  valueMax,
  debounceMs = 500,
}: ScrollSelectorProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const animTimerRef = useRef<number | undefined>(undefined)
  const wheelAccumRef = useRef(0)
  const lastWheelAtRef = useRef(0)
  const lastWheelDirRef = useRef<1 | -1 | null>(null)
  const lastWheelStepAtRef = useRef(0)
  const trackpadModeUntilRef = useRef(0)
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

  const changeValue = useCallback((dir: 1 | -1) => {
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
  }, [debounceMs])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = normalizeWheelDelta(e)
      if (delta === 0) return

      const now = performance.now()
      const dir: 1 | -1 = delta > 0 ? 1 : -1
      const eventLooksTrackpadLike = isTrackpadLikeWheel(e, delta)
      if (eventLooksTrackpadLike) {
        trackpadModeUntilRef.current = now + TRACKPAD_MODE_MS
      }
      const isTrackpadLike = eventLooksTrackpadLike || now < trackpadModeUntilRef.current
      const cooldown = isTrackpadLike ? TRACKPAD_COOLDOWN_MS : WHEEL_COOLDOWN_MS

      if (now - lastWheelAtRef.current > WHEEL_IDLE_MS || lastWheelDirRef.current !== dir) {
        wheelAccumRef.current = 0
      }

      lastWheelAtRef.current = now
      lastWheelDirRef.current = dir

      if (now - lastWheelStepAtRef.current < cooldown) {
        wheelAccumRef.current = 0
        return
      }

      wheelAccumRef.current += isTrackpadLike ? dampenTrackpadDelta(delta) : delta

      if (Math.abs(wheelAccumRef.current) < WHEEL_THRESHOLD) return

      changeValue(dir)
      lastWheelStepAtRef.current = now
      wheelAccumRef.current = 0
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [changeValue])

  useEffect(() => () => {
    window.clearTimeout(timerRef.current)
    window.clearTimeout(animTimerRef.current)
  }, [])

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      changeValue(1)
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      changeValue(-1)
    }
  }

  const dirClass = anim?.direction === 1 ? 'up' : 'down'

  const exitTotal = anim
    ? (Math.max(anim.from.length, anim.to.length) - 1) * 50 + 150
    : 0

  return (
    <div ref={containerRef} className="ss" role="group" aria-label={`${label} selector`}>
      <div
        className="ss__value"
        tabIndex={0}
        role="spinbutton"
        aria-label={label}
        aria-valuetext={displayValue}
        aria-valuenow={getValueNow?.(displayValue)}
        aria-valuemin={valueMin}
        aria-valuemax={valueMax}
        aria-live="polite"
        aria-atomic="true"
        onKeyDown={handleKeyDown}
      >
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

      <div className="ss__actions">
        <button
          type="button"
          className="ss__button"
          aria-label={`Next ${label.toLowerCase()}`}
          onClick={() => changeValue(1)}
        >
          <span className="ss__chevron ss__chevron--up" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="ss__button"
          aria-label={`Previous ${label.toLowerCase()}`}
          onClick={() => changeValue(-1)}
        >
          <span className="ss__chevron ss__chevron--down" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default ScrollSelector
