import { useState } from 'react'
import { getCurrentPhaseInfo, getWeekStart, getWeekDates, toDateStr, DAY_NAMES_LONG } from '../lib/phases'
import { WEEKLY_TEMPLATES } from '../data/weeklyTemplates'
import { BOTH_DONE_EGGS, maybeEasterEgg } from '../data/messages'
import SessionPill from '../components/SessionPill'
import Confetti from '../components/Confetti'

const PROFILE_META = {
  olivia: { icon: '🐋', name: 'Olivia', color: '#4A90C4', bg: '#EBF4FF', border: '#C5D9F0' },
  sam:    { icon: '🐨', name: 'Sam',    color: '#4AAE74', bg: '#EBF5EE', border: '#B8DCC0' },
}

function DayCard({ date, dayIndex, template, state, profile, onTap, isToday }) {
  const [tapping, setTapping] = useState(false)
  if (!template) return null

  const me = PROFILE_META[profile]
  const otherProfile = profile === 'olivia' ? 'sam' : 'olivia'
  const other = PROFILE_META[otherProfile]

  const myDone = state === profile || state === 'both'
  const otherDone = state === otherProfile || state === 'both'
  const bothDone = state === 'both'

  const myWorkout = template[profile]
  const isRest = template.type === 'rest'

  const handleTap = async () => {
    if (myDone) return // already done, no action
    setTapping(true)
    await onTap()
    setTapping(false)
  }

  const borderColor = bothDone
    ? '#D9775740'
    : isToday
    ? '#D9775780'
    : '#E5DDD5'

  // Button appearance
  const btnContent = () => {
    if (bothDone) {
      const egg = maybeEasterEgg(BOTH_DONE_EGGS)
      return {
        label: egg ?? '✓ Both done!',
        bg: '#FFF0E8',
        border: '#F0C9B0',
        color: '#D97757',
        clickable: false,
      }
    }
    if (myDone) {
      return {
        label: `✓ You're done — waiting on ${other.icon} ${other.name}`,
        bg: me.bg,
        border: me.border,
        color: me.color,
        clickable: false,
      }
    }
    if (otherDone) {
      return {
        label: `${other.icon} ${other.name}'s done — add yours!`,
        bg: other.bg,
        border: other.border,
        color: other.color,
        clickable: true,
      }
    }
    return {
      label: '○ Mark done',
      bg: '#F5F0EA',
      border: '#E5DDD5',
      color: '#B5A497',
      clickable: true,
    }
  }

  const btn = btnContent()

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

      {/* Workout or rest */}
      {isRest ? (
        <div className="px-4 pb-4 text-sm" style={{ color: '#7A6555' }}>
          Rest day — recovery is training.
        </div>
      ) : (
        <>
          <div className="px-4 pb-3">
            <p className="text-sm leading-relaxed" style={{ color: '#2C1A0E' }}>{myWorkout}</p>
          </div>

          <button
            onClick={handleTap}
            disabled={tapping || !btn.clickable}
            className="w-full flex items-center justify-center py-3 border-t transition-all active:scale-95 rounded-b-2xl"
            style={{
              background: btn.bg,
              borderColor: btn.border,
              cursor: btn.clickable ? 'pointer' : 'default',
            }}
          >
            <span className="text-sm font-semibold" style={{ color: btn.color }}>
              {btn.label}
            </span>
          </button>
        </>
      )}
    </div>
  )
}

export default function WeeklyPlan({ profile, workouts }) {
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
    const next = await workouts.markDone(
      dateStr,
      profile,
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
          <p className="text-sm" style={{ color: '#7A6555' }}>{phaseInfo.name} · Week {phaseInfo.weekInPhase}</p>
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
              profile={profile}
              isToday={dateStr === todayStr}
              onTap={() => handleTap(date, i)}
            />
          )
        })}
      </div>
    </div>
  )
}
