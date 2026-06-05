import { useState, useCallback } from 'react'
import { SYSTEM_PROMPT, findOfflineAnswer } from './assistantKnowledge'
import type { AssistantConfig } from '../store/config'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

interface UseAssistantReturn {
  messages: Message[]
  loading: boolean
  error: string | null
  send: (text: string, config: AssistantConfig) => void
  reset: () => void
}

/** Generates a simple sequential ID — no dependency on nanoid. */
let _id = 0
function nextId(): string {
  return String(++_id)
}

export function useAssistant(): UseAssistantReturn {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reset = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  const send = useCallback(
    async (text: string, config: AssistantConfig) => {
      const userMsg: Message = { id: nextId(), role: 'user', content: text }
      setMessages((prev) => [...prev, userMsg])
      setLoading(true)
      setError(null)

      // ─── Offline mode ──────────────────────────────────────────────
      if (!config.apiKey.trim()) {
        // Small artificial delay so it doesn't feel instant
        await new Promise<void>((resolve) => setTimeout(resolve, 400))
        const answer = findOfflineAnswer(text)
        const assistantMsg: Message = { id: nextId(), role: 'assistant', content: answer }
        setMessages((prev) => [...prev, assistantMsg])
        setLoading(false)
        return
      }

      // ─── AI mode (OpenAI-compatible) ───────────────────────────────
      try {
        // Build message history (last 12 messages max to keep context window small)
        const history = [...messages, userMsg].slice(-12)
        const apiMessages = [
          { role: 'system', content: SYSTEM_PROMPT },
          ...history.map((m) => ({ role: m.role, content: m.content })),
        ]

        const baseUrl = config.baseUrl.replace(/\/$/, '')
        const response = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.apiKey}`,
          },
          body: JSON.stringify({
            model: config.model,
            messages: apiMessages,
            max_tokens: 600,
            temperature: 0.4,
            stream: true,
          }),
        })

        if (!response.ok) {
          const body = await response.text()
          throw new Error(`API error ${response.status}: ${body.slice(0, 200)}`)
        }

        // ─── Stream SSE response ───────────────────────────────────────
        const assistantId = nextId()
        setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }])

        const reader = response.body?.getReader()
        if (!reader) throw new Error('No response body')

        const decoder = new TextDecoder()
        let buffer = ''
        let fullContent = ''
        let streamDone = false

        while (!streamDone) {
          const { done, value } = await reader.read()
          if (done) { streamDone = true; break }

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''

          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed || trimmed === 'data: [DONE]') continue
            if (!trimmed.startsWith('data: ')) continue

            try {
              const json = JSON.parse(trimmed.slice(6))
              const delta = json.choices?.[0]?.delta?.content ?? ''
              if (delta) {
                fullContent += delta
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: fullContent } : m
                  )
                )
              }
            } catch {
              // Malformed SSE chunk — ignore
            }
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        // Try offline fallback on API failure
        const fallback = findOfflineAnswer(text)
        const assistantMsg: Message = {
          id: nextId(),
          role: 'assistant',
          content: fallback,
        }
        setMessages((prev) => [...prev, assistantMsg])
        setError(`AI request failed — showing offline answer. (${msg})`)
      } finally {
        setLoading(false)
      }
    },
    [messages]
  )

  return { messages, loading, error, send, reset }
}
