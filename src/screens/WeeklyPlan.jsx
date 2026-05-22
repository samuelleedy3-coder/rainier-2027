import { useState, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import { getCurrentPhaseInfo, getWeekStart } from '../lib/phases'
import { WEEKLY_TEMPLATES } from '../data/weeklyTemplates'
import SessionPill from '../components/SessionPill'
import Confetti from '../components/Confetti'

const TYPE_LABEL = {
  cardio:   'Cardio',
  strength: 'Strength',
  stairs:   'Stairs',
  pilates:  'Pilates',
  yoga:     'Yoga',
  climbing: 'Climbing',
  hike:     'Hike',
  rest:     'Rest',
}

// ── Completion bottom sheet ───────────────────────────────────────────────────

function CompletionSheet({ slot, profile, onClose, onConfirm }) {
  const [mode, setMode] = useState(null) // null | 'suggested' | 'custom'
  const [customText, setCustomText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const dragStartY = useRef(0)

  const suggested = slot[profile]

  const handleConfirm = async (notes) => {
    setSubmitting(true)
    await onConfirm(notes)
  }

  const onTouchStart = (e) => {
    dragStartY.current = e.touches[0].clientY
    setDragging(true)
  }
  const onTouchMove = (e) => {
    const delta = e.touches[0].clientY - dragStartY.current
    if (delta > 0) setDragY(delta)
  }
  const onTouchEnd = () => {
    setDragging(false)
    if (dragY > 120) {
      onClose()
    } else {
      setDragY(0)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end"
      style={{ background: `rgba(0,0,0,${Math.max(0, 0.4 - dragY / 400)})` }}
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-3xl flex flex-col gap-4 px-6 pt-4"
        style={{
          background: '#FAF7F2',
          maxHeight: '88dvh',
          overflowY: 'auto',
          paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))',
          transform: `translateY(${dragY}px)`,
          transition: dragging ? 'none' : 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle — full-width touch target */}
        <div
          className="flex justify-center pt-1 pb-2 -mx-6 cursor-grab active:cursor-grabbing flex-shrink-0"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div className="w-12 h-1 rounded-full" style={{ background: '#E5DDD5' }} />
        </div>

        {/* Session type header */}
        <div className="flex items-center gap-3">
          <SessionPill type={slot.type} />
          <p className="font-bold text-lg" style={{ color: '#2C1A0E' }}>
            {TYPE_LABEL[slot.type] ?? slot.type}
          </p>
        </div>

        {/* Suggested workout */}
        <div className="rounded-2xl p-4 border" style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}>
          <p className="text-xs font-bold mb-1.5 tracking-widest uppercase" style={{ color: '#B5A497' }}>
            Suggested
          </p>
          <p className="text-sm leading-relaxed" style={{ color: '#2C1A0E' }}>{suggested}</p>
        </div>

        {/* Step 1: choose mode */}
        {!mode && (
          <div className="flex flex-col gap-2.5">
            <p className="text-sm font-semibold text-center" style={{ color: '#7A6555' }}>
              How did it go?
            </p>
            <button
              onClick={() => setMode('suggested')}
              className="w-full py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-transform border"
              style={{ background: '#FFF0E8', borderColor: '#F0C9B0', color: '#D97757' }}
            >
              ✓ Yep, did the suggested workout!
            </button>
            <button
              onClick={() => setMode('custom')}
              className="w-full py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-transform border"
              style={{ background: '#F5F0EA', borderColor: '#E5DDD5', color: '#7A6555' }}
            >
              Did something different
            </button>
          </div>
        )}

        {/* Step 2a: confirm suggested */}
        {mode === 'suggested' && (
          <button
            onClick={() => handleConfirm(null)}
            disabled={submitting}
            className="w-full py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-all"
            style={{
              background: submitting ? '#E5DDD5' : '#D97757',
              color: submitting ? '#B5A497' : '#FFFFFF',
            }}
          >
            {submitting ? 'Logging…' : 'Log it!'}
          </button>
        )}

        {/* Step 2b: custom description */}
        {mode === 'custom' && (
          <div className="flex flex-col gap-3">
            <div>
              <p className="text-sm font-semibold mb-2" style={{ color: '#2C1A0E' }}>
                What did you do?
              </p>
              <textarea
                value={customText}
                onChange={e => setCustomText(e.target.value)}
                placeholder="e.g. 45 min run along the Embarcadero…"
                autoFocus
                rows={3}
                className="w-full rounded-xl p-3 text-sm resize-none focus:outline-none"
                style={{ background: '#FFFFFF', border: '1px solid #E5DDD5', color: '#2C1A0E' }}
              />
            </div>
            <button
              onClick={() => handleConfirm(customText.trim() || null)}
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-all"
              style={{
                background: submitting ? '#E5DDD5' : '#D97757',
                color: submitting ? '#B5A497' : '#FFFFFF',
              }}
            >
              {submitting ? 'Logging…' : 'Log it!'}
            </button>
            <button
              onClick={() => setMode(null)}
              className="text-sm text-center py-1"
              style={{ color: '#B5A497' }}
            >
              ← Back
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Bonus workout bottom sheet ────────────────────────────────────────────────

function BonusSheet({ onClose, onConfirm }) {
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const dragStartY = useRef(0)
  const isDragging = useRef(false)

  // Attach drag to the whole sheet — but bail if touch starts inside the textarea
  const onTouchStart = (e) => {
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return
    dragStartY.current = e.touches[0].clientY
    isDragging.current = true
    setDragging(true)
  }
  const onTouchMove = (e) => {
    if (!isDragging.current) return
    const delta = e.touches[0].clientY - dragStartY.current
    if (delta > 0) setDragY(delta)
  }
  const onTouchEnd = () => {
    if (!isDragging.current) return
    isDragging.current = false
    setDragging(false)
    if (dragY > 80) { onClose() } else { setDragY(0) }
  }

  const handleConfirm = async () => {
    setSubmitting(true)
    await onConfirm(text.trim() || null)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end"
      style={{ background: `rgba(0,0,0,${Math.max(0, 0.4 - dragY / 400)})` }}
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-3xl flex flex-col gap-4 px-6 pt-4"
        style={{
          background: '#FAF7F2',
          maxHeight: '88dvh',
          overflowY: 'auto',
          paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))',
          transform: `translateY(${dragY}px)`,
          transition: dragging ? 'none' : 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        onClick={e => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Drag handle — visual affordance */}
        <div className="flex justify-center pt-1 pb-2 -mx-6 flex-shrink-0">
          <div className="w-12 h-1.5 rounded-full" style={{ background: '#D5CEC8' }} />
        </div>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full text-sm font-bold" style={{ background: '#EBF7F3', color: '#1D9E75', border: '1px solid #A8DDD0' }}>
            ⚡ Bonus
          </div>
          <p className="font-bold text-lg" style={{ color: '#2C1A0E' }}>Extra Session</p>
        </div>

        <div>
          <p className="text-sm font-semibold mb-2" style={{ color: '#2C1A0E' }}>What did you do?</p>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="e.g. 45 min spin class, extra stair laps, yoga…"
            autoFocus
            rows={3}
            className="w-full rounded-xl p-3 text-sm resize-none focus:outline-none"
            style={{ background: '#FFFFFF', border: '1px solid #E5DDD5', color: '#2C1A0E' }}
          />
        </div>

        <button
          onClick={handleConfirm}
          disabled={submitting || !text.trim()}
          className="w-full py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-all"
          style={{
            background: submitting || !text.trim() ? '#E5DDD5' : '#1D9E75',
            color: submitting || !text.trim() ? '#B5A497' : '#FFFFFF',
          }}
        >
          {submitting ? 'Logging…' : 'Log bonus session'}
        </button>
      </div>
    </div>
  )
}

// ── Bonus card (at bottom of slot list) ───────────────────────────────────────

function BonusCard({ bonusWorkouts, onAdd }) {
  return (
    <div className="flex flex-col gap-3">
      {/* Already-logged bonus workouts */}
      {bonusWorkouts.map((bw, i) => (
        <div
          key={bw.slot_index}
          className="rounded-2xl border overflow-hidden"
          style={{ background: '#FFFFFF', borderColor: '#A8DDD0', opacity: 0.85 }}
        >
          <div className="flex items-center justify-between px-4 pt-4 pb-3">
            <div className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: '#EBF7F3', color: '#1D9E75', border: '1px solid #A8DDD0' }}>
              ⚡ Bonus {bonusWorkouts.length > 1 ? i + 1 : ''}
            </div>
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
              style={{ background: '#EBF7F3', color: '#1D9E75' }}
            >
              <span>✓</span><span>Done</span>
            </div>
          </div>
          <div className="px-4 pb-4">
            <p className="text-sm leading-relaxed" style={{ color: '#2C1A0E' }}>{bw.notes}</p>
          </div>
        </div>
      ))}

      {/* Add button */}
      <button
        onClick={onAdd}
        className="w-full rounded-2xl border py-4 flex items-center justify-center gap-2 text-sm font-semibold active:scale-[0.98] transition-transform"
        style={{ background: '#EBF7F3', borderColor: '#A8DDD0', borderStyle: 'dashed', color: '#1D9E75' }}
      >
        <span className="text-lg leading-none">+</span>
        Add bonus session
      </button>
    </div>
  )
}

// ── Individual slot card ──────────────────────────────────────────────────────

function SlotCard({ slot, slotIndex, profile, phaseKey, weekNumber, workouts, onTap }) {
  const state = workouts.getSlotState(phaseKey, weekNumber, slotIndex)
  const myDone = state === profile || state === 'both'
  const myRecord = workouts.getSlotRecord(phaseKey, weekNumber, slotIndex, profile)

  // What to show as the "actual" workout body
  const actualText = myRecord?.notes ?? slot[profile]
  const didCustom = Boolean(myRecord?.notes)

  if (myDone) {
    return (
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ background: '#FFFFFF', borderColor: '#E5DDD5', opacity: 0.75 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <SessionPill type={slot.type} />
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
            style={{ background: '#FFF0E8', color: '#D97757' }}
          >
            <span>✓</span>
            <span>Done</span>
          </div>
        </div>

        {/* Actual workout */}
        <div className="px-4 pb-4">
          {didCustom ? (
            <>
              <p className="text-xs font-semibold mb-1 uppercase tracking-wide" style={{ color: '#B5A497' }}>
                What you did
              </p>
              <p className="text-sm leading-relaxed" style={{ color: '#2C1A0E' }}>{actualText}</p>
            </>
          ) : (
            <p className="text-sm leading-relaxed line-through" style={{ color: '#B5A497' }}>
              {actualText}
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <SessionPill type={slot.type} />
        <div
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold"
          style={{ background: '#F5F0EA', color: '#CFC4BA' }}
        >
          <span>○</span>
          <span>Pending</span>
        </div>
      </div>

      {/* Workout description */}
      <div className="px-4 pb-3">
        <p className="text-sm leading-relaxed" style={{ color: '#2C1A0E' }}>
          {slot[profile]}
        </p>
      </div>

      {/* Log button */}
      <button
        onClick={onTap}
        className="w-full flex items-center justify-center gap-2 py-3 border-t text-sm font-semibold active:scale-[0.98] transition-transform"
        style={{ borderColor: '#EDE8E2', background: '#F5F0EA', color: '#7A6555' }}
      >
        ○ Log this session
      </button>
    </div>
  )
}

// ── Main screen ───────────────────────────────────────────────────────────────

export default function WeeklyPlan({ profile, workouts }) {
  const [confetti, setConfetti] = useState(0)
  const [weekOffset, setWeekOffset] = useState(0)
  const [activeSheet, setActiveSheet] = useState(null)
  const [bonusSheet, setBonusSheet] = useState(false)

  const now = new Date()
  const baseWeekStart = getWeekStart(now)
  const weekStart = new Date(baseWeekStart)
  weekStart.setDate(weekStart.getDate() + weekOffset * 7)

  const phaseInfo = getCurrentPhaseInfo(weekStart)
  const slots = WEEKLY_TEMPLATES[phaseInfo.key] ?? []
  const restDays = 7 - slots.length

  const weekLabel =
    weekOffset === 0 ? 'This Week'
    : weekOffset === -1 ? 'Last Week'
    : weekOffset === 1 ? 'Next Week'
    : weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  const myDoneCount = slots.filter((_, i) => {
    const s = workouts.getSlotState(phaseInfo.key, phaseInfo.weekNumber, i)
    return s === profile || s === 'both'
  }).length

  const handleConfirm = useCallback(async (notes) => {
    if (activeSheet === null) return
    const slot = slots[activeSheet]
    await workouts.markSlotDone(
      phaseInfo.key,
      phaseInfo.weekNumber,
      activeSheet,
      slot.type,
      profile,
      notes
    )
    setActiveSheet(null)
    setConfetti(c => c + 1)
  }, [activeSheet, slots, phaseInfo, profile, workouts])

  const handleBonusConfirm = useCallback(async (notes) => {
    await workouts.markBonusWorkout(phaseInfo.key, phaseInfo.weekNumber, profile, notes)
    setBonusSheet(false)
    setConfetti(c => c + 1)
  }, [phaseInfo, profile, workouts])

  const bonusWorkouts = workouts.getBonusWorkouts(phaseInfo.key, phaseInfo.weekNumber, profile)

  return (
    <div className="screen-content px-4 pt-5 pb-4 flex flex-col gap-4">
      <Confetti trigger={confetti} />

      {activeSheet !== null && slots[activeSheet] && createPortal(
        <CompletionSheet
          slot={slots[activeSheet]}
          profile={profile}
          onClose={() => setActiveSheet(null)}
          onConfirm={handleConfirm}
        />,
        document.body
      )}
      {bonusSheet && createPortal(
        <BonusSheet
          onClose={() => setBonusSheet(false)}
          onConfirm={handleBonusConfirm}
        />,
        document.body
      )}

      {/* Header + week nav */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>Weekly Plan</h1>
          <p className="text-sm" style={{ color: '#7A6555' }}>
            {phaseInfo.name} · Week {phaseInfo.weekInPhase}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setWeekOffset(w => w - 1)}
            className="w-8 h-8 rounded-xl flex items-center justify-center active:scale-95 transition-transform"
            style={{ background: '#F5F0EA', border: '1px solid #E5DDD5', color: '#7A6555' }}
          >
            ‹
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            className="px-3 h-8 rounded-xl border text-xs font-semibold"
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
            className="w-8 h-8 rounded-xl flex items-center justify-center active:scale-95 transition-transform"
            style={{ background: '#F5F0EA', border: '1px solid #E5DDD5', color: '#7A6555' }}
          >
            ›
          </button>
        </div>
      </div>

      {/* Week summary */}
      <div
        className="rounded-2xl p-4 border flex items-center justify-between"
        style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}
      >
        <div>
          <p className="text-xs mb-0.5" style={{ color: '#7A6555' }}>Sessions done</p>
          <p className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>
            {myDoneCount}
            <span className="text-base font-normal ml-1" style={{ color: '#B5A497' }}>
              / {slots.length}
            </span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs mb-0.5" style={{ color: '#7A6555' }}>Rest days</p>
          <p className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>{restDays}</p>
        </div>
      </div>

      {/* Slot checklist */}
      <div className="flex flex-col gap-3">
        {slots.map((slot, i) => (
          <SlotCard
            key={`${phaseInfo.key}-${phaseInfo.weekNumber}-${i}`}
            slot={slot}
            slotIndex={i}
            profile={profile}
            phaseKey={phaseInfo.key}
            weekNumber={phaseInfo.weekNumber}
            workouts={workouts}
            onTap={() => setActiveSheet(i)}
          />
        ))}
      </div>

      {/* Bonus sessions */}
      <BonusCard bonusWorkouts={bonusWorkouts} onAdd={() => setBonusSheet(true)} />

      {/* Rest days footer */}
      <div
        className="rounded-2xl p-4 border"
        style={{ background: '#F5F0EA', borderColor: '#E5DDD5' }}
      >
        <p className="text-sm font-semibold" style={{ color: '#7A6555' }}>
          🛌 {restDays} rest days this week
        </p>
        <p className="text-xs mt-0.5" style={{ color: '#B5A497' }}>
          Recovery is training. Sleep, eat, hydrate, repeat.
        </p>
      </div>
    </div>
  )
}
