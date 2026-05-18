import type { EmotionProfile } from '../types'

// ── Built-in emotions ─────────────────────────────────────────────

export const BUILT_IN_EMOTIONS: Record<string, EmotionProfile> = {
  tristeza: {
    id: 'tristeza',
    name: 'Tristeza',
    emoji: '💧',
    color: '#60A5FA',
    timeframe: 'past',
    definition: 'Respuesta natural ante una pérdida. Tu alma necesita tiempo para procesar algo que ya no está.',
    origin: 'Algo que ocurrió en el PASADO. Una pérdida, un cambio, algo que terminó.',
    physicalSymptoms: [
      'Nudo o "pescado" en la garganta',
      'Pesadez o vacío en el pecho',
      'Ganas de llorar o lágrimas',
      'Peso en el cuerpo',
      'Baja energía, quiero recogerme',
    ],
    mentalSigns: [
      'Pensamientos sobre algo que perdí o que ya pasó',
      'Quiero estar solo/a o en silencio',
      'No me provoca nada, solo quietud',
    ],
    treatmentSteps: [
      { emoji: '🤗', title: 'Permítete sentirla', description: 'La tristeza no es el enemigo. Resistirla la prolonga. Deja que fluya: llora si necesitas, siéntate con ella.' },
      { emoji: '🛏️', title: 'Dale al cuerpo lo que pide', description: 'Tu cuerpo quiere quietud y recogimiento. Está bien descansar, estar en silencio, no hacer nada.' },
      { emoji: '✍️', title: 'Ponle nombre a la pérdida', description: '¿Qué perdiste exactamente? ¿Una persona, una expectativa, una versión de ti? Escribirlo ayuda a procesar.' },
      { emoji: '⏳', title: 'Sé paciente contigo', description: 'La tristeza tiene su propio tiempo. Confía en que pasará cuando haya hecho su trabajo.' },
    ],
    affirmation: 'Sentir tristeza es señal de que algo importó. No estás roto/a, estás procesando.',
  },

  ansiedad: {
    id: 'ansiedad',
    name: 'Ansiedad',
    emoji: '⚡',
    color: '#FBBF24',
    timeframe: 'future',
    definition: 'Anticipación de algo que todavía no ha pasado. Tu mente viaja al futuro y tu cuerpo reacciona como si ya estuviera ahí.',
    origin: 'Algo que podría pasar en el FUTURO. Tu mente está en modo alerta anticipada.',
    physicalSymptoms: [
      'Corazón acelerado / palpitaciones',
      'Calambres o ticks en las extremidades',
      'Tensión muscular',
      'Dolor de cabeza',
      'Aceleración general, inquietud',
    ],
    mentalSigns: [
      'Pensamientos que corren solos sobre el futuro',
      'Escenarios de "¿qué pasaría si...?"',
      'Dificultad para concentrarme en el presente',
      'Sensación de urgencia sin causa clara',
    ],
    treatmentSteps: [
      { emoji: '🌬️', title: 'Respira: 4-7-8', description: 'Inhala 4 seg, sostén 7 seg, exhala 8 seg. Esto activa el sistema nervioso parasimpático y frena la alarma.' },
      { emoji: '📍', title: 'Ancla en el presente', description: '5 cosas que ves, 4 que tocas, 3 que escuchas, 2 que hueles, 1 que saboreas.' },
      { emoji: '📝', title: 'Externaliza los pensamientos', description: 'Escribe: "¿Qué temo exactamente? ¿Es probable? ¿Puedo hacer algo ahora mismo?"' },
      { emoji: '🎯', title: 'Control vs. preocupación', description: 'Separa lo que SÍ puedes controlar de lo que no. Enfoca tu energía solo en lo primero.' },
    ],
    affirmation: 'El futuro no está aquí todavía. Ahora mismo estás a salvo. Respira.',
  },

  pereza: {
    id: 'pereza',
    name: 'Pereza',
    emoji: '🌀',
    color: '#A78BFA',
    timeframe: 'now',
    definition: 'No es una sensación, es una actitud. Una búsqueda activa de excusas para no actuar.',
    origin: 'No tiene origen emocional específico. Es una decisión (inconsciente) de evitar el esfuerzo.',
    physicalSymptoms: [
      'El cuerpo podría responder, pero no quiero',
      'Busco distracciones constantemente',
      'Todo parece difícil aunque no lo sea',
      'No hay actitud positiva hacia nada',
    ],
    mentalSigns: [
      'Me pongo excusas: "ahorita", "mañana", "no sirve de nada"',
      'Sabes que deberías hacer algo pero evitas empezar',
      'No hay motivación, pero tampoco hay tristeza real',
      'Puedes hacer cosas placenteras sin problema',
    ],
    treatmentSteps: [
      { emoji: '🔍', title: 'Identifica la excusa', description: '¿Cuál es la excusa que estás usando ahora? Nómbrala. Ponerle nombre la desactiva.' },
      { emoji: '⏱️', title: 'Regla de los 5 minutos', description: 'Solo compromete 5 minutos. El cerebro pereza se resiste al inicio, no a la tarea.' },
      { emoji: '❓', title: 'Pregúntate el porqué', description: '¿Para qué estoy evitando esto? ¿Miedo a hacerlo mal? Muchas veces detrás hay un miedo disfrazado.' },
      { emoji: '🏆', title: 'Una acción pequeña ahora', description: 'No hagas la tarea entera. Haz un solo paso. La acción crea motivación, no al revés.' },
    ],
    affirmation: 'La motivación no viene antes de actuar. Viene después. Da el primer paso.',
  },

  cansancio: {
    id: 'cansancio',
    name: 'Cansancio',
    emoji: '🌙',
    color: '#94A3B8',
    timeframe: 'now',
    definition: 'El cuerpo tiene buena actitud pero no tiene recursos. Es una señal física real, no una decisión.',
    origin: 'El cuerpo ha gastado más de lo que ha recuperado. Necesidad biológica.',
    physicalSymptoms: [
      'Mucho sueño aunque hayas dormido',
      'Pesadez en el cuerpo',
      'Ojos pesados, dificultad para concentrarse',
      'Movimientos más lentos de lo normal',
    ],
    mentalSigns: [
      'Tu actitud SERÍA positiva, pero el cuerpo no acompaña',
      'Quieres hacer cosas pero literalmente no puedes',
      'Distinto a la pereza: tú SÍ quieres, tu cuerpo es el que no puede',
    ],
    treatmentSteps: [
      { emoji: '😴', title: 'Descanso es productividad', description: 'El descanso no es rendirse. Es recargar. Tu cuerpo te está pidiendo algo legítimo. Dáselo sin culpa.' },
      { emoji: '💧', title: 'Hidratación y nutrición', description: 'El cansancio a veces es simplemente deshidratación. Toma agua. Come algo real.' },
      { emoji: '🚶', title: 'Movimiento suave si puedes', description: 'Una caminata corta puede activar la circulación sin demandarle demasiado al cuerpo.' },
      { emoji: '📅', title: 'Reorganiza el día', description: 'Mueve las tareas exigentes para cuando hayas descansado. No fuerces productividad sobre cuerpo agotado.' },
    ],
    affirmation: 'Descansar no es perder el tiempo. Tu cuerpo te está hablando. Escúchalo.',
  },
}

