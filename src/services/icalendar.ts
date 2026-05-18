import type { Habit, Goal } from '../types'

function pad(n: number) { return String(n).padStart(2, '0') }

function toIcsDate(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`
}

function toIcsDateOnly(dateStr: string): string {
  // dateStr: 'YYYY-MM-DD'
  return dateStr.replace(/-/g, '')
}

function fold(line: string): string {
  // RFC 5545: lines over 75 chars must be folded
  const chunks: string[] = []
  while (line.length > 75) {
    chunks.push(line.slice(0, 75))
    line = ' ' + line.slice(75)
  }
  chunks.push(line)
  return chunks.join('\r\n')
}

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export function exportHabitToIcs(habit: Habit, areaName: string) {
  const [hh, mm] = (habit.reminderTime || '09:00').split(':').map(Number)

  const start = new Date()
  start.setHours(hh, mm, 0, 0)
  const end = new Date(start)
  end.setMinutes(end.getMinutes() + 15)

  const rrule = habit.frequency === 'daily'
    ? 'RRULE:FREQ=DAILY'
    : 'RRULE:FREQ=WEEKLY'

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Proyecto Ani//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:habit-${habit.id}@proyectoani`,
    `DTSTART:${toIcsDate(start)}`,
    `DTEND:${toIcsDate(end)}`,
    rrule,
    fold(`SUMMARY:🔁 ${habit.title}`),
    fold(`DESCRIPTION:Área: ${areaName}\\nIntención: ${habit.intention || '—'}`),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    fold(`DESCRIPTION:${habit.title}`),
    'TRIGGER:-PT10M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  download(`habito-${habit.title.replace(/\s+/g, '-')}.ics`, lines.join('\r\n'))
}

export function exportGoalToIcs(goal: Goal) {
  const reminderDate = goal.reminderDate || goal.targetDate
  if (!reminderDate) {
    alert('Esta meta no tiene fecha de recordatorio ni fecha límite asignada.')
    return
  }

  const dateOnly = toIcsDateOnly(reminderDate)

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Proyecto Ani//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:goal-${goal.id}@proyectoani`,
    `DTSTART;VALUE=DATE:${dateOnly}`,
    `DTEND;VALUE=DATE:${dateOnly}`,
    fold(`SUMMARY:🎯 ${goal.title}`),
    fold(`DESCRIPTION:Intención: ${goal.intention || '—'}\\nProgreso: ${goal.progress}%`),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    fold(`DESCRIPTION:Meta: ${goal.title}`),
    'TRIGGER:-PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  download(`meta-${goal.title.replace(/\s+/g, '-')}.ics`, lines.join('\r\n'))
}

export function exportAllRemindersToIcs(
  habits: Habit[],
  goals: Goal[],
  areaMap: Record<string, string>
) {
  const events: string[] = []

  for (const h of habits) {
    const [hh, mm] = (h.reminderTime || '09:00').split(':').map(Number)
    const start = new Date(); start.setHours(hh, mm, 0, 0)
    const end = new Date(start); end.setMinutes(end.getMinutes() + 15)
    const rrule = h.frequency === 'daily' ? 'RRULE:FREQ=DAILY' : 'RRULE:FREQ=WEEKLY'

    events.push(
      'BEGIN:VEVENT',
      `UID:habit-${h.id}@proyectoani`,
      `DTSTART:${toIcsDate(start)}`,
      `DTEND:${toIcsDate(end)}`,
      rrule,
      fold(`SUMMARY:🔁 ${h.title}`),
      fold(`DESCRIPTION:Área: ${areaMap[h.areaId] || ''}\\nIntención: ${h.intention || '—'}`),
      'BEGIN:VALARM', 'ACTION:DISPLAY', fold(`DESCRIPTION:${h.title}`), 'TRIGGER:-PT10M', 'END:VALARM',
      'END:VEVENT',
    )
  }

  for (const g of goals) {
    const reminderDate = g.reminderDate || g.targetDate
    if (!reminderDate) continue
    const dateOnly = toIcsDateOnly(reminderDate)

    events.push(
      'BEGIN:VEVENT',
      `UID:goal-${g.id}@proyectoani`,
      `DTSTART;VALUE=DATE:${dateOnly}`,
      `DTEND;VALUE=DATE:${dateOnly}`,
      fold(`SUMMARY:🎯 ${g.title}`),
      fold(`DESCRIPTION:Intención: ${g.intention || '—'}\\nProgreso: ${g.progress}%`),
      'BEGIN:VALARM', 'ACTION:DISPLAY', fold(`DESCRIPTION:Meta: ${g.title}`), 'TRIGGER:-PT0M', 'END:VALARM',
      'END:VEVENT',
    )
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Proyecto Ani//ES',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ]

  download(`proyecto-ani-calendario.ics`, lines.join('\r\n'))
}
