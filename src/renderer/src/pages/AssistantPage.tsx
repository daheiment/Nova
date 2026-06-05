import { useRef, useEffect, useState, useCallback } from 'react'
import { Send, Sparkles, RotateCcw, Wifi, WifiOff } from 'lucide-react'
import { useNova } from '../store/NovaContext'
import { useAssistant, type Message } from '../hooks/useAssistant'

// ─── Suggested prompts shown when chat is empty ───────────────────────────────
const SUGGESTIONS = [
  { label: 'What does Aim Strength do?', icon: '🎯' },
  { label: 'Difference between Flick and Tracking mode?', icon: '⚡' },
  { label: 'What is FOV and how should I set it?', icon: '👁️' },
  { label: 'How does Humanization affect aim?', icon: '🤝' },
  { label: 'What bone priority should I use?', icon: '🦴' },
  { label: 'Explain Recoil Control', icon: '🔫' },
  { label: 'How do I set up the model?', icon: '🧠' },
  { label: 'What does Prediction do?', icon: '🔮' },
]

export default function AssistantPage(): JSX.Element {
  const { state } = useNova()
  const { messages, loading, error, send, reset } = useAssistant()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const hasKey = state.config.assistant.apiKey.trim().length > 0

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSend = useCallback(() => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    send(text, state.config.assistant)
  }, [input, loading, send, state.config.assistant])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  const handleSuggestion = useCallback(
    (text: string) => {
      send(text, state.config.assistant)
    },
    [send, state.config.assistant]
  )

  const isEmpty = messages.length === 0

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-120px)] max-w-3xl animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #7c6cff22, #5a4de811)',
              border: '1px solid #7c6cff30',
              boxShadow: '0 0 16px #7c6cff22',
            }}
          >
            <Sparkles size={16} className="text-accent" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-text-primary leading-none">Nova Assistant</h1>
            <p className="text-xs text-text-muted mt-0.5">Ask anything about Nova's features</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Online/offline badge */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-medium"
            style={
              hasKey
                ? { background: '#00e5a018', color: '#00e5a0', border: '1px solid #00e5a030' }
                : { background: 'rgba(255,255,255,0.04)', color: '#5a5a80', border: '1px solid rgba(255,255,255,0.06)' }
            }
          >
            {hasKey ? <Wifi size={10} /> : <WifiOff size={10} />}
            {hasKey ? 'AI mode' : 'Offline'}
          </div>

          {/* Reset chat */}
          {!isEmpty && (
            <button
              onClick={reset}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px]
                text-text-muted hover:text-text-secondary transition-colors"
              style={{ background: 'rgba(255,255,255,0.04)' }}
            >
              <RotateCcw size={10} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 min-h-0">
        {isEmpty ? (
          <EmptyState onSuggestion={handleSuggestion} hasKey={hasKey} />
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {loading && <TypingIndicator />}
            {error && <ErrorBubble message={error} />}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="flex-shrink-0 mt-4">
        <div
          className="flex items-end gap-3 p-3 rounded-xl transition-all duration-150"
          style={{
            background: 'rgba(20, 20, 34, 0.8)',
            border: '1px solid rgba(255,255,255,0.07)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about any Nova feature…"
            rows={1}
            className="flex-1 bg-transparent text-sm text-text-primary resize-none
              focus:outline-none placeholder-text-muted leading-relaxed"
            style={{ maxHeight: '120px', overflowY: 'auto' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center
              transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              background: input.trim() && !loading
                ? 'linear-gradient(135deg, #7c6cff, #5a4de8)'
                : 'rgba(255,255,255,0.06)',
              boxShadow: input.trim() && !loading ? '0 0 12px #7c6cff44' : 'none',
            }}
          >
            <Send size={14} className="text-white" />
          </button>
        </div>
        <p className="text-[10px] text-text-muted mt-1.5 text-center">
          Enter to send · Shift+Enter for new line
          {!hasKey && ' · Add an API key in Settings for smarter responses'}
        </p>
      </div>
    </div>
  )
}

// ─── Empty state with suggestion chips ───────────────────────────────────────

function EmptyState({
  onSuggestion,
  hasKey,
}: {
  onSuggestion: (text: string) => void
  hasKey: boolean
}): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-8 py-6">
      {/* Hero icon */}
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #7c6cff18, #5a4de808)',
            border: '1px solid #7c6cff25',
            boxShadow: '0 0 40px #7c6cff18',
          }}
        >
          <Sparkles size={28} className="text-accent" strokeWidth={1.5} />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-text-secondary">
            {hasKey ? 'What would you like to know?' : 'Nova Assistant'}
          </p>
          <p className="text-xs text-text-muted mt-1 max-w-xs leading-relaxed">
            {hasKey
              ? 'Ask about any feature, setting, or concept in Nova.'
              : 'Offline mode — I know everything about Nova without needing an internet connection.'}
          </p>
        </div>
      </div>

      {/* Suggestion chips */}
      <div className="w-full grid grid-cols-2 gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.label}
            onClick={() => onSuggestion(s.label)}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs
              text-text-secondary hover:text-text-primary transition-all duration-150
              text-left group"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#7c6cff30'
              e.currentTarget.style.background = 'rgba(124,108,255,0.06)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
            }}
          >
            <span className="text-base leading-none">{s.icon}</span>
            <span className="leading-snug">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Message bubble ───────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: Message }): JSX.Element {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      {!isUser && (
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{
            background: 'linear-gradient(135deg, #7c6cff, #5a4de8)',
            boxShadow: '0 0 10px #7c6cff44',
          }}
        >
          <Sparkles size={12} className="text-white" />
        </div>
      )}

      {/* Bubble */}
      <div
        className={`
          max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed
          ${isUser ? 'rounded-tr-sm' : 'rounded-tl-sm'}
        `}
        style={
          isUser
            ? {
                background: 'linear-gradient(135deg, #7c6cff22, #5a4de815)',
                border: '1px solid #7c6cff30',
                color: '#f0f0ff',
              }
            : {
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                color: '#d0d0f0',
              }
        }
      >
        <FormattedText text={message.content} />
      </div>
    </div>
  )
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingIndicator(): JSX.Element {
  return (
    <div className="flex gap-3">
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{
          background: 'linear-gradient(135deg, #7c6cff, #5a4de8)',
          boxShadow: '0 0 10px #7c6cff44',
        }}
      >
        <Sparkles size={12} className="text-white" />
      </div>
      <div
        className="px-4 py-3.5 rounded-2xl rounded-tl-sm flex items-center gap-1.5"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-text-muted animate-bounce"
            style={{ animationDelay: `${i * 150}ms`, animationDuration: '1s' }}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Error bubble ─────────────────────────────────────────────────────────────

function ErrorBubble({ message }: { message: string }): JSX.Element {
  return (
    <div
      className="px-4 py-3 rounded-xl text-xs text-crimson-nova"
      style={{
        background: 'rgba(255,77,106,0.08)',
        border: '1px solid rgba(255,77,106,0.2)',
      }}
    >
      {message}
    </div>
  )
}

// ─── Formatted text (basic markdown: bold, code, bullets) ─────────────────────

function FormattedText({ text }: { text: string }): JSX.Element {
  // Split into paragraphs/lines
  const lines = text.split('\n')

  return (
    <>
      {lines.map((line, li) => {
        if (line.trim() === '') return <br key={li} />

        // Bullet
        const isBullet = /^[-•*]\s/.test(line.trim())
        const content = isBullet ? line.replace(/^[-•*]\s/, '') : line

        // Parse inline: **bold**, `code`
        const parts = parseInline(content)

        return isBullet ? (
          <div key={li} className="flex gap-2 mt-1">
            <span className="text-accent mt-0.5 flex-shrink-0">·</span>
            <span>{parts}</span>
          </div>
        ) : (
          <p key={li} className={li > 0 ? 'mt-2' : ''}>
            {parts}
          </p>
        )
      })}
    </>
  )
}

function parseInline(text: string): React.ReactNode[] {
  const result: React.ReactNode[] = []
  // Match **bold** or `code`
  const regex = /(\*\*(.+?)\*\*|`([^`]+)`)/g
  let last = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      result.push(text.slice(last, match.index))
    }
    if (match[2]) {
      result.push(
        <strong key={match.index} className="font-semibold text-text-primary">
          {match[2]}
        </strong>
      )
    } else if (match[3]) {
      result.push(
        <code
          key={match.index}
          className="font-mono text-[11px] px-1.5 py-0.5 rounded"
          style={{ background: '#7c6cff22', color: '#9b8eff' }}
        >
          {match[3]}
        </code>
      )
    }
    last = match.index + match[0].length
  }

  if (last < text.length) result.push(text.slice(last))
  return result
}
