import { useState } from 'react'
import { useStore, todayISO } from '../store'
import { getDailyQuote } from '../services/quotes'
import { EmotionFlow } from './EmotionFlow'
import { AreaDetail } from './AreaDetail'
import type { Area } from '../types'

const MOOD_E = ['😞','😕','😐','🙂','😄']
const ENERGY_E = ['🪫','😴','🌤','⚡','🚀']

function Ring({ pct, size = 52, color }: { pct: number; size?: number; color: string }) {
  const sw = 5, r = (size - sw) / 2, circ = 2 * Math.PI * r
  const dash = circ - (circ * Math.min(pct, 100)) / 100
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color+'25'} strokeWidth={sw}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw}
        strokeDasharray={circ} strokeDashoffset={dash} strokeLinecap="round"
        style={{ transformOrigin: 'center', transform: 'rotate(-90deg)' }}/>
    </svg>
  )
}

export function Dashboard() {
  const { habits, goals, areas, profile, notes, saveNote } = useStore()
  const [showMood, setShowMood] = useState(false)
  const [mood, setMood] = useState<1|2|3|4|5>(3)
  const [energy, setEnergy] = useState<1|2|3|4|5>(3)
  const [noteText, setNoteText] = useState('')
  const [activeArea, setActiveArea] = useState<Area | null>(null)
  const [showEmotions, setShowEmotions] = useState(false)

  const today = todayISO()
  const todayNote = notes.find((n) => n.date === today)
  const quote = getDailyQuote()
  const now = new Date()
  const hour = now.getHours()
  const greeting = hour < 12 ? '¡Buenos días' : hour < 18 ? '¡Buenas tardes' : '¡Buenas noches'

  const saveMood = () => {
    saveNote({ date: today, mood, energy, notes: noteText })
    setShowMood(false); setNoteText('')
  }

  // Area clicks
  if (showEmotions) return <EmotionFlow onBack={() => setShowEmotions(false)} />
  if (activeArea) return <AreaDetail area={activeArea} onBack={() => setActiveArea(null)} />

  // Per-area stats
  const areaCards = areas.map((area) => {
    const ah = habits.filter((h) => h.areaId === area.id && h.frequency === 'daily')
    const done = ah.filter((h) => h.completedDates.includes(today)).length
    const pct = ah.length > 0 ? (done / ah.length) * 100 : 0
    const aGoals = goals.filter((g) => g.areaId === area.id && !g.completed).length
    return { area, done, total: ah.length, pct, pendingGoals: aGoals }
  })

  const totalDone = habits.filter((h) => h.frequency === 'daily' && h.completedDates.includes(today)).length
  const totalDaily = habits.filter((h) => h.frequency === 'daily').length
  const bestStreak = habits.reduce((m, h) => Math.max(m, h.streak), 0)

  return (
    <div className="page">
      {/* ── Header: Ani photo + greeting ── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          overflow: 'hidden', border: '3px solid var(--primary)',
          boxShadow: '0 0 0 4px var(--primary-light)',
          marginBottom: 10, flexShrink: 0,
        }}>
          <img src="/ani.jpg" alt="Ani" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 2 }}>
          {greeting}{profile.name ? `, ${profile.name}` : ''}! 👋
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', textAlign: 'center' }}>
          Proyecto Ani
        </div>
      </div>

      {/* ── Daily quote ── */}
      <div style={{
        background: 'linear-gradient(135deg, #4A90D9 0%, #7B68EE 100%)',
        borderRadius: 16, padding: '16px 18px', marginBottom: 20,
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ fontSize: 32, position: 'absolute', top: -8, right: 12, opacity: .15 }}>"</div>
        <p style={{ fontSize: 14, color: '#fff', lineHeight: 1.6, margin: 0, fontStyle: 'italic', fontWeight: 500 }}>
          {quote.text}
        </p>
        {quote.author && (
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,.7)', margin: '8px 0 0', textAlign: 'right' }}>
            — {quote.author}
          </p>
        )}
      </div>

      {/* ── Quick stats ── */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <div className="card" style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>{totalDone}/{totalDaily}</div>
          <div className="small">hábitos hoy</div>
        </div>
        <div className="card" style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--warning)' }}>{bestStreak}🔥</div>
          <div className="small">mejor racha</div>
        </div>
        <button
          className="card"
          onClick={() => setShowMood(true)}
          style={{ flex: 1, textAlign: 'center', border: 'none', cursor: 'pointer' }}
        >
          <div style={{ fontSize: 28 }}>{todayNote ? MOOD_E[todayNote.mood - 1] : '😐'}</div>
          <div className="small">{todayNote ? 'registrado' : 'mi ánimo'}</div>
        </button>
      </div>

      {/* ── Areas grid ── */}
      <div className="section-title">Mis áreas de vida</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
        {areaCards.map(({ area, done, total, pct, pendingGoals }) => (
          <button
            key={area.id}
            onClick={() => area.id === 'emotions' ? setShowEmotions(true) : setActiveArea(area)}
            style={{
              background: 'var(--card)', borderRadius: 18, padding: '16px 14px',
              border: 'none', cursor: 'pointer', textAlign: 'left',
              boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', gap: 10,
              position: 'relative', overflow: 'hidden',
            }}
          >
            {/* color accent strip */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: area.color, borderRadius: '18px 18px 0 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 4 }}>
              <span style={{ fontSize: 32 }}>{area.emoji}</span>
              <Ring pct={pct} color={area.color} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{area.name}</div>
              {total > 0 && (
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                  {done}/{total} hábitos hoy
                </div>
              )}
              {pendingGoals > 0 && (
                <div style={{ fontSize: 11, color: area.color, marginTop: 1, fontWeight: 600 }}>
                  {pendingGoals} meta{pendingGoals > 1 ? 's' : ''} activa{pendingGoals > 1 ? 's' : ''}
                </div>
              )}
              {total === 0 && pendingGoals === 0 && (
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>Toca para comenzar</div>
              )}
            </div>
            {total > 0 && (
              <div className="bar-bg" style={{ height: 4 }}>
                <div className="bar-fill" style={{ width: `${pct}%`, background: area.color }} />
              </div>
            )}
            <div style={{ fontSize: 11, color: area.color, fontWeight: 600, textAlign: 'right' }}>
              Ver →
            </div>
          </button>
        ))}
      </div>

      {/* Mood modal */}
      {showMood && (
        <div className="overlay" onClick={() => setShowMood(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ textAlign: 'center' }}>¿Cómo estás hoy?</h3>
            <div className="label">Estado de ánimo</div>
            <div className="mood-emoji-row">
              {MOOD_E.map((e, i) => (
                <button key={i} className={`mood-opt${mood === i+1 ? ' sel' : ''}`} onClick={() => setMood((i+1) as 1|2|3|4|5)}>{e}</button>
              ))}
            </div>
            <div className="label">Nivel de energía</div>
            <div className="mood-emoji-row">
              {ENERGY_E.map((e, i) => (
                <button key={i} className={`mood-opt${energy === i+1 ? ' sel' : ''}`} onClick={() => setEnergy((i+1) as 1|2|3|4|5)}>{e}</button>
              ))}
            </div>
            <textarea rows={3} placeholder="Nota del día (opcional)..." value={noteText} onChange={(e) => setNoteText(e.target.value)} />
            <div className="row">
              <button className="btn btn-secondary flex1" onClick={() => setShowMood(false)}>Cancelar</button>
              <button className="btn btn-primary flex1" onClick={saveMood}>Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
