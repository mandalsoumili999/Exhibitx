// Narration with the browser's Speech Synthesis API (no server, no API key).
//
// How it works:
//  * The text is split into sentences and spoken one sentence at a time. This avoids a Chrome bug where long
//    utterances stop after ~15 seconds, and lets us highlight the sentence being read.
//  * "Pause" cancels speech and remembers the sentence; "Resume" restarts from that sentence. This is more
//    reliable across phones than synth.pause()/resume(), which many Android browsers ignore.
//  * Word-level highlighting uses the `boundary` event where the voice supports it; otherwise the sentence is highlighted.
//  * Hindi needs a Hindi voice on the device. If there is none we say so clearly instead of staying silent.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export const LANGS = { en: { label: 'English', tag: 'en-IN', prefix: 'en' }, hi: { label: 'हिन्दी (Hindi)', tag: 'hi-IN', prefix: 'hi' } }

// Builds the text that is read aloud for a monument in the chosen language.
export function narrationText(place, lang) {
  if (lang === 'hi') return `${place.nameHi}। ${place.blurbHi}`
  const facts = (place.facts || []).map(([k, v]) => `${k}: ${v}.`).join(' ')
  return `${place.name}. ${place.era}. ${place.blurb} ${facts}`
}

export const splitSentences = text =>
  (text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?।])\s+/).filter(Boolean)

export function useNarration({ text, lang = 'en' }) {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [voices, setVoices] = useState([])
  const [voiceURI, setVoiceURI] = useState('')
  const [rate, setRate] = useState(1)
  const [status, setStatus] = useState('idle') // idle | playing | paused
  const [sentenceIdx, setSentenceIdx] = useState(-1)
  const [charIdx, setCharIdx] = useState(-1)
  const [error, setError] = useState('')
  const run = useRef(0) // incremented on every stop so late callbacks from old speech are ignored
  const pausedAt = useRef(0)

  const sentences = useMemo(() => splitSentences(text), [text])
  const prefix = LANGS[lang].prefix

  // Voices load asynchronously in most browsers.
  useEffect(() => {
    if (!supported) return
    const load = () => setVoices(window.speechSynthesis.getVoices())
    load()
    window.speechSynthesis.addEventListener?.('voiceschanged', load)
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load)
  }, [supported])

  const langVoices = useMemo(() => voices.filter(v => v.lang.toLowerCase().startsWith(prefix)), [voices, prefix])
  const hasVoice = langVoices.length > 0

  const stop = useCallback(() => {
    run.current++
    if (supported) window.speechSynthesis.cancel()
    setStatus('idle'); setSentenceIdx(-1); setCharIdx(-1); pausedAt.current = 0
  }, [supported])

  useEffect(() => () => { run.current++; if (supported) window.speechSynthesis.cancel() }, [supported])

  const speakFrom = useCallback(i => {
    if (!supported || !sentences.length) return
    const id = ++run.current
    window.speechSynthesis.cancel()
    setError('')
    if (!hasVoice) {
      setError(lang === 'hi'
        ? 'No Hindi voice was found on this device. Install one in your text-to-speech settings (Android: Settings > Language > Text-to-speech; Windows: Settings > Time & Language > Speech). You can still read the text below.'
        : 'No English voice was found on this device. You can still read the text below.')
    }
    const speak = n => {
      if (id !== run.current) return
      if (n >= sentences.length) { setStatus('idle'); setSentenceIdx(-1); setCharIdx(-1); return }
      const u = new SpeechSynthesisUtterance(sentences[n])
      const v = langVoices.find(x => x.voiceURI === voiceURI) || langVoices[0]
      if (v) u.voice = v
      u.lang = v ? v.lang : LANGS[lang].tag
      u.rate = rate
      u.onstart = () => { if (id === run.current) { setSentenceIdx(n); setCharIdx(0); pausedAt.current = n } }
      u.onboundary = e => { if (id === run.current && typeof e.charIndex === 'number') setCharIdx(e.charIndex) }
      u.onend = () => speak(n + 1)
      u.onerror = e => {
        if (id !== run.current) return
        if (e.error !== 'interrupted' && e.error !== 'canceled') { setError('Speech stopped: ' + (e.error || 'unknown error')); setStatus('idle') }
      }
      window.speechSynthesis.speak(u)
    }
    setStatus('playing')
    speak(i)
  }, [supported, sentences, hasVoice, lang, langVoices, voiceURI, rate])

  const play = useCallback(() => speakFrom(status === 'paused' ? pausedAt.current : 0), [speakFrom, status])
  const pause = useCallback(() => {
    if (status !== 'playing') return
    run.current++ // ignore the callbacks from the speech we are cancelling
    window.speechSynthesis.cancel()
    setStatus('paused')
  }, [status])

  return { supported, voices: langVoices, hasVoice, voiceURI, setVoiceURI, rate, setRate, status, sentences, sentenceIdx, charIdx, error, play, pause, stop }
}
