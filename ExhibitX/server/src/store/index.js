// Tiny key-value store with two backends:
//   * file  (default): JSON files in DATA_DIR. Great for local work. On free hosting (Render free) the disk is reset on
//                      redeploy/restart, so data saved this way is NOT permanent there.
//   * mongo (when MONGODB_URI is set): MongoDB Atlas free tier keeps data permanently.
// Everything the server saves goes through get/set/update, so you can swap the backend without touching the routes.
import { config } from '../config.js'
import { createFileStore } from './fileStore.js'
import { createMongoStore } from './mongoStore.js'

export async function createStore(overrides = {}) {
  const mongoUri = overrides.mongoUri ?? config.mongoUri
  if (mongoUri) return createMongoStore(mongoUri)
  return createFileStore(overrides.dataDir ?? config.dataDir)
}
