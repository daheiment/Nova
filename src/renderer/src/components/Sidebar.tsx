import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Crosshair,
  Mouse,
  Target,
  BookmarkCheck,
  Settings,
  Sparkles,
} from 'lucide-react'

interface NavItem {
  to: string
  icon: React.ElementType
  label: string
  /** If true, renders at the bottom separated from the main nav group. */
  bottom?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/aim', icon: Crosshair, label: 'Aim' },
  { to: '/mouse', icon: Mouse, label: 'Mouse' },
  { to: '/target', icon: Target, label: 'Target' },
  { to: '/profiles', icon: BookmarkCheck, label: 'Profiles' },
]

const BOTTOM_ITEMS: NavItem[] = [
  { to: '/assistant', icon: Sparkles, label: 'Assistant' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar(): JSX.Element {
  return (
    <aside
      className="flex flex-col w-[68px] flex-shrink-0 py-4"
      style={{ borderRight: '1px solid rgba(255,255,255,0.04)' }}
    >
      {/* Main nav */}
      <div className="flex flex-col gap-1 flex-1">
        {NAV_ITEMS.map((item) => (
          <SidebarItem key={item.to} {...item} />
        ))}
      </div>

      {/* Separator */}
      <div className="mx-4 my-2 h-px" style={{ background: 'rgba(255,255,255,0.04)' }} />

      {/* Bottom nav */}
      <div className="flex flex-col gap-1">
        {BOTTOM_ITEMS.map((item) => (
          <SidebarItem key={item.to} {...item} />
        ))}
      </div>
    </aside>
  )
}

function SidebarItem({ to, icon: Icon, label }: NavItem): JSX.Element {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `
        group relative flex flex-col items-center justify-center
        w-full h-14 gap-1.5 transition-all duration-150
        ${isActive
          ? 'text-accent'
          : 'text-text-muted hover:text-text-secondary'
        }
      `}
      title={label}
    >
      {({ isActive }) => (
        <>
          {/* Active indicator bar */}
          {isActive && (
            <span
              className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-8 rounded-r-full"
              style={{ background: 'linear-gradient(180deg, #9b8eff, #7c6cff)' }}
            />
          )}

          {/* Icon container */}
          <span
            className={`
              relative flex items-center justify-center w-10 h-10 rounded-xl
              transition-all duration-150
              ${isActive
                ? 'bg-accent-muted'
                : 'group-hover:bg-white/[0.04]'
              }
            `}
            style={isActive ? { boxShadow: '0 0 12px #7c6cff33' } : {}}
          >
            <Icon size={18} strokeWidth={isActive ? 2 : 1.5} />
          </span>

          {/* Label */}
          <span className="text-[9px] font-medium tracking-wide uppercase">
            {label}
          </span>
        </>
      )}
    </NavLink>
  )
}
