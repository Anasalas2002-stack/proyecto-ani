import { useState } from 'react'
import { useStore, uid, DEFAULT_AREAS } from '../store'
import { exportAllRemindersToIcs } from '../services/icalendar'
import type { Area } from '../types'

const EMOJIS = ['💪','🙏','💰','💼','🌱','🎨','🧠','❤️','🏃','📚','🎵','✈️','🍎','🎯','🌍']
const COLORS = ['#FF6B6B','#A78BFA','#34D399','#60A5FA','#FBBF24','#F472B6','#4A90D9','#7B68EE']

export function Settings() {
  const { profile, setProfile, areas, addArea, removeArea, exportData, importData, habits, goals } = useStore()
  const [editName, setEditName] = useState(profile.name)

  const handleExport = () => {
    const json = exportData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `proyecto-ani-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click(); URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement('input'); input.type = 'file'; input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        const ok = importData(ev.target?.result as string)
        alert(ok ? '✅ Datos importados correctamente.' : '❌ Error al importar. Verifica el archivo.')
      }
      reader.readAsText(file)
    }
    input.click()
  }
  const [showAreaModal, setShowAreaModal] = useState(false)
  const [aName, setAName] = useState('')
  const [aEmoji, setAEmoji] = useState('🌟')
  const [aColor, setAColor] = useState(COLORS[0])

  const saveName = () => { if (editName.trim()) setProfile({ name: editName.trim() }) }

  const saveArea = () => {
    if (!aName.trim()) return
    const area: Area = { id: uid(), name: aName.trim(), color: aColor, emoji: aEmoji }
    addArea(area)
    setAName(''); setShowAreaModal(false)
  }

  const tryRemove = (area: Area) => {
    if (DEFAULT_AREAS.some((d) => d.id === area.id)) { alert('Las áreas predeterminadas no se pueden eliminar.'); return }
    if (confirm(`¿Eliminar el área "${area.name}"?`)) removeArea(area.id)
  }

  return (
    <div className="page">
      <div className="title-screen">Configuración</div>

      {/* Profile */}
      <div className="section-title">Tu perfil</div>
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="label" style={{ marginBottom: 6 }}>Nombre</div>
        <div className="row">
          <input value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveName()} placeholder="Tu nombre..." style={{ flex: 1 }} />
          <button className="btn btn-primary" style={{ padding: '11px 16px', flexShrink: 0 }} onClick={saveName}>Guardar</button>
        </div>
      </div>

      {/* Areas */}
      <div className="row between" style={{ marginBottom: 10 }}>
        <div className="section-title" style={{ margin: 0 }}>Áreas de vida</div>
        <button className="btn btn-primary" style={{ padding: '7px 14px', fontSize: 13 }} onClick={() => setShowAreaModal(true)}>+ Agregar</button>
      </div>
      <div className="card" style={{ marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {areas.map((area) => (
          <div key={area.id} className="row between">
            <span className="chip" style={{ background: area.color + '20', color: area.color }}>{area.emoji} {area.name}</span>
            {!DEFAULT_AREAS.some((d) => d.id === area.id) && (
              <button onClick={() => tryRemove(area)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 13 }}>✕</button>
            )}
          </div>
        ))}
      </div>

      {/* Integrations */}
      <div className="section-title">Integraciones de calendario</div>
      <div className="card" style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 14 }}>
          Exporta todos tus hábitos y metas como eventos de calendario. El archivo <strong>.ics</strong> funciona con Apple Calendar, Google Calendar y cualquier app de calendario.
        </p>
        <button
          className="btn btn-primary"
          style={{ width: '100%', marginBottom: 10 }}
          onClick={() => {
            const areaMap: Record<string, string> = {}
            areas.forEach((a) => { areaMap[a.id] = a.name })
            exportAllRemindersToIcs(habits, goals, areaMap)
          }}
        >
          📅 Exportar todo al calendario (.ics)
        </button>
        <p style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center', lineHeight: 1.5 }}>
          Abre el archivo descargado en tu iPhone o computadora para importar todos los recordatorios a tu calendario.
          También puedes exportar hábitos o metas individuales desde cada área.
        </p>

        <div style={{ borderTop: '1px solid var(--border)', marginTop: 14, paddingTop: 14 }}>
          <div className="row between" style={{ marginBottom: 10 }}>
            <div className="row">
              <span style={{ fontSize: 20 }}>📅</span>
              <span style={{ fontWeight: 600, fontSize: 13 }}>Google Calendar (OAuth)</span>
            </div>
            <span style={{ background: '#4A90D922', color: '#4A90D9', borderRadius: 8, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>Paso 2</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>
            Para sincronización en tiempo real con Google Calendar se requiere configurar credenciales OAuth en Google Cloud Console.
            Usa la exportación .ics arriba mientras tanto — funciona igual de bien para importar eventos.
          </p>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', marginTop: 14, paddingTop: 14 }}>
          <div className="row between">
            <div className="row">
              <span style={{ fontSize: 20 }}>🏦</span>
              <span style={{ fontWeight: 600, fontSize: 13 }}>Apps bancarias</span>
            </div>
            <span style={{ background: '#FF950022', color: 'var(--warning)', borderRadius: 8, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>Próx.</span>
          </div>
        </div>
      </div>

      {/* Backup */}
      <div className="section-title">Datos y backup</div>
      <div className="card" style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 12 }}>
          Tus datos se guardan automáticamente en este navegador y <strong>sobreviven a actualizaciones del código</strong>. Para mayor seguridad, exporta un backup.
        </p>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn btn-primary flex1" onClick={handleExport}>⬇ Exportar backup</button>
          <button className="btn btn-secondary flex1" onClick={handleImport}>⬆ Importar backup</button>
        </div>
      </div>

      {/* About */}
      <div className="section-title">Acerca de</div>
      <div className="card">
        <div style={{ fontWeight: 700, marginBottom: 6 }}>VidaApp v1.0</div>
        <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
          Tu compañero de productividad personal. Construye hábitos sólidos, alcanza tus metas y vive una vida más plena e intencional.
        </p>
      </div>

      {/* Area modal */}
      {showAreaModal && (
        <div className="overlay" onClick={() => setShowAreaModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Nueva área</h3>
            <input placeholder="Nombre del área..." value={aName} onChange={(e) => setAName(e.target.value)} autoFocus />

            <div className="label">Emoji</div>
            <div className="emoji-grid">
              {EMOJIS.map((e) => (
                <button key={e} className={`emoji-btn${aEmoji === e ? ' selected' : ''}`} onClick={() => setAEmoji(e)}>{e}</button>
              ))}
            </div>

            <div className="label">Color</div>
            <div className="row wrap" style={{ gap: 10 }}>
              {COLORS.map((c) => (
                <div key={c} className={`color-dot${aColor === c ? ' selected' : ''}`} style={{ background: c }} onClick={() => setAColor(c)} />
              ))}
            </div>

            <div className="row">
              <button className="btn btn-secondary flex1" onClick={() => setShowAreaModal(false)}>Cancelar</button>
              <button className="btn btn-primary flex1" onClick={saveArea}>Crear área</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
