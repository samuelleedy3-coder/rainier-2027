import { useMemo, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts'
import { getWeekStart, toDateStr, getCurrentPhaseInfo } from '../lib/phases'
import { HIKE_SCHEDULE } from '../data/hikeSchedule'
import { MILESTONE_EGGS, getStreakEgg, randomFrom } from '../data/messages'
import HikeLog from './HikeLog'
import Confetti from '../components/Confetti'

const ORANGE = '#D97757'
const TEAL = '#1D9E75'
const GRID = '#EDE8E2'
const OLIVIA_COLOR = '#4A90C4'
const SAM_COLOR = '#4AAE74'

const tooltipStyle = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E5DDD5',
  borderRadius: 12,
  color: '#2C1A0E',
  fontSize: 12,
}

function SectionHeader({ title, sub }) {
  return (
    <div className="mb-3">
      <h2 className="font-bold text-base" style={{ color: '#2C1A0E' }}>{title}</h2>
      {sub && <p className="text-xs mt-0.5" style={{ color: '#7A6555' }}>{sub}</p>}
    </div>
  )
}

function StatCard({ label, value, sub, emoji }) {
  return (
    <div className="rounded-2xl p-4 border flex-1" style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}>
      {emoji && <p className="text-xl mb-1">{emoji}</p>}
      <p className="text-xs mb-1" style={{ color: '#7A6555' }}>{label}</p>
      <p className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>{value}</p>
      {sub && <p className="text-xs mt-0.5" style={{ color: '#7A6555' }}>{sub}</p>}
    </div>
  )
}

