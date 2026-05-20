// Easter eggs appear rarely — use maybeEasterEgg() instead of showing every time.
// Inside jokes: orca 🐋, koala 🐨, nicknames (tone/toog/toogers/toogs),
// dogs (henderson/otis/sunny), two-legged stool, Jewish slang

export function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning!'
  if (h < 17) return 'Good afternoon!'
  return 'Good evening!'
}

export const PHASE_INTROS = {
  month0: 'Building the foundation, one step at a time.',
  phase1: 'Base building — logging miles and consistency.',
  phase2: 'Load building — adding weight and elevation.',
  phase3: 'Peak fitness — summit shape incoming.',
  phase4: 'Taper time — trust the training.',
}

// Returns a random easter egg string with `probability` chance, null otherwise.
export function maybeEasterEgg(arr, probability = 0.15) {
  if (Math.random() > probability) return null
  return randomFrom(arr)
}

// ── Shown when both people complete a day ─────────────────────────────────────
// Main UI shows plain "✓ Both done!" — easter egg replaces it occasionally
export const BOTH_DONE_EGGS = [
  "✓ Toog and Toog, unstoppable 🐋🐨",
  "✓ The two-legged stool holds! 🪑",
  "✓ Mazel tov, Toogers",
  "✓ Henderson & Otis are proud 🐕",
  "✓ No kvetching — just crushing it",
  "✓ Sunny would do a little spin right now 🐕",
  "✓ The orca surfaces. The koala clings. 🐋🐨",
  "✓ Quendu approves of this 💕",
  "✓ Romi, Gus & Wilson are watching with awe",
  "✓ Outwit, outplay, outlast — and outclimb 🏝",
]

// ── Shown on rest days ────────────────────────────────────────────────────────
export const REST_DAY_EGGS = [
  "Even orcas surface to breathe 🐋",
  "A koala does nothing 75% of the day. Science. 🐨",
  "Otis says: nap first, summit later 🐕",
  "The stool leans today. Rest is training.",
  "Touch grass. Gently. 🌿",
  "Even Survivor contestants get a food reward sometimes 🍗",
]

// ── Shown in dashboard countdown card ─────────────────────────────────────────
export const COUNTDOWN_EGGS = [
  "Schlepping toward the summit, one day at a time",
  "Henderson and Otis are already at base camp 🐕🐕",
  "The orca-koala team is building 🐋🐨",
  "Two legs, one stool, one summit 🪑⛰",
  "Quendu says you've got this 💕",
  "The tribe has spoken: you're doing it 🏝",
]

// ── Shown on milestone completion ─────────────────────────────────────────────
export const MILESTONE_EGGS = [
  "Mazel tov!! 🥂",
  "Henderson, Otis & Sunny are doing zoomies RIGHT NOW 🐕",
  "The two-legged stool just got stronger 🪑",
  "Tone and Toog: milestone secured 🐋🐨",
  "Quendu is celebrating in spirit 💕",
  "Romi, Gus & Wilson: absolutely losing it right now 🎉",
  "The tribe has spoken — you CRUSHED it 🏝",
]

// ── Shown in streak callout ───────────────────────────────────────────────────
export const STREAK_EGGS = [
  (n) => `${n} weeks — no kvetching, just results`,
  (n) => `${n}-week streak 🐋🐨`,
  (n) => `${n} weeks and the stool hasn't wobbled once 🪑`,
  (n) => `Otis would like to acknowledge this ${n}-week streak 🐕`,
  (n) => `${n} weeks — time to touch grass at 14,411 ft 🌿`,
  (n) => `${n} weeks — Survivor would have given you immunity 🏝`,
]

// ── Footer / about ─────────────────────────────────────────────────────────────
export const FOOTER_EGGS = [
  "Henderson, Otis & Sunny will be waiting at base camp 🐕🐕🐕",
  "The orca and koala are going to the summit 🐋🐨⛰",
  "The two-legged stool, schlepping all the way to 14,411 ft 🪑",
  "Quendu will be cheering from sea level 💕",
  "Romi, Gus & Wilson need to touch grass — at the summit 🌿",
]

export function getStreakEgg(n) {
  const fn = randomFrom(STREAK_EGGS)
  return fn(n)
}
