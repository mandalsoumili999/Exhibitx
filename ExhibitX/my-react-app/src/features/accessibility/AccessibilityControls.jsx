import { useAccessibility } from './useAccessibility'

// The actual switches. Used both in the floating panel and on the /accessibility page.
export default function AccessibilityControls() {
  const { settings, update, reset } = useAccessibility()
  return (
    <div className="x-stack">
      <fieldset className="x-field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="x-h3">Text size</legend>
        <div className="x-seg" role="group" aria-label="Text size">
          {[['normal', 'Normal'], ['large', 'Large'], ['xlarge', 'Extra large']].map(([v, l]) => (
            <button key={v} aria-pressed={settings.text === v} onClick={() => update({ text: v })}>{l}</button>
          ))}
        </div>
      </fieldset>

      <label className="x-check"><input type="checkbox" checked={settings.contrast} onChange={e => update({ contrast: e.target.checked })} /> High contrast colours</label>
      <label className="x-check"><input type="checkbox" checked={settings.underline} onChange={e => update({ underline: e.target.checked })} /> Always underline links</label>
      <label className="x-check"><input type="checkbox" checked={settings.focus} onChange={e => update({ focus: e.target.checked })} /> Extra strong keyboard focus outline</label>
      <label className="x-check"><input type="checkbox" checked={settings.captions} onChange={e => update({ captions: e.target.checked })} /> Show text captions while audio plays</label>

      <fieldset className="x-field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="x-h3">Motion</legend>
        <div className="x-seg" role="group" aria-label="Motion">
          {[['auto', 'Follow my device'], ['reduce', 'Reduce motion'], ['full', 'Full motion']].map(([v, l]) => (
            <button key={v} aria-pressed={settings.motion === v} onClick={() => update({ motion: v })}>{l}</button>
          ))}
        </div>
      </fieldset>

      <button className="x-btn small" onClick={reset}>Reset to defaults</button>
    </div>
  )
}
