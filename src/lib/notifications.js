export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  if (Notification.permission === 'denied') return 'denied'
  const result = await Notification.requestPermission()
  return result
}

export function scheduleLocalNotification(title, body, time) {
  if (Notification.permission !== 'granted') return
  const [h, m] = time.split(':').map(Number)
  const now = new Date()
  const target = new Date()
  target.setHours(h, m, 0, 0)
  if (target <= now) target.setDate(target.getDate() + 1)
  const delay = target - now
  setTimeout(() => {
    new Notification(title, { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png' })
  }, delay)
}

export function cancelAllNotifications() {
  // Local notifications can't be cancelled once scheduled via setTimeout
  // In production use Service Worker with push notifications
}
