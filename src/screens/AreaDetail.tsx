import { useState } from 'react'
import { useStore, uid, todayISO } from '../store'
import { scheduleReminder, requestNotificationPermission } from '../services/reminders'
import { exportHabitToIcs, exportGoalToIcs } from '../services/icalendar'
import type { Area, Habit, Goal, TodoItem } from '../types'

const PRIORITY_COLOR: Record<string, string> = { high: '#FF3B30', medium: '#FF9500', low: '#34C759' }
const PRIORITY_LABEL: Record<string, string> = { high: 'Alta', medium: 'Media', low: 'Baja' }

const HABIT_COLORS = ['#4A90D9','#FF6B6B','#A78BFA','#34D399','#60A5FA','#FBBF24','#F472B6']

interface Props { area: Area; onBack: () => void }

export function AreaDetail({ area, onBack }: Props) {
  const { habits, goals, todos, addHabit, deleteHabit, toggleHabit, addGoal, updateGoal, deleteGoal, addTodo, toggleTodo, deleteTodo } = useStore()
  const [tab, setTab] = useState<'habits'|'goals'|'todos'>('habits')
  const [showHabitModal, setShowHabitModal] = useState(false)
  const [showGoalModal, setShowGoalModal] = useState(false)
  const [editGoal, setEditGoal] = useState<Goal|null>(null)

  // Habit form
  const [hTitle, setHTitle] = useState('')
  const [hIntention, setHIntention] = useState('')
  const [hFreq, setHFreq] = useState<'daily'|'weekly'>('daily')
  const [hColor, setHColor] = useState(area.color)
  const [hReminder, setHReminder] = useState('')

  // Todo form
  const [showTodoModal, setShowTodoModal] = useState(false)
  const [tText, setTText] = useState('')
  const [tDue, setTDue] = useState('')
  const [tPriority, setTPriority] = useState<'low'|'medium'|'high'>('medium')

  const saveTodo = () => {
    if (!tText.trim()) return
    const t: TodoItem = { id: uid(), areaId: area.id, text: tText.trim(), completed: false, createdAt: new Date().toISOString(), dueDate: tDue || undefined, priority: tPriority }
    addTodo(t)
    setTText(''); setTDue(''); setTPriority('medium'); setShowTodoModal(false)
  }

  const areaTodos = todos.filter((t) => t.areaId === area.id)
  const pending = areaTodos.filter((t) => !t.completed)
  const done = areaTodos.filter((t) => t.completed)

  // Goal form
  const [gTitle, setGTitle] = useState('')
  const [gIntention, setGIntention] = useState('')
  const [gDesc, setGDesc] = useState('')
  const [gDate, setGDate] = useState('')
  const [gProg, setGProg] = useState('0')
  const [gReminder, setGReminder] = useState('')

  const today = todayISO()
  const areaHabits = habits.filter((h) => h.areaId === area.id)
  const areaGoals = goals.filter((g) => g.areaId === area.id)

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    return d.toISOString().split('T')[0]
  })

  const resetH = () => { setHTitle(''); setHIntention(''); setHFreq('daily'); setHColor(area.color); setHReminder('') }
  const resetG = () => { setGTitle(''); setGIntention(''); setGDesc(''); setGDate(''); setGProg('0'); setGReminder(''); setEditGoal(null) }

  const saveHabit = async () => {
    if (!hTitle.trim()) return
    const h: Habit = {
      id: uid(), areaId: area.id, title: hTitle.trim(), intention: hIntention.trim(),
      frequency: hFreq, streak: 0, completedDates: [], createdAt: new Date().toISOString(),
      color: hColor, reminderTime: hReminder || undefined,
    }
    addHabit(h)
    if (hReminder) {
      const ok = await requestNotificationPermission()
      if (ok) scheduleReminder(h.title, h.intention || '¡Es hora de tu hábito!', hReminder)
    }
    resetH(); setShowHabitModal(false)
  }

  const saveGoal = async () => {
    if (!gTitle.trim()) return
    const progress = Math.min(100, Math.max(0, parseInt(gProg) || 0))
    if (editGoal) {
      updateGoal(editGoal.id, { title: gTitle.trim(), intention: gIntention.trim(), description: gDesc, targetDate: gDate || undefined, progress, reminderDate: gReminder || undefined })
    } else {
      addGoal({ id: uid(), areaId: area.id, title: gTitle.trim(), intention: gIntention.trim(), description: gDesc, targetDate: gDate || undefined, completed: false, createdAt: new Date().toISOString(), progress, reminderDate: gReminder || undefined })
    }
    resetG(); setShowGoalModal(false)
  }

  const openEdit = (g: Goal) => {
    setEditGoal(g); setGTitle(g.title); setGIntention(g.intention); setGDesc(g.description ?? '')
    setGDate(g.targetDate ?? ''); setGProg(String(g.progress)); setGReminder(g.reminderDate ?? '')
    setShowGoalModal(true)
  }

  return (
    <div className="page">
      {/* Header */}
      <div className="row" style={{ marginBottom: 20, gap: 12 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: area.color }}>←</button>
        <span style={{ fontSize: 28 }}>{area.emoji}</span>
        <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0, flex: 1, color: area.color }}>{area.name}</h2>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-btn${tab === 'habits' ? ' active' : ''}`} onClick={() => setTab('habits')}>Hábitos</button>
        <button className={`tab-btn${tab === 'goals' ? ' active' : ''}`} onClick={() => setTab('goals')}>Metas</button>
        <button className={`tab-btn${tab === 'todos' ? ' active' : ''}`} onClick={() => setTab('todos')}>To-Do</button>
      </div>

      {/* ── HABITS ── */}
      {tab === 'habits' && (
        <>
          {areaHabits.length === 0 ? (
            <div className="empty">
              <span className="big-emoji">{area.emoji}</span>
              <h3>Sin hábitos en {area.name}</h3>
              <p>Crea un hábito y define tu intención para mantenerlo.</p>
            </div>
          ) : areaHabits.map((h) => {
            const done = h.completedDates.includes(today)
            return (
              <div key={h.id} className="card" style={{ marginBottom: 10, opacity: done ? .8 : 1 }}>
                <div className="row" style={{ marginBottom: 8 }}>
                  <div
                    className="check-circle"
                    style={{ borderColor: h.color, background: done ? h.color : 'transparent' }}
                    onClick={() => toggleHabit(h.id)}
                  >
                    {done && <span style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>✓</span>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 600, textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--text2)' : 'var(--text)' }}>{h.title}</div>
                    {h.reminderTime && <div className="small">🔔 {h.reminderTime}</div>}
                  </div>
                  {h.streak > 0 && (
                    <div style={{ textAlign: 'center', flexShrink: 0 }}>
                      <div style={{ fontSize: 14 }}>🔥</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: h.color }}>{h.streak}</div>
                    </div>
                  )}
                </div>

                {/* Intention */}
                {h.intention && (
                  <div style={{ background: h.color+'12', borderRadius: 10, padding: '8px 12px', marginBottom: 8 }}>
                    <div className="small" style={{ color: h.color, fontWeight: 700, marginBottom: 2 }}>Mi intención 💭</div>
                    <div style={{ fontSize: 13, color: 'var(--text2)', fontStyle: 'italic' }}>"{h.intention}"</div>
                  </div>
                )}

                {/* 7-day dots */}
                <div className="row" style={{ gap: 4, justifyContent: 'center' }}>
                  {last7.map((d) => (
                    <div key={d} className={`dot${h.completedDates.includes(d) ? ' done-dot' : ''}`}
                      style={h.completedDates.includes(d) ? { background: h.color } : {}} />
                  ))}
                </div>

                <div className="row" style={{ justifyContent: 'space-between', marginTop: 4 }}>
                  <button
                    onClick={() => exportHabitToIcs(h, area.name)}
                    style={{ background: 'none', border: 'none', color: '#4A90D9', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                    📅 Agregar al calendario
                  </button>
                  <button
                    onClick={() => { if (confirm(`¿Eliminar el hábito "${h.title}"?`)) deleteHabit(h.id) }}
                    style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 11, cursor: 'pointer' }}>
                    Eliminar
                  </button>
                </div>
              </div>
            )
          })}
        </>
      )}

      {/* ── GOALS ── */}
      {tab === 'goals' && (
        <>
          {areaGoals.length === 0 ? (
            <div className="empty">
              <span className="big-emoji">🎯</span>
              <h3>Sin metas en {area.name}</h3>
              <p>Define lo que quieres lograr y tu porqué.</p>
            </div>
          ) : areaGoals.map((g) => (
            <div key={g.id} className="card col" style={{ marginBottom: 10, cursor: 'pointer' }} onClick={() => openEdit(g)}>
              <div className="row">
                <div
                  className="check-circle"
                  style={{ borderColor: area.color, background: g.completed ? area.color : 'transparent' }}
                  onClick={(e) => { e.stopPropagation(); updateGoal(g.id, { completed: !g.completed, progress: g.completed ? g.progress : 100 }) }}
                >
                  {g.completed && <span style={{ color: '#fff', fontSize: 12, fontWeight: 700 }}>✓</span>}
                </div>
                <span style={{ flex: 1, fontSize: 14, fontWeight: 600, textDecoration: g.completed ? 'line-through' : 'none', color: g.completed ? 'var(--text2)' : 'var(--text)' }}>{g.title}</span>
              </div>

              {/* Intention */}
              {g.intention && (
                <div style={{ background: area.color+'12', borderRadius: 10, padding: '8px 12px' }}>
                  <div className="small" style={{ color: area.color, fontWeight: 700, marginBottom: 2 }}>Mi porqué 💭</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', fontStyle: 'italic' }}>"{g.intention}"</div>
                </div>
              )}

              <div className="row">
                <div className="bar-bg flex1">
                  <div className="bar-fill" style={{ width: `${g.progress}%`, background: area.color }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: area.color, width: 36, textAlign: 'right' }}>{g.progress}%</span>
              </div>

              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div className="row" style={{ gap: 8 }}>
                  {g.targetDate && <span className="small">Meta: {new Date(g.targetDate).toLocaleDateString('es-ES', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                  {g.reminderDate && <span className="small">🔔 {g.reminderDate}</span>}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); exportGoalToIcs(g) }}
                  style={{ background: 'none', border: 'none', color: '#4A90D9', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                  📅 Cal
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      {/* ── TO-DOS ── */}
      {tab === 'todos' && (
        <>
          {pending.length === 0 && done.length === 0 ? (
            <div className="empty"><span className="big-emoji">✅</span><h3>Sin tareas en {area.name}</h3><p>Agrega las cosas que tienes que hacer aquí.</p></div>
          ) : (
            <>
              {pending.map((t) => (
                <div key={t.id} className="card row" style={{ marginBottom: 8, gap: 12 }}>
                  <div className="check-circle" style={{ borderColor: PRIORITY_COLOR[t.priority], background: 'transparent', flexShrink: 0 }} onClick={() => toggleTodo(t.id)}>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{t.text}</div>
                    <div className="row" style={{ gap: 8, marginTop: 3 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: PRIORITY_COLOR[t.priority] }}>{PRIORITY_LABEL[t.priority]}</span>
                      {t.dueDate && <span className="small">📅 {new Date(t.dueDate).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}</span>}
                    </div>
                  </div>
                  <button onClick={() => deleteTodo(t.id)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 16 }}>✕</button>
                </div>
              ))}
              {done.length > 0 && (
                <>
                  <div className="label" style={{ margin: '12px 0 8px' }}>Completadas ({done.length})</div>
                  {done.map((t) => (
                    <div key={t.id} className="card row" style={{ marginBottom: 6, opacity: .55, gap: 12 }}>
                      <div className="check-circle" style={{ borderColor: 'var(--success)', background: 'var(--success)', flexShrink: 0 }} onClick={() => toggleTodo(t.id)}>
                        <span style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>✓</span>
                      </div>
                      <span style={{ flex: 1, fontSize: 13, textDecoration: 'line-through', color: 'var(--text2)' }}>{t.text}</span>
                      <button onClick={() => deleteTodo(t.id)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 14 }}>✕</button>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </>
      )}

      {/* FAB */}
      <button className="fab" onClick={() => tab === 'habits' ? setShowHabitModal(true) : tab === 'goals' ? setShowGoalModal(true) : setShowTodoModal(true)}>+</button>

      {/* Todo Modal */}
      {showTodoModal && (
        <div className="overlay" onClick={() => setShowTodoModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Nueva tarea · {area.name}</h3>
            <div className="label">¿Qué tienes que hacer?</div>
            <input placeholder="Describe la tarea..." value={tText} onChange={(e) => setTText(e.target.value)} autoFocus onKeyDown={(e) => e.key === 'Enter' && saveTodo()} />
            <div className="label">Prioridad</div>
            <div className="row" style={{ gap: 8 }}>
              {(['high','medium','low'] as const).map((p) => (
                <button key={p} onClick={() => setTPriority(p)} className="flex1 btn"
                  style={{ borderRadius: 12, border: `2px solid ${tPriority === p ? PRIORITY_COLOR[p] : 'var(--border)'}`, background: tPriority === p ? PRIORITY_COLOR[p]+'20' : 'var(--bg)', color: tPriority === p ? PRIORITY_COLOR[p] : 'var(--text2)', fontWeight: tPriority === p ? 700 : 500 }}>
                  {PRIORITY_LABEL[p]}
                </button>
              ))}
            </div>
            <div className="label">Fecha límite (opcional)</div>
            <input type="date" value={tDue} onChange={(e) => setTDue(e.target.value)} />
            <div className="row">
              <button className="btn btn-secondary flex1" onClick={() => setShowTodoModal(false)}>Cancelar</button>
              <button className="btn btn-primary flex1" onClick={saveTodo}>Agregar</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Habit Modal ── */}
      {showHabitModal && (
        <div className="overlay" onClick={() => { resetH(); setShowHabitModal(false) }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Nuevo hábito · {area.name}</h3>

            <div className="label">¿Qué hábito?</div>
            <input placeholder="Ej: Meditar 10 minutos..." value={hTitle} onChange={(e) => setHTitle(e.target.value)} autoFocus />

            <div className="label">Mi intención 💭</div>
            <textarea rows={2} placeholder="¿Por qué quiero hacer esto? ¿Qué cambiará en mi vida?" value={hIntention} onChange={(e) => setHIntention(e.target.value)} />

            <div className="label">Frecuencia</div>
            <div className="row">
              {(['daily','weekly'] as const).map((f) => (
                <button key={f} className={`btn flex1 ${hFreq === f ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setHFreq(f)}>
                  {f === 'daily' ? 'Diario' : 'Semanal'}
                </button>
              ))}
            </div>

            <div className="label">Color</div>
            <div className="row wrap">
              {HABIT_COLORS.map((c) => (
                <div key={c} className={`color-dot${hColor === c ? ' selected' : ''}`} style={{ background: c }} onClick={() => setHColor(c)} />
              ))}
            </div>

            <div className="label">Recordatorio 🔔 (opcional)</div>
            <input type="time" value={hReminder} onChange={(e) => setHReminder(e.target.value)} style={{ width: 'auto' }} />
            <div className="small" style={{ marginTop: -8 }}>Necesitas dar permiso de notificaciones al guardar</div>

            <div className="row">
              <button className="btn btn-secondary flex1" onClick={() => { resetH(); setShowHabitModal(false) }}>Cancelar</button>
              <button className="btn btn-primary flex1" onClick={saveHabit}>Crear hábito</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Goal Modal ── */}
      {showGoalModal && (
        <div className="overlay" onClick={() => { resetG(); setShowGoalModal(false) }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editGoal ? 'Editar meta' : 'Nueva meta'} · {area.name}</h3>

            <div className="label">¿Cuál es tu meta?</div>
            <input placeholder="Ej: Leer 12 libros este año..." value={gTitle} onChange={(e) => setGTitle(e.target.value)} autoFocus />

            <div className="label">Mi porqué 💭</div>
            <textarea rows={2} placeholder="¿Qué cambiará cuando lo logres? ¿Qué te motiva?" value={gIntention} onChange={(e) => setGIntention(e.target.value)} />

            <div className="label">Descripción (opcional)</div>
            <textarea rows={2} placeholder="Más detalles sobre esta meta..." value={gDesc} onChange={(e) => setGDesc(e.target.value)} />

            <div className="label">Progreso: {gProg}%</div>
            <input type="range" min={0} max={100} value={gProg} onChange={(e) => setGProg(e.target.value)} style={{ padding: 0 }} />

            <div className="row" style={{ gap: 10 }}>
              <div className="col flex1">
                <div className="label">Fecha límite</div>
                <input type="date" value={gDate} onChange={(e) => setGDate(e.target.value)} />
              </div>
              <div className="col flex1">
                <div className="label">Recordatorio 🔔</div>
                <input type="date" value={gReminder} onChange={(e) => setGReminder(e.target.value)} />
              </div>
            </div>

            <div className="row">
              <button className="btn btn-secondary flex1" onClick={() => { resetG(); setShowGoalModal(false) }}>Cancelar</button>
              {editGoal && <button className="btn btn-danger" onClick={() => { deleteGoal(editGoal.id); resetG(); setShowGoalModal(false) }}>✕</button>}
              <button className="btn btn-primary flex1" onClick={saveGoal}>{editGoal ? 'Guardar' : 'Crear'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
