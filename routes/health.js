// ============================================================
// routes/health.js
// GET /api/health — Liveness check for deployments.
// Vercel, Railway, Render — all ping this to know server is up.
// ============================================================

import { Router } from 'express'
import { config } from '../config/index.js'

const router = Router()

router.get('/', (req, res) => {
  res.json({
    status:    'ok',
    service:   'kalkoot-backend',
    model:     config.claudeModel,
    env:       config.nodeEnv,
    timestamp: new Date().toISOString(),
  })
})

export default router
