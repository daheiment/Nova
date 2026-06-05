import { useCallback, useRef } from 'react'

interface SliderProps {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  formatValue?: (value: number) => string
  colorClass?: string
}

export default function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange,
  formatValue,
  colorClass,
}: SliderProps): JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null)

  const percentage = ((value - min) / (max - min)) * 100

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(parseFloat(e.target.value))
    },
    [onChange]
  )

  const displayValue = formatValue ? formatValue(value) : `${value}${unit}`

  // Update the CSS custom property for track fill
  const style = {
    '--range-progress': `${percentage}%`,
  } as React.CSSProperties

  // Tint the thumb/track accent color
  const accentColor = colorClass ?? '#7c6cff'

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-baseline">
        <span className="text-xs font-medium text-text-secondary">{label}</span>
        <span
          className="text-xs font-mono px-2 py-0.5 rounded"
          style={{
            background: `${accentColor}18`,
            color: accentColor,
            border: `1px solid ${accentColor}30`,
          }}
        >
          {displayValue}
        </span>
      </div>
      <input
        ref={inputRef}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        style={style}
        className="w-full h-4 cursor-pointer"
      />
    </div>
  )
}
