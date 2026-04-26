import { useState } from 'react'

const today = new Date()

const useCalendar = (
  initialMonth = today.getMonth(),
  initialYear = today.getFullYear(),
) => {
  const [month, setMonthState] = useState(initialMonth)
  const [year, setYearState] = useState(initialYear)

  const offset = 6 - new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const [displayedDays, setDisplayedDays] = useState(daysInMonth)

  const setMonth = (newMonth: number) => {
    const newOffset = 6 - new Date(year, newMonth, 1).getDay()
    setMonthState(newMonth)
    if (newOffset === offset)
      setDisplayedDays(new Date(year, newMonth + 1, 0).getDate())
  }

  const setYear = (newYear: number) => {
    const newOffset = 6 - new Date(newYear, month, 1).getDay()
    setYearState(newYear)
    if (newOffset === offset)
      setDisplayedDays(new Date(newYear, month + 1, 0).getDate())
  }

  const handleOverlaySettled = () => setDisplayedDays(daysInMonth)

  return { month, year, offset, daysInMonth: displayedDays, setMonth, setYear, handleOverlaySettled }
}

export default useCalendar
