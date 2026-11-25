import { useMemo, useState } from 'react'
import { LANGS, narrationText, useNarration } from './useNarration'
import { useAccessibility } from '../accessibility/useAccessibility'
import { track } from '../../services/analytics'

// Audio player: language switch, voice choice, speed, play / pause / resume / stop, and captions with the current sentence highlighted.
export default function NarrationPlayer({ place, defaultLang = 'en' }) {
  const [lang, setLang] = useState(defaultLang)
  const text = useMemo(() => narrationText(place, lang), [place, lang])
  const n = useNarration({ text, lang })
  const { settings } = useAccessibility()

  const onPlay = () => { n.play(); if (n.status !== 'paused') track('narration_play', { slug: place.slug, meta: { lang } }) }

  // Highlight the word being spoken when the browser reports it, otherwise highlight the whole sentence.
  const renderSentence = (s, i) => {
    const active = i === n.sentenceIdx
    if (!active || n.charIdx <= 0 || n.charIdx >= s.length) return <span key={i} className={active ? 'x-nar-on' : ''}>{s} </span>
    const m = s.slice(n.charIdx).match(/^\S+/)
    const end = n.charIdx + (m ? m[0].length : 0)
    return (
      <span key={i} className="x-nar-on">
        {s.slice(0, n.charIdx)}<mark>{s.slice(n.charIdx, end)}</mark>{s.slice(end)}{' '}
      </span>
    )
  }

  if (!n.supported) {
    return (
      <div className="x-card">
        <div className="x-alert warn"><strong>Audio is not supported in this browser.</strong> Try Chrome, Edge or Safari. The text is shown below.</div>
        <p className="x-prose" style={{ marginTop: '0.8rem' }}>{text}</p>
      </div>
    )
  }

  return (
    <section className="x-card gold" aria-label="Audio narration">
      <div className="x-spread">
        <h3 className="x-h3">🎧 Audio guide</h3>
        <div className="x-seg" role="group" aria-label="Narration language">
          {Object.entries(LANGS).map(([k, v]) => (
            <button key={k} aria-pressed={lang === k} onClick={() => { n.stop(); setLang(k) }}>{v.label}</button>
          ))}
        </div>
      </div>

      <div className="x-row" style={{ margin: '0.9rem 0' }}>
        {n.status !== 'playing'
          ? <button className="x-btn primary" onClick={onPlay}>{n.status === 'paused' ? '▶ Resume' : '▶ Play'}</button>
          : <button className="x-btn primary" onClick={n.pause}>⏸ Pause</button>}
        <button className="x-btn" onClick={n.stop} disabled={n.status === 'idle'}>⏹ Stop</button>
        <label className="x-field" style={{ minWidth: '9rem' }}>
          <span className="x-sr">Voice</span>
          <select className="x-select" aria-label="Voice" value={n.voiceURI} onChange={e => n.setVoiceURI(e.target.value)} disabled={!n.hasVoice}>
            <option value="">{n.hasVoice ? 'Default voice' : 'No voice installed'}</option>
            {n.voices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
          </select>
        </label>
        <label className="x-field" style={{ width: '7rem' }}>
          <span className="x-sr">Speed</span>
          <select className="x-select" aria-label="Speech speed" value={n.rate} onChange={e => n.setRate(Number(e.target.value))}>
            {[0.75, 1, 1.25, 1.5].map(r => <option key={r} value={r}>{r}× speed</option>)}
          </select>
        </label>
      </div>

      {n.error && <div className="x-alert err" role="alert" style={{ marginBottom: '0.8rem' }}>{n.error}</div>}

      {/* Text alternative / captions for the audio (WCAG: captions for audio). Always readable, highlighted while playing. */}
      {(settings.captions || n.status === 'idle') && (
        <p className="x-prose x-captions" lang={lang === 'hi' ? 'hi' : 'en'} aria-live="off">
          {n.sentences.map(renderSentence)}
        </p>
      )}
    </section>
  )
}
