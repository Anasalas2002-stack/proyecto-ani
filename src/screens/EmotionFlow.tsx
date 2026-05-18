import { useState } from 'react'
import { useStore, uid } from '../store'
import { getAllEmotions, getEmotionById, getNextQuestion, diagnose, BUILT_IN_EMOTIONS } from '../services/emotions'
import type { EmotionEntry, EmotionProfile, TreatmentStep } from '../types'

interface Props { onBack: () => void }

type Step = 'intro' | 'questions' | 'result' | 'log' | 'history' | 'create' | 'viewCustom'

const INTENSITY = ['Leve', 'Moderada', 'Intensa']
const INTENSITY_C = ['#34D399', '#FBBF24', '#FF6B6B']
const EMOTION_COLORS = ['#60A5FA','#FBBF24','#A78BFA','#94A3B8','#F472B6','#34D399','#FB923C','#FF6B6B']
const EMOTION_EMOJIS = ['💧','⚡','🌀','🌙','😤','😰','😔','🥺','😡','💔','🫤','😶']
const TIMEFRAMES = [
  { value: 'past',    label: 'Pasado (algo que ocurrió)' },
  { value: 'future',  label: 'Futuro (anticipación)' },
  { value: 'now',     label: 'Presente (sin causa clara)' },
  { value: 'any',     label: 'Cualquier momento' },
]

function TagInput({ label, items, onChange }: { label: string; items: string[]; onChange: (v: string[]) => void }) {
  const [val, setVal] = useState('')
  const add = () => {
    if (!val.trim()) return
    onChange([...items, val.trim()])
    setVal('')
  }
  return (
    <div className="col">
      <div className="label">{label}</div>
      <div className="row wrap" style={{ gap: 6, marginBottom: 6 }}>
        {items.map((it, i) => (
          <span key={i} className="chip" style={{ background: 'var(--primary-light)', color: 'var(--primary)', gap: 6 }}>
            {it}
            <button onClick={() => onChange(items.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0, fontSize: 12, lineHeight: 1 }}>✕</button>
          </span>
        ))}
      </div>
      <div className="row">
        <input placeholder="Escribe y presiona Enter..." value={val} onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()} style={{ flex: 1 }} />
        <button className="btn btn-primary" style={{ padding: '8px 14px', flexShrink: 0 }} onClick={add}>+</button>
      </div>
    </div>
  )
}

