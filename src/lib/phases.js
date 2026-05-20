export const START_DATE = new Date('2026-05-19T00:00:00')
export const SUMMIT_DATE = new Date('2027-07-15T00:00:00')

const PHASES = [
  { key: 'month0', name: 'Foundation', startWeek: 0, endWeek: 3 },
  { key: 'phase1', name: 'Base Building', startWeek: 4, endWeek: 16 },
  { key: 'phase2', name: 'Load Building', startWeek: 17, endWeek: 29 },
  { key: 'phase3', name: 'Peak Fitness', startWeek: 30, endWeek: 42 },
  { key: 'phase4', name: 'Summit Taper', startWeek: 43, endWeek: 60 },
]

export function getWeeksSinceStart(from = new Date()) {
  const msPerWeek = 7 * 24 * 60 * 60 * 1000
  return Math.floor((from - START_DATE) / msPerWeek)
}

export function getCurrentPhaseInfo(from = new Date()) {
  const weeks = getWeeksSinceStart(from)
  if (weeks < 0) return { ...PHASES[0], weekNumber: 1, weekInPhase: 1 }
  const phase = PHASES.find(p => weeks >= p.startWeek && weeks <= p.endWeek) ?? PHASES[PHASES.length - 1]
  const weekInPhase = weeks - phase.startWeek + 1
  return { ...phase, weekNumber: weeks + 1, weekInPhase }
}

export function getDaysUntilSummit(from = new Date()) {
  return Math.ceil((SUMMIT_DATE - from) / (24 * 60 * 60 * 1000))
}

// Returns Monday of the current week
export function getWeekStart(from = new Date()) {
  const d = new Date(from)
  const day = d.getDay()
  const diff = (day === 0 ? -6 : 1 - day)
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

// Returns YYYY-MM-DD string for a date (local time, not UTC)
export function toDateStr(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// Returns Date object for a YYYY-MM-DD string (local midnight)
export function fromDateStr(s) {
  return new Date(s + 'T00:00:00')
}

export function getWeekDates(weekStart) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    return d
  })
}

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const DAY_NAMES_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
