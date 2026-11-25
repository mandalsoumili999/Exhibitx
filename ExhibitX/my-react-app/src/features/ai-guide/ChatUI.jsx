import { useEffect, useRef, useState } from 'react'

// Generic chat window used by the AI Museum Guide and the Historical Personalities.
// `ask(history)` must return { reply, mode } where mode is 'live' (real AI) or 'demo' (built-in answers). It may throw an Error with a message.
// History is saved in this browser (localStorage) under `storageKey`.

function loadHistory(key) {
  try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : [] } catch { return [] }
}

export default function ChatUI({ storageKey, greeting, suggestions = [], ask, placeholder = 'Type your question…', lang = 'en' }) {
  const [messages, setMessages] = useState(() => loadHistory(storageKey))
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const end = useRef(null)
  const lastQ = useRef('')

  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(messages.slice(-40))) } catch { /* private mode */ } }, [messages, storageKey])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [messages, busy])

  const send = async text => {
    const q = text.trim()
    if (!q || busy) return
    lastQ.current = q
    setError('')
    const history = [...messages, { role: 'user', content: q }]
    setMessages(history)
    setInput('')
    setBusy(true)
    try {
      const r = await ask(history)
      setMessages(m => [...m, { role: 'assistant', content: r.reply, mode: r.mode }])
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const onKey = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }

  return (
    <div className="x-chat">
      <div className="x-chat-log" role="log" aria-live="polite" aria-label="Conversation">
        <div className="x-msg bot"><p>{greeting}</p></div>
        {messages.map((m, i) => (
          <div key={i} className={'x-msg ' + (m.role === 'user' ? 'me' : 'bot')} lang={lang === 'hi' ? 'hi' : undefined}>
            {m.role !== 'user' && m.mode && <span className={'x-status ' + (m.mode === 'live' ? 'ok' : 'warn')}>{m.mode === 'live' ? 'AI' : 'Demo answer'}</span>}
            <p style={{ whiteSpace: 'pre-wrap' }}>{m.content}</p>
          </div>
        ))}
        {busy && <div className="x-msg bot" aria-label="The guide is typing"><span className="x-typing" aria-hidden="true"><i /><i /><i /></span><span className="x-sr">Typing…</span></div>}
        <div ref={end} />
      </div>

      {error && (
        <div className="x-alert err" role="alert" style={{ margin: '0.6rem 0' }}>
          {error} <button className="x-btn small" onClick={() => send(lastQ.current)}>Try again</button>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="x-row" style={{ margin: '0.7rem 0' }} aria-label="Suggested questions">
          {suggestions.map(s => <button key={s} className="x-chip" onClick={() => send(s)} disabled={busy}>{s}</button>)}
        </div>
      )}

      <div className="x-chat-in">
        <label className="x-sr" htmlFor={storageKey + '-in'}>Your question</label>
        <textarea id={storageKey + '-in'} className="x-textarea" rows={2} maxLength={500} value={input} placeholder={placeholder} onChange={e => setInput(e.target.value)} onKeyDown={onKey} />
        <div className="x-column">
          <button className="x-btn primary" onClick={() => send(input)} disabled={busy || !input.trim()}>Send</button>
          <button className="x-btn small" onClick={() => { setMessages([]); setError('') }} disabled={!messages.length}>Clear</button>
        </div>
      </div>
    </div>
  )
}
