import { useCallback } from 'react'
import { useNova } from '../store/NovaContext'
import type { TargetConfig } from '../store/config'
import Card, { Section } from '../components/ui/Card'
import Slider from '../components/ui/Slider'
import Toggle from '../components/ui/Toggle'
import Select from '../components/ui/Select'

const BONE_OPTIONS = [
  { value: 'head' as const, label: 'Head' },
  { value: 'neck' as const, label: 'Neck' },
  { value: 'chest' as const, label: 'Chest' },
  { value: 'auto' as const, label: 'Auto (closest)' },
]

const COLOR_OPTIONS = [
  { value: 'none' as const, label: 'None (all targets)' },
  { value: 'red' as const, label: 'Red team' },
  { value: 'green' as const, label: 'Green team' },
  { value: 'blue' as const, label: 'Blue team' },
  { value: 'custom' as const, label: 'Custom' },
]

const BACKEND_OPTIONS = [
  { value: 'onnx' as const, label: 'ONNX Runtime' },
  { value: 'tensorrt' as const, label: 'TensorRT' },
]

export default function TargetPage(): JSX.Element {
  const { activeProfile, updateProfile, state } = useNova()
  const { target } = activeProfile

  const update = useCallback(
    (partial: Partial<TargetConfig>) => {
      updateProfile({ ...activeProfile, target: { ...target, ...partial } })
    },
    [activeProfile, target, updateProfile]
  )

  const updateModel = useCallback(
    (partial: Partial<typeof state.config.model>) => {
      window.nova.set('model', { ...state.config.model, ...partial })
    },
    [state.config.model]
  )

  return (
    <div className="flex flex-col gap-5 max-w-3xl animate-slide-in">
      <div>
        <h1 className="text-xl font-semibold text-text-primary">Target</h1>
        <p className="text-xs text-text-muted mt-0.5">
          Detection targeting and model configuration
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Target selection */}
        <Card title="Target Settings" subtitle="What the detector aims at">
          <Section label="Bone Priority">
            <Select
              label="Aim bone"
              value={target.bonePriority}
              options={BONE_OPTIONS}
              onChange={(v) => update({ bonePriority: v })}
            />
            <p className="text-[10px] text-text-muted leading-relaxed">
              Auto targets the bone closest to the current cursor position.
            </p>
          </Section>

          <Section label="Multi-Target">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-text-secondary">Enable multi-target</div>
                <div className="text-[10px] text-text-muted mt-0.5">
                  Track multiple detected entities simultaneously
                </div>
              </div>
              <Toggle
                value={target.multiTarget}
                onChange={(v) => update({ multiTarget: v })}
                size="sm"
              />
            </div>
          </Section>
        </Card>

        {/* Confidence + color filter */}
        <Card title="Detection Filter" subtitle="Tune what gets detected">
          <Section label="Confidence">
            <Slider
              label="Minimum confidence"
              value={target.confidence}
              min={0.1}
              max={0.99}
              step={0.01}
              onChange={(v) => update({ confidence: Math.round(v * 100) / 100 })}
              formatValue={(v) => `${(v * 100).toFixed(0)}%`}
            />
            <p className="text-[10px] text-text-muted leading-relaxed">
              Lower values catch more targets but increase false positives.
            </p>
          </Section>

          <Section label="Color Filter">
            <Select
              label="Team color filter"
              value={target.colorFilter}
              options={COLOR_OPTIONS}
              onChange={(v) => update({ colorFilter: v })}
            />
          </Section>
        </Card>
      </div>

      {/* Model configuration — full width */}
      <Card title="Model Configuration" subtitle="Neural vision backend and inference settings">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-5">
            <Section label="Backend">
              <Select
                label="Inference backend"
                value={state.config.model.backend}
                options={BACKEND_OPTIONS}
                onChange={(v) => updateModel({ backend: v })}
              />
              <p className="text-[10px] text-text-muted leading-relaxed">
                TensorRT is faster but requires an NVIDIA GPU with TRT installed.
              </p>
            </Section>

            <Section label="Model Path">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={state.config.model.path}
                  onChange={(e) => updateModel({ path: e.target.value })}
                  placeholder="Path to .onnx model file…"
                  className="flex-1 px-3 py-2.5 rounded-lg text-xs text-text-secondary font-mono
                    focus:outline-none focus:ring-1 focus:ring-accent/40 transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                />
              </div>
            </Section>
          </div>

          <div className="flex flex-col gap-5">
            <Section label="Inference">
              <Slider
                label="NMS threshold"
                value={state.config.model.nmsThreshold}
                min={0.1}
                max={0.9}
                step={0.01}
                onChange={(v) => updateModel({ nmsThreshold: Math.round(v * 100) / 100 })}
                formatValue={(v) => v.toFixed(2)}
              />
              <p className="text-[10px] text-text-muted leading-relaxed">
                Non-maximum suppression threshold. Lower = more detections, higher = less overlap.
              </p>
            </Section>
          </div>
        </div>
      </Card>
    </div>
  )
}