export function EmotionFlow({ onBack }: Props) {
  const { emotions, addEmotion, deleteEmotion, customEmotions, addCustomEmotion, updateCustomEmotion, deleteCustomEmotion } = useStore()
  const allEmotions = getAllEmotions(customEmotions)

  const [step, setStep] = useState<Step>('intro')
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [context, setContext] = useState('')
  const [intensity, setIntensity] = useState<1|2|3>(2)
  const [note, setNote] = useState('')
  const [emotionId, setEmotionId] = useState<string | null>(null)
  const [selectedTreatment, setSelectedTreatment] = useState<string[]>([])
  const [viewingCustom, setViewingCustom] = useState<EmotionProfile | null>(null)

  // Create emotion form
  const [cName, setCName] = useState('')
  const [cEmoji, setCEmoji] = useState('💭')
  const [cColor, setCColor] = useState(EMOTION_COLORS[0])
  const [cDef, setCDef] = useState('')
  const [cOrigin, setCOrigin] = useState('')
  const [cTimeframe, setCTimeframe] = useState<string>('any')
  const [cPhysical, setCPhysical] = useState<string[]>([])
  const [cMental, setCMental] = useState<string[]>([])
  const [cTreatment, setCTreatment] = useState<TreatmentStep[]>([{ emoji: '💡', title: '', description: '' }])
  const [cAffirmation, setCAffirmation] = useState('')
  const [editingCustom, setEditingCustom] = useState<EmotionProfile | null>(null)

  const profile = emotionId ? getEmotionById(emotionId, customEmotions) : undefined

  const answer = (qId: string, value: string) => {
    const newAnswers = { ...answers, [qId]: value }
    setAnswers(newAnswers)
    const next = getNextQuestion(newAnswers)
    if (!next) {
      const result = diagnose(newAnswers, customEmotions)
      setEmotionId(result.emotionId)
      setStep('result')
    }
  }

  const saveEntry = () => {
    if (!emotionId) return
    const entry: EmotionEntry = {
      id: uid(), date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      emotion: emotionId, symptoms: [], context: context.trim(),
      treatment: selectedTreatment, note: note.trim() || undefined, intensity,
    }
    addEmotion(entry)
    setStep('history')
  }

  const reset = () => {
    setStep('intro'); setAnswers({}); setContext(''); setIntensity(2)
    setNote(''); setEmotionId(null); setSelectedTreatment([])
  }

  const saveCustomEmotion = () => {
    if (!cName.trim()) return
    const e: EmotionProfile = {
      id: editingCustom?.id ?? uid(), name: cName.trim(), emoji: cEmoji, color: cColor,
      definition: cDef, origin: cOrigin, timeframe: cTimeframe as EmotionProfile['timeframe'],
      physicalSymptoms: cPhysical, mentalSigns: cMental,
      treatmentSteps: cTreatment.filter((t) => t.title),
      affirmation: cAffirmation, isCustom: true,
    }
    if (editingCustom) updateCustomEmotion(editingCustom.id, e)
    else addCustomEmotion(e)
    setStep('intro')
  }

  const openEditCustom = (e: EmotionProfile) => {
    setEditingCustom(e); setCName(e.name); setCEmoji(e.emoji); setCColor(e.color)
    setCDef(e.definition); setCOrigin(e.origin); setCTimeframe(e.timeframe ?? 'any')
    setCPhysical(e.physicalSymptoms); setCMental(e.mentalSigns)
    setCTreatment(e.treatmentSteps.length ? e.treatmentSteps : [{ emoji: '💡', title: '', description: '' }])
    setCAffirmation(e.affirmation); setStep('create')
  }

  const currentQ = getNextQuestion(answers)

  // ── HISTORY ──────────────────────────────────────────────────────
  if (step === 'history') return (
    <div className="page">
      <div className="row" style={{ marginBottom: 20, gap: 12 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>←</button>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0, flex: 1 }}>💛 Historial emocional</h2>
        <button className="btn btn-primary" style={{ padding: '8px 14px', fontSize: 13 }} onClick={reset}>+ Nuevo</button>
      </div>
      {emotions.length === 0 ? (
        <div className="empty card"><span className="big-emoji">💛</span><h3>Sin registros aún</h3></div>
      ) : emotions.map((e) => {
        const p = getEmotionById(e.emotion, customEmotions)
        if (!p) return null
        return (
          <div key={e.id} className="card col" style={{ marginBottom: 10, borderLeft: `4px solid ${p.color}` }}>
            <div className="row between">
              <div className="row"><span style={{ fontSize: 22 }}>{p.emoji}</span>
                <div><div style={{ fontWeight: 700 }}>{p.name}</div><div className="small">{e.date} · {e.time}</div></div>
              </div>
              <div className="row" style={{ gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 8, background: INTENSITY_C[e.intensity-1]+'22', color: INTENSITY_C[e.intensity-1] }}>{INTENSITY[e.intensity-1]}</span>
                <button onClick={() => { if (confirm('¿Eliminar?')) deleteEmotion(e.id) }} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer' }}>✕</button>
              </div>
            </div>
            {e.context && <p style={{ fontSize: 13, color: 'var(--text2)', fontStyle: 'italic' }}>"{e.context}"</p>}
            {e.treatment.length > 0 && <div className="row wrap" style={{ gap: 4 }}>{e.treatment.map((t) => <span key={t} className="chip" style={{ background: p.color+'15', color: p.color, fontSize: 10 }}>{t}</span>)}</div>}
          </div>
        )
      })}
    </div>
  )

  // ── CREATE / EDIT EMOTION ─────────────────────────────────────────
  if (step === 'create') return (
    <div className="page">
      <div className="row" style={{ marginBottom: 20, gap: 12 }}>
        <button onClick={() => { setEditingCustom(null); setStep('intro') }} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>←</button>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{editingCustom ? 'Editar emoción' : 'Nueva emoción'}</h2>
      </div>

      <div className="col" style={{ gap: 14 }}>
        <div className="label">Nombre de la emoción</div>
        <input placeholder="Ej: Frustración, Nostalgia, Vergüenza..." value={cName} onChange={(e) => setCName(e.target.value)} autoFocus />

        <div className="label">Emoji</div>
        <div className="emoji-grid">
          {EMOTION_EMOJIS.map((e) => <button key={e} className={`emoji-btn${cEmoji === e ? ' selected' : ''}`} onClick={() => setCEmoji(e)}>{e}</button>)}
          <input value={cEmoji} onChange={(e) => setCEmoji(e.target.value)} style={{ width: 42, height: 42, padding: 0, textAlign: 'center', fontSize: 20 }} maxLength={2} />
        </div>

        <div className="label">Color</div>
        <div className="row wrap" style={{ gap: 8 }}>
          {EMOTION_COLORS.map((c) => <div key={c} className={`color-dot${cColor === c ? ' selected' : ''}`} style={{ background: c }} onClick={() => setCColor(c)} />)}
        </div>

        <div className="label">¿Cuándo ocurre? (ayuda al diagnóstico)</div>
        <div className="row wrap" style={{ gap: 8 }}>
          {TIMEFRAMES.map((t) => (
            <button key={t.value} onClick={() => setCTimeframe(t.value)}
              style={{ padding: '7px 12px', borderRadius: 10, border: `1.5px solid ${cTimeframe === t.value ? 'var(--primary)' : 'var(--border)'}`, background: cTimeframe === t.value ? 'var(--primary-light)' : 'var(--bg)', cursor: 'pointer', fontSize: 12, fontWeight: cTimeframe === t.value ? 700 : 400 }}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="label">Definición / ¿Qué es?</div>
        <textarea rows={2} placeholder="Describe con tus palabras qué es esta emoción..." value={cDef} onChange={(e) => setCDef(e.target.value)} />

        <div className="label">¿De dónde viene? ¿Qué la origina?</div>
        <textarea rows={2} placeholder="Ej: Una expectativa no cumplida, una injusticia percibida..." value={cOrigin} onChange={(e) => setCOrigin(e.target.value)} />

        <TagInput label="Síntomas físicos (uno por vez, Enter para agregar)" items={cPhysical} onChange={setCPhysical} />
        <TagInput label="Señales mentales / pensamientos" items={cMental} onChange={setCMental} />

        <div className="label">Pasos para tratarla</div>
        {cTreatment.map((t, i) => (
          <div key={i} className="card col" style={{ gap: 8, background: 'var(--bg)' }}>
            <div className="row">
              <input value={t.emoji} onChange={(e) => { const n = [...cTreatment]; n[i] = { ...n[i], emoji: e.target.value }; setCTreatment(n) }} style={{ width: 50, textAlign: 'center', fontSize: 18 }} maxLength={2} />
              <input placeholder="Título del paso..." value={t.title} onChange={(e) => { const n = [...cTreatment]; n[i] = { ...n[i], title: e.target.value }; setCTreatment(n) }} style={{ flex: 1 }} />
              {cTreatment.length > 1 && <button onClick={() => setCTreatment(cTreatment.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 16 }}>✕</button>}
            </div>
            <textarea rows={2} placeholder="Descripción detallada de cómo aplicarlo..." value={t.description} onChange={(e) => { const n = [...cTreatment]; n[i] = { ...n[i], description: e.target.value }; setCTreatment(n) }} />
          </div>
        ))}
        <button className="btn btn-secondary" onClick={() => setCTreatment([...cTreatment, { emoji: '💡', title: '', description: '' }])} style={{ width: '100%' }}>+ Agregar paso</button>

        <div className="label">Afirmación / frase de cierre</div>
        <input placeholder="Ej: Esta emoción también pasará. Eres más fuerte que ella." value={cAffirmation} onChange={(e) => setCAffirmation(e.target.value)} />

        <div className="row">
          {editingCustom && (
            <button className="btn btn-danger" onClick={() => { if (confirm('¿Eliminar esta emoción?')) { deleteCustomEmotion(editingCustom.id); setEditingCustom(null); setStep('intro') } }}>
              Eliminar
            </button>
          )}
          <button className="btn btn-primary flex1" onClick={saveCustomEmotion} disabled={!cName.trim()}>
            {editingCustom ? 'Guardar cambios' : 'Crear emoción'}
          </button>
        </div>
      </div>
    </div>
  )

  // ── VIEW CUSTOM EMOTION ───────────────────────────────────────────
  if (step === 'viewCustom' && viewingCustom) return (
    <div className="page">
      <div className="row" style={{ marginBottom: 20, gap: 12 }}>
        <button onClick={() => { setViewingCustom(null); setStep('intro') }} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>←</button>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0, flex: 1 }}>{viewingCustom.emoji} {viewingCustom.name}</h2>
        <button onClick={() => openEditCustom(viewingCustom)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>Editar</button>
      </div>
      <div className="card" style={{ borderLeft: `4px solid ${viewingCustom.color}`, marginBottom: 14 }}>
        <p style={{ fontSize: 14, lineHeight: 1.7 }}>{viewingCustom.definition}</p>
        <p style={{ fontSize: 12, color: 'var(--text2)', marginTop: 8 }}><strong>Origen:</strong> {viewingCustom.origin}</p>
        {viewingCustom.affirmation && <p style={{ fontSize: 13, color: viewingCustom.color, fontStyle: 'italic', marginTop: 8 }}>{viewingCustom.affirmation}</p>}
      </div>
      {viewingCustom.physicalSymptoms.length > 0 && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="label" style={{ marginBottom: 8 }}>Síntomas físicos</div>
          {viewingCustom.physicalSymptoms.map((s) => <div key={s} className="row" style={{ gap: 8, marginBottom: 4 }}><span style={{ color: viewingCustom.color }}>•</span><span style={{ fontSize: 13 }}>{s}</span></div>)}
        </div>
      )}
      {viewingCustom.treatmentSteps.length > 0 && (
        <>
          <div className="section-title">¿Cómo tratarla?</div>
          {viewingCustom.treatmentSteps.map((t) => (
            <div key={t.title} className="card" style={{ marginBottom: 10 }}>
              <div className="row" style={{ marginBottom: 4 }}><span style={{ fontSize: 20 }}>{t.emoji}</span><span style={{ fontWeight: 700 }}>{t.title}</span></div>
              <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{t.description}</p>
            </div>
          ))}
        </>
      )}
    </div>
  )

  // ── INTRO ─────────────────────────────────────────────────────────
  if (step === 'intro') return (
    <div className="page">
      <div className="row" style={{ marginBottom: 20, gap: 12 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>←</button>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0, flex: 1 }}>💛 Emociones</h2>
        <button className="btn btn-primary" style={{ padding: '8px 14px', fontSize: 13 }} onClick={() => { setEditingCustom(null); setCName(''); setCEmoji('💭'); setCColor(EMOTION_COLORS[0]); setCDef(''); setCOrigin(''); setCTimeframe('any'); setCPhysical([]); setCMental([]); setCTreatment([{ emoji: '💡', title: '', description: '' }]); setCAffirmation(''); setStep('create') }}>+ Nueva</button>
      </div>

      {emotions.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="label" style={{ marginBottom: 8 }}>Últimos registros</div>
          <div className="row wrap" style={{ gap: 8 }}>
            {Object.entries(emotions.slice(0, 15).reduce<Record<string, number>>((a, e) => { a[e.emotion] = (a[e.emotion] ?? 0) + 1; return a }, {}))
              .map(([id, count]) => { const p = getEmotionById(id, customEmotions); if (!p) return null; return <span key={id} className="chip" style={{ background: p.color+'20', color: p.color }}>{p.emoji} {p.name}: {count}</span> })}
          </div>
          <button onClick={() => setStep('history')} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: 13, cursor: 'pointer', fontWeight: 700, marginTop: 8 }}>Ver historial completo →</button>
        </div>
      )}

      <div className="section-title">Emociones predefinidas</div>
      {Object.values(BUILT_IN_EMOTIONS).map((e) => (
        <div key={e.id} className="card" style={{ marginBottom: 10, borderLeft: `4px solid ${e.color}` }}>
          <div className="row" style={{ marginBottom: 4 }}><span style={{ fontSize: 22 }}>{e.emoji}</span><div><div style={{ fontWeight: 700 }}>{e.name}</div><div className="small">{e.origin}</div></div></div>
          <p style={{ fontSize: 13, color: 'var(--text2)' }}>{e.definition}</p>
        </div>
      ))}

      {customEmotions.length > 0 && (
        <>
          <div className="section-title" style={{ marginTop: 8 }}>Mis emociones personalizadas</div>
          {customEmotions.map((e) => (
            <div key={e.id} className="card" style={{ marginBottom: 10, borderLeft: `4px solid ${e.color}`, cursor: 'pointer' }}
              onClick={() => { setViewingCustom(e); setStep('viewCustom') }}>
              <div className="row between">
                <div className="row"><span style={{ fontSize: 22 }}>{e.emoji}</span><div><div style={{ fontWeight: 700 }}>{e.name}</div><div className="small">{e.origin}</div></div></div>
                <span style={{ color: 'var(--text3)', fontSize: 12 }}>→</span>
              </div>
            </div>
          ))}
        </>
      )}

      <button className="btn btn-primary" style={{ width: '100%', marginTop: 16, padding: 16, fontSize: 15 }} onClick={() => setStep('questions')}>
        Registrar cómo me siento ahora 💛
      </button>
      {emotions.length > 0 && <button className="btn btn-secondary" style={{ width: '100%', marginTop: 10, padding: 14 }} onClick={() => setStep('history')}>Ver historial</button>}
    </div>
  )

  // ── QUESTIONS ─────────────────────────────────────────────────────
  if (step === 'questions' && currentQ) {
    const prog = !answers['timeframe'] ? 1 : 2
    return (
      <div className="page">
        <div className="row" style={{ marginBottom: 8, gap: 12 }}>
          <button onClick={() => { setAnswers({}); setStep('intro') }} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>←</button>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>Pregunta {prog} de 2</div>
            <div className="bar-bg"><div className="bar-fill" style={{ width: `${prog * 50}%`, background: 'var(--primary)' }} /></div>
          </div>
        </div>
        <div style={{ marginTop: 32, marginBottom: 32 }}>
          <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 8 }}>Vamos a identificar juntos</div>
          <h2 style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.4 }}>{currentQ.text}</h2>
        </div>
        <div className="col" style={{ gap: 10 }}>
          {currentQ.options.map((opt) => (
            <button key={opt.value} onClick={() => answer(currentQ.id, opt.value)}
              style={{ padding: '16px 18px', borderRadius: 16, border: '1.5px solid var(--border)', background: 'var(--card)', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 14, fontSize: 15, fontWeight: 500 }}>
              <span style={{ fontSize: 24 }}>{opt.emoji}</span><span style={{ flex: 1 }}>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // ── RESULT ────────────────────────────────────────────────────────
  if (step === 'result') return (
    <div className="page">
      <div className="row" style={{ marginBottom: 20, gap: 12 }}>
        <button onClick={reset} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>←</button>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Resultado</h2>
      </div>

      {profile ? (
        <>
          <div className="card" style={{ background: profile.color+'15', border: `2px solid ${profile.color}`, marginBottom: 16, textAlign: 'center', padding: '24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 56 }}>{profile.emoji}</span>
            <div style={{ fontSize: 24, fontWeight: 800, color: profile.color }}>{profile.name}</div>
            <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>{profile.definition}</p>
            <p style={{ fontSize: 13, fontStyle: 'italic', color: profile.color }}>{profile.affirmation}</p>
          </div>

          {[...profile.physicalSymptoms, ...profile.mentalSigns].length > 0 && (
            <div className="card" style={{ marginBottom: 14 }}>
              <div className="label" style={{ marginBottom: 10 }}>Señales de esta emoción</div>
              {[...profile.physicalSymptoms, ...profile.mentalSigns].map((s) => (
                <div key={s} className="row" style={{ gap: 8, alignItems: 'flex-start', marginBottom: 6 }}>
                  <span style={{ color: profile.color, fontWeight: 700, flexShrink: 0 }}>•</span>
                  <span style={{ fontSize: 13, lineHeight: 1.5 }}>{s}</span>
                </div>
              ))}
            </div>
          )}

          <div className="section-title">¿Qué hacer? (toca las que vas a aplicar)</div>
          {profile.treatmentSteps.map((t) => (
            <div key={t.title} className="card" style={{ marginBottom: 10, cursor: 'pointer', border: selectedTreatment.includes(t.title) ? `2px solid ${profile.color}` : '2px solid transparent' }}
              onClick={() => setSelectedTreatment((p) => p.includes(t.title) ? p.filter((x) => x !== t.title) : [...p, t.title])}>
              <div className="row" style={{ marginBottom: 4 }}><span style={{ fontSize: 22 }}>{t.emoji}</span><span style={{ fontWeight: 700, flex: 1 }}>{t.title}</span>{selectedTreatment.includes(t.title) && <span style={{ color: profile.color }}>✓</span>}</div>
              <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{t.description}</p>
            </div>
          ))}

          <button className="btn btn-primary" style={{ width: '100%', marginTop: 8, padding: 16, fontSize: 15 }} onClick={() => setStep('log')}>Registrar este momento →</button>
        </>
      ) : (
        <div className="col" style={{ gap: 10 }}>
          <p style={{ fontSize: 14, color: 'var(--text2)' }}>No pude identificarla con claridad. ¿Con cuál te identificas más?</p>
          {allEmotions.map((e) => (
            <button key={e.id} onClick={() => { setEmotionId(e.id); setStep('result') }}
              style={{ padding: '14px 18px', borderRadius: 14, border: `1.5px solid ${e.color}`, background: e.color+'15', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 22 }}>{e.emoji}</span>
              <div><div style={{ fontWeight: 700, color: e.color }}>{e.name}</div><div style={{ fontSize: 12, color: 'var(--text2)' }}>{e.origin}</div></div>
            </button>
          ))}
        </div>
      )}
    </div>
  )

  // ── LOG ───────────────────────────────────────────────────────────
  if (step === 'log' && profile) return (
    <div className="page">
      <div className="row" style={{ marginBottom: 20, gap: 12 }}>
        <button onClick={() => setStep('result')} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>←</button>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Guardar registro</h2>
      </div>
      <div className="card row" style={{ background: profile.color+'12', border: `1.5px solid ${profile.color}`, marginBottom: 20 }}>
        <span style={{ fontSize: 32 }}>{profile.emoji}</span>
        <div><div style={{ fontWeight: 800, color: profile.color }}>{profile.name}</div><div className="small">{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })} · {new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</div></div>
      </div>
      <div className="label" style={{ marginBottom: 8 }}>¿Qué lo detonó? (opcional)</div>
      <textarea rows={3} placeholder="¿Qué pasó o pensaste antes de sentir esto?" value={context} onChange={(e) => setContext(e.target.value)} style={{ marginBottom: 16 }} />
      <div className="label" style={{ marginBottom: 10 }}>Intensidad</div>
      <div className="row" style={{ marginBottom: 20, gap: 10 }}>
        {([1,2,3] as const).map((i) => (
          <button key={i} onClick={() => setIntensity(i)}
            style={{ flex: 1, padding: '12px 0', borderRadius: 12, border: `2px solid ${intensity === i ? INTENSITY_C[i-1] : 'var(--border)'}`, background: intensity === i ? INTENSITY_C[i-1]+'20' : 'var(--bg)', cursor: 'pointer', fontWeight: 700, fontSize: 13, color: intensity === i ? INTENSITY_C[i-1] : 'var(--text2)' }}>
            {INTENSITY[i-1]}
          </button>
        ))}
      </div>
      <div className="label" style={{ marginBottom: 8 }}>Nota adicional (opcional)</div>
      <textarea rows={2} placeholder="Cualquier cosa extra que quieras recordar..." value={note} onChange={(e) => setNote(e.target.value)} style={{ marginBottom: 20 }} />
      <button className="btn btn-primary" style={{ width: '100%', padding: 16, fontSize: 15 }} onClick={saveEntry}>Guardar 💛</button>
    </div>
  )

  return null
}
