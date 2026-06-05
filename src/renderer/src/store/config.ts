/**
 * Nova config types — mirrors main process types but kept separate
 * so the renderer bundle doesn't pull in Node/Electron internals.
 */

export interface AimConfig {
  enabled: boolean
  strength: number        // 0–100
  fov: number             // pixel radius
  smoothing: number       // 0–100
  mode: 'flick' | 'tracking'
  prediction: number      // 0–100
  snapStrength: number    // 0–100
}

export interface MouseConfig {
  humanization: number          // 0–100
  acceleration: number          // -50 to 50
  jitter: number                // 0–20
  sensitivityMultiplier: number // 0.1–5.0
}

export interface TargetConfig {
  bonePriority: 'head' | 'neck' | 'chest' | 'auto'
  confidence: number         // 0.0–1.0
  colorFilter: 'none' | 'red' | 'green' | 'blue' | 'custom'
  multiTarget: boolean
}

export interface RecoilConfig {
  enabled: boolean
  strength: number    // 0–100
  resetDelay: number  // ms
}

export interface Profile {
  id: string
  name: string
  aim: AimConfig
  mouse: MouseConfig
  target: TargetConfig
  recoil: RecoilConfig
}

export interface HotkeyConfig {
  toggle: string
  profileNext: string
}

export interface ModelConfig {
  path: string
  backend: 'onnx' | 'tensorrt'
  nmsThreshold: number
}

export interface UiConfig {
  minimizeToTray: boolean
  launchMinimized: boolean
  overlayEnabled: boolean
}

export interface AssistantConfig {
  /** OpenAI-compatible API key. Empty = use offline fallback. */
  apiKey: string
  /** Model to use, e.g. "gpt-4o-mini" or "gpt-4o". */
  model: string
  /** Base URL for OpenAI-compatible endpoints (default: official OpenAI). */
  baseUrl: string
}

export interface NovaConfig {
  profiles: Profile[]
  activeProfileId: string
  hotkeys: HotkeyConfig
  model: ModelConfig
  ui: UiConfig
  assistant: AssistantConfig
}

export const DEFAULT_PROFILE: Profile = {
  id: 'default',
  name: 'Default',
  aim: {
    enabled: false,
    strength: 45,
    fov: 120,
    smoothing: 60,
    mode: 'tracking',
    prediction: 20,
    snapStrength: 30,
  },
  mouse: {
    humanization: 40,
    acceleration: 0,
    jitter: 5,
    sensitivityMultiplier: 1.0,
  },
  target: {
    bonePriority: 'head',
    confidence: 0.55,
    colorFilter: 'none',
    multiTarget: false,
  },
  recoil: {
    enabled: false,
    strength: 30,
    resetDelay: 150,
  },
}

export const DEFAULT_CONFIG: NovaConfig = {
  profiles: [DEFAULT_PROFILE],
  activeProfileId: 'default',
  hotkeys: { toggle: 'F1', profileNext: 'F2' },
  model: { path: '', backend: 'onnx', nmsThreshold: 0.4 },
  ui: { minimizeToTray: false, launchMinimized: false, overlayEnabled: false },
  assistant: {
    apiKey: '',
    model: 'gpt-4o-mini',
    baseUrl: 'https://api.openai.com/v1',
  },
}
