import { Grainient } from './backgrounds'
import { CalendarCard, CalendarNav } from './calendar'
import useCalendar from './calendar/useCalendar'
import { Credits } from './credits'

const App = () => {
  const { month, year, offset, daysInMonth, setMonth, setYear, handleOverlaySettled } = useCalendar()

  return (
    <>
      <Grainient month={month} />

      <div className="fixed top-8 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10">
        <CalendarNav
          month={month}
          year={year}
          onMonthChange={setMonth}
          onYearChange={setYear}
        />
      </div>

      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <CalendarCard
          offset={offset}
          daysInMonth={daysInMonth}
          onOverlaySettled={handleOverlaySettled}
        />
      </div>

      <Credits />
    </>
  )
}

export default App
