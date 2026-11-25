import { useCallback, useEffect, useState } from 'react'
import { PLACES } from '../../data/places'
import { api, API_BASE } from '../../services/api'
import { refreshMonuments } from '../../services/monuments'

const EMPTY = { slug: '', name: '', region: 'India', country: '', city: '', location: '', era: '', category: '', blurb: '', blurbHi: '', lat: '', lng: '', image: '', model: '', facts: [] }
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const imgSrc = u => (u && u.startsWith('/uploads/') ? API_BASE + u : u)

function Editor({ initial, isNew, isBase, onClose, onSaved }) {
  const [f, setF] = useState({ ...EMPTY, ...initial, lat: initial.lat ?? '', lng: initial.lng ?? '', facts: initial.facts || [] })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))

  const upload = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    setErr(''); setBusy(true)
    try {
      const form = new FormData(); form.append('image', file)
      const r = await api('/api/admin/upload', { method: 'POST', form, auth: true })
      set('image', r.url)
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }

  const save = async e => {
    e.preventDefault()
    const slug = isNew ? (f.slug || slugify(f.name)) : f.slug
    if (!f.name.trim()) return setErr('Name is required.')
    if (isNew && !SLUG_RE.test(slug)) return setErr('The address name (slug) may contain only lowercase letters, numbers and hyphens.')
    if (isNew && PLACES.some(p => p.slug === slug)) return setErr('That slug is already used by a built-in monument.')
    if (f.blurb.trim().length < 20) return setErr('Please write a description of at least 20 characters.')
    const lat = f.lat === '' ? null : Number(f.lat), lng = f.lng === '' ? null : Number(f.lng)
    if ((lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) || (lng !== null && (Number.isNaN(lng) || lng < -180 || lng > 180))) return setErr('Latitude must be -90 to 90 and longitude -180 to 180.')
    const body = { name: f.name.trim(), region: f.region, country: f.country, city: f.city, location: f.location, era: f.era, category: f.category, blurb: f.blurb.trim(), blurbHi: f.blurbHi, lat, lng, image: f.image, model: f.model, facts: f.facts.filter(x => x[0] && x[1]) }
    setErr(''); setBusy(true)
    try {
      if (isNew) await api('/api/admin/monuments', { method: 'POST', body: { ...body, slug }, auth: true })
      else await api('/api/admin/monuments/' + slug, { method: 'PUT', body, auth: true })
      onSaved()
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }

  return (
    <form className="x-card gold x-stack" onSubmit={save} aria-label={isNew ? 'Add monument' : 'Edit monument'}>
      <h2 className="x-h2">{isNew ? 'Add a monument' : 'Edit ' + initial.name}</h2>
      {isBase && <p className="x-alert info">This is a built-in monument. Your changes are saved as an override and can be reverted at any time.</p>}
      <div className="x-grid two">
        <label className="x-field"><span>Name *</span><input className="x-input" value={f.name} onChange={e => set('name', e.target.value)} required /></label>
        {isNew && <label className="x-field"><span>Address name (slug)</span><input className="x-input" value={f.slug} placeholder={slugify(f.name) || 'my-monument'} onChange={e => set('slug', e.target.value)} /></label>}
        <label className="x-field"><span>Region / wing</span><input className="x-input" list="regions" value={f.region} onChange={e => set('region', e.target.value)} /><datalist id="regions"><option>India</option><option>Egypt</option><option>Rome</option></datalist></label>
        <label className="x-field"><span>Country</span><input className="x-input" value={f.country} onChange={e => set('country', e.target.value)} /></label>
        <label className="x-field"><span>City</span><input className="x-input" value={f.city} onChange={e => set('city', e.target.value)} /></label>
        <label className="x-field"><span>Location line</span><input className="x-input" value={f.location} onChange={e => set('location', e.target.value)} placeholder="Agra, Uttar Pradesh, India" /></label>
        <label className="x-field"><span>Era</span><input className="x-input" value={f.era} onChange={e => set('era', e.target.value)} placeholder="1632 to 1653 CE" /></label>
        <label className="x-field"><span>Category</span><input className="x-input" value={f.category} onChange={e => set('category', e.target.value)} placeholder="Mausoleum" /></label>
        <label className="x-field"><span>Latitude</span><input className="x-input" inputMode="decimal" value={f.lat} onChange={e => set('lat', e.target.value)} /></label>
        <label className="x-field"><span>Longitude</span><input className="x-input" inputMode="decimal" value={f.lng} onChange={e => set('lng', e.target.value)} /></label>
      </div>
      <label className="x-field"><span>Historical description (English) *</span><textarea className="x-textarea" value={f.blurb} onChange={e => set('blurb', e.target.value)} required /></label>
      <label className="x-field"><span>Description in Hindi (optional)</span><textarea className="x-textarea" lang="hi" value={f.blurbHi} onChange={e => set('blurbHi', e.target.value)} /></label>

      <div className="x-field"><span>Image</span>
        <div className="x-row">
          {f.image && <img src={imgSrc(f.image)} alt="" style={{ width: 90, height: 60, objectFit: 'cover', borderRadius: 8 }} />}
          <input className="x-input" style={{ flex: 1 }} value={f.image} onChange={e => set('image', e.target.value)} placeholder="Upload below, or paste an https:// image address" />
        </div>
        <input className="x-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} aria-label="Upload monument image" />
        <span className="x-small x-muted">JPG, PNG or WebP, up to 5 MB. On free hosting, uploaded files can disappear on redeploy; prefer an image host for permanent images (README).</span>
      </div>
      <label className="x-field"><span>3D model reference (.glb)</span><input className="x-input" value={f.model} onChange={e => set('model', e.target.value)} placeholder="my-model.glb (file in public/models) or https://…/model.glb" /></label>

      <fieldset className="x-field" style={{ border: 0, padding: 0 }}><legend className="x-h3">Key facts</legend>
        {f.facts.map((row, i) => (
          <div key={i} className="x-row" style={{ flexWrap: 'nowrap', marginTop: '0.4rem' }}>
            <input className="x-input" aria-label={'Fact label ' + (i + 1)} value={row[0]} placeholder="Built by" onChange={e => set('facts', f.facts.map((r, j) => (j === i ? [e.target.value, r[1]] : r)))} />
            <input className="x-input" aria-label={'Fact value ' + (i + 1)} value={row[1]} placeholder="Shah Jahan" onChange={e => set('facts', f.facts.map((r, j) => (j === i ? [r[0], e.target.value] : r)))} />
            <button type="button" className="x-iconbtn" aria-label={'Remove fact ' + (i + 1)} onClick={() => set('facts', f.facts.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="x-btn small" style={{ marginTop: '0.5rem', alignSelf: 'start' }} onClick={() => set('facts', [...f.facts, ['', '']])}>+ Add fact</button>
      </fieldset>

      {err && <div className="x-alert err" role="alert">{err}</div>}
      <div className="x-row"><button className="x-btn primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button className="x-btn" type="button" onClick={onClose}>Cancel</button></div>
    </form>
  )
}

export default function AdminMonuments() {
  const [live, setLive] = useState(null)
  const [error, setError] = useState('')
  const [edit, setEdit] = useState(null) // { initial, isNew, isBase }
  const [del, setDel] = useState(null)
  const [msg, setMsg] = useState('')

  const load = useCallback(() => api('/api/monuments').then(setLive).catch(e => setError(e.message)), [])
  useEffect(() => { load() }, [load])

  const saved = () => { refreshMonuments(); setEdit(null); setMsg('Saved.'); load() }
  const doDelete = async () => {
    try { await api('/api/admin/monuments/' + del.slug, { method: 'DELETE', auth: true }); refreshMonuments(); setMsg(del.custom ? 'Monument deleted.' : 'Monument hidden from the museum. You can restore it.'); setDel(null); load() }
    catch (e) { setError(e.message); setDel(null) }
  }
  const act = async (path, method = 'POST') => { try { await api(path, { method, auth: true }); refreshMonuments(); load() } catch (e) { setError(e.message) } }

  if (error && !live) return <div className="x-alert err" role="alert">{error}</div>
  if (!live) return <p className="x-muted"><span className="x-spinner" /> Loading monuments…</p>
  const hidden = new Set(live.hidden || [])

  if (edit) return <Editor {...edit} onClose={() => setEdit(null)} onSaved={saved} />

  return (
    <div className="x-stack">
      <div className="x-spread"><h2 className="x-h2">Monuments</h2><button className="x-btn primary" onClick={() => setEdit({ initial: EMPTY, isNew: true })}>+ Add monument</button></div>
      {msg && <div className="x-alert ok" role="status">{msg}</div>}
      {error && <div className="x-alert err" role="alert">{error}</div>}
      <ul className="x-stack">
        {PLACES.map(p => {
          const o = live.overrides?.[p.slug]
          return (
            <li key={p.slug} className="x-card x-spread">
              <div><strong>{p.name}</strong> <span className="x-small x-muted">{p.region} · built-in</span> {o && <span className="x-chip on">Edited</span>} {hidden.has(p.slug) && <span className="x-status warn">Hidden</span>}</div>
              <div className="x-row">
                <button className="x-btn small" onClick={() => setEdit({ initial: { ...p, ...(o || {}) }, isNew: false, isBase: true })}>Edit</button>
                {o && <button className="x-btn small" onClick={() => act('/api/admin/monuments/' + p.slug + '/override', 'DELETE')}>Revert edits</button>}
                {hidden.has(p.slug) ? <button className="x-btn small" onClick={() => act('/api/admin/monuments/' + p.slug + '/restore')}>Restore</button> : <button className="x-btn small danger" onClick={() => setDel({ slug: p.slug, name: p.name, custom: false })}>Hide</button>}
              </div>
            </li>
          )
        })}
        {(live.custom || []).map(c => (
          <li key={c.slug} className="x-card x-spread">
            <div><strong>{c.name}</strong> <span className="x-small x-muted">{c.region} · added by admin</span></div>
            <div className="x-row"><button className="x-btn small" onClick={() => setEdit({ initial: c, isNew: false, isBase: false })}>Edit</button><button className="x-btn small danger" onClick={() => setDel({ slug: c.slug, name: c.name, custom: true })}>Delete</button></div>
          </li>
        ))}
      </ul>

      {del && (
        <div className="x-modal-back" onClick={e => { if (e.target === e.currentTarget) setDel(null) }}>
          <div className="x-modal" role="alertdialog" aria-modal="true" aria-labelledby="del-t">
            <h2 className="x-h2" id="del-t">{del.custom ? 'Delete' : 'Hide'} “{del.name}”?</h2>
            <p className="x-muted" style={{ margin: '0.6rem 0 1rem' }}>{del.custom ? 'This permanently deletes the monument you added. It cannot be undone.' : 'Built-in monuments are not erased from the code. This hides it from the museum for all visitors until you restore it.'}</p>
            <div className="x-row"><button className="x-btn danger" onClick={doDelete}>{del.custom ? 'Yes, delete' : 'Yes, hide'}</button><button className="x-btn" onClick={() => setDel(null)} autoFocus>Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
