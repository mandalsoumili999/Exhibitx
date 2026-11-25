// MongoDB backend (used only when MONGODB_URI is set). Each collection name is one document: { _id: name, value }.
// This is the free way to keep data permanently on Render's free plan (MongoDB Atlas M0 is free).
// Its logic is covered by tests that use a fake in-memory collection. It has NOT been run against a live MongoDB cluster
// by the author of this package, so check the leaderboard and admin after you switch.
const NAME_RE = /^[a-z0-9_-]{1,40}$/i

// `collection` can be passed in (the tests do this); normally it is created from the connection string.
export async function createMongoStore(uri, collection) {
  let col = collection
  if (!col) {
    let MongoClient
    try { ({ MongoClient } = await import('mongodb')) } catch { throw new Error('MONGODB_URI is set but the "mongodb" package is not installed. Run: npm install mongodb') }
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 })
    await client.connect()
    col = client.db(process.env.MONGODB_DB || 'exhibitx').collection('kv')
  }
  const ok = name => { if (!NAME_RE.test(name)) throw new Error('Invalid storage name'); return name }
  let chain = Promise.resolve() // same one-at-a-time rule as the file store

  async function get(name, fallback) {
    const doc = await col.findOne({ _id: ok(name) })
    return doc ? doc.value : structuredClone(fallback)
  }
  async function set(name, value) {
    await col.replaceOne({ _id: ok(name) }, { _id: name, value }, { upsert: true })
    return value
  }
  function update(name, fallback, fn) {
    const run = chain.then(async () => {
      const cur = await get(name, fallback)
      const next = (await fn(cur)) ?? cur
      await set(name, next)
      return next
    })
    chain = run.catch(() => {})
    return run
  }
  async function check() {
    const token = String(Date.now())
    await set('_healthcheck', { token })
    return { writable: (await get('_healthcheck', {})).token === token, dir: 'mongodb' }
  }
  return { kind: 'mongo', get, set, update, check }
}
