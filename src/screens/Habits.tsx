import { useState } from 'react'
import { useStore, uid, todayISO } from '../store'
import { scheduleReminder, requestNotificationPermission } from '../services/reminders'
import type { Goal } from '../types'

const COLORS = ['#4A90D9','#FF6B6B','#A78BFA','#34D399','#60A5FA','#FBBF24','#F472B6']

export function Habits() {
  const { habits, goals, areas, addHabit, deleteHabit, toggleHabit, addGoal, updateGoal, deleteGoal } = useStore()
  const [tab, setTab] = useState<'habits'|'goals'>('habits')
  const [showH, setShowH] = useState(false)
  const [showG, setShowG] = useState(false)
  const [editGoal, setEditGoal] = useState<Goal|null>(null)

  const [hTitle, setHTitle] = useState('')
  const [hIntention, setHIntention] = useState('')
  const [hArea, setHArea] = useState(areas[0]?.id ?? '')
  const [hFreq, setHFreq] = useState<'daily'|'weekly'>('daily')
  const [hColor, setHColor] = useState(COLORS[0])
  const [hReminder, setHReminder] = useState('')

  const [gTitle, setGTitle] = useState('')
  const [gIntention, setGIntention] = useState('')
  const [gArea, setGArea] = useState(areas[0]?.id ?? '')
  const [gDesc, setGDesc] = useState('')
  const [gDate, setGDate] = useState('')
  const [gProg, setGProg] = useState('0')
  const [gReminder, setGReminder] = useState('')

  const resetH = () => { setHTitle(''); setHIntention(''); setHArea(areas[0]?.id ?? ''); setHFreq('daily'); setHColor(COLORS[0]); setHReminder('') }
  const resetG = () => { setGTitle(''); setGIntention(''); setGArea(areas[0]?.id ?? ''); setGDesc(''); setGDate(''); setGProg('0'); setGReminder(''); setEditGoal(null) }

  const saveHabit = async () => {
    if (!hTitle.trim()) return
    const h = { id: uid(), areaId: hArea, title: hTitle.trim(), intention: hIntention.trim(), frequency: hFreq, streak: 0, completedDates: [], createdAt: new Date().toISOString(), color: hColor, reminderTime: hReminder || undefined }
    addHabit(h)
    if (hReminder) {
      const ok = await requestNotificationPermission()
      if (ok) scheduleReminder(h.title, h.intention || '¡Es hora de tu hábito!', hReminder)
    }
    resetH(); setShowH(false)
  }

  const saveGoal = () => {
    if (!gTitle.trim()) return
    const progress = Math.min(100, Math.max(0, parseInt(gProg) || 0))
    if (editGoal) {
      updateGoal(editGoal.id, { title: gTitle.trim(), intention: gIntention.trim(), areaId: gArea, description: gDesc, targetDate: gDate || undefined, progress, reminderDate: gReminder || undefined })
    } else {
      addGoal({ id: uid(), areaId: gArea, title: gTitle.trim(), intention: gIntention.trim(), description: gDesc, targetDate: gDate || undefined, completed: false, createdAt: new Date().toISOString(), progress, reminderDate: gReminder || undefined })
    }
    resetG(); setShowG(false)
  }

  const openEdit = (g: Goal) => {
    setEditGoal(g); setGTitle(g.title); setGIntention(g.intention); setGArea(g.areaId)
    setGDesc(g.description ?? ''); setGDate(g.targetDate ?? ''); setGProg(String(g.progress)); setGReminder(g.reminderDate ?? '')
    setShowG(true)
  }

  const today = todayISO()
  const getArea = (id: string) => areas.find((a) => a.id === id)
  const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6-i)); return d.toISOString().split('T')[0] })

  return (
    <div className="page">
      <div className="title-screen">Hábitos & Metas</div>
      <div className="tabs">
        <button className={`tab-btn${tab === 'habits' ? ' active' : ''}`} onClick={() => setTab('habits')}>Hábitos</button>
        <button className={`tab-btn${tab === 'goals' ? ' active' : ''}`} onClick={() => setTab('goals')}>Metas</button>
      </div>

      {tab === 'habits' ? (
        habits.length === 0 ? (
          <div className="empty"><span className="big-emoji">💪</span><h3>Sin hábitos aún</h3><p>Crea tu primer hábito con una intención clara.</p></div>
        ) : habits.map((h) => {
          const area = getArea(h.areaId)
          const done = h.completedDates.includes(today)
          return (
            <div key={h.id} className="card col" style={{ marginBottom: 10, opacity: done ? .8 : 1 }}>
              <div className="row">
                <div className="check-circle" style={{ borderColor: h.color, background: done ? h.color : 'transparent' }} onClick={() => toggleHabit(h.id)}>
                  {done && <span style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>✓</span>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--text2)' : 'var(--text)' }}>{h.title}</div>
                  <div className="row" style={{ gap: 6, marginTop: 2 }}>
                    {area && <span className="chip" style={{ background: area.color+'20', color: area.color }}>{area.emoji} {area.name}</span>}
                    {h.reminderTime && <span className="small">🔔 {h.reminderTime}</span>}
                  </div>
                </div>
                {h.streak > 0 && <div style={{ textAlign: 'center' }}><div>🔥</div><div style={{ fontSize: 11, fontWeight: 700, color: h.color }}>{h.streak}</div></div>}
              </div>
              {h.intention && (
                <div style={{ background: h.color+'12', borderRadius: 10, padding: '8px 12px' }}>
                  <div className="small" style={{ color: h.color, fontWeight: 700, marginBottom: 2 }}>Mi intención 💭</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', fontStyle: 'italic' }}>"{h.intention}"</div>
                </div>
              )}
              <div className="row" style={{ gap: 4, justifyContent: 'space-between' }}>
                <div className="row" style={{ gap: 4 }}>
                  {last7.map((d) => <div key={d} className={`dot${h.completedDates.includes(d) ? ' done-dot' : ''}`} style={h.completedDates.includes(d) ? { background: h.color } : {}} />)}
                </div>
                <button onClick={() => { if (confirm(`¿Eliminar "${h.title}"?`)) deleteHabit(h.id) }} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 11, cursor: 'pointer' }}>Eliminar</button>
              </div>
            </div>
          )
        })
      ) : (
        goals.length === 0 ? (
          <div className="empty"><span className="big-emoji">🎯</span><h3>Sin metas aún</h3><p>Define lo que quieres lograr y tu porqué.</p></div>
        ) : goals.map((g) => {
          const area = getArea(g.areaId)
          const color = area?.color ?? 'var(--primary)'
          return (
            <div key={g.id} className="card col" style={{ marginBottom: 10, cursor: 'pointer' }} onClick={() => openEdit(g)}>
              <div className="row">
                <div className="check-circle" style={{ borderColor: color, background: g.completed ? color : 'transparent' }}
                  onClick={(e) => { e.stopPropagation(); updateGoal(g.id, { completed: !g.completed, progress: g.completed ? g.progress : 100 }) }}>
                  {g.completed && <span style={{ color: '#fff', fontSize: 12, fontWeight: 700 }}>✓</span>}
                </div>
                <span style={{ flex: 1, fontSize: 14, fontWeight: 600, textDecoration: g.completed ? 'line-through' : 'none', color: g.completed ? 'var(--text2)' : 'var(--text)' }}>{g.title}</span>
                {area && <span className="chip" style={{ background: area.color+'20', color: area.color }}>{area.emoji}</span>}
              </div>
              {g.intention && (
                <div style={{ background: color+'12', borderRadius: 10, padding: '8px 12px' }}>
                  <div className="small" style={{ color, fontWeight: 700, marginBottom: 2 }}>Mi porqué 💭</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', fontStyle: 'italic' }}>"{g.intention}"</div>
                </div>
              )}
              <div className="row">
                <div className="bar-bg flex1"><div className="bar-fill" style={{ width: `${g.progress}%`, background: color }} /></div>
                <span style={{ fontSize: 12, fontWeight: 700, color, width: 36, textAlign: 'right' }}>{g.progress}%</span>
              </div>
              <div className="row between">
                {g.targetDate && <span className="small">Fecha: {new Date(g.targetDate).toLocaleDateString('es-ES', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                {g.reminderDate && <span className="small">🔔 {g.reminderDate}</span>}
              </div>
            </div>
          )
        })
      )}

      <button className="fab" onClick={() => tab === 'habits' ? setShowH(true) : setShowG(true)}>+</button>

      {/* Habit Modal */}
      {showH && (
        <div className="overlay" onClick={() => { resetH(); setShowH(false) }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Nuevo hábito</h3>
            <div className="label">¿Qué hábito?</div>
            <input placeholder="Nombre del hábito..." value={hTitle} onChange={(e) => setHTitle(e.target.value)} autoFocus />
            <div className="label">Mi intención 💭</div>
            <textarea rows={2} placeholder="¿Por qué quiero hacer esto?" value={hIntention} onChange={(e) => setHIntention(e.target.value)} />
            <div className="label">Área</div>
            <div className="row wrap" style={{ gap: 8 }}>
              {areas.map((a) => <button key={a.id} onClick={() => setHArea(a.id)} style={{ padding: '6px 12px', borderRadius: 20, border: `1.5px solid ${hArea === a.id ? a.color : 'var(--border)'}`, background: hArea === a.id ? a.color+'20' : 'var(--bg)', cursor: 'pointer', fontSize: 13 }}>{a.emoji} {a.name}</button>)}
            </div>
            <div className="label">Frecuencia</div>
            <div className="row">
              {(['daily','weekly'] as const).map((f) => <button key={f} className={`btn flex1 ${hFreq === f ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setHFreq(f)}>{f === 'daily' ? 'Diario' : 'Semanal'}</button>)}
            </div>
            <div className="label">Color</div>
            <div className="row wrap">{COLORS.map((c) => <div key={c} className={`color-dot${hColor === c ? ' selected' : ''}`} style={{ background: c }} onClick={() => setHColor(c)} />)}</div>
            <div className="label">Recordatorio 🔔 (opcional)</div>
            <input type="time" value={hReminder} onChange={(e) => setHReminder(e.target.value)} style={{ width: 'auto' }} />
            <div className="row">
              <button className="btn btn-secondary flex1" onClick={() => { resetH(); setShowH(false) }}>Cancelar</button>
              <button className="btn btn-primary flex1" onClick={saveHabit}>Crear hábito</button>
            </div>
          </div>
        </div>
      )}

      {/* Goal Modal */}
      {showG && (
        <div className="overlay" onClick={() => { resetG(); setShowG(false) }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editGoal ? 'Editar meta' : 'Nueva meta'}</h3>
            <div className="label">¿Cuál es tu meta?</div>
            <input placeholder="Título de la meta..." value={gTitle} onChange={(e) => setGTitle(e.target.value)} autoFocus />
            <div className="label">Mi porqué 💭</div>
            <textarea rows={2} placeholder="¿Qué cambiará cuando lo logres?" value={gIntention} onChange={(e) => setGIntention(e.target.value)} />
            <textarea rows={2} placeholder="Descripción opcional..." value={gDesc} onChange={(e) => setGDesc(e.target.value)} />
            <div className="label">Progreso: {gProg}%</div>
            <input type="range" min={0} max={100} value={gProg} onChange={(e) => setGProg(e.target.value)} style={{ padding: 0 }} />
            <div className="row" style={{ gap: 10 }}>
              <div className="col flex1"><div className="label">Fecha límite</div><input type="date" value={gDate} onChange={(e) => setGDate(e.target.value)} /></div>
              <div className="col flex1"><div className="label">Recordatorio 🔔</div><input type="date" value={gReminder} onChange={(e) => setGReminder(e.target.value)} /></div>
            </div>
            <div className="label">Área</div>
            <div className="row wrap" style={{ gap: 8 }}>
              {areas.map((a) => <button key={a.id} onClick={() => setGArea(a.id)} style={{ padding: '6px 12px', borderRadius: 20, border: `1.5px solid ${gArea === a.id ? a.color : 'var(--border)'}`, background: gArea === a.id ? a.color+'20' : 'var(--bg)', cursor: 'pointer', fontSize: 13 }}>{a.emoji} {a.name}</button>)}
            </div>
            <div className="row">
              <button className="btn btn-secondary flex1" onClick={() => { resetG(); setShowG(false) }}>Cancelar</button>
              {editGoal && <button className="btn btn-danger" onClick={() => { deleteGoal(editGoal.id); resetG(); setShowG(false) }}>✕</button>}
              <button className="btn btn-primary flex1" onClick={saveGoal}>{editGoal ? 'Guardar' : 'Crear'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
