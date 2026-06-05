import React from 'react'

interface CardProps {
  title?: string
  subtitle?: string
  children: React.ReactNode
  className?: string
  accent?: boolean
  action?: React.ReactNode
}

export default function Card({
  title,
  subtitle,
  children,
  className = '',
  accent = false,
  action,
}: CardProps): JSX.Element {
  return (
    <div
      className={`glass rounded-xl p-5 ${className}`}
      style={accent ? { borderColor: '#7c6cff33', boxShadow: '0 0 24px #7c6cff11' } : {}}
    >
      {(title || action) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && (
              <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
            )}
            {subtitle && (
              <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="ml-4">{action}</div>}
        </div>
      )}
      <div className="flex flex-col gap-5">{children}</div>
    </div>
  )
}

interface SectionProps {
  label: string
  children: React.ReactNode
}

export function Section({ label, children }: SectionProps): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-semibold tracking-widest uppercase text-text-muted">
          {label}
        </span>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.04)' }} />
      </div>
      {children}
    </div>
  )
}
