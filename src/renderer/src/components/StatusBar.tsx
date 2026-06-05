import { useNova } from '../store/NovaContext'
import { Activity, Zap, Clock, AlertCircle } from 'lucide-react'

export default function StatusBar(): JSX.Element {
  const { state } = useNova()

  return (
    <div
      className="flex items-center justify-between h-8 px-4 flex-shrink-0 text-[11px] font-mono text-text-muted"
      style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}
    >
      {/* Left — detector stats */}
      <div className="flex items-center gap-4">
        <StatItem
          icon={<Activity size={10} />}
          label="FPS"
          value={state.armed ? state.detectorFps.toFixed(0) : '—'}
          active={state.armed}
        />
        <StatItem
          icon={<Zap size={10} />}
          label="DET"
          value={state.armed ? String(state.detectorDetections) : '—'}
          active={state.armed}
        />
        <StatItem
          icon={<Clock size={10} />}
          label="MS"
          value={state.armed ? state.detectorMs.toFixed(1) : '—'}
          active={state.armed}
        />
      </div>

      {/* Right — error badge */}
      <div className="flex items-center gap-3">
        {state.errors.length > 0 && (
          <span className="flex items-center gap-1 text-crimson-nova">
            <AlertCircle size={10} />
            {state.errors.length} error{state.errors.length > 1 ? 's' : ''}
          </span>
        )}
        <span className={state.armed ? 'text-emerald-nova' : 'text-text-muted'}>
          {state.armed ? '● ARMED' : '○ STANDBY'}
        </span>
      </div>
    </div>
  )
}

function StatItem({
  icon,
  label,
  value,
  active,
}: {
  icon: React.ReactNode
  label: string
  value: string
  active: boolean
}): JSX.Element {
  return (
    <span className={`flex items-center gap-1.5 ${active ? 'text-text-secondary' : ''}`}>
      {icon}
      <span className="text-text-muted">{label}</span>
      <span>{value}</span>
    </span>
  )
}
