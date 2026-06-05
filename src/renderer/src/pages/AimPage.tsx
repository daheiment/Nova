import { useCallback } from 'react'
import { useNova } from '../store/NovaContext'
import type { AimConfig } from '../store/config'
import Card, { Section } from '../components/ui/Card'
import Slider from '../components/ui/Slider'
import Toggle from '../components/ui/Toggle'
import SegmentedControl from '../components/ui/SegmentedControl'
import FovVisualizer from '../components/FovVisualizer'

const MODE_OPTIONS = [
  { value: 'tracking' as const, label: 'Tracking' },
  { value: 'flick' as const, label: 'Flick' },
]

export default function AimPage(): JSX.Element {
  const { activeProfile, updateProfile, state } = useNova()
  const { aim } = activeProfile

  const update = useCallback(
    (partial: Partial<AimConfig>) => {
      updateProfile({ ...activeProfile, aim: { ...aim, ...partial } })
    },
    [activeProfile, aim, updateProfile]
  )

  return (
    <div className="flex flex-col gap-5 max-w-3xl animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Aim</h1>
          <p className="text-xs text-text-muted mt-0.5">Aim assist behavior and response curves</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-text-muted">Aim assist enabled</span>
          <Toggle
            value={aim.enabled}
            onChange={(v) => update({ enabled: v })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Mode + core settings */}
        <Card title="Mode" subtitle="Choose between smooth tracking or instant flick">
          <SegmentedControl
            options={MODE_OPTIONS}
            value={aim.mode}
            onChange={(v) => update({ mode: v })}
          />

          <Section label="Response">
            <Slider
              label="Strength"
              value={aim.strength}
              onChange={(v) => update({ strength: v })}
              unit="%"
            />
            <Slider
              label="Smoothing"
              value={aim.smoothing}
              onChange={(v) => update({ smoothing: v })}
              unit="%"
              formatValue={(v) => {
                if (v < 20) return `Raw (${v}%)`
                if (v < 50) return `Light (${v}%)`
                if (v < 75) return `Medium (${v}%)`
                return `Heavy (${v}%)`
              }}
            />
          </Section>
        </Card>

        {/* Advanced */}
        <Card title="Advanced" subtitle="Fine-tune aim assist behavior">
          <Section label="Prediction">
            <Slider
              label="Look-ahead"
              value={aim.prediction}
              onChange={(v) => update({ prediction: v })}
              unit="%"
              formatValue={(v) => `${v}% (${(v * 0.8).toFixed(0)} ms)`}
            />
            <p className="text-[10px] text-text-muted leading-relaxed">
              Higher prediction makes the assist lead fast-moving targets. Useful for flick mode.
            </p>
          </Section>

          <Section label="Snap">
            <Slider
              label="Snap strength"
              value={aim.snapStrength}
              onChange={(v) => update({ snapStrength: v })}
              unit="%"
              formatValue={(v) => {
                if (v === 0) return 'Off'
                if (v < 30) return `Soft (${v}%)`
                if (v < 70) return `Medium (${v}%)`
                return `Hard (${v}%)`
              }}
            />
            <p className="text-[10px] text-text-muted leading-relaxed">
              How strongly the cursor snaps to a target that enters the FOV.
            </p>
          </Section>
        </Card>
      </div>

      {/* FOV card — full width */}
      <Card
        title="Field of View"
        subtitle="Radius around the crosshair where aim assist is active"
      >
        <div className="grid grid-cols-2 gap-6 items-center">
          <Slider
            label="FOV Radius"
            value={aim.fov}
            min={10}
            max={500}
            step={5}
            onChange={(v) => update({ fov: v })}
            unit="px"
          />
          <FovVisualizer fov={aim.fov} armed={state.armed} />
        </div>
      </Card>

      {/* Mode description */}
      <div
        className="rounded-xl p-4 text-xs leading-relaxed text-text-muted"
        style={{ background: 'rgba(124,108,255,0.06)', border: '1px solid rgba(124,108,255,0.12)' }}
      >
        {aim.mode === 'flick' ? (
          <>
            <span className="text-accent font-semibold">Flick mode</span> — Instant large cursor
            movements toward the target. Best for high-sensitivity testing where quick reactions are
            simulated. Combine with high snap strength and low smoothing for a sharp feel.
          </>
        ) : (
          <>
            <span className="text-accent font-semibold">Tracking mode</span> — Continuously pulls
            the cursor toward the target with configurable resistance. Smoothing controls how
            organic the movement feels. Combine with prediction for testing moving targets.
          </>
        )}
      </div>
    </div>
  )
}
