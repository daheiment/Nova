import React from 'react'
import Titlebar from './Titlebar'
import Sidebar from './Sidebar'
import StatusBar from './StatusBar'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps): JSX.Element {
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