function RainierReadiness({ pct }) {
  const label =
    pct < 20 ? "Just getting started, Toog 🌱" :
    pct < 40 ? "The orca and koala are building 🐋🐨" :
    pct < 60 ? "Schlepping toward summit shape 🎒" :
    pct < 80 ? "Looking strong, Toogers! ⛰" :
    "Summit-ready. Henderson & Otis are PROUD 🐕🐕"

  return (
    <div className="rounded-2xl p-4 border" style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}>
      <div className="flex justify-between items-center mb-2">
        <p className="font-semibold text-sm" style={{ color: '#2C1A0E' }}>Rainier Readiness</p>
        <p className="font-bold text-lg" style={{ color: ORANGE }}>{pct}%</p>
      </div>
      <div className="rounded-full h-3 mb-2" style={{ background: '#F5F0EA' }}>
        <div
          className="h-3 rounded-full transition-all"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${TEAL}, ${ORANGE})` }}
        />
      </div>
      <p className="text-xs italic" style={{ color: '#7A6555' }}>{label}</p>
    </div>
  )
}

export default function Progress({ workouts, hikes }) {
  const [showHikeLog, setShowHikeLog] = useState(false)
  const [confetti, setConfetti] = useState(0)

  const now = new Date()
  const phaseInfo = getCurrentPhaseInfo(now)

  // Rolling 8 weeks session data — slot-based, per person
  const weekData = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const ws = getWeekStart(now)
      ws.setDate(ws.getDate() - (7 - i) * 7)
      const { weekNumber } = getCurrentPhaseInfo(ws)
      const olivia = workouts.slotCompletions.filter(
        c => c.user_name === 'olivia' && c.week_number === weekNumber
      ).length
      const sam = workouts.slotCompletions.filter(
        c => c.user_name === 'sam' && c.week_number === weekNumber
      ).length
      return {
        week: new Date(toDateStr(ws) + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        olivia,
        sam,
      }
    })
  }, [workouts.slotCompletions, now])

  // Total elevation banked from completed hikes
  const totalVert = useMemo(() => {
    return HIKE_SCHEDULE
      .filter(h => hikes.isHikeComplete(h.id))
      .reduce((acc, h) => {
        const oLog = hikes.getLog(h.id, 'olivia')
        return acc + (oLog?.actual_gain ?? h.gain)
      }, 0)
  }, [hikes])

  // Total miles
  const totalMiles = useMemo(() => {
    return HIKE_SCHEDULE
      .filter(h => hikes.isHikeComplete(h.id))
      .reduce((acc, h) => {
        const oLog = hikes.getLog(h.id, 'olivia')
        return acc + (oLog?.actual_distance ?? h.distance)
      }, 0)
  }, [hikes])

  // Rainier Readiness Index (0–100)
  const readinessPct = useMemo(() => {
    const phaseProgress = Math.min(100, Math.round(((phaseInfo.weekInPhase - 1) / (phaseInfo.endWeek - phaseInfo.startWeek + 1)) * 100))
    const recentWeeks = weekData.slice(-4)
    // Max 5 slots × 2 people = 10 per week, 4 weeks = 40
    const avgCompletion = recentWeeks.reduce((s, w) => s + w.olivia + w.sam, 0) / (4 * 10) * 100
    const hikePct = (HIKE_SCHEDULE.filter(h => hikes.isHikeComplete(h.id)).length / HIKE_SCHEDULE.length) * 100
    return Math.round((phaseProgress * 0.4) + (Math.min(100, avgCompletion) * 0.4) + (hikePct * 0.2))
  }, [phaseInfo, weekData, hikes])

  // Joint streak — weeks where both completed 4+ sessions
  const streak = useMemo(() => {
    let count = 0
    for (let i = 7; i >= 0; i--) {
      const ws = getWeekStart(now)
      ws.setDate(ws.getDate() - i * 7)
      const { weekNumber } = getCurrentPhaseInfo(ws)
      const oDone = workouts.slotCompletions.filter(c => c.user_name === 'olivia' && c.week_number === weekNumber).length
      const sDone = workouts.slotCompletions.filter(c => c.user_name === 'sam' && c.week_number === weekNumber).length
      if (oDone >= 4 && sDone >= 4) count++
      else if (i < 7) break
    }
    return count
  }, [workouts.slotCompletions])

  const hikesComplete = HIKE_SCHEDULE.filter(h => hikes.isHikeComplete(h.id)).length
  const phaseWeeks = phaseInfo.endWeek - phaseInfo.startWeek + 1
  const phasePct = Math.round(((phaseInfo.weekInPhase - 1) / phaseWeeks) * 100)

  if (showHikeLog) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        <div className="flex-shrink-0 px-4 pt-5 pb-2 flex items-center gap-3" style={{ borderBottom: '1px solid #E5DDD5' }}>
          <button
            onClick={() => setShowHikeLog(false)}
            className="text-sm font-semibold px-3 py-1.5 rounded-xl active:scale-95 transition-transform"
            style={{ background: '#FFF0E8', border: '1px solid #F0C9B0', color: '#D97757' }}
          >
            ← Back
          </button>
          <p className="font-bold" style={{ color: '#2C1A0E' }}>Hike Log</p>
        </div>
        <HikeLog hikes={hikes} onMilestone={() => setConfetti(c => c + 1)} />
        <Confetti trigger={confetti} />
      </div>
    )
  }

  return (
    <div className="screen-content px-4 pt-5 pb-4 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>Progress</h1>
        <p className="text-sm" style={{ color: '#7A6555' }}>
          Building together toward the summit 🐋🐨
          {streak > 0 && <span> · <span style={{ color: ORANGE }}>🔥 {getStreakEgg(streak)}</span></span>}
        </p>
      </div>

      {/* Rainier Readiness */}
      <RainierReadiness pct={readinessPct} />

      {/* Quick stats */}
      <div className="flex gap-2.5">
        <StatCard emoji="🗓" label="Sessions logged" value={workouts.slotCompletions.length} sub="both climbers" />
        <StatCard emoji="🐋🐨" label="Joint streak" value={streak} sub={`week${streak !== 1 ? 's' : ''} · both at 4+`} />
      </div>
      <div className="flex gap-2.5">
        <StatCard emoji="⛰" label="Vert banked" value={totalVert > 0 ? `${totalVert.toLocaleString()}ft` : '—'} sub="from logged hikes" />
        <StatCard emoji="🥾" label="Trail miles" value={totalMiles > 0 ? `${totalMiles.toFixed(1)}mi` : '—'} sub="completed hikes" />
      </div>

      {/* Hike log link */}
      <button
        onClick={() => setShowHikeLog(true)}
        className="w-full rounded-2xl p-4 border flex items-center justify-between active:scale-[0.98] transition-transform"
        style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🥾</span>
          <div className="text-left">
            <p className="font-semibold text-sm" style={{ color: '#2C1A0E' }}>Hike Log</p>
            <p className="text-xs" style={{ color: '#7A6555' }}>{hikesComplete}/{HIKE_SCHEDULE.length} complete · Tap to log actuals</p>
          </div>
        </div>
        <span style={{ color: '#D97757' }}>›</span>
      </button>

      {/* Weekly sessions chart */}
      <div>
        <SectionHeader title="Weekly sessions" sub="Rolling 8 weeks · 5 slots each · 🐋 Olivia + 🐨 Sam" />
        <div className="rounded-2xl p-4 border" style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weekData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="week" tick={{ fill: '#B5A497', fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 10]} tick={{ fill: '#B5A497', fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: '#00000008' }}
                formatter={(value, name) => [value, name === 'olivia' ? '🐋 Olivia' : '🐨 Sam']}
              />
              <Legend
                formatter={name => (
                  <span style={{ color: '#7A6555', fontSize: 11 }}>
                    {name === 'olivia' ? '🐋 Olivia' : '🐨 Sam'}
                  </span>
                )}
              />
              <Bar dataKey="olivia" stackId="a" fill={OLIVIA_COLOR} maxBarSize={32} />
              <Bar dataKey="sam" stackId="a" fill={SAM_COLOR} radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Milestones */}
      <div>
        <SectionHeader title="Milestones" sub="The big moments — Henderson & Otis are watching 🐕" />
        <div className="flex flex-col gap-2.5">
          {HIKE_SCHEDULE.filter(h => h.milestone).map(h => {
            const done = hikes.isHikeComplete(h.id)
            return (
              <div key={h.id} className={`flex items-center gap-3 p-3.5 rounded-2xl border ${done ? '' : 'opacity-50'}`}
                style={{
                  background: done ? '#FFF0E8' : '#FFFFFF',
                  borderColor: done ? '#F0C9B0' : '#E5DDD5',
                }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                  style={{ background: done ? ORANGE : '#F5F0EA', color: done ? '#FFFFFF' : '#B5A497' }}>
                  {done ? '✓' : '⭐'}
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: done ? ORANGE : '#7A6555' }}>
                    {h.name.replace(/^🏔 /, '')}
                  </p>
                  <p className="text-xs" style={{ color: '#7A6555' }}>
                    {new Date(h.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                  {done && <p className="text-xs italic mt-0.5" style={{ color: '#B5A497' }}>{randomFrom(MILESTONE_EGGS)}</p>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
