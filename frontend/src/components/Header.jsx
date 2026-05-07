import React, { useState, useEffect } from 'react'
import { MapPin, Calendar, Clock, Wifi, WifiOff, Sun, Moon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

function Chip({ children, icon: Icon }) {
  return (
    <div
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-card)',
        color: 'var(--text-secondary)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {Icon && <Icon size={11} style={{ color: 'var(--accent)' }} />}
      {children}
    </div>
  )
}

export default function Header({ wsConnected }) {
  const [time, setTime] = useState(new Date())
  const { theme, toggle } = useTheme()

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const fmtTime = (d) => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const fmtDate = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <header
      className="flex items-center justify-between px-6 py-3.5 flex-shrink-0"
      style={{
        borderBottom: '1px solid var(--border-card)',
        background: 'var(--bg-card)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        zIndex: 10,
      }}
    >
      {/* Greeting */}
      <div className="blur-fade-up" style={{ animationDelay: '0.1s' }}>
        <h1 className="font-display text-[17px] font-semibold leading-tight" style={{ color: 'var(--text-primary)' }}>
          Welcome, <span className="neon-text">BESCOM Planner</span>
        </h1>
        <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
          Here's what's happening with EV charging in Bengaluru today.
        </p>
      </div>

      {/* Right chips */}
      <div className="flex items-center gap-2">
        {/* WS */}
        <div
          className="flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-xl"
          style={{
            background: wsConnected ? 'rgba(34,197,94,0.1)' : 'var(--bg-card)',
            border: `1px solid ${wsConnected ? 'rgba(34,197,94,0.3)' : 'var(--border-card)'}`,
            color: wsConnected ? '#22c55e' : 'var(--text-muted)',
          }}
        >
          {wsConnected ? <Wifi size={11} /> : <WifiOff size={11} />}
          <span>{wsConnected ? 'Live' : 'Simulated'}</span>
        </div>

        <Chip icon={MapPin}>
          <span className="font-display font-semibold text-[11px]" style={{ color: 'var(--text-primary)' }}>Bengaluru</span>
          <svg width="9" height="9" viewBox="0 0 10 10" fill="none" style={{ color: 'var(--text-muted)' }}>
            <path d="M2.5 4L5 6.5L7.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </Chip>

        <Chip icon={Calendar}>
          <span className="text-[11px]">{fmtDate(time)}</span>
        </Chip>

        <Chip icon={Clock}>
          <span className="font-display tabular-nums text-[11px]" style={{ color: 'var(--accent)' }}>{fmtTime(time)}</span>
        </Chip>

        {/* Theme toggle */}
        <button
          onClick={toggle}
          className="w-8 h-8 rounded-xl flex items-center justify-center transition-all hover:scale-105 hover:opacity-80"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark'
            ? <Sun size={14} style={{ color: 'var(--accent)' }} />
            : <Moon size={14} style={{ color: 'var(--accent)' }} />
          }
        </button>
      </div>
    </header>
  )
}
