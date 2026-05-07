import React from 'react'
import {
  LayoutDashboard, TrendingUp, CalendarClock, MapPinned,
  Zap, BarChart3, Bell, FileText, Settings, ChevronLeft, PanelLeftClose, PanelLeftOpen
} from 'lucide-react'
import { clsx } from 'clsx'

const NAV = [
  { id: 'overview',    label: 'Overview',               icon: LayoutDashboard },
  { id: 'forecast',   label: 'Demand Forecast',         icon: TrendingUp },
  { id: 'scheduling', label: 'Smart Scheduling',        icon: CalendarClock },
  { id: 'infra',      label: 'Infrastructure Planning', icon: MapPinned },
  { id: 'stations',   label: 'Charging Stations',       icon: Zap },
  { id: 'analytics',  label: 'Analytics',               icon: BarChart3 },
  { id: 'alerts',     label: 'Alerts',                  icon: Bell },
  { id: 'reports',    label: 'Reports',                 icon: FileText },
  { id: 'settings',   label: 'Settings',                icon: Settings },
]

export default function Sidebar({ active, onNav, collapsed, onToggle }) {
  return (
    <aside
      className={clsx(
        'relative flex flex-col h-full transition-all duration-300',
        collapsed ? 'w-[60px]' : 'w-[210px]'
      )}
      style={{
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border-card)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        zIndex: 10,
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div
        className={clsx('flex items-center gap-3 px-4 py-[18px]', collapsed && 'justify-center px-2')}
        style={{ borderBottom: '1px solid var(--border-card)' }}
      >
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 animate-glow-pulse"
          style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-card)' }}
        >
          <Zap size={16} style={{ color: 'var(--accent)' }} />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="font-display text-[13px] font-bold leading-none" style={{ color: 'var(--text-primary)' }}>
              ChargeWise
            </p>
            <p className="font-display text-[10px] tracking-widest uppercase mt-0.5" style={{ color: 'var(--accent)' }}>
              AI
            </p>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNav(id)}
            className={clsx('sidebar-item', active === id && 'active', collapsed && 'justify-center px-0')}
            title={collapsed ? label : undefined}
          >
            <Icon size={16} className="flex-shrink-0" />
            {!collapsed && <span className="truncate text-[13px]">{label}</span>}
            {active === id && !collapsed && (
              <span
                className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ background: 'var(--accent)', boxShadow: '0 0 6px var(--accent)' }}
              />
            )}
          </button>
        ))}
      </nav>

      {/* Live status dot */}
      {!collapsed && (
        <div className="px-4 py-3" style={{ borderTop: '1px solid var(--border-card)' }}>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-slow" />
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>System Operational</span>
          </div>
        </div>
      )}

      {/* User strip */}
      {!collapsed && (
        <div className="px-3 py-3" style={{ borderTop: '1px solid var(--border-card)' }}>
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, var(--accent), #3b82f6)' }}
            >
              BP
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>BESCOM Planner</p>
              <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>bescom.planner@bescom.in</p>
            </div>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-[22px] w-6 h-6 rounded-full flex items-center justify-center transition-colors hover:opacity-80"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', color: 'var(--accent)' }}
      >
        {collapsed
          ? <PanelLeftOpen size={10} />
          : <PanelLeftClose size={10} />
        }
      </button>
    </aside>
  )
}
