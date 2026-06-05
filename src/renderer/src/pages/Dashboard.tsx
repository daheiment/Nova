import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNova } from '../store/NovaContext'
import { Crosshair, Mouse, Target, Zap, Activity, Clock, AlertTriangle } from 'lucide-react'
import Card from '../components/ui/Card'
import FovVisualizer from '../components/FovVisualizer'

export default function Dashboard(): JSX.Element {
  const { state, activeProfile, toggleArmed, clearErrors } = useNova()
  const navigate = useNavigate()

  const handleToggle = useCallback(() => {
    void toggleArmed()
  }, [toggleArmed])

  return (
    <div className="flex flex-col gap-5 max-w-4xl animate-slide-in">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold text-text-primary">Dashboard</h1>
        <p className="text-xs text-text-muted mt-0.5">System overview and armed control</p>
      </div>

      {/* Top row */}
      <div className="grid grid-cols-3 gap-4">
        {/* ARM toggle — main CTA */}
        <div
          className="col-span-1 glass rounded-xl p-5 flex flex-col items-center justify-center gap-4 cursor-pointer select-none transition-all duration-200"
          style={
            state.armed
              ? {
                  borderColor: '#00e5a040',
                  boxShadow: '0 0 32px #00e5a022',
                }
              : {
                  borderColor: 'rgba(255,255,255,0.06)',
                }
          }
          onClick={handleToggle}
        >
          <div
            className="relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300"
            style={{
              background: state.armed
                ? 'radial-gradient(circle, #00e5a022, transparent)'
                : 'radial-gradient(circle, #7c6cff11, transparent)',
              border: state.armed
                ? '2px solid #00e5a060'
                : '2px solid #7c6cff40',
              boxShadow: state.armed
                ? '0 0 40px #00e5a033, inset 0 0 20px #00e5a011'
                : '0 0 20px #7c6cff22',
            }}
          >
            <Crosshair
              size={36}
              strokeWidth={1.5}
              style={{ color: state.armed ? '#00e5a0' : '#7c6cff' }}
            />
            {state.armed && (
              <span
                className="absolute inset-0 rounded-full animate-ping"
                style={{ background: '#00e5a011', animationDuration: '2s' }}
              />
            )}
          </div>

          <div className="text-center">
            <div
              className="text-sm font-bold tracking-widest uppercase"
              style={{ color: state.armed ? '#00e5a0' : '#7c6cff' }}
            >
              {state.armed ? 'Armed' : 'Standby'}
            </div>
            <div className="text-[10px] text-text-muted mt-0.5">
              {state.armed ? 'Click to disarm' : 'Click to arm'}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="col-span-2 grid grid-cols-3 gap-3">
          <StatCard
            icon={<Activity size={16} />}
            label="Detection FPS"
            value={state.armed ? state.detectorFps.toFixed(0) : '—'}
            unit="fps"
            active={state.armed}
            accent="#7c6cff"
          />
          <StatCard
            icon={<Zap size={16} />}
            label="Detections"
            value={state.armed ? String(state.detectorDetections) : '—'}
            unit="targets"
            active={state.armed}
            accent="#7c6cff"
          />
          <StatCard
            icon={<Clock size={16} />}
            label="Latency"
            value={state.armed ? state.detectorMs.toFixed(1) : '—'}
            unit="ms"
            active={state.armed}
            accent={state.detectorMs < 10 ? '#00e5a0' : state.detectorMs < 20 ? '#f5a623' : '#ff4d6a'}
          />
          <StatCard
            icon={<Crosshair size={16} />}
            label="Aim Strength"
            value={String(activeProfile.aim.strength)}
            unit="%"
            active
            accent="#7c6cff"
          />
          <StatCard
            icon={<Mouse size={16} />}
            label="Humanization"
            value={String(activeProfile.mouse.humanization)}
            unit="%"
            active
            accent="#7c6cff"
          />
          <StatCard
            icon={<Target size={16} />}
            label="Confidence"
            value={(activeProfile.target.confidence * 100).toFixed(0)}
            unit="%"
            active
            accent="#7c6cff"
          />
        </div>
      </div>

      {/* FOV visualizer + profile quick-edit */}
      <div className="grid grid-cols-2 gap-4">
        <Card title="FOV Visualizer" subtitle="Active field-of-view radius">
          <FovVisualizer fov={activeProfile.aim.fov} armed={state.armed} />
        </Card>

        <Card title="Active Profile" subtitle={activeProfile.name}>
          <QuickStat label="Mode" value={activeProfile.aim.mode === 'flick' ? 'Flick' : 'Tracking'} />
          <QuickStat label="Bone priority" value={activeProfile.target.bonePriority} />
          <QuickStat label="Smoothing" value={`${activeProfile.aim.smoothing}%`} />
          <QuickStat label="Prediction" value={`${activeProfile.aim.prediction}%`} />
          <QuickStat label="Mouse jitter" value={`${activeProfile.mouse.jitter}`} />
          <QuickStat label="Sensitivity ×" value={`${activeProfile.mouse.sensitivityMultiplier}×`} />
          <button
            onClick={() => navigate('/aim')}
            className="mt-2 text-xs text-accent hover:text-accent-glow transition-colors"
          >
            Edit settings →
          </button>
        </Card>
      </div>

      {/* Error log */}
      {state.errors.length > 0 && (
        <Card
          title="Detector Errors"
          action={
            <button
              onClick={clearErrors}
              className="text-[10px] text-text-muted hover:text-text-secondary transition-colors"
            >
              Clear
            </button>
          }
        >
          <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto">
            {state.errors.map((err, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-crimson-nova">
                <AlertTriangle size={12} className="flex-shrink-0 mt-0.5" />
                <span className="font-mono break-all">{err}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  unit,
  active,
  accent,
}: {
  icon: React.ReactNode
  label: string
  value: string
  unit: string
  active: boolean
  accent: string
}): JSX.Element {
  return (
    <div
      className="glass rounded-xl p-3.5 flex flex-col gap-2"
      style={active && value !== '—' ? { borderColor: `${accent}30` } : {}}
    >
      <div className="flex items-center gap-1.5" style={{ color: accent }}>
        {icon}
        <span className="text-[10px] font-medium text-text-muted uppercase tracking-wider">
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-2xl font-bold" style={{ color: value === '—' ? '#5a5a80' : '#f0f0ff' }}>
          {value}
        </span>
        {value !== '—' && (
          <span className="text-[10px] text-text-muted">{unit}</span>
        )}
      </div>
    </div>
  )
}

function QuickStat({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div className="flex justify-between items-center py-1.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <span className="text-xs text-text-muted">{label}</span>
      <span className="text-xs font-mono text-text-secondary capitalize">{value}</span>
    </div>
  )
}
