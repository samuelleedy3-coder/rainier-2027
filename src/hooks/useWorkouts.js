import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { toDateStr } from '../lib/phases'

// ── Legacy date-based completions (for Progress chart) ────────────────────────
const LOCAL_KEY = 'rtr_completions'
function getLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]') } catch { return [] }
}
function saveLocal(rows) { localStorage.setItem(LOCAL_KEY, JSON.stringify(rows)) }

// ── Slot-based completions (for Weekly checklist) ─────────────────────────────
const SLOT_KEY = 'rtr_slot_completions'
function getLocalSlots() {
  try { return JSON.parse(localStorage.getItem(SLOT_KEY) ?? '[]') } catch { return [] }
}
function saveLocalSlots(rows) { localStorage.setItem(SLOT_KEY, JSON.stringify(rows)) }

export function useWorkouts() {
  const [completions, setCompletions] = useState([])
  const [slotCompletions, setSlotCompletions] = useState([])

  const load = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('workout_completions').select('*')
      setCompletions(data ?? [])
    } else {
      setCompletions(getLocal())
    }
  }, [])

  const loadSlots = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('weekly_slot_completions').select('*')
      setSlotCompletions(data ?? [])
    } else {
      setSlotCompletions(getLocalSlots())
    }
  }, [])

  useEffect(() => {
    load()
    loadSlots()
    if (!isSupabaseConfigured) return

    const ch1 = supabase
      .channel('workout_completions')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workout_completions' }, load)
      .subscribe()

    const ch2 = supabase
      .channel('weekly_slot_completions')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'weekly_slot_completions' }, loadSlots)
      .subscribe()

    return () => {
      supabase.removeChannel(ch1)
      supabase.removeChannel(ch2)
    }
  }, [load, loadSlots])

  // ── Legacy date-based helpers (Progress tab) ──────────────────────────────

  // Returns 'none' | 'olivia' | 'sam' | 'both'
  const getState = (dateStr) => {
    const o = completions.some(c => c.user_name === 'olivia' && c.date === dateStr)
    const s = completions.some(c => c.user_name === 'sam' && c.date === dateStr)
    if (o && s) return 'both'
    if (o) return 'olivia'
    if (s) return 'sam'
    return 'none'
  }

  const cycleDay = async (dateStr, phase, weekNumber, sessionType) => {
    const cur = getState(dateStr)
    const CYCLE = { none: 'olivia', olivia: 'sam', sam: 'both', both: 'none' }
    const next = CYCLE[cur]

    const wantOlivia = next === 'olivia' || next === 'both'
    const wantSam = next === 'sam' || next === 'both'

    if (isSupabaseConfigured) {
      await supabase.from('workout_completions').delete().eq('date', dateStr)
      const toInsert = []
      if (wantOlivia) toInsert.push({ user_name: 'olivia', date: dateStr, session_type: sessionType, phase, week_number: weekNumber })
      if (wantSam) toInsert.push({ user_name: 'sam', date: dateStr, session_type: sessionType, phase, week_number: weekNumber })
      if (toInsert.length) await supabase.from('workout_completions').insert(toInsert)
      await load()
    } else {
      const local = getLocal().filter(c => c.date !== dateStr)
      if (wantOlivia) local.push({ user_name: 'olivia', date: dateStr, session_type: sessionType, phase, week_number: weekNumber })
      if (wantSam) local.push({ user_name: 'sam', date: dateStr, session_type: sessionType, phase, week_number: weekNumber })
      saveLocal(local)
      setCompletions([...local])
    }
    return next
  }

  // Profile-aware: marks only the current user done (non-destructive)
  const markDone = async (dateStr, profile, phase, weekNumber, sessionType) => {
    const cur = getState(dateStr)
    if (cur === profile || cur === 'both') return cur

    const newState = cur === 'none' ? profile : 'both'

    if (isSupabaseConfigured) {
      await supabase.from('workout_completions').upsert(
        { user_name: profile, date: dateStr, session_type: sessionType, phase, week_number: weekNumber },
        { onConflict: 'user_name,date' }
      )
      await load()
    } else {
      const local = getLocal().filter(c => !(c.date === dateStr && c.user_name === profile))
      local.push({ user_name: profile, date: dateStr, session_type: sessionType, phase, week_number: weekNumber })
      saveLocal(local)
      setCompletions([...local])
    }
    return newState
  }

  // Weekly completion count for a given set of dates (for Progress bar chart)
  const weekStats = (weekDateStrs) => {
    const total = weekDateStrs.length * 2 // 7 days × 2 people
    const done = weekDateStrs.reduce((acc, d) => {
      const o = completions.some(c => c.user_name === 'olivia' && c.date === d) ? 1 : 0
      const s = completions.some(c => c.user_name === 'sam' && c.date === d) ? 1 : 0
      return acc + o + s
    }, 0)
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 }
  }

  // Rolling 8-week data for charts
  const rollingWeeks = (weekStarts) => {
    return weekStarts.map(ws => {
      const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(ws)
        d.setDate(d.getDate() + i)
        return toDateStr(d)
      })
      const { done, total, pct } = weekStats(dates)
      return { weekStart: toDateStr(ws), done, total, pct }
    })
  }

  // ── Slot-based helpers (Weekly checklist) ─────────────────────────────────

  // Returns 'none' | 'olivia' | 'sam' | 'both' for a given week slot
  const getSlotState = useCallback((phase, weekNumber, slotIndex) => {
    const o = slotCompletions.some(c =>
      c.user_name === 'olivia' && c.phase === phase &&
      c.week_number === weekNumber && c.slot_index === slotIndex
    )
    const s = slotCompletions.some(c =>
      c.user_name === 'sam' && c.phase === phase &&
      c.week_number === weekNumber && c.slot_index === slotIndex
    )
    if (o && s) return 'both'
    if (o) return 'olivia'
    if (s) return 'sam'
    return 'none'
  }, [slotCompletions])

  // Returns the full record for a specific user's slot (includes notes)
  const getSlotRecord = useCallback((phase, weekNumber, slotIndex, profile) => {
    return slotCompletions.find(c =>
      c.user_name === profile &&
      c.phase === phase &&
      c.week_number === weekNumber &&
      c.slot_index === slotIndex
    ) ?? null
  }, [slotCompletions])

  // Mark a slot done for the current user, with optional custom notes
  const markSlotDone = useCallback(async (phase, weekNumber, slotIndex, sessionType, profile, notes) => {
    const cur = getSlotState(phase, weekNumber, slotIndex)
    if (cur === profile || cur === 'both') return cur

    const todayStr = toDateStr(new Date())
    const record = {
      user_name: profile,
      phase,
      week_number: weekNumber,
      slot_index: slotIndex,
      session_type: sessionType,
      completed_date: todayStr,
      notes: notes || null,
    }

    if (isSupabaseConfigured) {
      await supabase.from('weekly_slot_completions').upsert(record, {
        onConflict: 'user_name,phase,week_number,slot_index',
      })
      // Also write to legacy table so Progress chart still works
      await supabase.from('workout_completions').upsert(
        { user_name: profile, date: todayStr, session_type: sessionType, phase, week_number: weekNumber },
        { onConflict: 'user_name,date' }
      )
      await Promise.all([loadSlots(), load()])
    } else {
      const slots = getLocalSlots().filter(c =>
        !(c.user_name === profile && c.phase === phase &&
          c.week_number === weekNumber && c.slot_index === slotIndex)
      )
      slots.push(record)
      saveLocalSlots(slots)
      setSlotCompletions([...slots])

      // Legacy completions
      const local = getLocal().filter(c => !(c.date === todayStr && c.user_name === profile))
      local.push({ user_name: profile, date: todayStr, session_type: sessionType, phase, week_number: weekNumber })
      saveLocal(local)
      setCompletions([...local])
    }

    // Compute new state optimistically
    const wasOliDone = slotCompletions.some(c =>
      c.user_name === 'olivia' && c.phase === phase &&
      c.week_number === weekNumber && c.slot_index === slotIndex
    )
    const wasSamDone = slotCompletions.some(c =>
      c.user_name === 'sam' && c.phase === phase &&
      c.week_number === weekNumber && c.slot_index === slotIndex
    )
    const newOliDone = profile === 'olivia' || wasOliDone
    const newSamDone = profile === 'sam' || wasSamDone
    if (newOliDone && newSamDone) return 'both'
    return profile
  }, [slotCompletions, getSlotState, loadSlots, load])

  // Returns all bonus workouts logged by a profile this week (slot_index >= 100)
  const getBonusWorkouts = useCallback((phase, weekNumber, profile) => {
    return slotCompletions
      .filter(c =>
        c.user_name === profile &&
        c.phase === phase &&
        c.week_number === weekNumber &&
        c.slot_index >= 100
      )
      .sort((a, b) => a.slot_index - b.slot_index)
  }, [slotCompletions])

  // Log a bonus workout — always a new record (unique slot_index per bonus)
  const markBonusWorkout = useCallback(async (phase, weekNumber, profile, notes) => {
    const existing = slotCompletions.filter(c =>
      c.user_name === profile &&
      c.phase === phase &&
      c.week_number === weekNumber &&
      c.slot_index >= 100
    )
    const nextIndex = 100 + existing.length
    const todayStr = toDateStr(new Date())
    const record = {
      user_name: profile,
      phase,
      week_number: weekNumber,
      slot_index: nextIndex,
      session_type: 'bonus',
      completed_date: todayStr,
      notes: notes || null,
    }

    if (isSupabaseConfigured) {
      await supabase.from('weekly_slot_completions').insert(record)
      await supabase.from('workout_completions').upsert(
        { user_name: profile, date: todayStr, session_type: 'bonus', phase, week_number: weekNumber },
        { onConflict: 'user_name,date' }
      )
      await Promise.all([loadSlots(), load()])
    } else {
      const local = getLocalSlots()
      local.push(record)
      saveLocalSlots(local)
      setSlotCompletions([...local])

      const legacy = getLocal().filter(c => !(c.date === todayStr && c.user_name === profile))
      legacy.push({ user_name: profile, date: todayStr, session_type: 'bonus', phase, week_number: weekNumber })
      saveLocal(legacy)
      setCompletions([...legacy])
    }
  }, [slotCompletions, loadSlots, load])

  return {
    completions,
    getState,
    cycleDay,
    markDone,
    weekStats,
    rollingWeeks,
    reload: load,
    // Slot-based
    slotCompletions,
    getSlotState,
    getSlotRecord,
    markSlotDone,
    getBonusWorkouts,
    markBonusWorkout,
  }
}
