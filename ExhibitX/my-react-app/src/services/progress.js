// One place that remembers what the visitor has done: visited monuments (passport stamps), treasure hunt finds,
// quiz results and badges. It is stored in this browser's localStorage, so it is a single-device record.
// (Cross-device accounts would need authenticated backend storage; see README "Ideas to add".)

import { useSyncExternalStore } from 'react'
import { BADGES, POINTS } from '../data/quizBank'

const KEY = 'exhibitx.progress.v1'

function legacyVisited() {
  // The original project stored visited slugs as a JSON array under "visited". Keep those stamps.
  try { return JSON.parse(localStorage.getItem('visited') || '[]') } catch { return [] }
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.v === 1) return s
  } catch { /* ignore */ }
  return { v: 1, visited: Object.fromEntries(legacyVisited().map(slug => [slug, Date.now()])), hunt: {}, quizzes: [], recent: [] }
}

let state = load()
const listeners = new Set()

function commit(next) {
  state = next
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: keep in memory only */ }
  listeners.forEach(l => l())
}

export const subscribe = l => { listeners.add(l); return () => listeners.delete(l) }
export const getProgress = () => state

export function markVisited(slug) {
  if (!slug) return
  const first = !state.visited[slug]
  const recent = [slug, ...state.recent.filter(s => s !== slug)].slice(0, 8)
  commit({ ...state, visited: { ...state.visited, [slug]: state.visited[slug] || Date.now() }, recent })
  return first
}

// Called when a place page is opened from a QR code (?qr=1). Returns true if this was a NEW find.
export function markHuntFound(slug) {
  if (!slug || state.hunt[slug]) return false
  commit({ ...state, hunt: { ...state.hunt, [slug]: { at: Date.now(), challenge: false } } })
  return true
}

export function markHuntChallenge(slug) {
  const h = state.hunt[slug]
  if (!h || h.challenge) return
  commit({ ...state, hunt: { ...state.hunt, [slug]: { ...h, challenge: true } } })
}

export function addQuizResult({ score, total, scope }) {
  const entry = { at: Date.now(), score, total, scope }
  commit({ ...state, quizzes: [entry, ...state.quizzes].slice(0, 50) })
}

export function resetProgress() {
  try { localStorage.removeItem('visited') } catch { /* ignore */ }
  commit({ v: 1, visited: {}, hunt: {}, quizzes: [], recent: [] })
}

// Everything the passport / dashboard / badges need, derived from the stored state and the list of monuments.
export function computeStats(s, places) {
  const slugs = places.map(p => p.slug)
  const visitedList = slugs.filter(x => s.visited[x])
  const regions = [...new Set(places.map(p => p.region))]
  const byRegion = Object.fromEntries(regions.map(r => {
    const inR = places.filter(p => p.region === r)
    return [r, { done: inR.filter(p => s.visited[p.slug]).length, total: inR.length }]
  }))
  const regionDone = Object.fromEntries(regions.map(r => [r, byRegion[r].total > 0 && byRegion[r].done === byRegion[r].total]))
  const huntFound = slugs.filter(x => s.hunt[x])
  const huntChallenges = slugs.filter(x => s.hunt[x]?.challenge)
  const bestPct = s.quizzes.reduce((m, q) => Math.max(m, q.total ? Math.round((q.score / q.total) * 100) : 0), 0)
  const quizPoints = s.quizzes.reduce((sum, q) => sum + q.score * POINTS.quizCorrect, 0)
  const points = huntFound.length * POINTS.huntFound + huntChallenges.length * POINTS.huntChallenge + quizPoints
  const base = { visitedCount: visitedList.length, total: places.length, regionDone, huntCount: huntFound.length, quizzes: s.quizzes.length, bestPct }
  const badges = BADGES.map(b => ({ ...b, earned: Boolean(b.test(base)) }))
  return { ...base, visitedList, byRegion, huntFound, points, badges, earnedCount: badges.filter(b => b.earned).length }
}

export function useProgress() {
  return useSyncExternalStore(subscribe, getProgress, getProgress)
}
