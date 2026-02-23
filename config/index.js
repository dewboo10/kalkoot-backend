import 'dotenv/config'

function required(key) {
  const val = process.env[key]
  if (!val) throw new Error(`Missing required env variable: ${key}. Check your .env file.`)
  return val
}

function optional(key, fallback) {
  return process.env[key] || fallback
}

export const config = {
  port:        parseInt(optional('PORT', '3001'), 10),
  nodeEnv:     optional('NODE_ENV', 'development'),
  isDev:       optional('NODE_ENV', 'development') === 'development',

  // Groq
  groqKey:   required('GROQ_API_KEY'),
  groqModel: optional('GROQ_MODEL', 'llama-3.3-70b-versatile'),

  // CORS
  allowedOrigins: optional('ALLOWED_ORIGINS', 'http://localhost:5173')
    .split(',').map(o => o.trim()),

  // Rate limiting
  rateLimitMax:    parseInt(optional('RATE_LIMIT_MAX', '30'), 10),
  rateLimitWindow: 15 * 60 * 1000,

  maxTurns: 20,
}
