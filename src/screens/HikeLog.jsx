import { useState } from 'react'
import { HIKE_SCHEDULE } from '../data/hikeSchedule'
import Confetti from '../components/Confetti'

const PHASE_LABELS = {
  month0: 'Foundation',
  phase1: 'Base Building',
  phase2: 'Load Building',
  phase3: 'Peak Fitness',
  phase4: 'Summit Taper',
}

function HikeLogModal({ hike, existingOlivia, existingSam, onSave, onClose }) {
  const [olivia, setOlivia] = useState({
    actual_distance: existingOlivia?.actual_distance ?? hike.distance,
    actual_gain: existingOlivia?.actual_gain ?? hike.gain,
    actual_pack_weight: existingOlivia?.actual_pack_weight ?? hike.packOlivia,
    notes: existingOlivia?.notes ?? '',
  })
  const [sam, setSam] = useState({
    actual_distance: existingSam?.actual_distance ?? hike.distance,
    actual_gain: existingSam?.actual_gain ?? hike.gain,
    actual_pack_weight: existingSam?.actual_pack_weight ?? hike.packSam,
    notes: existingSam?.notes ?? '',
  })

  const Input = ({ label, value, onChange, unit }) => (
    <label className="flex flex-col gap-1">
      <span className="text-xs" style={{ color: '#7A6555' }}>{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="flex-1 rounded-xl px-3 py-2 text-sm focus:outline-none"
          style={{ background: '#F5F0EA', border: '1px solid #E5DDD5', color: '#2C1A0E' }}
          step="0.1"
        />
        {unit && <span className="text-sm flex-shrink-0" style={{ color: '#B5A497' }}>{unit}</span>}
      </div>
    </label>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full rounded-t-3xl border-t p-5 max-h-[85vh] overflow-y-auto"
        style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-base leading-tight" style={{ color: '#2C1A0E' }}>{hike.name}</h2>
            <p className="text-xs mt-0.5" style={{ color: '#7A6555' }}>{hike.location}</p>
          </div>
          <button onClick={onClose} className="text-xl px-2" style={{ color: '#B5A497' }}>×</button>
        </div>

        {/* Olivia */}
        <div className="mb-4">
          <p className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: '#4A90C4' }}>🐋 Olivia's log</p>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Input label="Distance (mi)" value={olivia.actual_distance} onChange={v => setOlivia(o => ({ ...o, actual_distance: v }))} />
            <Input label="Gain (ft)" value={olivia.actual_gain} onChange={v => setOlivia(o => ({ ...o, actual_gain: v }))} />
            <Input label="Pack weight (lb)" value={olivia.actual_pack_weight} onChange={v => setOlivia(o => ({ ...o, actual_pack_weight: v }))} />
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs" style={{ color: '#7A6555' }}>Notes</span>
            <textarea
              value={olivia.notes}
              onChange={e => setOlivia(o => ({ ...o, notes: e.target.value }))}
              rows={2}
              className="rounded-xl px-3 py-2 text-sm focus:outline-none resize-none"
              style={{ background: '#F5F0EA', border: '1px solid #E5DDD5', color: '#2C1A0E' }}
              placeholder="How did it feel?"
            />
          </label>
        </div>

        {/* Sam */}
        <div className="mb-5">
          <p className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: '#4AAE74' }}>🐨 Sam's log</p>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Input label="Distance (mi)" value={sam.actual_distance} onChange={v => setSam(s => ({ ...s, actual_distance: v }))} />
            <Input label="Gain (ft)" value={sam.actual_gain} onChange={v => setSam(s => ({ ...s, actual_gain: v }))} />
            <Input label="Pack weight (lb)" value={sam.actual_pack_weight} onChange={v => setSam(s => ({ ...s, actual_pack_weight: v }))} />
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs" style={{ color: '#7A6555' }}>Notes</span>
            <textarea
              value={sam.notes}
              onChange={e => setSam(s => ({ ...s, notes: e.target.value }))}
              rows={2}
              className="rounded-xl px-3 py-2 text-sm focus:outline-none resize-none"
              style={{ background: '#F5F0EA', border: '1px solid #E5DDD5', color: '#2C1A0E' }}
              placeholder="How did it feel?"
            />
          </label>
        </div>

        <button
          onClick={() => onSave(olivia, sam)}
          className="w-full py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-transform"
          style={{ background: '#D97757', color: '#FFFFFF' }}
        >
          Save Log
        </button>
      </div>
    </div>
  )
}

