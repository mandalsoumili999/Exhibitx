import { config } from './config.js'
import { createStore } from './store/index.js'
import { createApp } from './app.js'

const store = await createStore()
const app = createApp({ store })

app.listen(config.port, () => {
  console.log(`ExhibitX API listening on port ${config.port}`)
  console.log(`  storage : ${store.kind}${store.kind === 'file' ? ` (JSON files in ${config.dataDir}; on Render this folder must be on a persistent disk)` : ''}`)
  if (config.isProd && store.kind === 'file' && !process.env.DATA_DIR) console.warn('  WARNING : data is saved in temporary files. On Render Free it is erased on every restart. Set MONGODB_URI (free MongoDB Atlas) or use a paid persistent disk.')
  if (config.isProd && !config.adminConfigured) console.warn('  WARNING : admin is not configured')
  if (config.isProd && config.clientOrigins.some(o => o.includes('localhost'))) console.warn('  WARNING : CLIENT_ORIGIN still contains localhost')
  console.log(`  AI      : ${config.ai.provider ? config.ai.provider : 'NOT configured (website uses demo mode)'}`)
  console.log(`  admin   : ${config.adminConfigured ? 'configured' : 'NOT configured (set ADMIN_USERNAME, ADMIN_PASSWORD, JWT_SECRET of 16+ characters)'}`)
  console.log(`  CORS    : ${config.clientOrigins.join(', ')}`)
})
