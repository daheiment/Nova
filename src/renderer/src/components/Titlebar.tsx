import { Minus, Square, X } from 'lucide-react'
import { useNova } from '../store/NovaContext'

export default function Titlebar(): JSX.Element {
  const { state, activeProfile } = useNova()

  return (
    <div
      className="drag-region flex items-center justify-between h-11 px-4 flex-shrink-0"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
    >
      {/* Left — logo */}
      <div className="flex items-center gap-2.5 no-drag">
        {/* Nova logo mark */}
        <div className="relative">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold tracking-wider"
            style={{
              background: 'linear-gradient(135deg, #7c6cff, #5a4de8)',
              boxShadow: '0 0 12px #7c6cff55',
            }}
          >
            N
          </div>
        </div>
        <span className="text-sm font-semibold text-text-primary tracking-wide">Nova</span>
        {state.armed && (
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{
            background: '#00e5a022',
            color: '#00e5a0',
            border: '1px solid #00e5a040',
          }}>
            ARMED
          </span>
        )}
      </div>

      {/* Center — active profile */}
      <div className="drag-region flex-1 flex justify-center">
        <span className="text-text-muted text-xs font-mono select-none">
          {activeProfile.name}
        </span>
      </div>

      {/* Right — window controls */}
      <div className="no-drag flex items-center gap-1">
        <TitlebarButton onClick={() => window.nova.minimize()} label="Minimize">
          <Minus size={11} />
        </TitlebarButton>
        <TitlebarButton onClick={() => window.nova.maximize()} label="Maximize">
          <Square size={10} />
        </TitlebarButton>
        <TitlebarButton onClick={() => window.nova.close()} label="Close" danger>
          <X size={12} />
        </TitlebarButton>
      </div>
    </div>
  )
}

function TitlebarButton({
  children,
  onClick,
  label,
  danger = false,
}: {
  children: React.ReactNode
  onClick: () => void
  label: string
  danger?: boolean
}): JSX.Element {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`
        w-7 h-7 rounded-lg flex items-center justify-center
        text-text-muted transition-all duration-150
        ${danger
          ? 'hover:bg-crimson-muted hover:text-crimson-nova'
          : 'hover:bg-white/5 hover:text-text-primary'
        }
      `}
    >
      {children}
    </button>
  )
}
