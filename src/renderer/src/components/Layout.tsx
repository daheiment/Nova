import React, { useEffect, useState } from 'react'
import Titlebar from './Titlebar'
import Sidebar from './Sidebar'
import StatusBar from './StatusBar'
import { Download } from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps): JSX.Element {
  const [updateReady, setUpdateReady] = useState(false)
  const [updateVersion, setUpdateVersion] = useState('')

  useEffect(() => {
    const unsubReady = window.nova.onUpdateDownloaded((info) => {
      setUpdateVersion(info.version)
      setUpdateReady(true)
    })
    return unsubReady
  }, [])

  return (
    <div
      className="flex flex-col w-screen h-screen overflow-hidden rounded-xl"
      style={{
        background: 'linear-gradient(135deg, #08080d 0%, #0e0e18 100%)',
        boxShadow: '0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.06)',
      }}
    >
      {/* Custom titlebar */}
      <Titlebar />

      {/* Update banner */}
      {updateReady && (
        <div
          className="flex items-center justify-between px-4 py-2 text-xs flex-shrink-0"
          style={{ background: 'rgba(124,108,255,0.15)', borderBottom: '1px solid #7c6cff30' }}
        >
          <span className="text-text-secondary">
            Nova <span className="text-accent font-semibold">v{updateVersion}</span> is ready to install.
          </span>
          <button
            onClick={() => void window.nova.installUpdate()}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium
              text-white transition-all duration-150"
            style={{ background: 'linear-gradient(135deg, #7c6cff, #5a4de8)' }}
          >
            <Download size={11} />
            Restart &amp; Update
          </button>
        </div>
      )}

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6">
          {children}
        </main>
      </div>

      {/* Bottom status bar */}
      <StatusBar />
    </div>
  )
}
