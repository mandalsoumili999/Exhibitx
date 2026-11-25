// DEMO MODE for the AI Museum Guide.
// Used only when the backend has no AI key (or is offline). It does NOT use AI: it matches keywords in the question
// and answers from the facts already stored in data/places.js and data/timeline.js. The chat shows a "Demo" label on these answers.

import { TIMELINE } from '../../data/timeline'
import { PERSONALITIES } from '../../data/personalities'

const has = (q, words) => words.some(w => q.includes(w))
const factsMatching = (place, re) => (place.facts || []).filter(([k]) => re.test(k)).map(([k, v]) => `${k}: ${v}`)

// Finds which monument the question is about: the current one, or one named in the question.
export function findPlace(q, places, current) {
  const lq = q.toLowerCase()
  const named = places.find(p => lq.includes(p.name.toLowerCase()) || (p.nameHi && q.includes(p.nameHi)) || lq.includes(p.slug.replace(/-/g, ' ')))
  return named || current || null
}

export function demoGuideAnswer(question, places, current, lang = 'en') {
  const q = question.toLowerCase()
  const place = findPlace(question, places, current)

  if (lang === 'hi') {
    if (!place) return 'डेमो मोड: किसी स्मारक के बारे में पूछिए, जैसे “ताजमहल के बारे में बताइए”। लाइव AI चालू होने पर आप किसी भी सवाल का हिंदी में जवाब पा सकेंगे।'
    const un = factsMatching(place, /unesco/i)[0]
    return `डेमो मोड (पहले से लिखी जानकारी):\n${place.nameHi}: ${place.blurbHi}${un ? '\n' + un : ''}\n\nमुक्त बातचीत के लिए सर्वर पर AI कुंजी जोड़ना ज़रूरी है।`
  }

  if (!place) {
    return `This is demo mode, so I can only answer basic questions from the museum's built-in facts. Try asking about a monument by name, for example “Who built the ${places[0]?.name || 'Taj Mahal'}?” or “How tall is the Qutub Minar?”.`
  }

  const ev = TIMELINE[place.slug]?.events || []
  const out = []
  if (has(q, ['who', 'built by', 'builder', 'ruler', 'commission', 'emperor', 'pharaoh', 'king', 'founded'])) out.push(...factsMatching(place, /built|begun|founded|attributed|rebuilt|extended|dedicat/i))
  if (has(q, ['when', 'year', 'date', 'built', 'construct', 'old', 'age'])) {
    out.push(`Period: ${place.era}`)
    out.push(...ev.filter(e => e.type === 'construction').map(e => `${e.label}: ${e.title}${e.approx ? ' (approximate date)' : ''}`))
  }
  if (has(q, ['tall', 'height', 'high', 'big', 'size', 'large', 'long', 'length', 'wide', 'width', 'capacity', 'how many', 'wheels', 'storey', 'span'])) out.push(...factsMatching(place, /height|length|wall|width|dome|capacity|statues|wheels|storeys|oculus/i))
  if (has(q, ['material', 'stone', 'made of', 'marble', 'sandstone', 'limestone', 'granite'])) out.push(...factsMatching(place, /material/i))
  if (has(q, ['unesco', 'world heritage'])) out.push(...factsMatching(place, /unesco/i))
  if (has(q, ['where', 'location', 'located', 'city', 'country'])) out.push(`Location: ${place.location}`)
  if (has(q, ['restor', 'repair', 'damage', 'preserv', 'earthquake', 'lightning', 'change'])) out.push(...ev.filter(e => e.type === 'restoration' || e.type === 'transformation').map(e => `${e.label}: ${e.title}. ${e.text}`))

  const unique = [...new Set(out)]
  if (unique.length) return `About the ${place.name} (demo answer from built-in facts):\n• ` + unique.join('\n• ')
  return `${place.name}: ${place.blurb}\n\nIn demo mode I can answer who built it, when, how big it is, its materials, restoration history and its UNESCO listing.`
}

// Demo replies for the historical personalities. Fixed, fact-based lines that are labelled as a simulation.
export function demoPersonaAnswer(question, persona, lang = 'en') {
  if (lang === 'hi') return `डेमो मोड: ${persona.nameHi} के रूप में लाइव हिंदी बातचीत के लिए सर्वर पर AI कुंजी चाहिए। यह एक काल्पनिक सिमुलेशन है। ${persona.introHi}`
  const q = question.toLowerCase()
  const hit = persona.demo.find(d => d.keys.some(k => q.includes(k)))
  if (hit) return hit.reply
  return `In this simulation: here is what history records about me. ${persona.facts[0]} Ask me one of the suggested questions to hear more. (Demo mode: free conversation needs a live AI connection.)`
}

export const personaForSlug = slug => PERSONALITIES.find(p => p.slug === slug)
