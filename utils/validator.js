// ============================================================
// utils/validator.js
// Validates and sanitizes incoming chat request payloads.
// ============================================================

const VALID_ISSUE_TYPES = ['police', 'government', 'civic', 'general']
const VALID_LANGUAGES   = ['hi', 'hinglish']
const MAX_MESSAGE_LEN   = 2000   // chars per message
const MAX_HISTORY_TURNS = 20     // max messages in history

export function validateChatRequest(body) {
  const errors = []

  // ── issueType ─────────────────────────────────────────────
  const issueType = body.issueType || 'general'
  if (!VALID_ISSUE_TYPES.includes(issueType)) {
    errors.push(`Invalid issueType. Must be one of: ${VALID_ISSUE_TYPES.join(', ')}`)
  }

  // ── lang ──────────────────────────────────────────────────
  const lang = body.lang || 'hi'
  if (!VALID_LANGUAGES.includes(lang)) {
    errors.push(`Invalid lang. Must be one of: ${VALID_LANGUAGES.join(', ')}`)
  }

  // ── message ───────────────────────────────────────────────
  if (!body.message || typeof body.message !== 'string') {
    errors.push('message is required and must be a string.')
  } else if (body.message.trim().length === 0) {
    errors.push('message cannot be empty.')
  } else if (body.message.length > MAX_MESSAGE_LEN) {
    errors.push(`message too long. Max ${MAX_MESSAGE_LEN} characters.`)
  }

  // ── history ───────────────────────────────────────────────
  const history = body.history || []
  if (!Array.isArray(history)) {
    errors.push('history must be an array.')
  } else if (history.length > MAX_HISTORY_TURNS * 2) {
    errors.push(`history too long. Max ${MAX_HISTORY_TURNS} turns.`)
  } else {
    // Validate each message in history
    for (let i = 0; i < history.length; i++) {
      const msg = history[i]
      if (!msg.role || !['user', 'assistant'].includes(msg.role)) {
        errors.push(`history[${i}].role must be 'user' or 'assistant'.`)
      }
      if (!msg.content || typeof msg.content !== 'string') {
        errors.push(`history[${i}].content must be a string.`)
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: {
      issueType,
      lang,
      message: body.message?.trim().slice(0, MAX_MESSAGE_LEN) || '',
      history: history.slice(-MAX_HISTORY_TURNS * 2), // keep only last N turns
    },
  }
}
