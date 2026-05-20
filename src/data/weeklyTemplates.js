// 0=Mon … 6=Sun for each phase
// Each day: { type, olivia, sam }
// type drives the color pill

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

export const WEEKLY_TEMPLATES = {
  month0: [
    {
      type: T.cardio,
      olivia: '25–30 min walk-run intervals (1 min run / 90s walk), Zone 2',
      sam: '30 min easy bike or elliptical, no impact',
    },
    {
      type: T.strength,
      olivia: '45–60 min reformer or mat Pilates',
      sam: 'Upper body + core: pull-ups, rows, push-ups, dead bugs, pallof press',
    },
    {
      type: T.stairs,
      olivia: 'Lyon St steps 3–4 laps bodyweight (add 5 lb pack week 3+)',
      sam: '30 min easy swim or bike',
    },
    {
      type: T.cardio,
      olivia: '30–35 min walk-run, push run intervals vs Monday',
      sam: '35 min elliptical + strides',
    },
    {
      type: T.yoga,
      olivia: '60 min — hip flexors, thoracic mobility, hamstrings',
      sam: 'Repeat Tuesday, add single-leg seated press if comfortable',
    },
    {
      type: T.hike,
      olivia: '60–90 min easy hike together, 0–5 lb pack',
      sam: 'Same hike as Olivia, 0–5 lb pack',
    },
    {
      type: T.rest,
      olivia: 'Rest — light stretching or walk optional',
      sam: 'Rest — light stretching or walk optional',
    },
  ],

  phase1: [
    {
      type: T.cardio,
      olivia: '35–45 min easy run (Zone 2), +5 min every 2 weeks',
      sam: 'Walk/run intervals or 40 min easy bike',
    },
    {
      type: T.strength,
      olivia: 'Squat 3×8, RDL 3×8, weighted step-ups 3×10, push-ups, plank',
      sam: 'Squat, RDL, step-ups, push-ups, plank',
    },
    {
      type: T.stairs,
      olivia: 'Lyon St steps 4–5 laps w/ 10 lb pack (build to 15 lb by August)',
      sam: 'Lyon/Filbert steps w/ 10 lb pack, build to 15 lb',
    },
    {
      type: T.pilates,
      olivia: '45–60 min Pilates, core stability focus',
      sam: '35–45 min easy run or bike',
    },
    {
      type: T.climbing,
      olivia: 'Climbing gym 60–75 min, top rope or bouldering V0–V2',
      sam: 'Repeat Tuesday or upper body + core',
    },
    {
      type: T.hike,
      olivia: '5–8 mi, 1,500–2,500 ft, 10–15 lb pack',
      sam: 'Same hike as Olivia, 15–20 lb pack',
    },
    {
      type: T.yoga,
      olivia: '45–60 min recovery yoga',
      sam: 'Rest or easy bike/walk',
    },
  ],

  phase2: [
    {
      type: T.cardio,
      olivia: '40–45 min easy run',
      sam: '55–65 min easy run',
    },
    {
      type: T.strength,
      olivia: 'Squat 4×5, deadlift 3×5, step-ups 3×8, push-ups, plank',
      sam: 'Same as Olivia, heavier loads',
    },
    {
      type: T.stairs,
      olivia: 'Lyon steps 45–60 min w/ 25–30 lb pack',
      sam: 'Lyon/Filbert 45–60 min w/ 30–35 lb pack',
    },
    {
      type: T.cardio,
      olivia: 'Tempo run 10+20+10 OR Pilates every other week',
      sam: 'Tempo 10+25+10 OR 6×800 m at 5 k pace',
    },
    {
      type: T.climbing,
      olivia: 'Climbing gym, V2–V3',
      sam: 'Lower volume repeat or upper body + core',
    },
    {
      type: T.hike,
      olivia: '10–14 mi, 3,000–4,000 ft, 30–35 lb pack',
      sam: 'Same hike as Olivia, 35–40 lb pack',
    },
    {
      type: T.yoga,
      olivia: '60 min recovery yoga (every week)',
      sam: 'Rest or easy 60–90 min',
    },
  ],

  phase3: [
    {
      type: T.cardio,
      olivia: '45 min easy run (Zone 2)',
      sam: '55–65 min easy run + strides',
    },
    {
      type: T.strength,
      olivia: 'Squat 4×5, deadlift 4×5, step-ups 3×8, push-ups, plank',
      sam: 'Heavy compound: squat 5×3, deadlift 5×3, OHP, pull-ups',
    },
    {
      type: T.stairs,
      olivia: 'Lyon steps 60 min w/ 30–35 lb pack',
      sam: 'Lyon/Filbert 60+ min w/ 35–40 lb pack',
    },
    {
      type: T.cardio,
      olivia: 'Tempo run 20+20+20 OR Pilates every other week',
      sam: '10 k race-pace intervals or 2×3 mi tempo',
    },
    {
      type: T.climbing,
      olivia: 'Climbing gym, V3–V4, lead climbing intro',
      sam: 'Lower volume or upper body + core (technique focus)',
    },
    {
      type: T.hike,
      olivia: '12–16 mi, 4,000–5,000 ft, 35–40 lb pack',
      sam: 'Same hike as Olivia, 40–45 lb pack',
    },
    {
      type: T.yoga,
      olivia: '60 min recovery yoga (weekly)',
      sam: 'Rest or active recovery',
    },
  ],

  phase4: [
    {
      type: T.cardio,
      olivia: '30–40 min easy run — keep legs fresh',
      sam: '40–50 min easy run',
    },
    {
      type: T.strength,
      olivia: 'Maintenance: squat 3×5, step-ups, push-ups',
      sam: 'Maintenance: squat 3×5, pull-ups, core',
    },
    {
      type: T.stairs,
      olivia: 'Lyon steps 30 min, light 15 lb pack',
      sam: 'Lyon steps 30 min, light 20 lb pack',
    },
    {
      type: T.cardio,
      olivia: '30 min easy shake-out',
      sam: '30–40 min easy',
    },
    {
      type: T.yoga,
      olivia: '60 min full-body yoga',
      sam: 'Light upper body or yoga',
    },
    {
      type: T.hike,
      olivia: '5–8 mi, 1,500–2,500 ft, 20–25 lb pack — gear test runs',
      sam: 'Same hike as Olivia, 25–30 lb pack',
    },
    {
      type: T.rest,
      olivia: 'Rest — off feet as much as possible',
      sam: 'Rest — off feet as much as possible',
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
