// 0=Mon … 6=Sun for each phase
// Each day: { type, olivia, sam }
// type drives the color pill; each person sees only their own workout

const T = {
  cardio: 'cardio',
  strength: 'strength',
  stairs: 'stairs',
  pilates: 'pilates',
  yoga: 'yoga',
  climbing: 'climbing',
  hike: 'hike',
  rest: 'rest',
}

// Structure philosophy (Runna/Peloton-inspired):
// - Hard/easy days alternate — never two hard sessions back to back
// - Long effort (hike or long run) on Saturday
// - Mobility/recovery on Sunday
// - Pack weight only on hike days
// - Sam: bike not elliptical for cross-training

export const WEEKLY_TEMPLATES = {
  // ── Month 0: Foundation (weeks 1–4) ──────────────────────────────────────────
  // Purpose: establish the habit, wake up the aerobic base, zero pressure
  month0: [
    {
      type: T.cardio,
      olivia: '25–30 min walk-run intervals (1 min run / 90s walk), Zone 2 — keep it conversational',
      sam: '30 min easy bike, Zone 2 — no pressure, just spin',
    },
    {
      type: T.strength,
      olivia: '45–60 min reformer or mat Pilates — hip flexors, glutes, core stability',
      sam: 'Upper body + core: 3×8 pull-ups, 3×10 rows, push-ups, dead bugs, pallof press',
    },
    {
      type: T.stairs,
      olivia: 'Lyon St steps — 3 laps bodyweight, slow and steady',
      sam: 'Lyon St steps — 3 laps bodyweight, focus on foot placement',
    },
    {
      type: T.cardio,
      olivia: '30 min easy walk-run, slightly longer run intervals than Monday',
      sam: '35 min easy bike or 25 min easy jog — whatever feels good',
    },
    {
      type: T.yoga,
      olivia: '60 min yoga — hip flexors, thoracic mobility, hamstrings',
      sam: '45 min yoga or stretching — hamstrings, hip flexors, calves',
    },
    {
      type: T.hike,
      olivia: '60–90 min easy hike together — flat to moderate, no pack',
      sam: '60–90 min easy hike together — flat to moderate, no pack',
    },
    {
      type: T.rest,
      olivia: 'Rest — light stretching or short walk if you want',
      sam: 'Rest — light stretching or short walk if you want',
    },
  ],

  // ── Phase 1: Base Building (weeks 5–17) ──────────────────────────────────────
  // Purpose: build aerobic engine, introduce pack, climb-specific strength
  phase1: [
    {
      type: T.cardio,
      olivia: '35–45 min easy run (Zone 2) — add 5 min every 2 weeks',
      sam: '40–50 min easy run (Zone 2) — conversational pace throughout',
    },
    {
      type: T.strength,
      olivia: 'Squat 3×8, Romanian deadlift 3×8, weighted step-ups 3×10, push-ups, plank',
      sam: 'Squat 3×8, RDL 3×8, step-ups 3×10, pull-ups 3×max, plank 3×45s',
    },
    {
      type: T.climbing,
      olivia: 'Climbing gym 60–75 min — top rope or bouldering V0–V2, grip and footwork focus',
      sam: 'Climbing gym 60–75 min — top rope or bouldering V0–V2',
    },
    {
      type: T.cardio,
      olivia: '3×8 min tempo intervals with 3 min jog recovery — or Pilates if legs are shot',
      sam: '4×6 min tempo intervals with 2 min jog recovery — push comfortably hard',
    },
    {
      type: T.pilates,
      olivia: '45–60 min reformer Pilates — single-leg work, lateral stability, rotation',
      sam: '40 min easy bike — full recovery spin, keep heart rate low',
    },
    {
      type: T.hike,
      olivia: '5–8 mi, 1,000–2,000 ft gain — 10 lb pack, add 5 lb every month',
      sam: '5–8 mi, 1,000–2,000 ft gain — 15 lb pack, add 5 lb every month',
    },
    {
      type: T.yoga,
      olivia: '45–60 min recovery yoga — hips, IT band, thoracic spine',
      sam: 'Rest or 30 min easy walk — full recovery',
    },
  ],

  // ── Phase 2: Load Building (weeks 18–30) ─────────────────────────────────────
  // Purpose: add volume and pack weight, build specific strength for long days
  phase2: [
    {
      type: T.cardio,
      olivia: '40–45 min easy run — keep Zone 2, don't push on this day',
      sam: '50–60 min easy run — building the aerobic base, no heroics',
    },
    {
      type: T.stairs,
      olivia: 'Lyon steps 40–50 min — sustained effort, no pack (focus on duration)',
      sam: 'Lyon / Filbert steps 45–55 min — sustained effort, no pack',
    },
    {
      type: T.strength,
      olivia: 'Squat 4×5, deadlift 3×5, weighted step-ups 3×8, push-ups, single-leg work',
      sam: 'Squat 4×5, deadlift 4×5, pull-ups 4×max, OHP 3×8, plank variations',
    },
    {
      type: T.cardio,
      olivia: 'Tempo run: 10 min easy + 20 min tempo + 10 min easy — or Pilates every other week',
      sam: 'Tempo run: 10 min easy + 25 min tempo + 10 min easy — push the middle section',
    },
    {
      type: T.climbing,
      olivia: 'Climbing gym 75 min — V2–V3, start thinking about lead climbing',
      sam: 'Upper body + core: pull-ups, rows, face pulls, dead bugs — keep it short and sharp',
    },
    {
      type: T.hike,
      olivia: '10–14 mi, 2,500–4,000 ft gain — 20–25 lb pack (progressive)',
      sam: '10–14 mi, 2,500–4,000 ft gain — 25–30 lb pack (progressive)',
    },
    {
      type: T.yoga,
      olivia: '60 min recovery yoga — weekly, non-negotiable',
      sam: '60–90 min full rest — off feet, eat well',
    },
  ],

  // ── Phase 3: Peak Fitness (weeks 31–43) ──────────────────────────────────────
  // Purpose: peak volume and intensity, simulate summit-day demands
  phase3: [
    {
      type: T.cardio,
      olivia: '45 min easy Zone 2 run — this is a recovery day despite being Monday',
      sam: '55–65 min easy run + 4×20s strides at end — stay controlled',
    },
    {
      type: T.stairs,
      olivia: 'Lyon steps 55–65 min — long sustained effort, no pack, heart rate control',
      sam: 'Lyon / Filbert steps 60–70 min — long sustained effort, no pack',
    },
    {
      type: T.strength,
      olivia: 'Squat 4×5, deadlift 4×5, step-ups 3×8 heavy, push-ups, single-leg press',
      sam: 'Heavy compound: squat 5×3, deadlift 5×3, OHP 3×5, weighted pull-ups 3×5',
    },
    {
      type: T.cardio,
      olivia: 'Tempo: 10+20+20+10 OR race-pace 5K — push but don't destroy yourself',
      sam: '2×3 mi at 10K pace with 4 min rest — this should be hard',
    },
    {
      type: T.climbing,
      olivia: 'Climbing gym — V3–V4, lead climbing intro if ready',
      sam: 'Upper body strength or rest — read your body this week',
    },
    {
      type: T.hike,
      olivia: '12–16 mi, 4,000–5,500 ft gain — 25–30 lb pack',
      sam: '12–16 mi, 4,000–5,500 ft gain — 30–35 lb pack',
    },
    {
      type: T.yoga,
      olivia: '60 min recovery yoga — every week through peak phase',
      sam: 'Full rest — off feet, sleep 8+ hours',
    },
  ],

  // ── Phase 4: Summit Taper (weeks 44+) ────────────────────────────────────────
  // Purpose: shed fatigue, keep sharp, don't do anything stupid
  phase4: [
    {
      type: T.cardio,
      olivia: '30–35 min easy run — keep legs moving, nothing taxing',
      sam: '35–45 min easy run — shakeout pace, enjoy it',
    },
    {
      type: T.strength,
      olivia: 'Maintenance: squat 3×5 light, step-ups, push-ups — not a PR day',
      sam: 'Maintenance: squat 3×5 light, pull-ups 3×5, core — stay sharp',
    },
    {
      type: T.stairs,
      olivia: 'Lyon steps 25–30 min — easy pace, no pack, just keeping the legs awake',
      sam: 'Lyon steps 25–30 min — easy pace, no pack',
    },
    {
      type: T.cardio,
      olivia: '25–30 min easy shakeout run — relaxed, no watch',
      sam: '30–35 min easy run — relaxed, trust the training',
    },
    {
      type: T.yoga,
      olivia: '60 min full-body yoga — hips, spine, ankles, everything',
      sam: '45 min yoga or long stretching session',
    },
    {
      type: T.hike,
      olivia: '4–6 mi, 1,000–1,500 ft gain — gear test run with summit layers, 15 lb pack',
      sam: '4–6 mi, 1,000–1,500 ft gain — gear test run with summit layers, 20 lb pack',
    },
    {
      type: T.rest,
      olivia: 'Rest — completely off feet, hydrate, sleep',
      sam: 'Rest — completely off feet, hydrate, sleep',
    },
  ],
}

export const SESSION_COLORS = {
  cardio: {
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    border: 'border-blue-200',
    dot: 'bg-blue-400',
  },
  strength: {
    bg: 'bg-purple-50',
    text: 'text-purple-600',
    border: 'border-purple-200',
    dot: 'bg-purple-400',
  },
  stairs: {
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    border: 'border-amber-200',
    dot: 'bg-amber-400',
  },
  pilates: {
    bg: 'bg-pink-50',
    text: 'text-pink-600',
    border: 'border-pink-200',
    dot: 'bg-pink-400',
  },
  yoga: {
    bg: 'bg-orange-50',
    text: 'text-orange-600',
    border: 'border-orange-200',
    dot: 'bg-orange-400',
  },
  climbing: {
    bg: 'bg-green-50',
    text: 'text-green-700',
    border: 'border-green-200',
    dot: 'bg-green-500',
  },
  hike: {
    bg: 'bg-teal-50',
    text: 'text-teal-700',
    border: 'border-teal-200',
    dot: 'bg-teal-500',
  },
  rest: {
    bg: 'bg-stone-100',
    text: 'text-stone-400',
    border: 'border-stone-200',
    dot: 'bg-stone-300',
  },
}
