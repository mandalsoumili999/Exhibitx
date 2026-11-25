import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/Common'
import { QUIZ_BANK, POINTS } from '../../data/quizBank'
import { api } from '../../services/api'
import { addQuizResult, computeStats, useProgress } from '../../services/progress'
import { usePlaces } from '../../services/monuments'
import { track } from '../../services/analytics'
import { usePageTitle } from '../../hooks/usePageTitle'

const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

function Leaderboard({ refreshKey }) {
  const [state, setState] = useState({ loading: true, entries: null, error: '' })
  useEffect(() => {
    let on = true
    api('/api/leaderboard?limit=20', { timeout: 10000 })
      .then(r => on && setState({ loading: false, entries: r.entries, error: '' }))
      .catch(e => on && setState({ loading: false, entries: null, error: e.status === 0 ? 'offline' : e.message }))
    return () => { on = false }
  }, [refreshKey])

  if (state.loading) return <p className="x-muted" role="status"><span className="x-spinner" /> Loading the leaderboard…</p>
  if (state.error === 'offline') return <div className="x-alert warn">The shared leaderboard needs the ExhibitX backend, which is not connected right now. Your own best scores are saved on this device (see your passport).</div>
  if (state.error) return <div className="x-alert err" role="alert">{state.error}</div>
  if (!state.entries.length) return <div className="x-empty">No scores yet. Finish a quiz and be the first on the board!</div>
  return (
    <table className="x-table">
      <caption className="x-sr">Quiz leaderboard</caption>
      <thead><tr><th scope="col">Rank</th><th scope="col">Name</th><th scope="col">Score</th><th scope="col">Date</th></tr></thead>
      <tbody>{state.entries.map((e, i) => <tr key={e.id || i}><td>{i + 1}</td><td>{e.name}</td><td>{e.score}/{e.total} ({e.pct}%)</td><td>{new Date(e.at).toLocaleDateString()}</td></tr>)}</tbody>
    </table>
  )
}

