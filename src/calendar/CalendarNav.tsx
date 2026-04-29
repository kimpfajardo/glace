import ScrollSelector from './ScrollSelector'

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const getNextMonth = (c: string) => MONTHS[(MONTHS.indexOf(c) + 1) % 12]
const getPrevMonth = (c: string) => MONTHS[(MONTHS.indexOf(c) + 11) % 12]
const getNextYear = (c: string) => String(Number(c) + 1)
const getPrevYear = (c: string) => String(Number(c) - 1)

interface CalendarNavProps {
  month: number
  year: number
  onMonthChange: (month: number) => void
  onYearChange: (year: number) => void
}

const CalendarNav = ({ month, year, onMonthChange, onYearChange }: CalendarNavProps) => (
  <>
    <ScrollSelector
      label="Month"
      value={MONTHS[month]}
      onChange={v => onMonthChange(MONTHS.indexOf(v))}
      getNext={getNextMonth}
      getPrev={getPrevMonth}
      getValueNow={v => MONTHS.indexOf(v) + 1}
      valueMin={1}
      valueMax={12}
    />
    <ScrollSelector
      label="Year"
      value={String(year)}
      onChange={v => onYearChange(Number(v))}
      getNext={getNextYear}
      getPrev={getPrevYear}
      getValueNow={Number}
    />
  </>
)

export default CalendarNav
