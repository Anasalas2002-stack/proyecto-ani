import { useState } from 'react'
import { useStore, DEFAULT_AREAS } from '../store'

const STEPS = [
  { emoji: '🌱', title: 'Proyecto Ani', sub: 'Tu espacio personal para crecer, organizarte y vivir con intención. Todo lo que hagas aquí, lo haces por ti.' },
  { emoji: '💛', title: 'Tus áreas de vida', sub: 'Estas son las áreas en las que vas a trabajar. Podrás personalizar y agregar más en cualquier momento.' },
  { emoji: '🚀', title: '¡Todo listo!', sub: 'Cada hábito, cada meta, cada emoción que registres es un paso más hacia quien quieres ser.' },
]

export function Onboarding() {
  const setProfile = useStore((s) => s.setProfile)
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')

  const next = () => {
    if (step < 2) setStep(step + 1)
    else setProfile({ name: name.trim() || 'tú', onboarded: true })
  }

  const s = STEPS[step]

  return (
    <div className="onboarding" style={{ gap: 0 }}>
      {/* Ani photo — visible desde el primer paso */}
      <div style={{
        width: 90, height: 90, borderRadius: '50%',
        overflow: 'hidden', border: '3px solid var(--primary)',
        boxShadow: '0 0 0 5px var(--primary-light)',
        marginBottom: 24, flexShrink: 0,
      }}>
        <img src="/ani.jpg" alt="Ani" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>

      {/* Dots */}
      <div className="row" style={{ gap: 6, marginBottom: 32 }}>
        {STEPS.map((_, i) => (
          <div key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 4, background: i === step ? 'var(--primary)' : 'var(--border)', transition: 'all .3s' }} />
        ))}
      </div>

      <div style={{ fontSize: 64, marginBottom: 20 }}>{s.emoji}</div>
      <h2 style={{ marginBottom: 12 }}>{s.title}</h2>
      <p style={{ marginBottom: 32 }}>{s.sub}</p>

      {step === 0 && (
        <div className="col" style={{ width: '100%', marginBottom: 32 }}>
          <label className="label" style={{ textAlign: 'left' }}>¿Cómo te llamas?</label>
          <input autoFocus placeholder="Tu nombre..." value={name} onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && next()} style={{ fontSize: 16, padding: '14px 16px' }} />
        </div>
      )}

      {step === 1 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 32 }}>
          {DEFAULT_AREAS.map((a) => (
            <div key={a.id} className="card" style={{ width: 90, alignItems: 'center', gap: 6, display: 'flex', flexDirection: 'column', borderWidth: 2, borderStyle: 'solid', borderColor: a.color }}>
              <span style={{ fontSize: 28 }}>{a.emoji}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: a.color, textAlign: 'center' }}>{a.name}</span>
            </div>
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="col" style={{ width: '100%', marginBottom: 32 }}>
          {['✅ Hábitos con intención clara','🎯 Metas y tu porqué','📊 Reportes y progreso','💛 Registro de emociones','🤖 Bot asistente','😊 Estado de ánimo diario'].map((f) => (
            <div key={f} className="card row" style={{ padding: '13px 16px' }}><span style={{ fontSize: 14 }}>{f}</span></div>
          ))}
        </div>
      )}

      <button className="btn btn-primary" style={{ width: '100%', padding: 16, fontSize: 16 }} onClick={next}>
        {step === 2 ? '¡Comenzar!' : 'Continuar →'}
      </button>
    </div>
  )
}
