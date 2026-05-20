import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { LOGISTICS_SEED } from '../data/logisticsData'

const LOCAL_KEY = 'rtr_logistics'
function getLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}
function saveLocal(rows) { localStorage.setItem(LOCAL_KEY, JSON.stringify(rows)) }

const STATUS_CYCLE_GEAR = ['not-started', 'ordered', 'arrived', 'tested']
const STATUS_CYCLE_BOOKINGS = ['not-started', 'booked']
const STATUS_CYCLE_MEDICAL = ['not-started', 'done']
const STATUS_CYCLE_BUDGET = ['not-started', 'done']

export function cycleStatus(category, current) {
  const options =
    category === 'bookings' ? STATUS_CYCLE_BOOKINGS :
    category === 'gear' ? STATUS_CYCLE_GEAR :
    category === 'medical' ? STATUS_CYCLE_MEDICAL :
    STATUS_CYCLE_BUDGET
  const idx = options.indexOf(current)
  return options[(idx + 1) % options.length]
}

export function useLogistics() {
  const [items, setItems] = useState([])

  const load = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('logistics_items').select('*')
      if (data && data.length > 0) { setItems(data); return }
      // Seed on first load
      await supabase.from('logistics_items').insert(LOGISTICS_SEED)
      setItems(LOGISTICS_SEED)
    } else {
      const local = getLocal()
      if (local) { setItems(local); return }
      saveLocal(LOGISTICS_SEED)
      setItems(LOGISTICS_SEED)
    }
  }, [])

  useEffect(() => {
    load()
    if (!isSupabaseConfigured) return
    const channel = supabase
      .channel('logistics_items')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'logistics_items' }, load)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [load])

  const updateStatus = async (id, newStatus) => {
    if (isSupabaseConfigured) {
      await supabase.from('logistics_items').update({ status: newStatus }).eq('id', id)
      await load()
    } else {
      const updated = items.map(i => i.id === id ? { ...i, status: newStatus } : i)
      saveLocal(updated)
      setItems(updated)
    }
  }

  const updateActualCost = async (id, cost) => {
    if (isSupabaseConfigured) {
      await supabase.from('logistics_items').update({ actual_cost: cost }).eq('id', id)
      await load()
    } else {
      const updated = items.map(i => i.id === id ? { ...i, actual_cost: cost } : i)
      saveLocal(updated)
      setItems(updated)
    }
  }

  const byCategory = (cat) => items.filter(i => i.category === cat).sort((a, b) => a.priority - b.priority)

  return { items, byCategory, updateStatus, updateActualCost }
}
