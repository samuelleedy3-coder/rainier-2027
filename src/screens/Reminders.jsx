import { useState, useEffect } from 'react'
import { requestNotificationPermission, scheduleLocalNotification } from '../lib/notifications'
import { LOGISTICS_SEED } from '../data/logisticsData'
import { maybeEasterEgg, FOOTER_EGGS } from '../data/messages'

const LOCAL_KEY = 'rtr_prefs'
function getPrefs(profile) {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY + '_' + profile) ?? 'null') } catch { return null }
}
function savePrefs(profile, prefs) { localStorage.setItem(LOCAL_KEY + '_' + profile, JSON.stringify(prefs)) }

const DEFAULT_PREFS = { notification_enabled: false, notification_time: '07:00', weekly_summary: true }

const PROFILE_ICONS = { olivia: '🐋', sam: '🐨' }
const PROFILE_NICKNAMES = { olivia: 'Toog', sam: 'Toog' }

function Toggle({ enabled, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
      style={{ background: enabled ? '#D97757' : '#E5DDD5' }}
    >
      <div className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full shadow transition-transform"
        style={{ background: '#FFFFFF', transform: enabled ? 'translateX(20px)' : 'translateX(0)' }} />
    </button>
  )
}

function Row({ label, sub, right }) {
  return (
    <div className="px-4 py-3.5 flex items-center justify-between border-b" style={{ borderColor: '#EDE8E2' }}>
      <div>
        <p className="text-sm font-medium" style={{ color: '#2C1A0E' }}>{label}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: '#B5A497' }}>{sub}</p>}
      </div>
      {right}
    </div>
  )
}

