import { useState } from 'react'
import { useLogistics, cycleStatus } from '../hooks/useLogistics'

const CATEGORIES = [
  { id: 'bookings', label: 'Bookings', icon: '📅' },
  { id: 'gear', label: 'Gear', icon: '🎒' },
  { id: 'medical', label: 'Medical', icon: '🏥' },
  { id: 'budget', label: 'Budget', icon: '💰' },
]

const STATUS_STYLES = {
  'not-started': { bg: '#F5F0EA', text: '#7A6555', border: '#E5DDD5' },
  'ordered':     { bg: '#FFF8EC', text: '#B8860B', border: '#F0DDA0' },
  'arrived':     { bg: '#EBF4FF', text: '#4A90C4', border: '#C5D9F0' },
  'tested':      { bg: '#EBF5EE', text: '#2E7D52', border: '#B8DCC0' },
  'booked':      { bg: '#FFF0E8', text: '#D97757', border: '#F0C9B0' },
  'done':        { bg: '#FFF0E8', text: '#D97757', border: '#F0C9B0' },
}

const STATUS_LABELS = {
  'not-started': '○ Not started',
  'ordered':     '→ Ordered',
  'arrived':     '↓ Arrived',
  'tested':      '✓ Tested',
  'booked':      '✓ Booked',
  'done':        '✓ Done',
}

function StatusPill({ status, onTap }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES['not-started']
  return (
    <button
      onClick={e => { e.stopPropagation(); onTap() }}
      className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0 active:scale-95 transition-transform border"
      style={{ background: s.bg, color: s.text, borderColor: s.border }}
    >
      {STATUS_LABELS[status] ?? status}
    </button>
  )
}

function BudgetSummary({ items }) {
  const estimated = items.reduce((s, i) => s + (i.estimated_cost ?? 0), 0)
  const actual = items.reduce((s, i) => s + (i.actual_cost ?? 0), 0)
  return (
    <div className="rounded-2xl p-4 border mb-3" style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-xs mb-0.5" style={{ color: '#7A6555' }}>Estimated total</p>
          <p className="text-xl font-bold" style={{ color: '#2C1A0E' }}>${estimated.toLocaleString()}</p>
          <p className="text-xs mt-0.5 italic" style={{ color: '#7A6555' }}>Lots of schlepping money 🎒</p>
        </div>
        <div className="text-right">
          <p className="text-xs mb-0.5" style={{ color: '#7A6555' }}>Actual spent</p>
          <p className="text-xl font-bold" style={{ color: '#D97757' }}>${actual.toLocaleString()}</p>
        </div>
      </div>
      <div className="mt-3 rounded-full h-1.5" style={{ background: '#F5F0EA' }}>
        <div
          className="h-1.5 rounded-full transition-all"
          style={{ width: estimated ? `${Math.min(100, (actual / estimated) * 100)}%` : '0%', background: '#D97757' }}
        />
      </div>
    </div>
  )
}

function ItemCard({ item, category, onStatusChange }) {
  const [expanded, setExpanded] = useState(false)

  const hasDeadline = Boolean(item.deadline)
  const deadline = hasDeadline ? new Date(item.deadline + 'T00:00:00') : null
  const now = new Date()
  const isUrgent = deadline && deadline < new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000)
  const deadlineStr = deadline?.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const isDone = item.status === 'done' || item.status === 'booked' || item.status === 'tested'

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: '#FFFFFF',
        borderColor: isUrgent && !isDone ? '#D9775760' : isDone ? '#E5DDD5' : '#E5DDD5',
        opacity: isDone ? 0.6 : 1,
      }}
    >
      <button className="w-full text-left p-4" onClick={() => setExpanded(e => !e)}>
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="font-semibold text-sm leading-tight" style={{
                color: isDone ? '#B5A497' : '#2C1A0E',
                textDecoration: isDone ? 'line-through' : 'none',
              }}>
                {item.item_name}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              {item.owner !== 'Both' && (
                <span className="text-xs" style={{ color: item.owner === 'Olivia' ? '#4A90C4' : '#4AAE74' }}>
                  {item.owner === 'Olivia' ? '🐋' : '🐨'} {item.owner}
                </span>
              )}
              {hasDeadline && (
                <span className="text-xs" style={{ color: isUrgent && !isDone ? '#D97757' : '#B5A497' }}>
                  {isUrgent && !isDone ? '⚠ ' : ''}By {deadlineStr}
                </span>
              )}
              {item.estimated_cost > 0 && (
                <span className="text-xs" style={{ color: '#CFC4BA' }}>~${item.estimated_cost.toLocaleString()}</span>
              )}
            </div>
          </div>
          <StatusPill status={item.status} onTap={() => onStatusChange(item.id, cycleStatus(category, item.status))} />
        </div>
      </button>

      {expanded && item.notes && (
        <div className="px-4 pb-4 border-t pt-3" style={{ borderColor: '#EDE8E2' }}>
          <p className="text-xs leading-relaxed" style={{ color: '#7A6555' }}>{item.notes}</p>
        </div>
      )}
    </div>
  )
}

export default function Logistics() {
  const { byCategory, updateStatus } = useLogistics()
  const [activeTab, setActiveTab] = useState('bookings')
  const items = byCategory(activeTab)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-4 pt-5 pb-3 flex-shrink-0">
        <h1 className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>Logistics</h1>
        <p className="text-sm" style={{ color: '#7A6555' }}>No kvetching — just checking things off 🐋🐨</p>
      </div>

      {/* Category tabs */}
      <div className="px-4 pb-3 flex-shrink-0">
        <div className="flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold flex-shrink-0 transition-colors border"
              style={{
                background: activeTab === cat.id ? '#FFF0E8' : '#F5F0EA',
                borderColor: activeTab === cat.id ? '#D9775760' : '#E5DDD5',
                color: activeTab === cat.id ? '#D97757' : '#7A6555',
              }}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="screen-content px-4 pb-4 flex flex-col gap-2.5">
        {activeTab === 'budget' && <BudgetSummary items={items} />}
        {items.length === 0 && <p className="text-center py-12 text-sm" style={{ color: '#B5A497' }}>No items yet</p>}
        {items.map(item => (
          <ItemCard key={item.id} item={item} category={activeTab} onStatusChange={updateStatus} />
        ))}
      </div>
    </div>
  )
}
