import { ChevronDown } from 'lucide-react'

interface Option<T extends string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  label?: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}

export default function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: SelectProps<T>): JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <span className="text-xs font-medium text-text-secondary">{label}</span>}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className="
            w-full appearance-none pl-3 pr-8 py-2.5 rounded-lg text-xs
            text-text-primary font-medium cursor-pointer
            focus:outline-none focus:ring-1 focus:ring-accent/40
            transition-all duration-150
          "
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} style={{ background: '#141422' }}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={13}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
        />
      </div>
    </div>
  )
}
