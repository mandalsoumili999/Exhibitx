import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'

const BLANK = { slug: '', region: '', q: '', options: ['', '', '', ''], answer: 0, explain: '' }

function QuestionForm({ initial, isNew, onClose, onSaved }) {
  const [f, setF] = useState({ ...BLANK, ...initial, options: [...(initial.options || BLANK.options)] })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const save = async e => {
    e.preventDefault()
    const options = f.options.map(o => o.trim()).filter(Boolean)
    if (f.q.trim().length < 5) return setErr('Please write the question.')
    if (options.length < 2) return setErr('Provide at least two answer options.')
    if (f.answer >= options.length) return setErr('The correct answer must be one of the options.')
    setErr(''); setBusy(true)
    const body = { slug: f.slug, region: f.region, q: f.q.trim(), options, answer: Number(f.answer), explain: f.explain.trim() }
    try {
      if (isNew) await api('/api/admin/quiz', { method: 'POST', body, auth: true })
      else await api('/api/admin/quiz/' + initial.id, { method: 'PUT', body, auth: true })
      onSaved()
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }

  return (
    <form className="x-card gold x-stack" onSubmit={save}>
      <h2 className="x-h2">{isNew ? 'Add a question' : 'Edit question'}</h2>
      <label className="x-field"><span>Question *</span><textarea className="x-textarea" value={f.q} onChange={e => setF({ ...f, q: e.target.value })} required /></label>
      <fieldset className="x-field" style={{ border: 0, padding: 0 }}><legend className="x-h3">Options (choose the correct one)</legend>
        {f.options.map((o, i) => (
          <div key={i} className="x-row" style={{ flexWrap: 'nowrap', marginTop: '0.4rem' }}>
            <input type="radio" name="correct" aria-label={'Option ' + (i + 1) + ' is correct'} checked={Number(f.answer) === i} onChange={() => setF({ ...f, answer: i })} style={{ accentColor: 'var(--x-gold)', width: 20, height: 20 }} />
            <input className="x-input" aria-label={'Option ' + (i + 1)} value={o} onChange={e => setF({ ...f, options: f.options.map((x, j) => (j === i ? e.target.value : x)) })} />
          </div>
        ))}
      </fieldset>
      <div className="x-grid two">
        <label className="x-field"><span>Monument slug (optional)</span><input className="x-input" value={f.slug} onChange={e => setF({ ...f, slug: e.target.value })} placeholder="taj-mahal" /></label>
        <label className="x-field"><span>Region (optional)</span><input className="x-input" value={f.region} onChange={e => setF({ ...f, region: e.target.value })} placeholder="India" /></label>
      </div>
      <label className="x-field"><span>Explanation shown after answering</span><textarea className="x-textarea" value={f.explain} onChange={e => setF({ ...f, explain: e.target.value })} /></label>
      {err && <div className="x-alert err" role="alert">{err}</div>}
      <div className="x-row"><button className="x-btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button type="button" className="x-btn" onClick={onClose}>Cancel</button></div>
    </form>
  )
}

export default function AdminQuiz() {
  const [qs, setQs] = useState(null)
  const [error, setError] = useState('')
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)

  const load = useCallback(() => api('/api/admin/quiz', { auth: true }).then(r => setQs(r.questions)).catch(e => setError(e.message)), [])
  useEffect(() => { load() }, [load])

  if (error && !qs) return <div className="x-alert err" role="alert">{error}</div>
  if (!qs) return <p className="x-muted"><span className="x-spinner" /> Loading questions…</p>
  if (edit) return <QuestionForm {...edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load() }} />

  const remove = async () => { try { await api('/api/admin/quiz/' + del.id, { method: 'DELETE', auth: true }); setDel(null); load() } catch (e) { setError(e.message); setDel(null) } }

  return (
    <div className="x-stack">
      <div className="x-spread"><h2 className="x-h2">Quiz questions ({qs.length})</h2><button className="x-btn primary" onClick={() => setEdit({ initial: BLANK, isNew: true })}>+ Add question</button></div>
      {error && <div className="x-alert err" role="alert">{error}</div>}
      <ul className="x-stack">
        {qs.map(q => (
          <li key={q.id} className="x-card x-spread">
            <div><strong>{q.q}</strong><p className="x-small x-muted">Answer: {q.options[q.answer]} {q.slug && '· ' + q.slug}</p></div>
            <div className="x-row"><button className="x-btn small" onClick={() => setEdit({ initial: q, isNew: false })}>Edit</button><button className="x-btn small danger" onClick={() => setDel(q)}>Delete</button></div>
          </li>
        ))}
      </ul>
      {del && (
        <div className="x-modal-back" onClick={e => { if (e.target === e.currentTarget) setDel(null) }}>
          <div className="x-modal" role="alertdialog" aria-modal="true" aria-labelledby="dq-t">
            <h2 className="x-h2" id="dq-t">Delete this question?</h2>
            <p className="x-muted" style={{ margin: '0.6rem 0 1rem' }}>“{del.q}”</p>
            <div className="x-row"><button className="x-btn danger" onClick={remove}>Yes, delete</button><button className="x-btn" onClick={() => setDel(null)} autoFocus>Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
