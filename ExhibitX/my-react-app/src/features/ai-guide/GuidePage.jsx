import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader, PlaceSelect, StatusBadge } from '../../components/Common'
import ChatUI from './ChatUI'
import { demoGuideAnswer } from './demo'
import { askAI } from '../../services/ai'
import { usePlaces } from '../../services/monuments'
import { useBackendStatus } from '../../hooks/useBackendStatus'
import { usePageTitle } from '../../hooks/usePageTitle'
import { track } from '../../services/analytics'

const SUGGESTIONS = {
  en: ['Who built it?', 'When was it built?', 'How tall is it?', 'What is it made of?', 'How was it restored?'],
  hi: ['इसे किसने बनवाया?', 'यह कब बना?', 'इसकी ऊँचाई कितनी है?'],
}

export default function GuidePage() {
  usePageTitle('AI Museum Guide')
  const { places } = usePlaces()
  const { status } = useBackendStatus()
  const [params, setParams] = useSearchParams()
  const [lang, setLang] = useState('en')
  const slug = params.get('slug') || ''
  const place = places.find(p => p.slug === slug) || null
  const live = Boolean(status?.ai)

  // Ask the backend. If AI is not configured (503) or the backend is offline, fall back to a clearly labelled demo answer.
  const ask = async history => {
    const last = history[history.length - 1].content
    track('guide_question', { slug: slug || undefined })
    try {
      const r = await askAI({ messages: history.slice(-10).map(m => ({ role: m.role, content: m.content })), slug: slug || undefined, lang })
      return { reply: r.reply, mode: 'live' }
    } catch (e) {
      if (e.status === 503 || e.status === 0) return { reply: demoGuideAnswer(last, places, place, lang), mode: 'demo' }
      throw e
    }
  }

  return (
    <>
      <PageHeader eyebrow="AI experiences" title="AI Museum Guide" lead="Ask about architecture, history, rulers, construction and events. Pick a monument and the guide answers about it.">
        <div className="x-row" style={{ marginTop: '0.8rem' }}>
          {status === null ? <span className="x-status warn">Demo Mode</span> : <StatusBadge status={live ? 'available' : 'demo'} />}
        </div>
      </PageHeader>
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        {!live && (
          <div className="x-alert warn" role="status">
            <strong>Demo mode.</strong> Live AI is not connected, so answers come from the museum’s built-in facts and are labelled “Demo answer”. To turn on real AI, add an API key on the server (see README, section “AI setup”).
          </div>
        )}
        <div className="x-row">
          <PlaceSelect places={[{ slug: '', name: 'Any monument' }, ...places]} value={slug} onChange={v => { const n = new URLSearchParams(params); v ? n.set('slug', v) : n.delete('slug'); setParams(n, { replace: true }) }} label="About which monument?" />
          <div className="x-seg" role="group" aria-label="Language" style={{ alignSelf: 'flex-end' }}>
            <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
            <button aria-pressed={lang === 'hi'} onClick={() => setLang('hi')}>हिन्दी</button>
          </div>
        </div>
        <ChatUI
          key={slug + lang}
          storageKey={'exhibitx.chat.guide.' + (slug || 'any') + '.' + lang}
          lang={lang}
          greeting={lang === 'hi' ? (place ? `नमस्ते! मैं ${place.nameHi} के बारे में आपके सवालों का जवाब दूँगा।` : 'नमस्ते! मैं आपका आभासी संग्रहालय गाइड हूँ। किसी स्मारक के बारे में पूछिए।') : (place ? `Hello! Ask me anything about ${place.name}.` : 'Hello! I am your virtual museum guide. Ask me about any monument.')}
          suggestions={SUGGESTIONS[lang]}
          placeholder={lang === 'hi' ? 'अपना सवाल लिखिए…' : 'Ask a question…'}
          ask={ask}
        />
        <p className="x-small x-muted">AI answers can contain mistakes. For schoolwork, check important facts in a trusted source.</p>
      </div>
    </>
  )
}
