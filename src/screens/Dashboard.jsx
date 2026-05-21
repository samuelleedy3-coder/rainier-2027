import { useMemo } from 'react'
import { getCurrentPhaseInfo, getDaysUntilSummit, getWeekStart, getWeekDates, toDateStr } from '../lib/phases'
import { WEEKLY_TEMPLATES } from '../data/weeklyTemplates'
import { HIKE_SCHEDULE, getNextMilestone } from '../data/hikeSchedule'
import { getGreeting, PHASE_INTROS, COUNTDOWN_EGGS, REST_DAY_EGGS, randomFrom, maybeEasterEgg } from '../data/messages'
import SessionPill from '../components/SessionPill'

const PROFILE_ICONS = { olivia: '🐋', sam: '🐨' }

function Card({ children, accent, className = '' }) {
  return (
    <div className={`rounded-2xl p-4 border ${className}`} style={{
      background: '#FFFFFF',
      borderColor: accent ? '#D9775740' : '#E5DDD5',
    }}>
      {children}
    </div>
  )
}

function TodayCard({ profile, dayTemplate }) {
  if (!dayTemplate) return null
  const myWorkout = profile === 'olivia' ? dayTemplate.olivia : dayTemplate.sam
  const icon = PROFILE_ICONS[profile]
  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span>{icon}</span>
          <span className="text-sm font-semibold capitalize" style={{ color: '#7A6555' }}>{profile}'s session</span>
        </div>
        <SessionPill type={dayTemplate.type} />
      </div>
      <p className="text-sm leading-relaxed" style={{ color: '#7A6555' }}>{myWorkout}</p>
    </Card>
  )
}

function CountdownCard({ days }) {
  const egg = useMemo(() => maybeEasterEgg(COUNTDOWN_EGGS), [])
  return (
    <div className="rounded-2xl p-4 border" style={{ background: 'linear-gradient(135deg, #FFF8F4, #FFF0E8)', borderColor: '#F0C9B0' }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#D97757' }}>Summit Countdown</p>
          <p className="text-3xl font-bold" style={{ color: '#2C1A0E' }}>{days.toLocaleString()}</p>
          <p className="text-sm" style={{ color: '#7A6555' }}>days to Mt. Rainier</p>
        </div>
        <div className="text-4xl">⛰</div>
      </div>
      {egg && <p className="text-xs mt-3 italic" style={{ color: '#B5A497' }}>{egg}</p>}
    </div>
  )
}

function MilestoneCard({ hike }) {
  if (!hike) return (
    <Card accent>
      <p className="font-semibold text-center" style={{ color: '#D97757' }}>🎉 All milestones done, Toogers!</p>
      <p className="text-sm mt-1 text-center" style={{ color: '#7A6555' }}>Henderson, Otis & Sunny are SO proud.</p>
    </Card>
  )

  const date = new Date(hike.date + 'T00:00:00')
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#D97757' }}>Next Milestone ⭐</p>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg" style={{ background: '#FFF0E8', border: '1px solid #F0C9B0' }}>
          ⭐
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm leading-tight" style={{ color: '#2C1A0E' }}>{hike.name}</p>
          <p className="text-xs mt-0.5" style={{ color: '#7A6555' }}>{dateStr} · {hike.location}</p>
          {hike.distance > 0 && (
            <p className="text-xs mt-0.5" style={{ color: '#B5A497' }}>
              {hike.distance} mi · {hike.gain.toLocaleString()} ft gain
            </p>
          )}
        </div>
      </div>
    </Card>
  )
}

