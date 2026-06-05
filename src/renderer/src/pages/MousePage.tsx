import { useCallback } from 'react'
import { useNova } from '../store/NovaContext'
import type { MouseConfig } from '../store/config'
import Card, { Section } from '../components/ui/Card'
import Slider from '../components/ui/Slider'
import Toggle from '../components/ui/Toggle'
import CurveVisualizer from '../components/CurveVisualizer'

export default function MousePage(): JSX.Element {
  const { activeProfile, updateProfile } = useNova()
  const { mouse, recoil } = activeProfile

  const updateMouse = useCallback(
    (partial: Partial<MouseConfig>) => {
      updateProfile({ ...activeProfile, mouse: { ...mouse, ...partial } })
    },
    [activeProfile, mouse, updateProfile]
  )

  const updateRecoil = useCallback(
    (partial: Partial<typeof recoil>) => {
      updateProfile({ ...activeProfile, recoil: { ...recoil, ...partial } })
    },
    [activeProfile, recoil, updateProfile]
  )

  return (
    <div className="flex flex-col gap-5 max-w-3xl animate-slide-in">
      <div>
        <h1 className="text-xl font-semibold text-text-primary">Mouse</h1>
        <p className="text-xs text-text-muted mt-0.5">
          Input humanization, movement curves, and recoil control
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Humanization */}
        <Card title="Humanization" subtitle="Make mouse movement feel organic">
          <Section label="Movement">
            <Slider
              label="Humanization amount"
              value={mouse.humanization}
              onChange={(v) => updateMouse({ humanization: v })}
              unit="%"
              formatValue={(v) => {
                if (v === 0) return 'Off (robotic)'
                if (v < 25) return `Subtle (${v}%)`
                if (v < 60) return `Natural (${v}%)`
                return `Heavy (${v}%)`
              }}
            />
            <p className="text-[10px] text-text-muted leading-relaxed">
              Adds micro-variations to cursor path to simulate natural hand movement.
            </p>
          </Section>

          <Section label="Jitter">
            <Slider
              label="Trajectory jitter"
              value={mouse.jitter}
              min={0}
              max={20}
              step={1}
              onChange={(v) => updateMouse({ jitter: v })}
              formatValue={(v) => (v === 0 ? 'None' : `${v}px variance`)}
            />
          </Section>
        </Card>

        {/* Acceleration + sensitivity */}
        <Card title="Sensitivity" subtitle="Input scaling and acceleration curve">
          <Section label="Multiplier">
            <Slider
              label="Sensitivity multiplier"
              value={mouse.sensitivityMultiplier}
              min={0.1}
              max={5.0}
              step={0.05}
              onChange={(v) => updateMouse({ sensitivityMultiplier: v })}
              formatValue={(v) => `${v.toFixed(2)}×`}
            />
          </Section>

          <Section label="Acceleration">
            <Slider
              label="Acceleration bias"
              value={mouse.acceleration}
              min={-50}
              max={50}
              step={1}
              onChange={(v) => updateMouse({ acceleration: v })}
              formatValue={(v) => {
                if (v === 0) return 'Neutral'
                return v > 0 ? `+${v} (positive)` : `${v} (negative)`
              }}
            />
            <p className="text-[10px] text-text-muted leading-relaxed">
              Positive values amplify fast movements. Negative values dampen them.
            </p>
          </Section>
        </Card>
      </div>

      {/* Curve visualizer — full width */}
      <Card title="Acceleration Curve" subtitle="Visual representation of the current curve shape">
        <CurveVisualizer acceleration={mouse.acceleration} humanization={mouse.humanization} />
      </Card>

      {/* Recoil control */}
      <Card
        title="Recoil Control"
        subtitle="Automated downward compensation while firing"
        action={
          <Toggle
            value={recoil.enabled}
            onChange={(v) => updateRecoil({ enabled: v })}
            size="sm"
          />
        }
      >
        <div
          className={`flex flex-col gap-5 transition-opacity duration-200 ${recoil.enabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}
        >
          <Section label="Control">
            <Slider
              label="Recoil strength"
              value={recoil.strength}
              onChange={(v) => updateRecoil({ strength: v })}
              unit="%"
            />
            <Slider
              label="Reset delay"
              value={recoil.resetDelay}
              min={50}
              max={500}
              step={10}
              onChange={(v) => updateRecoil({ resetDelay: v })}
              unit="ms"
              formatValue={(v) => `${v} ms`}
            />
          </Section>
        </div>
      </Card>
    </div>
  )
}
