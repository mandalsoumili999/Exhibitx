// Builds server/data/seed/*.json from the frontend data files, so the server's AI prompts and quiz scoring
// use exactly the same facts as the website. Run it again after you edit my-react-app/src/data/*.js:
//
//     cd server
//     npm run knowledge
//
// (The generated JSON files are committed, so Render does not need the frontend folder.)

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const data = path.resolve(here, '../../my-react-app/src/data')
const out = path.resolve(here, '../data/seed')
fs.mkdirSync(out, { recursive: true })

// places.js imports images, which Node cannot load, so we evaluate only the PLACES array text.
const src = fs.readFileSync(path.join(data, 'places.js'), 'utf8')
const start = src.indexOf('export const PLACES')
const arrStart = src.indexOf('[', start)
const arrEnd = src.indexOf('\n]\n', arrStart) + 2
const arrayText = src.slice(arrStart, arrEnd).replace(/image:\s*[A-Za-z0-9_]+\s*,/g, 'image: null,')
const places = new Function(`return ${arrayText}`)()

const { TIMELINE } = await import(pathToFileURL(path.join(data, 'timeline.js')).href)
const { PERSONALITIES } = await import(pathToFileURL(path.join(data, 'personalities.js')).href)
const { QUIZ_BANK } = await import(pathToFileURL(path.join(data, 'quizBank.js')).href)

const knowledge = {
  places: places.map(p => ({ slug: p.slug, name: p.name, location: p.location, era: p.era, blurb: p.blurb, facts: p.facts, country: p.country, city: p.city, category: p.category, unesco: p.unesco })),
  timeline: TIMELINE,
  personalities: PERSONALITIES.map(p => ({ id: p.id, name: p.name, era: p.era, slug: p.slug, facts: p.facts })),
}
fs.writeFileSync(path.join(out, 'knowledge.json'), JSON.stringify(knowledge, null, 1))
fs.writeFileSync(path.join(out, 'quiz.json'), JSON.stringify(QUIZ_BANK, null, 1))
fs.writeFileSync(path.join(out, 'base-slugs.json'), JSON.stringify(places.map(p => p.slug)))
console.log(`Wrote knowledge for ${places.length} monuments, ${QUIZ_BANK.length} quiz questions, ${PERSONALITIES.length} personalities.`)
