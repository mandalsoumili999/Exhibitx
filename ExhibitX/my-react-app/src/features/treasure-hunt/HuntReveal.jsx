import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HUNT, POINTS, QUIZ_BANK } from '../../data/quizBank'
import { markHuntChallenge, useProgress } from '../../services/progress'
import { track } from '../../services/analytics'

// Shown on a monument page after the visitor found it in the treasure hunt (QR scan or practice mode).
// Shows the historical note and one bonus challenge question for extra points.
export default function HuntReveal({ place }) {
  const progress = useProgress()
  const found = progress.hunt[place.slug]
  const info = HUNT[place.slug]
  const question = QUIZ_BANK.find(q => q.slug === place.slug)
  const [picked, setPicked] = useState(null)

  if (!found || !info) return null
  const done = found.challenge
  const answered = picked !== null

  const choose = i => {
    if (answered || done) return
    setPicked(i)
    if (i === question.answer) { markHuntChallenge(place.slug); track('hunt_challenge', { slug: place.slug }) }
  }

  return (
    <section className="x-card gold" aria-label="Treasure hunt reward">
      <p className="x-eyebrow">🔍 Treasure hunt</p>
      <h2 className="x-h2" style={{ margin: '0.3rem 0' }}>Monument found! +{POINTS.huntFound} points</h2>
      <p className="x-prose"><strong>Historical clue unlocked:</strong> {info.reveal}</p>

      {question && (
        <div style={{ marginTop: '1rem' }}>
          <h3 className="x-h3">Bonus challenge (+{POINTS.huntChallenge} points)</h3>
          {done && !answered ? <p className="x-alert ok" style={{ marginTop: '0.5rem' }}>Challenge already completed. Well done!</p> : (
            <>
              <p className="x-prose" style={{ margin: '0.4rem 0' }}>{question.q}</p>
              <div className="x-opts" role="group" aria-label="Answer options">
                {question.options.map((o, i) => {
                  const state = !answered ? '' : i === question.answer ? ' right' : i === picked ? ' wrong' : ''
                  return <button key={o} className={'x-opt' + state} onClick={() => choose(i)} disabled={answered}>{o}</button>
                })}
              </div>
              {answered && (
                <p className={'x-alert ' + (picked === question.answer ? 'ok' : 'err')} role="status" style={{ marginTop: '0.6rem' }}>
                  {picked === question.answer ? 'Correct! ' : 'Not quite. '}{question.explain}
                </p>
              )}
            </>
          )}
        </div>
      )}
      <Link className="x-btn small" to="/hunt" style={{ marginTop: '1rem' }}>Back to the treasure hunt</Link>
    </section>
  )
}
