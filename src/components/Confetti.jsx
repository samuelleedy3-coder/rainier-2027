import { useEffect } from 'react'
import confetti from 'canvas-confetti'

export default function Confetti({ trigger }) {
  useEffect(() => {
    if (!trigger) return
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.55 },
      colors: ['#1D9E75', '#34d399', '#6ee7b7', '#a7f3d0', '#ffffff'],
    })
  }, [trigger])
  return null
}
