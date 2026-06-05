import { contextBridge, ipcRenderer } from 'electron'

// Expose a typed API to the renderer via the contextBridge — no direct Node access
contextBridge.exposeInMainWorld('nova', {
  // Window controls
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),

  // Persistent store
  getAll: (): Promise<unknown> => ipcRenderer.invoke('store:getAll'),
  set: (key: string, value: unknown): Promise<void> => ipcRenderer.invoke('store:set', key, value),
  get: (key: string): Promise<unknown> => ipcRenderer.invoke('store:get', key),
  reset: (): Promise<void> => ipcRenderer.invoke('store:reset'),

  // Arm/disarm
  toggle: (): Promise<boolean> => ipcRenderer.invoke('nova:toggle'),
  getState: (): Promise<boolean> => ipcRenderer.invoke('nova:getState'),

  // Events from main process → renderer
  onStateChanged: (cb: (armed: boolean) => void) => {
    ipcRenderer.on('nova:stateChanged', (_e, armed: boolean) => cb(armed))
    return () => ipcRenderer.removeAllListeners('nova:stateChanged')
  },
  onDetectorData: (cb: (data: DetectorFrame) => void) => {
    ipcRenderer.on('detector:data', (_e, data: DetectorFrame) => cb(data))
    return () => ipcRenderer.removeAllListeners('detector:data')
  },
  onDetectorError: (cb: (msg: string) => void) => {
    ipcRenderer.on('detector:error', (_e, msg: string) => cb(msg))
    return () => ipcRenderer.removeAllListeners('detector:error')
  },

  // Auto-updater
  checkForUpdates: (): Promise<void> => ipcRenderer.invoke('updater:check'),
  installUpdate: (): Promise<void> => ipcRenderer.invoke('updater:install'),
  onUpdateAvailable: (cb: (info: UpdateInfo) => void) => {
    ipcRenderer.on('updater:available', (_e, info: UpdateInfo) => cb(info))
    return () => ipcRenderer.removeAllListeners('updater:available')
  },
  onUpdateDownloaded: (cb: (info: UpdateInfo) => void) => {
    ipcRenderer.on('updater:downloaded', (_e, info: UpdateInfo) => cb(info))
    return () => ipcRenderer.removeAllListeners('updater:downloaded')
  },
})

export interface DetectorFrame {
  fps: number
  detections: number
  ms: number
  target: { x: number; y: number; w: number; h: number; confidence: number } | null
}

export interface UpdateInfo {
  version: string
  releaseNotes?: string
}

// Make window.nova typed in the renderer
declare global {
  interface Window {
    nova: {
      minimize: () => void
      maximize: () => void
      close: () => void
      getAll: () => Promise<unknown>
      set: (key: string, value: unknown) => Promise<void>
      get: (key: string) => Promise<unknown>
      reset: () => Promise<void>
      toggle: () => Promise<boolean>
      getState: () => Promise<boolean>
      onStateChanged: (cb: (armed: boolean) => void) => () => void
      onDetectorData: (cb: (data: DetectorFrame) => void) => () => void
      onDetectorError: (cb: (msg: string) => void) => () => void
      checkForUpdates: () => Promise<void>
      installUpdate: () => Promise<void>
      onUpdateAvailable: (cb: (info: UpdateInfo) => void) => () => void
      onUpdateDownloaded: (cb: (info: UpdateInfo) => void) => () => void
    }
  }
}
