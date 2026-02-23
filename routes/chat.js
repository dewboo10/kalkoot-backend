// routes/chat.js
// POST /api/chat  — Nyay Mitra AI via Groq (free)
// GET  /api/chat/greeting — Opening message, no AI call needed

import { Router } from 'express'
import { groq }                        from '../utils/aiClient.js'
import { validateChatRequest }         from '../utils/validator.js'
import { buildSystemPrompt, getOpeningMessage } from '../prompts/nyayMitra.js'
import { chatLimiter }                 from '../middleware/rateLimit.js'
import { config }                      from '../config/index.js'

const router = Router()

// ── POST /api/chat ─────────────────────────────────────────
router.post('/', chatLimiter, async (req, res) => {
  // 1. Validate
  const { valid, errors, sanitized } = validateChatRequest(req.body)
  if (!valid) return res.status(400).json({ error: 'Invalid request', details: errors })

  const { message, history, issueType, lang } = sanitized
  const useStream = req.body.stream !== false

  try {
    // 2. Build messages array
    const messages = [
      ...history,
      { role: 'user', content: message }
    ]

    // 3. System prompt
    const systemPrompt = buildSystemPrompt(issueType, lang)

    // 4a. STREAMING
    if (useStream) {
      res.setHeader('Content-Type', 'text/event-stream')
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Connection', 'keep-alive')
      res.setHeader('X-Accel-Buffering', 'no')

      const stream = await groq.chat.completions.create({
        model:       config.groqModel,
        max_tokens:  1024,
        temperature: 0.7,
        stream:      true,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
      })

      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || ''
        if (text) {
          res.write(`data: ${JSON.stringify({ type: 'delta', text })}\n\n`)
        }
        if (chunk.choices[0]?.finish_reason === 'stop') {
          res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`)
        }
      }

      res.end()

    // 4b. NON-STREAMING
    } else {
      const response = await groq.chat.completions.create({
        model:       config.groqModel,
        max_tokens:  1024,
        temperature: 0.7,
        stream:      false,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
      })

      const text = response.choices[0]?.message?.content || ''
      return res.json({ reply: text, model: response.model })
    }

  } catch (err) {
    console.error('[/api/chat] Error:', err.message)

    if (err.status === 401) return res.status(500).json({ error: 'Invalid Groq API key. Check your .env file.', errorHi: 'API key गलत है। .env file check करें।' })
    if (err.status === 429) return res.status(429).json({ error: 'Rate limit hit. Try again in a moment.', errorHi: 'थोड़ी देर बाद कोशिश करें।' })

    return res.status(500).json({ error: 'Something went wrong.', errorHi: 'कुछ गलत हुआ। दोबारा कोशिश करें।' })
  }
})

// ── GET /api/chat/greeting ─────────────────────────────────
// Static — no AI call, just returns the opening message
router.get('/greeting', (req, res) => {
  const issueType = req.query.issueType || 'general'
  const lang      = req.query.lang      || 'hi'
  res.json({ message: getOpeningMessage(issueType, lang) })
})

export default router