export default function Reminders({ profile, onSwitchProfile }) {
  const [prefs, setPrefs] = useState(DEFAULT_PREFS)
  const [permStatus, setPermStatus] = useState('default')
  const [saved, setSaved] = useState(false)
  const footerEgg = maybeEasterEgg(FOOTER_EGGS)

  useEffect(() => {
    const stored = getPrefs(profile)
    if (stored) setPrefs({ ...DEFAULT_PREFS, ...stored })
    if ('Notification' in window) setPermStatus(Notification.permission)
  }, [profile])

  const update = (key, val) => {
    const next = { ...prefs, [key]: val }
    setPrefs(next)
    savePrefs(profile, next)
  }

  const handleEnableNotifications = async () => {
    const result = await requestNotificationPermission()
    setPermStatus(result)
    if (result === 'granted') update('notification_enabled', true)
  }

  const handleSave = () => {
    savePrefs(profile, prefs)
    if (prefs.notification_enabled && permStatus === 'granted') {
      const nick = PROFILE_NICKNAMES[profile]
      scheduleLocalNotification(
        'Road to Rainier ⛰',
        `Time to schvitz, ${nick}! Check today's session 🐋🐨`,
        prefs.notification_time
      )
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const upcoming = LOGISTICS_SEED.filter(i => {
    if (!i.deadline) return false
    const d = new Date(i.deadline + 'T00:00:00')
    const diff = (d - new Date()) / (24 * 60 * 60 * 1000)
    return diff >= 0 && diff <= 90
  }).sort((a, b) => a.deadline.localeCompare(b.deadline))

  const icon = PROFILE_ICONS[profile] ?? '⛰'

  return (
    <div className="screen-content px-4 pt-5 pb-4 flex flex-col gap-5">
      {/* Profile header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#2C1A0E' }}>Settings</h1>
          <p className="text-sm mt-0.5" style={{ color: '#7A6555' }}>
            {icon} <span className="capitalize font-semibold" style={{ color: '#2C1A0E' }}>{profile}</span> — Toog in training
          </p>
        </div>
        <button
          onClick={onSwitchProfile}
          className="text-xs px-3 py-1.5 rounded-xl font-semibold border"
          style={{ background: '#FFF0E8', borderColor: '#F0C9B0', color: '#D97757' }}
        >
          Switch
        </button>
      </div>

      {/* Notifications card */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: '#FFFFFF', borderColor: '#E5DDD5' }}>
        <div className="px-4 py-3 border-b" style={{ borderColor: '#EDE8E2' }}>
          <p className="font-semibold text-sm" style={{ color: '#2C1A0E' }}>Workout Reminders</p>
          <p className="text-xs mt-0.5" style={{ color: '#B5A497' }}>Get nudged so you don't shlep a guilt trip later</p>
        </div>

        {permStatus === 'denied' && (
          <div className="px-4 py-3 border-b" style={{ background: '#FFF0E8', borderColor: '#EDE8E2' }}>
            <p className="text-xs" style={{ color: '#D97757' }}>Notifications blocked — enable in Settings → Safari, Toog 🐋</p>
          </div>
        )}

        <Row
          label="Daily reminder"
          sub="A gentle schvitz nudge each morning"
          right={
            permStatus !== 'granted' ? (
              <button onClick={handleEnableNotifications}
                className="text-xs px-3 py-1.5 rounded-xl font-semibold border"
                style={{ background: '#FFF0E8', borderColor: '#F0C9B0', color: '#D97757' }}>
                Enable
              </button>
            ) : (
              <Toggle enabled={prefs.notification_enabled} onToggle={() => update('notification_enabled', !prefs.notification_enabled)} />
            )
          }
        />

        {prefs.notification_enabled && permStatus === 'granted' && (
          <Row
            label="Reminder time"
            right={
              <input type="time" value={prefs.notification_time}
                onChange={e => update('notification_time', e.target.value)}
                className="rounded-xl px-3 py-1.5 text-sm focus:outline-none"
                style={{ background: '#F5F0EA', border: '1px solid #E5DDD5', color: '#2C1A0E' }}
              />
            }
          />
        )}

        <div className="border-b" style={{ borderColor: '#EDE8E2' }}>
          <Row
            label="Weekly summary"
            sub="Sunday — how did the stool hold up this week? 🪑"
            right={<Toggle enabled={prefs.weekly_summary} onToggle={() => update('weekly_summary', !prefs.weekly_summary)} />}
          />
        </div>
      </div>

      {prefs.notification_enabled && (
        <button onClick={handleSave}
          className="w-full py-3.5 rounded-2xl font-bold text-sm transition-all active:scale-95"
          style={{
            background: saved ? '#D97757' : '#F5F0EA',
            border: '1px solid',
            borderColor: saved ? '#D97757' : '#E5DDD5',
            color: saved ? '#FFFFFF' : '#7A6555',
          }}>
          {saved ? '✓ Saved — reminder scheduled!' : 'Save & Schedule Reminder'}
        </button>
      )}

      {/* Upcoming deadlines */}
      {upcoming.length > 0 && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#B5A497' }}>
            Upcoming Deadlines
          </h2>
          <div className="flex flex-col gap-2">
            {upcoming.map(item => {
              const d = new Date(item.deadline + 'T00:00:00')
              const daysLeft = Math.ceil((d - new Date()) / (24 * 60 * 60 * 1000))
              const isUrgent = daysLeft <= 14
              return (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border"
                  style={{
                    background: isUrgent ? '#FFF0E8' : '#FFFFFF',
                    borderColor: isUrgent ? '#F0C9B0' : '#E5DDD5',
                  }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: isUrgent ? '#D9775720' : '#F5F0EA', color: isUrgent ? '#D97757' : '#7A6555' }}>
                    {daysLeft}d
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-tight" style={{ color: isUrgent ? '#D97757' : '#2C1A0E' }}>
                      {item.item_name}
                    </p>
                    <p className="text-xs" style={{ color: '#B5A497' }}>
                      {d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="rounded-2xl border p-4 text-center" style={{ background: '#F5F0EA', borderColor: '#E5DDD5' }}>
        <p className="text-xs leading-relaxed" style={{ color: '#B5A497' }}>
          Road to Rainier · May 19 2026 → July 15 2027
        </p>
        <p className="text-sm mt-1 font-semibold" style={{ color: '#D97757' }}>
          🐋🐨 The orca and koala are going to the summit.
        </p>
        {footerEgg && (
          <p className="text-xs mt-1" style={{ color: '#CFC4BA' }}>{footerEgg}</p>
        )}
      </div>
    </div>
  )
}
