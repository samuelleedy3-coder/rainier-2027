import { useState, useEffect } from 'react'

const KEY = 'rtr_profile'

export function useProfile() {
  const [profile, setProfile] = useState(() => localStorage.getItem(KEY) ?? null)

  const choose = (name) => {
    localStorage.setItem(KEY, name)
    setProfile(name)
  }

  const reset = () => {
    localStorage.removeItem(KEY)
    setProfile(null)
  }

  return { profile, choose, reset }
}
