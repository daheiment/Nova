interface ToggleProps {
  value: boolean
  onChange: (value: boolean) => void
  size?: 'sm' | 'md'
}

export default function Toggle({ value, onChange, size = 'md' }: ToggleProps): JSX.Element {
  const sm = size === 'sm'
  const trackW = sm ? 'w-8' : 'w-11'
  const trackH = sm ? 'h-4' : 'h-6'
  const thumbSize = sm ? 'w-3 h-3' : 'w-4 h-4'
  const thumbTranslate = sm
    ? (value ? 'translate-x-4' : 'translate-x-0.5')
    : (value ? 'translate-x-5' : 'translate-x-1')

  return (
    <button
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className={`
        relative inline-flex flex-shrink-0 cursor-pointer rounded-full
        transition-all duration-200 focus:outline-none
        ${trackW} ${trackH}
      `}
      style={{
        background: value
          ? 'linear-gradient(90deg, #7c6cff, #9b8eff)'
          : 'rgba(255,255,255,0.08)',
        boxShadow: value ? '0 0 12px #7c6cff44' : 'none',
      }}
    >
      <span
        className={`
          inline-block rounded-full bg-white shadow-sm
          transform transition-transform duration-200
          ${thumbSize} ${thumbTranslate}
          ${sm ? 'my-0.5' : 'my-1'}
        `}
      />
    </button>
  )
}
