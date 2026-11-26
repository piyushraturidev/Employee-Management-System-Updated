export const parseDateEntryToISO = (dateEntry) => {
  if (typeof dateEntry !== 'string') return null

  const match = dateEntry.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match) return null

  const [, dayText, monthText, yearText] = match
  const day = Number(dayText)
  const month = Number(monthText)
  const year = Number(yearText)
  if (year < 1 || month < 1 || month > 12) return null

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (day < 1 || day > daysInMonth[month - 1]) return null

  return `${yearText}-${monthText}-${dayText}`
}

export const getLocalDateISO = (date = new Date()) => {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const getDeadlineValidationError = (dateEntry, today = new Date()) => {
  if (!dateEntry) return ''

  const deadlineISO = parseDateEntryToISO(dateEntry)
  if (!deadlineISO) return 'Enter a valid date in DD/MM/YYYY format.'
  if (deadlineISO < getLocalDateISO(today)) return "Deadline cannot be earlier than today's date."

  return ''
}

/**
 * Formats a date string, Date object, or timestamp to DD/MM/YYYY.
 * Prevents timezone shifting by parsing date components directly.
 *
 * Handles:
 *  - YYYY-MM-DD or YYYY/MM/DD (ISO standard, e.g. '2026-11-26' -> '26/11/2026')
 *  - MM/DD/YYYY or MM-DD-YYYY (e.g. '11/26/2026' -> '26/11/2026', '12/05/2026' -> '05/12/2026')
 *  - DD/MM/YYYY (already formatted, e.g. '26/11/2026' -> '26/11/2026')
 *  - Date instances or numeric timestamps
 *  - Natural date strings (e.g. '26 November 2026')
 */
export const formatDateToDDMMYYYY = (dateInput) => {
  if (dateInput == null || dateInput === '') return ''

  if (typeof dateInput === 'string') {
    const trimmed = dateInput.trim()
    if (!trimmed) return ''
    if (trimmed.toLowerCase() === 'no deadline set' || trimmed.toLowerCase() === 'not specified') {
      return trimmed
    }

    // Match YYYY-MM-DD or YYYY/MM/DD
    const ymd = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:T.*)?$/)
    if (ymd) {
      const [, year, month, day] = ymd
      return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`
    }

    // Match MM/DD/YYYY or DD/MM/YYYY
    const slashOrDash = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
    if (slashOrDash) {
      const [, p1, p2, year] = slashOrDash
      const num1 = parseInt(p1, 10)
      const num2 = parseInt(p2, 10)

      // If p1 > 12, it is definitely already DD/MM/YYYY
      if (num1 > 12) {
        return `${p1.padStart(2, '0')}/${p2.padStart(2, '0')}/${year}`
      }
      // If p2 > 12, it is definitely MM/DD/YYYY -> convert to DD/MM/YYYY
      if (num2 > 12) {
        return `${p2.padStart(2, '0')}/${p1.padStart(2, '0')}/${year}`
      }
      // If both <= 12, dates in the application were in MM/DD/YYYY (e.g. 12/05/2026 -> 05/12/2026)
      return `${p2.padStart(2, '0')}/${p1.padStart(2, '0')}/${year}`
    }

    // Try parsing natural date strings like '26 November 2026'
    const parsed = new Date(trimmed)
    if (!Number.isNaN(parsed.getTime())) {
      const day = String(parsed.getDate()).padStart(2, '0')
      const month = String(parsed.getMonth() + 1).padStart(2, '0')
      const year = String(parsed.getFullYear())
      return `${day}/${month}/${year}`
    }

    return trimmed
  }

  if (dateInput instanceof Date) {
    if (Number.isNaN(dateInput.getTime())) return ''
    const day = String(dateInput.getDate()).padStart(2, '0')
    const month = String(dateInput.getMonth() + 1).padStart(2, '0')
    const year = String(dateInput.getFullYear())
    return `${day}/${month}/${year}`
  }

  if (typeof dateInput === 'number') {
    const d = new Date(dateInput)
    if (Number.isNaN(d.getTime())) return ''
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const year = String(d.getFullYear())
    return `${day}/${month}/${year}`
  }

  return String(dateInput)
}

/**
 * Formats a date with a fallback string if null, empty, or undefined.
 */
export const formatDisplayDate = (dateVal, fallback = 'Not specified') => {
  if (dateVal == null || dateVal === '') return fallback
  const formatted = formatDateToDDMMYYYY(dateVal)
  return formatted || fallback
}
