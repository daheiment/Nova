import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react'
import type { NovaConfig, Profile } from './config'
import { DEFAULT_CONFIG, DEFAULT_PROFILE } from './config'
import { nanoid } from '../hooks/useNanoid'

// ─── State ────────────────────────────────────────────────────────────────────

interface NovaState {
  config: NovaConfig
  armed: boolean
  detectorFps: number
  detectorDetections: number
  detectorMs: number
  loading: boolean
  errors: string[]
}

const initialState: NovaState = {
  config: DEFAULT_CONFIG,
  armed: false,
  detectorFps: 0,
  detectorDetections: 0,
  detectorMs: 0,
  loading: true,
  errors: [],
}

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'CONFIG_LOADED'; config: NovaConfig }
  | { type: 'ARMED_CHANGED'; armed: boolean }
  | { type: 'DETECTOR_DATA'; fps: number; detections: number; ms: number }
  | { type: 'DETECTOR_ERROR'; msg: string }
  | { type: 'UPDATE_PROFILE'; profile: Profile }
  | { type: 'SET_ACTIVE_PROFILE'; id: string }
  | { type: 'ADD_PROFILE'; profile: Profile }
  | { type: 'DELETE_PROFILE'; id: string }
  | { type: 'SET_CONFIG'; config: NovaConfig }
  | { type: 'CLEAR_ERRORS' }

function reducer(state: NovaState, action: Action): NovaState {
  switch (action.type) {
    case 'CONFIG_LOADED':
      return { ...state, config: action.config, loading: false }

    case 'ARMED_CHANGED':
      return { ...state, armed: action.armed }

    case 'DETECTOR_DATA':
      return {
        ...state,
        detectorFps: action.fps,
        detectorDetections: action.detections,
        detectorMs: action.ms,
      }

    case 'DETECTOR_ERROR':
      return { ...state, errors: [action.msg, ...state.errors].slice(0, 10) }

    case 'UPDATE_PROFILE': {
      const profiles = state.config.profiles.map((p) =>
        p.id === action.profile.id ? action.profile : p
      )
      return { ...state, config: { ...state.config, profiles } }
    }

    case 'SET_ACTIVE_PROFILE':
      return { ...state, config: { ...state.config, activeProfileId: action.id } }

    case 'ADD_PROFILE':
      return {
        ...state,
        config: {
          ...state.config,
          profiles: [...state.config.profiles, action.profile],
          activeProfileId: action.profile.id,
        }
      }

    case 'DELETE_PROFILE': {
      const profiles = state.config.profiles.filter((p) => p.id !== action.id)
      const activeProfileId =
        state.config.activeProfileId === action.id
          ? (profiles[0]?.id ?? 'default')
          : state.config.activeProfileId
      return { ...state, config: { ...state.config, profiles, activeProfileId } }
    }

    case 'SET_CONFIG':
      return { ...state, config: action.config }

    case 'CLEAR_ERRORS':
      return { ...state, errors: [] }

    default:
      return state
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface NovaContextValue {
  state: NovaState
  activeProfile: Profile
  toggleArmed: () => Promise<void>
  updateProfile: (profile: Profile) => void
  setActiveProfile: (id: string) => void
  addProfile: () => void
  deleteProfile: (id: string) => void
  updateConfig: (partial: Partial<NovaConfig>) => void
  clearErrors: () => void
}

const NovaContext = createContext<NovaContextValue | null>(null)

// ─── Provider ─────────────────────────────────────────────────────────────────

export function NovaProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Load config on mount
  useEffect(() => {
    window.nova.getAll().then((raw) => {
      dispatch({ type: 'CONFIG_LOADED', config: raw as NovaConfig })
    })

    window.nova.getState().then((armed) => {
      dispatch({ type: 'ARMED_CHANGED', armed })
    })

    const unsubState = window.nova.onStateChanged((armed) => {
      dispatch({ type: 'ARMED_CHANGED', armed })
    })

    const unsubData = window.nova.onDetectorData((data) => {
      dispatch({ type: 'DETECTOR_DATA', fps: data.fps, detections: data.detections, ms: data.ms })
    })

    const unsubError = window.nova.onDetectorError((msg) => {
      dispatch({ type: 'DETECTOR_ERROR', msg })
    })

    return () => {
      unsubState()
      unsubData()
      unsubError()
    }
  }, [])

  // Persist config changes to electron-store
  useEffect(() => {
    if (state.loading) return
    window.nova.set('profiles', state.config.profiles)
    window.nova.set('activeProfileId', state.config.activeProfileId)
    window.nova.set('hotkeys', state.config.hotkeys)
    window.nova.set('model', state.config.model)
    window.nova.set('ui', state.config.ui)
    window.nova.set('assistant', state.config.assistant)
  }, [state.config, state.loading])

  const activeProfile: Profile =
    state.config.profiles.find((p) => p.id === state.config.activeProfileId) ??
    state.config.profiles[0] ??
    DEFAULT_PROFILE

  const toggleArmed = useCallback(async () => {
    await window.nova.toggle()
  }, [])

  const updateProfile = useCallback((profile: Profile) => {
    dispatch({ type: 'UPDATE_PROFILE', profile })
  }, [])

  const setActiveProfile = useCallback((id: string) => {
    dispatch({ type: 'SET_ACTIVE_PROFILE', id })
  }, [])

  const addProfile = useCallback(() => {
    const newProfile: Profile = {
      ...DEFAULT_PROFILE,
      id: nanoid(),
      name: `Profile ${state.config.profiles.length + 1}`,
    }
    dispatch({ type: 'ADD_PROFILE', profile: newProfile })
  }, [state.config.profiles.length])

  const deleteProfile = useCallback((id: string) => {
    if (state.config.profiles.length <= 1) return
    dispatch({ type: 'DELETE_PROFILE', id })
  }, [state.config.profiles.length])

  const updateConfig = useCallback((partial: Partial<NovaConfig>) => {
    dispatch({ type: 'SET_CONFIG', config: { ...state.config, ...partial } })
  }, [state.config])

  const clearErrors = useCallback(() => {
    dispatch({ type: 'CLEAR_ERRORS' })
  }, [])

  return (
    <NovaContext.Provider
      value={{
        state,
        activeProfile,
        toggleArmed,
        updateProfile,
        setActiveProfile,
        addProfile,
        deleteProfile,
        updateConfig,
        clearErrors,
      }}
    >
      {children}
    </NovaContext.Provider>
  )
}

export function useNova(): NovaContextValue {
  const ctx = useContext(NovaContext)
  if (!ctx) throw new Error('useNova must be used within NovaProvider')
  return ctx
}
