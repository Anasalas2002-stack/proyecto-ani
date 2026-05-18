import { useStore } from './store'
import { useState } from 'react'
import { Onboarding } from './screens/Onboarding'
import { Dashboard } from './screens/Dashboard'
import { Habits } from './screens/Habits'
import { Chat } from './screens/Chat'
import { Reports } from './screens/Reports'
import { Settings } from './screens/Settings'
import './index.css'

const TABS = [
  { id: 'dashboard', label: 'Inicio',   icon: '🏠' },
  { id: 'habits',    label: 'Hábitos',  icon: '✅' },
  { id: 'chat',      label: 'Chat',     icon: '🤖' },
  { id: 'reports',   label: 'Reportes', icon: '📊' },
  { id: 'settings',  label: 'Ajustes',  icon: '⚙️' },
]

export default function App() {
  const profile = useStore((s) => s.profile)
  const [tab, setTab] = useState('dashboard')

  if (!profile.onboarded) return <Onboarding />

  return (
    <>
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'habits'    && <Habits />}
        {tab === 'chat'      && <Chat />}
        {tab === 'reports'   && <Reports />}
        {tab === 'settings'  && <Settings />}
      </main>

      <nav className="bottom-nav">
        {TABS.map((t) => (
          <button key={t.id} className={`nav-item${tab === t.id ? ' active' : ''}`} onClick={() => setTab(t.id)}>
            <span className="icon">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </>
  )
}
