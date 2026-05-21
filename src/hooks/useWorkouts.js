import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { toDateStr } from '../lib/phases'

// Local fallback storage when Supabase isn't configured
const LOCAL_KEY = 'rtr_completions'
function getLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]') } catch { return [] }
}
function saveLocal(rows) { localStorage.setItem(LOCAL_KEY, JSON.stringify(rows)) }

export function useWorkouts() {
  const [completions, setCompletions] = useState([])

  const load = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('workout_completions').select('*')
      setCompletions(data ?? [])
    } else {
      setCompletions(getLocal())
    }
  }, [])

  useEffect(() => {
    load()
    if (!isSupabaseConfigured) return
    const channel = supabase
      .channel('workout_completions')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workout_completions' }, load)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [load])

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
      // Remove both then re-add as needed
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

  // Weekly completion count for a given week (array of dateStr)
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

  // Profile-aware: marks only the current user as done (non-destructive to other's state)
  const markDone = async (dateStr, profile, phase, weekNumber, sessionType) => {
    const cur = getState(dateStr)
    if (cur === profile || cur === 'both') return cur // already done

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

  return { completions, getState, cycleDay, markDone, weekStats, rollingWeeks, reload: load }
}
