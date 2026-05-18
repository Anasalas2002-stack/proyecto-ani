import type { Habit, Goal, DailyNote, Area } from '../types'

const todayISO = () => new Date().toISOString().split('T')[0]

const MOTIVATIONAL = [
  'El progreso diario, aunque pequeño, construye grandes resultados.',
  'Cada hábito completado es un paso hacia la mejor versión de ti.',
  'La constancia es la clave. ¡Sigue adelante!',
  'No se trata de ser perfecto, sino de ser consistente.',
  'Tu futuro yo te agradecerá el esfuerzo de hoy.',
]

const pick = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]

export function getBotResponse(
  input: string,
  ctx: { habits: Habit[]; goals: Goal[]; areas: Area[]; notes: DailyNote[]; name: string }
): Promise<string> {
  return new Promise((res) => setTimeout(() => res(buildReply(input, ctx)), 500 + Math.random() * 700))
}

function buildReply(
  input: string,
  { habits, goals, notes, name }: { habits: Habit[]; goals: Goal[]; notes: DailyNote[]; name: string }
): string {
  const today = todayISO()
  const lo = input.toLowerCase()
  const doneToday = habits.filter((h) => h.completedDates.includes(today)).length
  const total = habits.filter((h) => h.frequency === 'daily').length
  const nm = name ? `, ${name}` : ''

  if (/^(hola|hi|hey|buenos|buenas)/i.test(lo))
    return `¡Hola${nm}! 👋 Hoy llevas ${doneToday}/${total} hábitos. ¿En qué te ayudo?`

  if (/h[aá]bito|hoy|progreso|avance/i.test(lo)) {
    if (total === 0) return 'Aún no tienes hábitos. Ve a la pestaña Hábitos para crear el primero. 💪'
    if (doneToday === total) return `¡Perfecto${nm}! Completaste los ${total} hábitos de hoy. 🎉`
    return `Llevas ${doneToday}/${total} hábitos hoy. Te faltan ${total - doneToday}. ${pick(MOTIVATIONAL)}`
  }

  if (/meta|objetivo/i.test(lo)) {
    const pending = goals.filter((g) => !g.completed).length
    return goals.length === 0
      ? 'No tienes metas aún. Ve a Hábitos → Metas para agregar una. 🎯'
      : `Tienes ${pending} meta${pending !== 1 ? 's' : ''} pendiente${pending !== 1 ? 's' : ''} de ${goals.length} en total.`
  }

  if (/racha|streak/i.test(lo)) {
    const best = habits.reduce((m, h) => Math.max(m, h.streak), 0)
    return best === 0
      ? '¡Completa tu primer hábito hoy para empezar tu racha! 🔥'
      : `Tu mejor racha activa es de ${best} día${best !== 1 ? 's' : ''}. 🔥`
  }

  if (/[aá]nimo|energ[ií]a|siento|cómo estoy/i.test(lo)) {
    const n = notes.find((x) => x.date === today)
    return n
      ? `Hoy registraste ánimo ${['😞','😕','😐','🙂','😄'][n.mood-1]} y energía ${['🪫','😴','🌤','⚡','🚀'][n.energy-1]}.`
      : 'No has registrado tu ánimo hoy. Tócalo en el Dashboard. 😊'
  }

  if (/motiv|consejo|ayuda/i.test(lo))
    return pick(MOTIVATIONAL) + ' ¿En qué área quieres enfocarte?'

  return `${pick(MOTIVATIONAL)}\n\nHoy: ${doneToday}/${total} hábitos ✅  |  Metas activas: ${goals.filter((g) => !g.completed).length}\n\n¿En qué puedo ayudarte?`
}

export function welcomeMessage(
  ctx: { habits: Habit[]; goals: Goal[]; notes: DailyNote[]; name: string }
): string {
  const today = todayISO()
  const doneToday = ctx.habits.filter((h) => h.completedDates.includes(today)).length
  const total = ctx.habits.filter((h) => h.frequency === 'daily').length
  const hour = new Date().getHours()
  const g = hour < 12 ? '¡Buenos días' : hour < 18 ? '¡Buenas tardes' : '¡Buenas noches'
  const nm = ctx.name ? `, ${ctx.name}` : ''
  return `${g}${nm}! 🌟 Llevas ${doneToday}/${total} hábitos hoy. ¿Cómo puedo ayudarte?`
}