function HikeCard({ hike, isComplete, oliviaLog, samLog, onTap }) {
  const date = new Date(hike.date + 'T00:00:00')
  const now = new Date()
  const isPast = date <= now
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  const cardBg = isComplete ? '#FFF0E8' : '#FFFFFF'
  const cardBorder = isComplete ? '#F0C9B0' : hike.milestone ? '#A8DDD0' : '#E5DDD5'
  const iconBg = isComplete ? '#D97757' : hike.milestone ? '#EBF7F3' : '#F5F0EA'
  const iconColor = isComplete ? '#FFFFFF' : hike.milestone ? '#1D9E75' : '#B5A497'
  const nameColor = isComplete ? '#D97757' : hike.milestone ? '#2C1A0E' : '#7A6555'

  return (
    <button
      onClick={onTap}
      className={`w-full text-left rounded-2xl border p-4 transition-all active:scale-[0.98] ${!isPast && !isComplete ? 'opacity-50' : ''}`}
      style={{ background: cardBg, borderColor: cardBorder }}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-lg"
          style={{ background: iconBg, color: iconColor }}>
          {isComplete ? '✓' : hike.milestone ? '⭐' : hike.id === 'h22' ? '🏔' : '↑'}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="font-semibold text-sm leading-tight" style={{ color: nameColor }}>
              {hike.name}
            </p>
            {hike.milestone && !isComplete && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
                style={{ background: '#EBF7F3', color: '#1D9E75', border: '1px solid #A8DDD0' }}>
                MILESTONE
              </span>
            )}
            {isComplete && (
              <span className="text-[10px] font-bold flex-shrink-0" style={{ color: '#D97757' }}>DONE</span>
            )}
          </div>
          <p className="text-xs" style={{ color: '#7A6555' }}>{dateStr} · {hike.location}</p>
          {hike.distance > 0 && (
            <div className="flex gap-3 mt-1.5 flex-wrap">
              <span className="text-xs" style={{ color: '#7A6555' }}>{hike.distance} mi</span>
              <span className="text-xs" style={{ color: '#7A6555' }}>{hike.gain.toLocaleString()} ft gain</span>
              <span className="text-xs" style={{ color: '#4A90C4' }}>🐋 {hike.packOlivia} lb</span>
              <span className="text-xs" style={{ color: '#4AAE74' }}>🐨 {hike.packSam} lb</span>
            </div>
          )}

          {/* Logged actuals */}
          {isComplete && (oliviaLog || samLog) && (
            <div className="mt-2 pt-2 border-t flex gap-4 flex-wrap" style={{ borderColor: '#EDE8E2' }}>
              {oliviaLog && (
                <div className="text-[11px]" style={{ color: '#7A6555' }}>
                  🐋 {oliviaLog.actual_distance}mi · {oliviaLog.actual_pack_weight}lb
                </div>
              )}
              {samLog && (
                <div className="text-[11px]" style={{ color: '#7A6555' }}>
                  🐨 {samLog.actual_distance}mi · {samLog.actual_pack_weight}lb
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </button>
  )
}

export default function HikeLog({ hikes, onMilestone }) {
  const [logTarget, setLogTarget] = useState(null)
  const [confetti, setConfetti] = useState(0)

  const grouped = HIKE_SCHEDULE.reduce((acc, h) => {
    const key = h.phase
    if (!acc[key]) acc[key] = []
    acc[key].push(h)
    return acc
  }, {})

  const handleSave = async (olivia, sam) => {
    const wasComplete = hikes.isHikeComplete(logTarget.id)
    await hikes.logHike(logTarget.id, 'olivia', olivia)
    await hikes.logHike(logTarget.id, 'sam', sam)
    setLogTarget(null)
    if (!wasComplete) {
      setConfetti(c => c + 1)
      if (logTarget.milestone) onMilestone?.()
    }
  }

  const PHASE_ORDER = ['month0', 'phase1', 'phase2', 'phase3', 'phase4']

  return (
    <div className="screen-content px-4 pt-6 pb-4 flex flex-col gap-6">
      <Confetti trigger={confetti} />

      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>Hike Log</h1>
        <p className="text-sm" style={{ color: '#7A6555' }}>Tap any hike to log your actuals 🐋🐨</p>
      </div>

      {PHASE_ORDER.map(phase => {
        const hikeList = grouped[phase]
        if (!hikeList) return null
        return (
          <div key={phase}>
            <h2 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#7A6555' }}>
              {PHASE_LABELS[phase]}
            </h2>
            <div className="flex flex-col gap-2.5">
              {hikeList.map(hike => (
                <HikeCard
                  key={hike.id}
                  hike={hike}
                  isComplete={hikes.isHikeComplete(hike.id)}
                  oliviaLog={hikes.getLog(hike.id, 'olivia')}
                  samLog={hikes.getLog(hike.id, 'sam')}
                  onTap={() => setLogTarget(hike)}
                />
              ))}
            </div>
          </div>
        )
      })}

      {logTarget && (
        <HikeLogModal
          hike={logTarget}
          existingOlivia={hikes.getLog(logTarget.id, 'olivia')}
          existingSam={hikes.getLog(logTarget.id, 'sam')}
          onSave={handleSave}
          onClose={() => setLogTarget(null)}
        />
      )}
    </div>
  )
}
