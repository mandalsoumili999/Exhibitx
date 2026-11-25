// JSON-file storage. Every save goes through this one file, so it is the only place that touches the disk.
//   * names are checked (letters, numbers, dash, underscore) so user input can never choose a file path
//   * writes are queued one at a time and replaced atomically (write .tmp, then rename)
//   * the previous good copy is kept as <name>.bak
//   * a damaged file is moved aside as <name>.corrupt-<time>.json and the .bak copy is used, instead of silently starting from empty
import fs from 'node:fs/promises'
import path from 'node:path'

const NAME_RE = /^[a-z0-9_-]{1,40}$/i

export async function createFileStore(dir) {
  await fs.mkdir(dir, { recursive: true })
  const file = (name, ext = '.json') => {
    if (!NAME_RE.test(name)) throw new Error('Invalid storage name')
    return path.join(dir, name + ext)
  }
  let chain = Promise.resolve() // serialises writes so two requests cannot overwrite each other

  const readJson = async p => JSON.parse(await fs.readFile(p, 'utf8'))
  const missing = e => e && e.code === 'ENOENT'

  async function get(name, fallback) {
    try { return await readJson(file(name)) } catch (e) {
      if (missing(e)) {
        // The main file is gone. If a backup exists, use it.
        try { return await readJson(file(name, '.json.bak')) } catch { return structuredClone(fallback) }
      }
      // The file exists but cannot be parsed: keep it for inspection and fall back to the backup.
      console.error(`Storage: "${name}" is damaged, trying the backup copy.`)
      await fs.rename(file(name), path.join(dir, `${name}.corrupt-${Date.now()}.json`)).catch(() => {})
      try { return await readJson(file(name, '.json.bak')) } catch { return structuredClone(fallback) }
    }
  }
  async function set(name, value) {
    const target = file(name)
    const tmp = target + '.tmp'
    await fs.writeFile(tmp, JSON.stringify(value))
    await fs.copyFile(target, file(name, '.json.bak')).catch(() => {}) // keep the last good copy (first write has nothing to copy)
    await fs.rename(tmp, target) // atomic replace: no half-written files
    return value
  }
  // update(name, fallback, fn): read, let fn change/return the value, save. Runs one at a time.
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
  // Used by the admin "storage status" check: writes and reads back a small file, so a read-only or missing disk is detected.
  async function check() {
    const probe = '_healthcheck'
    const token = String(Date.now())
    await set(probe, { token })
    const back = await readJson(file(probe))
    return { writable: back.token === token, dir: path.basename(dir) }
  }
  return { kind: 'file', get, set, update, check }
}
