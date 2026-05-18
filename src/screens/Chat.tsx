import { useState, useEffect, useRef } from 'react'
import { useStore, uid } from '../store'
import { getBotResponse, welcomeMessage } from '../services/bot'
import type { ChatMessage } from '../types'

const QUICK = [
  '¿Cómo van mis hábitos hoy?',
  'Dame motivación',
  '¿Cuál es mi mejor racha?',
  '¿Cuántas metas tengo?',
]

export function Chat() {
  const { chat, addMessage, clearChat, habits, goals, areas, notes, profile } = useStore()
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const ctx = { habits, goals, areas, notes, name: profile.name }

  useEffect(() => {
    if (chat.length === 0) {
      addMessage({ id: uid(), role: 'assistant', content: welcomeMessage(ctx), timestamp: new Date().toISOString() })
    }
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chat, loading])

  const send = async (text: string) => {
    const msg = text.trim()
    if (!msg) return
    setInput('')
    addMessage({ id: uid(), role: 'user', content: msg, timestamp: new Date().toISOString() })
    setLoading(true)
    const response = await getBotResponse(msg, ctx)
    addMessage({ id: uid(), role: 'assistant', content: response, timestamp: new Date().toISOString() })
    setLoading(false)
  }

  const fmt = (iso: string) => new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100svh' }}>
      {/* Header */}
      <div className="row between" style={{ padding: '12px 16px', background: 'var(--card)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div className="row">
          <span style={{ fontSize: 28 }}>🤖</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>Vida Assistant</div>
            <div style={{ fontSize: 11, color: 'var(--success)' }}>Siempre disponible</div>
          </div>
        </div>
        <button onClick={clearChat} style={{ background: 'none', border: 'none', color: 'var(--text2)', fontSize: 13, cursor: 'pointer' }}>Limpiar</button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 8 }}>
        {chat.map((m: ChatMessage) => (
          <div key={m.id} style={{ display: 'flex', flexDirection: m.role === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8 }}>
            {m.role === 'assistant' && <span style={{ fontSize: 22, flexShrink: 0 }}>🤖</span>}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start', gap: 3 }}>
              <div className={`chat-bubble ${m.role}`} style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
              <span className="small">{fmt(m.timestamp)}</span>
            </div>
          </div>
        ))}
        {loading && (
          <div className="row" style={{ gap: 8 }}>
            <span style={{ fontSize: 22 }}>🤖</span>
            <div className="chat-bubble bot" style={{ padding: '12px 16px' }}>
              <span style={{ display: 'flex', gap: 4 }}>
                {[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text3)', animation: `pulse 1s ${i*0.2}s infinite`, display: 'inline-block' }}/>)}
              </span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick replies */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '8px 16px', flexShrink: 0 }}>
        {QUICK.map((q) => (
          <button key={q} onClick={() => send(q)}
            style={{ whiteSpace: 'nowrap', padding: '7px 14px', borderRadius: 20, border: '1px solid var(--border)', background: 'var(--card)', fontSize: 12, cursor: 'pointer', color: 'var(--text2)', flexShrink: 0 }}>
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="row" style={{ padding: '10px 16px', paddingBottom: 'max(10px, env(safe-area-inset-bottom))', background: 'var(--card)', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
        <input
          style={{ borderRadius: 22, flex: 1 }}
          placeholder="Escribe un mensaje..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send(input)}
        />
        <button
          onClick={() => send(input)}
          disabled={!input.trim()}
          style={{ width: 42, height: 42, borderRadius: '50%', background: input.trim() ? 'var(--primary)' : 'var(--border)', border: 'none', color: '#fff', fontSize: 16, cursor: input.trim() ? 'pointer' : 'default', flexShrink: 0 }}>
          ➤
        </button>
      </div>

      <style>{`@keyframes pulse { 0%,100%{opacity:.3;transform:scale(.8)} 50%{opacity:1;transform:scale(1)} }`}</style>
    </div>
  )
}
