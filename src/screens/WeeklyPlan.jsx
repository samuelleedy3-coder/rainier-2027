import { useState } from 'react'
import { getCurrentPhaseInfo, getWeekStart, getWeekDates, toDateStr, DAY_NAMES_LONG } from '../lib/phases'
import { WEEKLY_TEMPLATES } from '../data/weeklyTemplates'
import { BOTH_DONE_EGGS, REST_DAY_EGGS, randomFrom, maybeEasterEgg } from '../data/messages'
import SessionPill from '../components/SessionPill'
import Confetti from '../components/Confetti'

const STATE_LABELS = {
  none:   { label: 'Mark done', text: '#B5A497' },
  olivia: { label: '🐋 Olivia done', text: '#4A90C4' },
  sam:    { label: '🐨 Sam done', text: '#4AAE74' },
  both:   { label: null, text: '#D97757' },
}

function DayCard({ date, dayIndex, template, state, onTap, isToday }) {
  const [tapping, setTapping] = useState(false)
  if (!template) return null

  const stateInfo = STATE_LABELS[state]
  const bothMessage = state === 'both'
    ? (maybeEasterEgg(BOTH_DONE_EGGS) ?? '✓ Both done!')
    : null
  const restMessage = template.type === 'rest'
    ? maybeEasterEgg(REST_DAY_EGGS)
    : null

  const handleTap = async () => {
    setTapping(true)
    await onTap()
    setTapping(false)
  }

  const borderColor = isToday ? '#D9775780' : state === 'both' ? '#D9775730' : '#E5DDD5'

  const btnBg =
    state === 'olivia' ? '#EBF4FF' :
    state === 'sam'    ? '#EBF5EE' :
    state === 'both'   ? '#FFF0E8' :
    '#F5F0EA'

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ background: '#FFFFFF', borderColor }}>
      {/* Day header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
            style={{
              background: isToday ? '#D97757' : '#F5F0EA',
              color: isToday ? '#FFFFFF' : '#7A6555',
            }}
          >
            {date.getDate()}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: isToday ? '#2C1A0E' : '#7A6555' }}>
              {DAY_NAMES_LONG[dayIndex]}
            </p>
            {isToday && <p className="text-xs font-semibold" style={{ color: '#D97757' }}>Today</p>}
          </div>
        </div>
        <SessionPill type={template.type} />
      </div>

      {/* Rest day */}
      {template.type === 'rest' ? (
        <div className="px-4 pb-4 text-sm" style={{ color: '#7A6555' }}>
          {restMessage ?? 'Rest up — recovery is training.'}
        </div>
      ) : (
        <>
          {/* Workout descriptions */}
          <div className="px-4 pb-3 space-y-2">
            <div className="flex gap-2 items-start">
              <span className="text-xs mt-0.5 flex-shrink-0">🐋</span>
              <p className="text-xs leading-relaxed" style={{ color: '#7A6555' }}>{template.olivia}</p>
            </div>
            <div className="flex gap-2 items-start">
              <span className="text-xs mt-0.5 flex-shrink-0">🐨</span>
              <p className="text-xs leading-relaxed" style={{ color: '#7A6555' }}>{template.sam}</p>
            </div>
          </div>

          {/* Completion button */}
          <button
            onClick={handleTap}
            disabled={tapping}
            className="w-full flex items-center justify-center gap-2 py-3 border-t transition-all active:scale-95 rounded-b-2xl"
            style={{ background: btnBg, borderColor: '#EDE8E2' }}
          >
            {state === 'both' ? (
              <span className="text-sm font-semibold" style={{ color: stateInfo.text }}>
                {bothMessage}
              </span>
            ) : (
              <span className="text-sm font-semibold" style={{ color: stateInfo.text }}>
                {state === 'none' ? '○ ' : ''}{stateInfo.label}
              </span>
            )}
          </button>
        </>
      )}
    </div>
  )
}

export default function WeeklyPlan({ workouts }) {
  const [confetti, setConfetti] = useState(0)
  const [weekOffset, setWeekOffset] = useState(0)

  const now = new Date()
  const baseWeekStart = getWeekStart(now)
  const weekStart = new Date(baseWeekStart)
  weekStart.setDate(weekStart.getDate() + weekOffset * 7)

  const phaseInfo = getCurrentPhaseInfo(weekStart)
  const template = WEEKLY_TEMPLATES[phaseInfo.key]
  const weekDates = getWeekDates(weekStart)

  const weekLabel = weekOffset === 0 ? 'This Week'
    : weekOffset === -1 ? 'Last Week'
    : weekOffset === 1 ? 'Next Week'
    : weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  const handleTap = async (date, dayIndex) => {
    const dateStr = toDateStr(date)
    const next = await workouts.cycleDay(
      dateStr,
      phaseInfo.key,
      phaseInfo.weekNumber,
      template[dayIndex]?.type ?? 'rest'
    )
    if (next === 'both') setConfetti(c => c + 1)
  }

  return (
    <div className="screen-content px-4 pt-5 pb-4 flex flex-col gap-4">
      <Confetti trigger={confetti} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>Weekly Plan</h1>
          <p className="text-sm" style={{ color: '#7A6555' }}>{phaseInfo.name} · schvitz time 🐋🐨</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setWeekOffset(w => w - 1)}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors active:scale-95"
            style={{ background: '#F5F0EA', border: '1px solid #E5DDD5', color: '#7A6555' }}
          >
            ‹
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            className="px-3 h-8 rounded-xl border text-xs font-semibold transition-colors"
            style={{
              background: weekOffset === 0 ? '#FFF0E8' : '#F5F0EA',
              borderColor: weekOffset === 0 ? '#D9775760' : '#E5DDD5',
              color: weekOffset === 0 ? '#D97757' : '#7A6555',
            }}
          >
            {weekLabel}
          </button>
          <button
            onClick={() => setWeekOffset(w => w + 1)}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors active:scale-95"
            style={{ background: '#F5F0EA', border: '1px solid #E5DDD5', color: '#7A6555' }}
          >
            ›
          </button>
        </div>
      </div>

      {/* Day cards */}
      <div className="flex flex-col gap-3">
        {weekDates.map((date, i) => {
          const dateStr = toDateStr(date)
          const todayStr = toDateStr(now)
          return (
            <DayCard
              key={dateStr}
              date={date}
              dayIndex={i}
              template={template?.[i]}
              state={workouts.getState(dateStr)}
              isToday={dateStr === todayStr}
              onTap={() => handleTap(date, i)}
            />
          )
        })}
      </div>
    </div>
  )
}
