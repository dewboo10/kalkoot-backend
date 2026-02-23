// ============================================================
// middleware/cors.js
// Configures CORS to allow only trusted frontend origins.
// ============================================================

import cors from 'cors'
import { config } from '../config/index.js'

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, Postman in dev)
    if (!origin && config.isDev) return callback(null, true)

    if (config.allowedOrigins.includes(origin)) {
      return callback(null, true)
    }

    callback(new Error(`CORS: Origin '${origin}' not allowed.`))
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
})
