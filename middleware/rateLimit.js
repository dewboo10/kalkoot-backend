// ============================================================
// middleware/rateLimit.js
// Prevents API abuse. Free tier protection.
// ============================================================

import rateLimit from 'express-rate-limit'
import { config } from '../config/index.js'

// General API limiter
export const apiLimiter = rateLimit({
  windowMs: config.rateLimitWindow,   // 15 minutes
  max:      config.rateLimitMax,      // default: 20 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please wait a few minutes before trying again.',
    errorHi: 'बहुत अधिक requests। कृपया कुछ मिनट बाद कोशिश करें।',
  },
  // Skip rate limiting in development if needed
  skip: () => config.isDev && process.env.SKIP_RATE_LIMIT === 'true',
})

// Stricter limiter for the chat endpoint
// 10 conversations per 15 minutes per IP
export const chatLimiter = rateLimit({
  windowMs: config.rateLimitWindow,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Chat limit reached. Please try again in 15 minutes.',
    errorHi: 'Chat limit पूरा हो गया। 15 मिनट बाद फिर कोशिश करें।',
  },
})