// ── Diagnostic questions ──────────────────────────────────────────

export interface DiagnosticQuestion {
  id: string
  text: string
  options: { label: string; value: string; emoji: string }[]
}

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'timeframe',
    text: '¿Lo que sientes está relacionado con...?',
    options: [
      { label: 'Algo que ya pasó', value: 'past', emoji: '⏮️' },
      { label: 'Algo que podría pasar', value: 'future', emoji: '⏭️' },
      { label: 'Ahora mismo, sin causa clara', value: 'now', emoji: '⏺️' },
      { label: 'No sé bien', value: 'unclear', emoji: '❓' },
    ],
  },
  {
    id: 'attitude',
    text: '¿Cómo describirías tu actitud ahora?',
    options: [
      { label: 'Quisiera hacer cosas pero el cuerpo no responde', value: 'positive_body_no', emoji: '😔' },
      { label: 'No encuentro ganas, me pongo excusas', value: 'negative_excuses', emoji: '🌀' },
      { label: 'Algo pesa, pero no sé bien qué', value: 'mixed', emoji: '💧' },
      { label: 'Todo se siente urgente o acelerado', value: 'urgent', emoji: '⚡' },
    ],
  },
]

export function getNextQuestion(answers: Record<string, string>): DiagnosticQuestion | null {
  if (!answers['timeframe']) return DIAGNOSTIC_QUESTIONS[0]
  const t = answers['timeframe']
  if ((t === 'now' || t === 'unclear') && !answers['attitude']) return DIAGNOSTIC_QUESTIONS[1]
  return null
}

// Returns the id of the best matching built-in or custom emotion
export function diagnose(
  answers: Record<string, string>,
  customEmotions: EmotionProfile[]
): { emotionId: string | null; confidence: 'alta' | 'media' | 'baja' } {
  const t = answers['timeframe']
  const a = answers['attitude']

  if (t === 'future') return { emotionId: 'ansiedad', confidence: 'alta' }
  if (t === 'past') return { emotionId: 'tristeza', confidence: 'alta' }

  if (t === 'now' || t === 'unclear') {
    if (a === 'positive_body_no') return { emotionId: 'cansancio', confidence: 'alta' }
    if (a === 'negative_excuses') return { emotionId: 'pereza', confidence: 'alta' }
    if (a === 'urgent') return { emotionId: 'ansiedad', confidence: 'media' }
    if (a === 'mixed') return { emotionId: 'tristeza', confidence: 'media' }
  }

  // Try to match a custom emotion by timeframe
  const match = customEmotions.find((e) => e.timeframe === t)
  if (match) return { emotionId: match.id, confidence: 'media' }

  return { emotionId: null, confidence: 'baja' }
}

export function getAllEmotions(customEmotions: EmotionProfile[]): EmotionProfile[] {
  return [...Object.values(BUILT_IN_EMOTIONS), ...customEmotions]
}

export function getEmotionById(id: string, customEmotions: EmotionProfile[]): EmotionProfile | undefined {
  return BUILT_IN_EMOTIONS[id] ?? customEmotions.find((e) => e.id === id)
}
