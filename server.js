import express         from 'express'
import helmet          from 'helmet'
import morgan          from 'morgan'
import { config }      from './config/index.js'
import { corsMiddleware } from './middleware/cors.js'
import { apiLimiter }  from './middleware/rateLimit.js'
import chatRoute       from './routes/chat.js'
import healthRoute     from './routes/health.js'

const app = express()

app.use(helmet())
app.use(corsMiddleware)
app.set('trust proxy', 1)
app.use(express.json({ limit: '50kb' }))
app.use(morgan(config.isDev ? 'dev' : 'combined'))
app.use('/api/', apiLimiter)

app.use('/api/health', healthRoute)
app.use('/api/chat',   chatRoute)

app.get('/', (req, res) => res.json({ name: 'KALKOOT — Nyay Mitra API', status: 'running', provider: 'Groq (Free)', model: config.groqModel }))

app.use((req, res) => res.status(404).json({ error: `Route '${req.path}' not found.` }))

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[Error]', err.message)
  if (err.message?.startsWith('CORS:')) return res.status(403).json({ error: err.message })
  res.status(500).json({ error: config.isDev ? err.message : 'Internal server error' })
})

app.listen(config.port, () => {
  console.log(`
╔══════════════════════════════════════════╗
║       KALKOOT — Nyay Mitra API           ║
║       Powered by Groq (FREE)             ║
╠══════════════════════════════════════════╣
║  Port:  ${config.port}                          ║
║  Model: ${config.groqModel.slice(0, 32).padEnd(32)} ║
╚══════════════════════════════════════════╝
  `)
})
