const QUOTES = [
  { text: 'Lo que haces hoy puede mejorar todos tus mañanas.', author: 'Ralph Marston' },
  { text: 'No cuentes los días, haz que los días cuenten.', author: 'Muhammad Ali' },
  { text: 'El secreto de avanzar es comenzar.', author: 'Mark Twain' },
  { text: 'Pequeños pasos diarios llevan a grandes resultados.', author: '' },
  { text: 'La disciplina es elegir entre lo que quieres ahora y lo que más quieres.', author: '' },
  { text: 'Cuida tu cuerpo. Es el único lugar donde tienes que vivir.', author: 'Jim Rohn' },
  { text: 'El éxito es la suma de pequeños esfuerzos repetidos día tras día.', author: 'Robert Collier' },
  { text: 'No tienes que ser excelente para empezar, pero tienes que empezar para ser excelente.', author: 'Zig Ziglar' },
  { text: 'Tu único competidor eres tú mismo de ayer.', author: '' },
  { text: 'Cada día es una nueva oportunidad para cambiar tu vida.', author: '' },
  { text: 'La constancia vence al talento cuando el talento no es constante.', author: '' },
  { text: 'Invierte en ti mismo. Es la mejor inversión que puedes hacer.', author: 'Warren Buffett' },
  { text: 'Sé el cambio que quieres ver en el mundo.', author: 'Gandhi' },
  { text: 'El momento que más duda tengas es cuando debes seguir adelante.', author: '' },
  { text: 'Tus hábitos de hoy forman a la persona que serás mañana.', author: '' },
  { text: 'No se trata de ser perfecto. Se trata de ser mejor que ayer.', author: '' },
  { text: 'La vida no se mide por los años que vivimos, sino por lo que hacemos con ellos.', author: '' },
  { text: 'El dolor de la disciplina es menor que el dolor del arrepentimiento.', author: '' },
  { text: 'Confía en el proceso. El crecimiento no siempre es visible, pero siempre ocurre.', author: '' },
  { text: 'Eres más fuerte de lo que crees y más capaz de lo que imaginas.', author: '' },
  { text: 'Una hora de introspección vale más que un día de distracción.', author: '' },
  { text: 'El cuerpo logra lo que la mente cree.', author: '' },
  { text: 'Haz hoy lo que otros no harán para vivir mañana como otros no pueden.', author: '' },
  { text: 'No esperes la motivación perfecta. Empieza y la motivación llegará.', author: '' },
  { text: 'Tu energía fluye hacia donde va tu atención.', author: '' },
  { text: 'Los grandes logros comienzan con una sola decisión: intentarlo.', author: '' },
  { text: 'Respira. Eres exactamente donde necesitas estar para crecer.', author: '' },
  { text: 'El descanso también es parte del proceso. No lo subestimes.', author: '' },
  { text: 'Cada versión de ti que supera un obstáculo es más sabia que la anterior.', author: '' },
  { text: 'Construye la vida que quieres, un hábito a la vez.', author: '' },
]

export function getDailyQuote(): { text: string; author: string } {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  )
  return QUOTES[dayOfYear % QUOTES.length]
}
