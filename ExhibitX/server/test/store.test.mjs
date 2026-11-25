// Tests the JSON storage (backups, damaged-file recovery, safe names, ordered writes) and password hashing.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const { createFileStore } = await import('../src/store/fileStore.js')
const { hashPassword, verifyPassword } = await import('../src/middleware/auth.js')
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'exhibitx-store-'))

test('data survives a "restart" (new store object on the same folder)', async () => {
  const dir = tmp()
  const a = await createFileStore(dir)
  await a.set('things', { n: 1 })
  const b = await createFileStore(dir)
  assert.deepEqual(await b.get('things', null), { n: 1 })
})

test('names cannot escape the data folder', async () => {
  const s = await createFileStore(tmp())
  await assert.rejects(() => s.set('../evil', {}), /Invalid storage name/)
  await assert.rejects(() => s.get('a/b', null), /Invalid storage name/)
})

test('a damaged file is recovered from the backup instead of silently resetting', async () => {
  const dir = tmp()
  const s = await createFileStore(dir)
  await s.set('scores', [1]); await s.set('scores', [1, 2]) // second write creates the .bak of [1]
  fs.writeFileSync(path.join(dir, 'scores.json'), '{ broken json')
  assert.deepEqual(await s.get('scores', []), [1])
  assert.ok(fs.readdirSync(dir).some(f => f.startsWith('scores.corrupt-')), 'damaged file kept for inspection')
})

test('many parallel updates are all kept (writes are serialised)', async () => {
  const s = await createFileStore(tmp())
  await Promise.all(Array.from({ length: 40 }, (_, i) => s.update('list', [], l => { l.push(i) })))
  assert.equal((await s.get('list', [])).length, 40)
})

test('storage check writes and reads back', async () => {
  assert.equal((await (await createFileStore(tmp())).check()).writable, true)
})

test('password hashes verify only the right password', () => {
  const h = hashPassword('correct-horse-battery')
  assert.match(h, /^scrypt\$[0-9a-f]+\$[0-9a-f]+$/)
  assert.equal(verifyPassword('correct-horse-battery', h), true)
  assert.equal(verifyPassword('wrong', h), false)
  assert.equal(verifyPassword('x', 'garbage'), false)
})

// A tiny in-memory stand-in for a MongoDB collection (findOne / replaceOne), so the Mongo store's logic can be tested without a database.
function fakeCollection() {
  const docs = new Map()
  return {
    findOne: async q => (docs.has(q._id) ? structuredClone(docs.get(q._id)) : null),
    replaceOne: async (q, doc) => { docs.set(q._id, structuredClone(doc)) },
  }
}
test('mongo store: same behaviour as the file store (get, set, ordered updates, check, safe names)', async () => {
  const { createMongoStore } = await import('../src/store/mongoStore.js')
  const s = await createMongoStore('unused', fakeCollection())
  assert.deepEqual(await s.get('x', { empty: true }), { empty: true })
  await s.set('x', { a: 1 })
  assert.deepEqual(await s.get('x', null), { a: 1 })
  await Promise.all(Array.from({ length: 30 }, (_, i) => s.update('list', [], l => { l.push(i) })))
  assert.equal((await s.get('list', [])).length, 30)
  assert.equal((await s.check()).writable, true)
  await assert.rejects(() => s.get('../x', null), /Invalid storage name/)
  assert.equal(s.kind, 'mongo')
})
