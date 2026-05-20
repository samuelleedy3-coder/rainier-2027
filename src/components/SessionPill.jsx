import { SESSION_COLORS } from '../data/weeklyTemplates'

export default function SessionPill({ type, className = '' }) {
  const c = SESSION_COLORS[type] ?? SESSION_COLORS.rest
  const label = type.charAt(0).toUpperCase() + type.slice(1)
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${c.dot}`} />
      {label}
    </span>
  )
}