export default function QuizPage() {
  usePageTitle('Quiz and leaderboard')
  const { places } = usePlaces()
  const progress = useProgress()
  const [params] = useSearchParams()
  const [tab, setTab] = useState('play')
  const [scope, setScope] = useState(params.get('slug') || 'all')
  const [count, setCount] = useState(5)
  const [bank, setBank] = useState(QUIZ_BANK)
  const [source, setSource] = useState('built-in')
  const [run, setRun] = useState(null) // { qs, i, answers: [{id, choice}], picked }
  const [result, setResult] = useState(null)
  const [name, setName] = useState(() => localStorage.getItem('exhibitx.nick') || '')
  const [submit, setSubmit] = useState({ state: 'idle', message: '' })
  const [lbKey, setLbKey] = useState(0)

  // Use the questions managed in the admin dashboard when the backend is connected; otherwise the built-in sample questions.
  useEffect(() => {
    let on = true
    api('/api/quiz', { timeout: 8000 }).then(r => { if (on && r.questions?.length) { setBank(r.questions); setSource('server') } }).catch(() => {})
    return () => { on = false }
  }, [])

  const regions = [...new Set(places.map(p => p.region))]
  const pool = bank.filter(q => scope === 'all' || q.slug === scope || q.region === scope)

  const start = () => {
    const qs = shuffle(pool).slice(0, Math.min(count, pool.length))
    setRun({ qs, i: 0, answers: [], picked: null })
    setResult(null); setSubmit({ state: 'idle', message: '' })
  }

  const pick = idx => {
    if (!run || run.picked !== null) return
    const q = run.qs[run.i]
    setRun({ ...run, picked: idx, answers: [...run.answers, { id: q.id, choice: idx }] })
  }

  const next = () => {
    if (run.i + 1 < run.qs.length) { setRun({ ...run, i: run.i + 1, picked: null }); return }
    const score = run.answers.filter((a, k) => a.choice === run.qs[k].answer).length
    const total = run.qs.length
    addQuizResult({ score, total, scope })
    track('quiz_complete', { slug: scope !== 'all' && places.some(p => p.slug === scope) ? scope : undefined, meta: { score, total } })
    setResult({ score, total, answers: run.answers, qs: run.qs })
    setRun(null)
  }

  const submitScore = async () => {
    const nick = name.trim()
    if (nick.length < 2) { setSubmit({ state: 'error', message: 'Please enter a name with at least 2 characters.' }); return }
    setSubmit({ state: 'sending', message: '' })
    try { localStorage.setItem('exhibitx.nick', nick) } catch { /* private mode */ }
    try {
      const r = await api('/api/scores', { method: 'POST', body: { name: nick, answers: result.answers } })
      setSubmit({ state: 'done', message: `Saved! The server checked your answers: ${r.score}/${r.total}. You are rank ${r.rank} on the leaderboard.` })
      setLbKey(k => k + 1)
    } catch (e) {
      setSubmit({ state: 'error', message: e.status === 0 ? 'The leaderboard server is not reachable, so your score was not shared. It is still saved on this device.' : e.message })
    }
  }

  const stats = computeStats(progress, places)
  const q = run?.qs[run.i]

  return (
    <>
      <PageHeader eyebrow="Learning and engagement" title="Quiz and leaderboard" lead="Answer multiple-choice questions about the monuments, earn badges and see how you rank." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <div role="tablist" className="x-tabs" aria-label="Quiz sections">
          <button role="tab" className="x-tab" aria-selected={tab === 'play'} onClick={() => setTab('play')}>Play</button>
          <button role="tab" className="x-tab" aria-selected={tab === 'board'} onClick={() => setTab('board')}>Leaderboard</button>
        </div>

        {tab === 'board' && <section><Leaderboard refreshKey={lbKey} /><p className="x-small x-muted" style={{ marginTop: '0.6rem' }}>Scores are checked on the server, but names are not verified accounts (anyone can type any name).</p></section>}

        {tab === 'play' && !run && !result && (
          <section className="x-card gold x-stack">
            <h2 className="x-h2">Start a quiz</h2>
            <div className="x-row">
              <label className="x-field"><span>Topic</span>
                <select className="x-select" value={scope} onChange={e => setScope(e.target.value)}>
                  <option value="all">All monuments</option>
                  {regions.map(r => <option key={r} value={r}>{r}</option>)}
                  {places.map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}
                </select></label>
              <label className="x-field"><span>Questions</span>
                <select className="x-select" value={count} onChange={e => setCount(Number(e.target.value))}>{[5, 10, 15].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
            </div>
            <p className="x-small x-muted">{pool.length} questions available · source: {source === 'server' ? 'backend (managed in admin)' : 'built-in sample questions'} · best score so far: {stats.quizzes ? stats.bestPct + '%' : 'none yet'}</p>
            {pool.length === 0 ? <div className="x-alert warn">There are no questions for this topic yet.</div> : <button className="x-btn primary" style={{ alignSelf: 'start' }} onClick={start}>Start quiz</button>}
          </section>
        )}

        {tab === 'play' && run && q && (
          <section className="x-card gold" aria-live="polite">
            <div className="x-spread"><span className="x-eyebrow">Question {run.i + 1} of {run.qs.length}</span><span className="x-chip">{run.answers.filter((a, k) => a.choice === run.qs[k].answer).length} correct</span></div>
            <div className="x-progress" style={{ margin: '0.6rem 0 1rem' }} role="progressbar" aria-valuenow={run.i + 1} aria-valuemin={1} aria-valuemax={run.qs.length} aria-label="Quiz progress"><i style={{ width: ((run.i + (run.picked !== null ? 1 : 0)) / run.qs.length) * 100 + '%' }} /></div>
            <h2 className="x-h2">{q.q}</h2>
            <div className="x-opts" role="group" aria-label="Answer options" style={{ margin: '1rem 0' }}>
              {q.options.map((o, i) => {
                const st = run.picked === null ? '' : i === q.answer ? ' right' : i === run.picked ? ' wrong' : ''
                return <button key={o} className={'x-opt' + st} onClick={() => pick(i)} disabled={run.picked !== null}>{o}</button>
              })}
            </div>
            {run.picked !== null && (
              <>
                <p className={'x-alert ' + (run.picked === q.answer ? 'ok' : 'err')} role="status"><strong>{run.picked === q.answer ? 'Correct!' : 'Not quite.'}</strong> {q.explain}</p>
                <button className="x-btn primary" style={{ marginTop: '0.8rem' }} onClick={next} autoFocus>{run.i + 1 < run.qs.length ? 'Next question' : 'See my score'}</button>
              </>
            )}
          </section>
        )}

        {tab === 'play' && result && (
          <section className="x-card gold x-stack x-center" aria-label="Final score">
            <p className="x-eyebrow">Final score</p>
            <p className="x-title">{result.score} / {result.total}</p>
            <p className="x-lead" style={{ margin: '0 auto' }}>{Math.round((result.score / result.total) * 100)}% · {result.score * POINTS.quizCorrect} points. {result.score === result.total ? 'Perfect score!' : result.score / result.total >= 0.8 ? 'Excellent work!' : result.score / result.total >= 0.5 ? 'Good effort. Try again to improve.' : 'Keep exploring the monuments and try again.'}</p>
            <div className="x-row" style={{ justifyContent: 'center' }}>{stats.badges.filter(b => b.earned && /quiz/.test(b.id)).map(b => <span key={b.id} className="x-chip on">🎖 {b.title}</span>)}</div>
            <div className="x-card" style={{ textAlign: 'left' }}>
              <h3 className="x-h3">Submit to the leaderboard</h3>
              <div className="x-row" style={{ marginTop: '0.6rem' }}>
                <label className="x-field" style={{ flex: '1 1 14rem' }}><span>Your name (shown publicly)</span><input className="x-input" value={name} maxLength={24} onChange={e => setName(e.target.value)} /></label>
                <button className="x-btn primary" style={{ alignSelf: 'flex-end' }} onClick={submitScore} disabled={submit.state === 'sending' || submit.state === 'done'}>{submit.state === 'sending' ? 'Sending…' : 'Submit score'}</button>
              </div>
              {submit.message && <p className={'x-alert ' + (submit.state === 'done' ? 'ok' : 'err')} role="status" style={{ marginTop: '0.6rem' }}>{submit.message}</p>}
            </div>
            <div className="x-row" style={{ justifyContent: 'center' }}>
              <button className="x-btn primary" onClick={() => { setResult(null) }}>Play again</button>
              <button className="x-btn" onClick={() => setTab('board')}>View leaderboard</button>
              <Link className="x-btn" to="/passport">Passport</Link>
            </div>
          </section>
        )}
      </div>
    </>
  )
}