export default function Dashboard({ profile, workouts, hikes }) {
  const now = new Date()
  const phaseInfo = getCurrentPhaseInfo(now)
  const daysLeft = getDaysUntilSummit(now)
  const weekStart = getWeekStart(now)
  const weekDates = getWeekDates(weekStart)
  const weekDateStrs = weekDates.map(toDateStr)

  const todayDow = useMemo(() => {
    const day = now.getDay()
    return day === 0 ? 6 : day - 1
  }, [now])

  const template = WEEKLY_TEMPLATES[phaseInfo.key]
  const todayTemplate = template?.[todayDow] ?? null
  const weeklyDone = workouts.weekStats(weekDateStrs).done
  const weeklyTotal = (template?.length ?? 5) * 2 // 5 slots × 2 people = 10
  const completedIds = hikes.getCompletedIds()
  const nextMilestone = getNextMilestone(completedIds)
  const greeting = useMemo(() => getGreeting(), [])
  const phaseIntro = PHASE_INTROS[phaseInfo.key]
  const profileIcon = PROFILE_ICONS[profile] ?? '🐋'

  return (
    <div className="screen-content px-4 pt-5 pb-4 flex flex-col gap-4">
      {/* Greeting */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-0.5" style={{ color: '#D97757' }}>{phaseInfo.name} · Week {phaseInfo.weekInPhase}</p>
        <h1 className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>
          {profileIcon} {greeting}
        </h1>
        <p className="text-sm mt-1 italic" style={{ color: '#B5A497' }}>{phaseIntro}</p>
      </div>

      {/* Countdown */}
      <CountdownCard days={daysLeft} />

      {/* Weekly ring */}
      <div className="rounded-2xl p-4 border" style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="font-semibold" style={{ color: '#2C1A0E' }}>This Week</p>
            <p className="text-xs mt-0.5" style={{ color: '#7A6555' }}>Sessions done together</p>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold" style={{ color: '#D97757' }}>{weeklyDone}</span>
            <span className="text-base font-semibold" style={{ color: '#B5A497' }}>/ {weeklyTotal}</span>
          </div>
        </div>
        <div className="flex gap-1.5">
          {weekDates.map((d, i) => {
            const ds = toDateStr(d)
            const state = workouts.getState(ds)
            const isToday = ds === toDateStr(now)
            const dayLabel = ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]
            const bg =
              state === 'both' ? '#D97757' :
              state === 'olivia' || state === 'sam' ? '#D9775760' :
              '#F5F0EA'
            return (
              <div key={ds} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full aspect-square rounded-lg flex items-center justify-center"
                  style={{
                    background: bg,
                    outline: isToday ? '2px solid #D97757' : 'none',
                    outlineOffset: '2px',
                  }}
                >
                  {state === 'both' && <span className="text-xs text-white">✓</span>}
                  {(state === 'olivia' || state === 'sam') && <span style={{ fontSize: 10, color: '#D97757' }}>½</span>}
                </div>
                <span style={{ fontSize: 10, color: isToday ? '#D97757' : '#B5A497', fontWeight: isToday ? 700 : 400 }}>{dayLabel}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Today's session */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#7A6555' }}>Today's Session</p>
        {todayTemplate ? (
          todayTemplate.type === 'rest' ? (
            <Card>
              <p className="text-2xl mb-1">🐨</p>
              <p className="font-semibold" style={{ color: '#2C1A0E' }}>Rest Day</p>
              <p className="text-sm mt-1" style={{ color: '#7A6555' }}>
                {randomFrom(REST_DAY_EGGS)}
              </p>
            </Card>
          ) : (
            <TodayCard profile={profile} dayTemplate={todayTemplate} />
          )
        ) : (
          <Card><p className="text-sm" style={{ color: '#7A6555' }}>No session scheduled today.</p></Card>
        )}
      </div>

      {/* Next milestone */}
      <MilestoneCard hike={nextMilestone} />

      {/* Phase footer */}
      <div className="rounded-xl p-3 border" style={{ background: '#F5F0EA', borderColor: '#E5DDD5' }}>
        <p className="text-xs text-center" style={{ color: '#CFC4BA' }}>
          {phaseInfo.name} · Week {phaseInfo.weekInPhase} of {phaseInfo.endWeek - phaseInfo.startWeek + 1} · Overall week {phaseInfo.weekNumber}
        </p>
      </div>
    </div>
  )
}
