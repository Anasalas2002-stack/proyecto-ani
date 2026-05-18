export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function scheduleReminder(title: string, body: string, timeHHMM: string) {
  if (Notification.permission !== 'granted') return
  const [h, m] = timeHHMM.split(':').map(Number)
  const now = new Date()
  const target = new Date()
  target.setHours(h, m, 0, 0)
  if (target <= now) target.setDate(target.getDate() + 1)
  const delay = target.getTime() - now.getTime()
  setTimeout(() => {
    new Notification(`🌱 ${title}`, { body, icon: '/icon-192.png', badge: '/icon-192.png' })
  }, delay)
}

export function notifyNow(title: string, body: string) {
  if (Notification.permission !== 'granted') return
  new Notification(`🌱 ${title}`, { body, icon: '/icon-192.png' })
}
