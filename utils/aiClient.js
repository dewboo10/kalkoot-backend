// utils/aiClient.js
// Groq SDK client — free tier, no credit card needed.
// Get your key at https://console.groq.com

import Groq from 'groq-sdk'
import { config } from '../config/index.js'

export const groq = new Groq({ apiKey: config.groqKey })
