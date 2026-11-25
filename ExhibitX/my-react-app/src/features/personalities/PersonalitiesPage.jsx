import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader, StatusBadge } from '../../components/Common'
import ChatUI from '../ai-guide/ChatUI'
import { demoPersonaAnswer } from '../ai-guide/demo'
import { PERSONALITIES, personalityById } from '../../data/personalities'
import { askAI } from '../../services/ai'
import { useBackendStatus } from '../../hooks/useBackendStatus'
import { usePageTitle } from '../../hooks/usePageTitle'
import { track } from '../../services/analytics'

// Fixed label shown on every personality screen. Do not remove it.
function SimulationNotice() {
  return (
    <div className="x-alert warn" role="note">
      <strong>AI simulation, not a real conversation.</strong> These characters are fictional simulations written from general historical information. Their words are not authentic quotations or personal testimony, and the AI can make mistakes.
    </div>
  )
}

export default function PersonalitiesPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const persona = id ? personalityById(id) : null
  const { status } = useBackendStatus()
  const [lang, setLang] = useState('en')
  usePageTitle(persona ? 'Talk to ' + persona.name : 'Historical personalities')
  const live = Boolean(status?.ai)

  if (!persona) {
    return (
      <>
        <PageHeader eyebrow="AI experiences" title="Talk to historical personalities" lead="Choose a figure connected to the monuments and ask your questions." />
        <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
          <SimulationNotice />
          <div className="x-grid">
            {PERSONALITIES.map(p => (
              <Link key={p.id} to={'/personalities/' + p.id} className="x-card x-card-link">
                <h2 className="x-h3">{p.name}</h2>
                <p className="x-small" style={{ color: 'var(--x-gold)' }}>{p.era}</p>
                <p className="x-small x-muted" style={{ marginTop: '0.4rem' }}>{p.intro}</p>
              </Link>
            ))}
          </div>
        </div>
      </>
    )
  }

  const ask = async history => {
    const last = history[history.length - 1].content
    track('personality_chat', { slug: persona.slug, meta: { persona: persona.id } })
    try {
      const r = await askAI({ messages: history.slice(-10).map(m => ({ role: m.role, content: m.content })), persona: persona.id, lang })
      return { reply: r.reply, mode: 'live' }
    } catch (e) {
      if (e.status === 503 || e.status === 0) return { reply: demoPersonaAnswer(last, persona, lang), mode: 'demo' }
      throw e
    }
  }

  return (
    <>
      <PageHeader eyebrow="AI simulation" title={lang === 'hi' ? persona.nameHi : persona.name} lead={lang === 'hi' ? persona.introHi : persona.intro}>
        <div className="x-row" style={{ marginTop: '0.8rem' }}>
          <span className="x-chip">{persona.era}</span>
          {status === null ? <span className="x-status warn">Demo Mode</span> : <StatusBadge status={live ? 'available' : 'demo'} />}
        </div>
      </PageHeader>
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <SimulationNotice />
        <div className="x-row">
          <select className="x-select" style={{ maxWidth: '18rem' }} aria-label="Choose a personality" value={persona.id} onChange={e => navigate('/personalities/' + e.target.value)}>
            {PERSONALITIES.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div className="x-seg" role="group" aria-label="Language">
            <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
            <button aria-pressed={lang === 'hi'} onClick={() => setLang('hi')}>हिन्दी</button>
          </div>
          <Link className="x-btn small" to={'/place/' + persona.slug}>Related monument</Link>
        </div>
        <div className="x-card"><h2 className="x-h3">Historical context</h2>
          <ul className="x-stack" style={{ marginTop: '0.5rem' }}>{persona.facts.map(f => <li key={f} className="x-muted">• {f}</li>)}</ul>
        </div>
        <ChatUI
          key={persona.id + lang}
          storageKey={'exhibitx.chat.persona.' + persona.id + '.' + lang}
          lang={lang}
          greeting={(lang === 'hi' ? persona.introHi : persona.intro) + (lang === 'hi' ? ' (काल्पनिक सिमुलेशन)' : ' (fictional simulation)')}
          suggestions={lang === 'hi' ? persona.suggestionsHi : persona.suggestions}
          placeholder={lang === 'hi' ? 'अपना सवाल लिखिए…' : 'Ask a question…'}
          ask={ask}
        />
      </div>
    </>
  )
}
