import { useState } from 'react'
import { useStore, todayISO } from '../store'

const DAYS = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
const MOOD_E = ['😞','😕','😐','🙂','😄']

function Ring({ pct, size = 70, color, label, sub }: { pct: number; size?: number; color: string; label: string; sub: string }) {
  const sw = 7, r = (size - sw) / 2, circ = 2 * Math.PI * r
  const dash = circ - (circ * Math.min(pct, 100)) / 100
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color+'22'} strokeWidth={sw}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw}
          strokeDasharray={circ} strokeDashoffset={dash} strokeLinecap="round"
          style={{ transformOrigin: 'center', transform: 'rotate(-90deg)' }}/>
      </svg>
      <div className="ring-label">
        <div style={{ fontSize: 13, fontWeight: 800, color }}>{label}</div>
        <div style={{ fontSize: 9, color: 'var(--text3)' }}>{sub}</div>
      </div>
    </div>
  )
}

export function Reports() {
  const { habits, goals, notes, areas } = useStore()
  const [period, setPeriod] = useState<'week'|'month'>('week')

  const today = todayISO()
  const days = period === 'week' ? 7 : 30

  const dateRange = Array.from({ length: days }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (days - 1 - i))
    return d.toISOString().split('T')[0]
  })

  const perDay = dateRange.map((iso) => {
    const total = habits.filter((h) => h.frequency === 'daily').length
    const done = habits.filter((h) => h.completedDates.includes(iso)).length
    const d = new Date(iso)
    return { iso, done, total, pct: total > 0 ? (done / total) * 100 : 0, d }
  })

  const maxDone = Math.max(...perDay.map((d) => d.done), 1)
  const avgPct = perDay.reduce((s, d) => s + d.pct, 0) / days
  const perfectDays = perDay.filter((d) => d.done > 0 && d.done === d.total).length
  const activeDays = perDay.filter((d) => d.done > 0).length

  const moodInRange = dateRange.map((iso) => notes.find((n) => n.date === iso))
  const avgMood = (() => {
    const w = moodInRange.filter(Boolean)
    return w.length ? w.reduce((s, n) => s + (n?.mood ?? 0), 0) / w.length : 0
  })()

  const areaStats = areas.map((area) => {
    const ah = habits.filter((h) => h.areaId === area.id)
    const totalDone = ah.reduce((s, h) => s + dateRange.filter((d) => h.completedDates.includes(d)).length, 0)
    const totalPossible = ah.length * days
    const pct = totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0
    return { area, pct, totalDone, has: ah.length > 0 }
  }).filter((a) => a.has)

  const habitRanking = habits.map((h) => {
    const done = dateRange.filter((d) => h.completedDates.includes(d)).length
    return { h, done }
  }).sort((a, b) => b.done - a.done).slice(0, 5)

  const completedGoals = goals.filter((g) => g.completed).length
  const avgGoalProg = goals.length ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0

  const insights: string[] = []
  if (avgPct > 80) insights.push(`¡Excelente! Mantuviste un ${Math.round(avgPct)}% de consistencia.`)
  else if (avgPct > 50) insights.push(`Buen progreso: promedio del ${Math.round(avgPct)}% de hábitos.`)
  else if (habits.length > 0) insights.push(`Área de mejora: ${Math.round(avgPct)}% de promedio. Intenta con menos hábitos para enfocarte.`)
  if (perfectDays > 0) insights.push(`Tuviste ${perfectDays} día${perfectDays > 1 ? 's' : ''} perfecto${perfectDays > 1 ? 's' : ''}.`)
  if (habitRanking[0]?.done > 0) insights.push(`Hábito más constante: "${habitRanking[0].h.title}" (${habitRanking[0].done}/${days} días).`)
  if (avgMood > 0) insights.push(`Ánimo promedio: ${avgMood.toFixed(1)}/5 ${MOOD_E[Math.round(avgMood)-1] ?? ''}`)

  return (
    <div className="page">
      <div className="title-screen">Reportes</div>

      {/* Period selector */}
      <div className="tabs" style={{ maxWidth: 200, marginBottom: 20 }}>
        <button className={`tab-btn${period === 'week' ? ' active' : ''}`} onClick={() => setPeriod('week')}>Semana</button>
        <button className={`tab-btn${period === 'month' ? ' active' : ''}`} onClick={() => setPeriod('month')}>Mes</button>
      </div>

      {/* Summary */}
      <div className="row" style={{ gap: 10, marginBottom: 16 }}>
        {[
          { val: activeDays, label: 'días activos', color: 'var(--text)' },
          { val: perfectDays, label: 'días perfectos', color: 'var(--success)' },
          { val: `${Math.round(avgPct)}%`, label: 'promedio', color: 'var(--primary)' },
        ].map((s) => (
          <div key={s.label} className="card" style={{ flex: 1, textAlign: 'center', gap: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.val}</span>
            <span className="small" style={{ textAlign: 'center' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="label" style={{ marginBottom: 12 }}>Hábitos completados por día</div>
        <div className="bar-chart">
          {perDay.map(({ iso, done, total, d }) => {
            const h = maxDone > 0 ? (done / maxDone) * 80 : 0
            const isToday = iso === today
            const perfect = done > 0 && done === total
            return (
              <div key={iso} className="bar-col">
                <span className="bar-val">{done > 0 ? done : ''}</span>
                <div className="bar-inner">
                  <div className="bar-block" style={{ height: h, background: perfect ? 'var(--success)' : 'var(--primary)' }} />
                </div>
                <span className={`bar-day${isToday ? ' today-label' : ''}`}>
                  {period === 'week' ? DAYS[d.getDay()] : d.getDate()}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Mood */}
      {moodInRange.some(Boolean) && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="label" style={{ marginBottom: 10 }}>Estado de ánimo</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {moodInRange.map((n, i) => (
              <span key={i} style={{ fontSize: n ? 18 : 12, opacity: n ? 1 : .3 }}>{n ? MOOD_E[n.mood - 1] : '·'}</span>
            ))}
          </div>
        </div>
      )}

      {/* Area breakdown */}
      {areaStats.length > 0 && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="label" style={{ marginBottom: 12 }}>Por área de vida</div>
          {areaStats.map(({ area, pct }) => (
            <div key={area.id} className="row" style={{ marginBottom: 10 }}>
              <span style={{ fontSize: 18 }}>{area.emoji}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', width: 80 }}>{area.name}</span>
              <div className="bar-bg flex1">
                <div className="bar-fill" style={{ width: `${pct}%`, background: area.color }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: area.color, width: 36, textAlign: 'right' }}>{pct}%</span>
            </div>
          ))}
        </div>
      )}

      {/* Goals */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="label" style={{ marginBottom: 12 }}>Metas</div>
        <div className="row" style={{ justifyContent: 'space-around' }}>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <Ring pct={goals.length ? (completedGoals / goals.length) * 100 : 0} color="var(--success)" label={`${completedGoals}/${goals.length}`} sub="completadas" />
          </div>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <Ring pct={avgGoalProg} color="var(--primary)" label={`${avgGoalProg}%`} sub="promedio" />
          </div>
        </div>
      </div>

      {/* Ranking */}
      {habitRanking.length > 0 && habitRanking[0].done > 0 && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="label" style={{ marginBottom: 12 }}>Ranking de hábitos</div>
          {habitRanking.map(({ h, done }, i) => (
            <div key={h.id} className="row" style={{ marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text3)', width: 16 }}>{i+1}</span>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: h.color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.title}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: h.color }}>{done}d</span>
            </div>
          ))}
        </div>
      )}

      {/* Insights */}
      {insights.length > 0 && (
        <div className="card" style={{ marginBottom: 14, background: 'var(--primary-light)' }}>
          <div className="label" style={{ marginBottom: 10 }}>💡 Insights</div>
          {insights.map((ins, i) => (
            <div key={i} className="row" style={{ alignItems: 'flex-start', marginBottom: 8 }}>
              <span style={{ color: 'var(--primary)', fontWeight: 700, flexShrink: 0 }}>•</span>
              <span style={{ fontSize: 13, lineHeight: 1.5 }}>{ins}</span>
            </div>
          ))}
        </div>
      )}

      {habits.length === 0 && (
        <div className="empty card"><span className="big-emoji">📊</span><h3>Sin datos aún</h3><p>Crea hábitos para ver tus reportes aquí.</p></div>
      )}
    </div>
  )
}
