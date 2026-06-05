import { useState } from 'react'
import { useNova } from '../store/NovaContext'
import Card, { Section } from '../components/ui/Card'
import Toggle from '../components/ui/Toggle'
import { Eye, EyeOff } from 'lucide-react'

const KEY_SUGGESTIONS = ['F1','F2','F3','F4','F5','F6','Insert','CapsLock','Home','End','Delete','PageUp','PageDown']

const MODEL_OPTIONS = [
  { value: 'gpt-4o-mini', label: 'GPT-4o mini (fast, cheap)' },
  { value: 'gpt-4o', label: 'GPT-4o (smarter)' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo (legacy)' },
]

export default function SettingsPage(): JSX.Element {
  const { state, updateConfig } = useNova()
  const { hotkeys, ui, assistant } = state.config

  return (
    <div className="flex flex-col gap-5 max-w-2xl animate-slide-in">
      <div>
        <h1 className="text-xl font-semibold text-text-primary">Settings</h1>
        <p className="text-xs text-text-muted mt-0.5">Global hotkeys, UI behavior, and resets</p>
      </div>

      {/* Hotkeys */}
      <Card title="Hotkeys" subtitle="Global keyboard shortcuts">
        <Section label="Bindings">
          <HotkeyRow
            label="Toggle armed / standby"
            description="Arms or disarms Nova globally"
            value={hotkeys.toggle}
            onChange={(v) => updateConfig({ hotkeys: { ...hotkeys, toggle: v } })}
            suggestions={KEY_SUGGESTIONS}
          />
          <HotkeyRow
            label="Next profile"
            description="Cycle to the next saved profile"
            value={hotkeys.profileNext}
            onChange={(v) => updateConfig({ hotkeys: { ...hotkeys, profileNext: v } })}
            suggestions={KEY_SUGGESTIONS}
          />
        </Section>
      </Card>

      {/* UI preferences */}
      <Card title="Interface" subtitle="Application behavior">
        <Section label="Window">
          <ToggleRow
            label="Minimize to tray"
            description="Keep Nova running in the system tray when closed"
            value={ui.minimizeToTray}
            onChange={(v) => updateConfig({ ui: { ...ui, minimizeToTray: v } })}
          />
          <ToggleRow
            label="Launch minimized"
            description="Start Nova minimized to tray on login"
            value={ui.launchMinimized}
            onChange={(v) => updateConfig({ ui: { ...ui, launchMinimized: v } })}
          />
        </Section>

        <Section label="Overlay">
          <ToggleRow
            label="Crosshair overlay"
            description="Show a frameless overlay window with the active FOV ring"
            value={ui.overlayEnabled}
            onChange={(v) => updateConfig({ ui: { ...ui, overlayEnabled: v } })}
          />
        </Section>
      </Card>

      {/* Assistant */}
      <Card
        title="Nova Assistant"
        subtitle="Configure the built-in AI assistant"
      >
        <Section label="OpenAI API">
          <p className="text-[10px] text-text-muted leading-relaxed">
            Optional — the assistant works offline without a key. Add one to unlock smarter,
            context-aware answers powered by OpenAI.
          </p>
          <ApiKeyInput
            value={assistant.apiKey}
            onChange={(v) => updateConfig({ assistant: { ...assistant, apiKey: v } })}
          />
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-text-secondary">Model</span>
            <select
              value={assistant.model}
              onChange={(e) => updateConfig({ assistant: { ...assistant, model: e.target.value } })}
              className="w-full px-3 py-2.5 rounded-lg text-xs text-text-primary
                focus:outline-none focus:ring-1 focus:ring-accent/40 transition-all"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {MODEL_OPTIONS.map((m) => (
                <option key={m.value} value={m.value} style={{ background: '#141422' }}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </Section>

        <Section label="Endpoint">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-text-secondary">Base URL</span>
            <input
              type="text"
              value={assistant.baseUrl}
              onChange={(e) => updateConfig({ assistant: { ...assistant, baseUrl: e.target.value } })}
              placeholder="https://api.openai.com/v1"
              className="w-full px-3 py-2.5 rounded-lg text-xs text-text-secondary font-mono
                focus:outline-none focus:ring-1 focus:ring-accent/40 transition-all"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            />
            <p className="text-[10px] text-text-muted">
              Change this to use a local proxy or OpenAI-compatible endpoint (e.g. LM Studio, Ollama).
            </p>
          </div>
        </Section>
      </Card>

      {/* Danger zone */}
      <Card title="Reset">
        <Section label="Danger zone">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-text-secondary">Reset all settings</div>
              <div className="text-[10px] text-text-muted mt-0.5">
                Restores Nova to factory defaults. This cannot be undone.
              </div>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Reset all Nova settings to defaults?')) {
                  void window.nova.reset().then(() => window.location.reload())
                }
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-150
                text-crimson-nova hover:text-white"
              style={{
                background: 'rgba(255,77,106,0.1)',
                border: '1px solid rgba(255,77,106,0.25)',
              }}
            >
              Reset
            </button>
          </div>
        </Section>
      </Card>
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ApiKeyInput({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}): JSX.Element {
  const [visible, setVisible] = useState(false)
  const hasKey = value.trim().length > 0

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-text-secondary">API Key</span>
        {hasKey && (
          <span className="text-[10px] px-1.5 py-0.5 rounded" style={{
            background: '#00e5a022', color: '#00e5a0', border: '1px solid #00e5a040',
          }}>
            configured
          </span>
        )}
      </div>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="sk-..."
          className="w-full pl-3 pr-10 py-2.5 rounded-lg text-xs text-text-secondary font-mono
            focus:outline-none focus:ring-1 focus:ring-accent/40 transition-all"
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        />
        <button
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted
            hover:text-text-secondary transition-colors"
        >
          {visible ? <EyeOff size={13} /> : <Eye size={13} />}
        </button>
      </div>
    </div>
  )
}

function HotkeyRow({
  label,
  description,
  value,
  onChange,
  suggestions,
}: {
  label: string
  description: string
  value: string
  onChange: (v: string) => void
  suggestions: string[]
}): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1">
        <div className="text-xs font-medium text-text-secondary">{label}</div>
        <div className="text-[10px] text-text-muted mt-0.5">{description}</div>
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-2 rounded-lg text-xs font-mono text-text-primary
          focus:outline-none focus:ring-1 focus:ring-accent/40 transition-all"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {suggestions.map((k) => (
          <option key={k} value={k} style={{ background: '#141422' }}>
            {k}
          </option>
        ))}
      </select>
    </div>
  )
}

function ToggleRow({
  label,
  description,
  value,
  onChange,
}: {
  label: string
  description: string
  value: boolean
  onChange: (v: boolean) => void
}): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1">
        <div className="text-xs font-medium text-text-secondary">{label}</div>
        <div className="text-[10px] text-text-muted mt-0.5">{description}</div>
      </div>
      <Toggle value={value} onChange={onChange} size="sm" />
    </div>
  )
}
