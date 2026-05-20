import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const LOCAL_KEY = 'rtr_hike_logs'
function getLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]') } catch { return [] }
}
function saveLocal(rows) { localStorage.setItem(LOCAL_KEY, JSON.stringify(rows)) }

export function useHikes() {
  const [logs, setLogs] = useState([])

  const load = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('hike_logs').select('*')
      setLogs(data ?? [])
    } else {
      setLogs(getLocal())
    }
  }, [])

  useEffect(() => {
    load()
    if (!isSupabaseConfigured) return
    const channel = supabase
      .channel('hike_logs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hike_logs' }, load)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [load])

  const getLog = (hikeId, userName) =>
    logs.find(l => l.hike_id === hikeId && l.user_name === userName) ?? null

  const isHikeComplete = (hikeId) =>
    logs.some(l => l.hike_id === hikeId && l.user_name === 'olivia') &&
    logs.some(l => l.hike_id === hikeId && l.user_name === 'sam')

  const getCompletedIds = () => {
    const ids = new Set()
    logs.forEach(l => {
      if (logs.some(l2 => l2.hike_id === l.hike_id && l2.user_name !== l.user_name)) {
        ids.add(l.hike_id)
      }
    })
    return [...ids]
  }

  const logHike = async (hikeId, userName, entry) => {
    const row = { hike_id: hikeId, user_name: userName, ...entry }
    if (isSupabaseConfigured) {
      await supabase.from('hike_logs').upsert(row, { onConflict: 'hike_id,user_name' })
      await load()
    } else {
      const local = getLocal().filter(l => !(l.hike_id === hikeId && l.user_name === userName))
      local.push(row)
      saveLocal(local)
      setLogs([...local])
    }
  }

  return { logs, getLog, isHikeComplete, getCompletedIds, logHike, reload: load }
}
