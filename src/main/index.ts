import { app, shell, BrowserWindow, ipcMain, screen } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import Store from 'electron-store'
import { spawn, ChildProcess } from 'child_process'
import { autoUpdater } from 'electron-updater'
import log from 'electron-log'

// Auto-updater logging
log.transports.file.level = 'info'
autoUpdater.logger = log
autoUpdater.autoDownload = true
autoUpdater.autoInstallOnAppQuit = true

// Persistent config store
const store = new Store<NovaConfig>({
  defaults: {
    profiles: [
      {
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
    ],
    activeProfileId: 'default',
    hotkeys: {
      toggle: 'F1',
      profileNext: 'F2',
    },
    model: {
      path: '',
      backend: 'onnx',
      nmsThreshold: 0.4,
    },
    ui: {
      minimizeToTray: false,
      launchMinimized: false,
      overlayEnabled: false,
    },
    assistant: {
      apiKey: '',
      model: 'gpt-4o-mini',
      baseUrl: 'https://api.openai.com/v1',
    },
  }
})

let mainWindow: BrowserWindow | null = null
let detectorProcess: ChildProcess | null = null
let isArmed = false

function createWindow(): void {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize
  const winWidth = 1100
  const winHeight = 700

  mainWindow = new BrowserWindow({
    width: winWidth,
    height: winHeight,
    x: Math.floor((width - winWidth) / 2),
    y: Math.floor((height - winHeight) / 2),
    minWidth: 900,
    minHeight: 600,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow!.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// ─── IPC Handlers ────────────────────────────────────────────────────────────

// Window controls
ipcMain.on('window:minimize', () => mainWindow?.minimize())
ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize()
  else mainWindow?.maximize()
})
ipcMain.on('window:close', () => mainWindow?.close())

// Config read / write
ipcMain.handle('store:get', (_e, key: string) => store.get(key as keyof NovaConfig))
ipcMain.handle('store:set', (_e, key: string, value: unknown) => {
  store.set(key as keyof NovaConfig, value as NovaConfig[keyof NovaConfig])
})
ipcMain.handle('store:getAll', () => store.store)
ipcMain.handle('store:reset', () => store.reset(...(Object.keys(store.store) as Array<keyof NovaConfig>)))

// Armed state toggle
ipcMain.handle('nova:toggle', () => {
  isArmed = !isArmed
  mainWindow?.webContents.send('nova:stateChanged', isArmed)
  if (isArmed) {
    startDetector()
  } else {
    stopDetector()
  }
  return isArmed
})

ipcMain.handle('nova:getState', () => isArmed)

// ─── Python detector subprocess ──────────────────────────────────────────────

/**
 * Resolve the detector executable path.
 *
 * - Production: electron-builder copies build/detector/ → <resources>/detector/
 *   so the standalone binary is at process.resourcesPath/detector/detector[.exe]
 * - Dev: fall back to running the .py script directly with python3/python
 */
function resolveDetector(): { cmd: string; args: string[] } {
  const exe = process.platform === 'win32' ? 'detector.exe' : 'detector'

  if (!is.dev) {
    const bundled = join(process.resourcesPath, 'detector', exe)
    return { cmd: bundled, args: [] }
  }

  // Dev mode — run the Python script directly
  const python = process.platform === 'win32' ? 'python' : 'python3'
  const script = join(app.getAppPath(), 'src', 'python', 'detector.py')
  return { cmd: python, args: [script] }
}

function startDetector(): void {
  const config = store.store
  const { cmd, args } = resolveDetector()

  try {
    detectorProcess = spawn(cmd, [...args, '--config', JSON.stringify(config)], {
      stdio: ['pipe', 'pipe', 'pipe']
    })

    detectorProcess.stdout?.on('data', (data: Buffer) => {
      const lines = data.toString().trim().split('\n')
      for (const line of lines) {
        try {
          const msg = JSON.parse(line)
          mainWindow?.webContents.send('detector:data', msg)
        } catch {
          // Non-JSON stdout — ignore
        }
      }
    })

    detectorProcess.stderr?.on('data', (data: Buffer) => {
      mainWindow?.webContents.send('detector:error', data.toString())
    })

    detectorProcess.on('exit', (code) => {
      if (isArmed) {
        mainWindow?.webContents.send('detector:error', `Detector exited with code ${code}`)
        isArmed = false
        mainWindow?.webContents.send('nova:stateChanged', false)
      }
    })
  } catch (err) {
    mainWindow?.webContents.send('detector:error', String(err))
    isArmed = false
    mainWindow?.webContents.send('nova:stateChanged', false)
  }
}

function stopDetector(): void {
  if (detectorProcess) {
    detectorProcess.kill('SIGTERM')
    detectorProcess = null
  }
}

// ─── Auto-updater IPC ─────────────────────────────────────────────────────────

ipcMain.handle('updater:check', () => {
  if (!is.dev) autoUpdater.checkForUpdates()
})

ipcMain.handle('updater:install', () => {
  autoUpdater.quitAndInstall()
})

autoUpdater.on('update-available', (info) => {
  mainWindow?.webContents.send('updater:available', info)
})

autoUpdater.on('update-downloaded', (info) => {
  mainWindow?.webContents.send('updater:downloaded', info)
})

autoUpdater.on('error', (err) => {
  log.error('AutoUpdater error:', err)
})

// ─── App lifecycle ────────────────────────────────────────────────────────────

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.nova.app')
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })
  createWindow()

  // Check for updates 5 seconds after launch (production only)
  if (!is.dev) {
    setTimeout(() => autoUpdater.checkForUpdates(), 5000)
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  stopDetector()
  if (process.platform !== 'darwin') app.quit()
})

// ─── Type definitions ─────────────────────────────────────────────────────────

export interface AimConfig {
  enabled: boolean
  strength: number       // 0–100
  fov: number            // pixels radius
  smoothing: number      // 0–100
  mode: 'flick' | 'tracking'
  prediction: number     // 0–100 look-ahead ms
  snapStrength: number   // 0–100
}

export interface MouseConfig {
  humanization: number       // 0–100
  acceleration: number       // -50 to 50
  jitter: number             // 0–20
  sensitivityMultiplier: number // 0.1–5.0
}

export interface TargetConfig {
  bonePriority: 'head' | 'neck' | 'chest' | 'auto'
  confidence: number       // 0.0–1.0
  colorFilter: 'none' | 'red' | 'green' | 'blue' | 'custom'
  multiTarget: boolean
}

export interface RecoilConfig {
  enabled: boolean
  strength: number   // 0–100
  resetDelay: number // ms
}

export interface Profile {
  id: string
  name: string
  aim: AimConfig
  mouse: MouseConfig
  target: TargetConfig
  recoil: RecoilConfig
}

export interface NovaConfig {
  profiles: Profile[]
  activeProfileId: string
  hotkeys: {
    toggle: string
    profileNext: string
  }
  model: {
    path: string
    backend: 'onnx' | 'tensorrt'
    nmsThreshold: number
  }
  ui: {
    minimizeToTray: boolean
    launchMinimized: boolean
    overlayEnabled: boolean
  }
}
