import { Link } from 'react-router-dom'
import { PageHeader, StatusBadge } from '../components/Common'
import { CATEGORIES, FEATURES, FEATURE_NOTES, featureStatus } from '../data/features'
import { useBackendStatus } from '../hooks/useBackendStatus'
import { usePageTitle } from '../hooks/usePageTitle'
import { useFeatureFlags } from '../hooks/useFeatureFlags'

export default function FeatureHub() {
  usePageTitle('All features')
  const { status, loading } = useBackendStatus()
  const { isOff } = useFeatureFlags()

  return (
    <>
      <PageHeader eyebrow="ExhibitX Professional Edition" title="Feature hub" lead="Twenty features in six groups. Each card shows its real status, so you always know what works now and what needs setup." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <div className={'x-alert ' + (status ? 'ok' : 'warn')} role="status">
          {loading ? 'Checking the backend…'
            : status ? <><strong>Backend connected.</strong> AI: {status.ai ? 'configured (' + status.aiProvider + ')' : 'not configured'} · Recognition: {status.recognition ? 'configured' : 'not configured'} · Admin: {status.adminConfigured ? 'configured' : 'not configured'} · Storage: {status.storage}</>
              : <><strong>Backend not connected.</strong> The museum works fully offline from the backend. AI chat runs in demo mode, and admin, analytics and the shared leaderboard need the server (see README).</>}
        </div>

        {CATEGORIES.map(cat => (
          <section key={cat.id} aria-labelledby={'cat-' + cat.id}>
            <div className="x-section-head"><h2 className="x-h2" id={'cat-' + cat.id}>{cat.title}</h2><p className="x-muted">{cat.blurb}</p></div>
            <div className="x-grid">
              {FEATURES.filter(f => f.cat === cat.id).map(f => {
                const st = loading ? 'available' : featureStatus(f.id, status)
                return (
                  <Link key={f.id} to={f.to} className="x-card x-card-link" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div className="x-spread" style={{ flexWrap: 'nowrap' }}>
                      <span style={{ fontSize: '1.7rem' }} aria-hidden="true">{f.icon}</span>
                      <span className="x-small x-muted">Feature {f.n}</span>
                    </div>
                    <h3 className="x-h3">{f.title}</h3>
                    <p className="x-small x-muted">{f.blurb}</p>
                    {FEATURE_NOTES[f.id] && <p className="x-small" style={{ color: 'var(--x-gold)' }}>{FEATURE_NOTES[f.id]}</p>}
                    <div style={{ marginTop: 'auto' }}>{isOff(f.id) ? <span className="x-status bad">Switched off by admin</span> : !loading && <StatusBadge status={st} />}</div>
                  </Link>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
