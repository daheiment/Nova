interface Option<T extends string> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string> {
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}

export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>): JSX.Element {
  return (
    <div
      className="flex p-1 rounded-xl gap-1"
      style={{ background: 'rgba(255,255,255,0.04)' }}
    >
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`
              flex-1 py-1.5 px-3 rounded-lg text-xs font-medium
              transition-all duration-150
              ${active
                ? 'text-text-primary'
                : 'text-text-muted hover:text-text-secondary'
              }
            `}
            style={
              active
                ? {
                    background: 'linear-gradient(135deg, #7c6cff22, #5a4de822)',
                    border: '1px solid #7c6cff40',
                    boxShadow: '0 0 12px #7c6cff22',
                  }
                : {}
            }
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
