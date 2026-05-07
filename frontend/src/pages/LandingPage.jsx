import React, { useEffect, useRef, useState } from 'react'
import {
  Zap, ArrowRight, Activity, MapPin, Brain, Shield,
  TrendingUp, Sun, Moon, ChevronRight, Radio
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

/* ── Animated canvas background ──────────────────────────────────────────── */
function LandingCanvas() {
  const ref = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let raf
    let pts = Array.from({ length: 55 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.8 + 0.4,
    }))

    function resize() {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const dark = theme === 'dark'
    const accent = dark ? '6,182,212' : '8,145,178'

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Grid
      ctx.strokeStyle = dark ? 'rgba(6,182,212,0.05)' : 'rgba(8,145,178,0.06)'
      ctx.lineWidth = 1
      for (let x = 0; x < canvas.width; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke()
      }
      for (let y = 0; y < canvas.height; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke()
      }

      // Glow blob 1
      const t = Date.now() / 7000
      const g1 = ctx.createRadialGradient(
        canvas.width * (0.25 + Math.sin(t) * 0.08),
        canvas.height * (0.35 + Math.cos(t * 0.8) * 0.08),
        0, 300, 300, 450
      )
      g1.addColorStop(0, `rgba(${accent},${dark ? 0.08 : 0.1})`)
      g1.addColorStop(1, 'transparent')
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const g2 = ctx.createRadialGradient(
        canvas.width * (0.78 + Math.sin(t * 0.7) * 0.06),
        canvas.height * (0.65 + Math.cos(t) * 0.07),
        0, 250, 250, 400
      )
      g2.addColorStop(0, `rgba(59,130,246,${dark ? 0.06 : 0.07})`)
      g2.addColorStop(1, 'transparent')
      ctx.fillStyle = g2
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Particles + connections
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${accent},${dark ? 0.45 : 0.5})`
        ctx.fill()
      })
      pts.forEach((a, i) => {
        pts.slice(i + 1).forEach(b => {
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < 130) {
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = `rgba(${accent},${(1 - d / 130) * (dark ? 0.12 : 0.14)})`
            ctx.lineWidth = 0.6
            ctx.stroke()
          }
        })
      })

      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [theme])

  return <canvas ref={ref} className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }} />
}

/* ── Stat badge ──────────────────────────────────────────────────────────── */
function Stat({ value, label, icon: Icon }) {
  return (
    <div className="glass-card px-5 py-4 flex flex-col items-center gap-1 text-center min-w-[120px]">
      <Icon size={16} style={{ color: 'var(--accent)' }} />
      <p className="font-display text-2xl font-bold" style={{ color: 'var(--accent)' }}>{value}</p>
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
    </div>
  )
}

/* ── Feature card ────────────────────────────────────────────────────────── */
function Feature({ icon: Icon, title, desc, delay }) {
  return (
    <div
      className="glass-card p-5 flex flex-col gap-3 blur-fade-up hover:scale-[1.02] transition-transform duration-300"
      style={{ animationDelay: delay }}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-card)' }}>
        <Icon size={18} style={{ color: 'var(--accent)' }} />
      </div>
      <div>
        <p className="font-display text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{title}</p>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{desc}</p>
      </div>
    </div>
  )
}

/* ── Main Landing ────────────────────────────────────────────────────────── */
export default function LandingPage({ onEnter }) {
  const { theme, toggle } = useTheme()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 80)
    return () => clearTimeout(t)
  }, [])

  return (
    <div
      className="fixed inset-0 overflow-y-auto"
      style={{ background: 'var(--bg-page)', color: 'var(--text-primary)', zIndex: 50 }}
    >
      <LandingCanvas />

      {/* Theme toggle + top bar */}
      <div className="relative z-10 flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center animate-glow-pulse"
            style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-card)' }}>
            <Zap size={16} style={{ color: 'var(--accent)' }} />
          </div>
          <span className="font-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>ChargeWise AI</span>
          <span className="text-xs px-2 py-0.5 rounded-full font-display font-semibold"
            style={{ background: 'var(--accent-glow)', color: 'var(--accent)', border: '1px solid var(--border-card)' }}>
            v2.0
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>BESCOM · Bengaluru</span>
          <button
            onClick={toggle}
            className="glass-card w-9 h-9 flex items-center justify-center rounded-xl hover:scale-105 transition-transform"
            title="Toggle theme"
          >
            {theme === 'dark'
              ? <Sun size={15} style={{ color: 'var(--accent)' }} />
              : <Moon size={15} style={{ color: 'var(--accent)' }} />
            }
          </button>
        </div>
      </div>

      {/* Hero */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 pt-16 pb-12">
        {/* Live badge */}
        <div
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-display mb-8 blur-fade-up ${ready ? '' : 'opacity-0'}`}
          style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-card)', color: 'var(--accent)', animationDelay: '0.05s' }}
        >
          <Radio size={11} className="animate-pulse-slow" />
          Live across Bengaluru · 1,248 active stations
        </div>

        {/* Headline */}
        <h1
          className={`font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6 blur-fade-up ${ready ? '' : 'opacity-0'}`}
          style={{ animationDelay: '0.12s' }}
        >
          <span style={{ color: 'var(--text-primary)' }}>AI-Powered</span>
          <br />
          <span style={{ color: 'var(--accent)', textShadow: '0 0 40px var(--accent-glow)' }}>EV Charging</span>
          <br />
          <span style={{ color: 'var(--text-secondary)' }}>Command Center</span>
        </h1>

        <p
          className={`text-base md:text-lg max-w-2xl leading-relaxed mb-10 blur-fade-up ${ready ? '' : 'opacity-0'}`}
          style={{ color: 'var(--text-secondary)', animationDelay: '0.22s' }}
        >
          BESCOM's intelligent platform for real-time EV demand forecasting, smart load
          scheduling, infrastructure planning, and instant charger allocation — built for
          the city of Bengaluru.
        </p>

        {/* CTA */}
        <div
          className={`flex flex-col sm:flex-row items-center gap-4 mb-14 blur-fade-up ${ready ? '' : 'opacity-0'}`}
          style={{ animationDelay: '0.3s' }}
        >
          <button
            onClick={onEnter}
            className="group flex items-center gap-3 px-7 py-3.5 rounded-2xl font-display text-sm font-bold transition-all duration-200 hover:scale-[1.03] active:scale-95"
            style={{
              background: 'var(--accent)',
              color: '#fff',
              boxShadow: '0 0 32px var(--accent-glow), 0 4px 20px rgba(0,0,0,0.15)',
            }}
          >
            Enter Command Center
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </button>
          <button
            className="flex items-center gap-2 px-5 py-3.5 rounded-2xl font-display text-sm font-semibold glass-card hover:scale-[1.02] transition-all"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Activity size={15} style={{ color: 'var(--accent)' }} />
            View Live Demo
          </button>
        </div>

        {/* Stats row */}
        <div
          className={`flex flex-wrap justify-center gap-3 mb-16 blur-fade-up ${ready ? '' : 'opacity-0'}`}
          style={{ animationDelay: '0.38s' }}
        >
          <Stat value="1,248" label="Charging Stations"  icon={Zap} />
          <Stat value="9"     label="City Zones"         icon={MapPin} />
          <Stat value="3,456" label="EVs Charging Now"   icon={Activity} />
          <Stat value="96.2%" label="AI Accuracy"        icon={Brain} />
          <Stat value="2.85GW" label="Peak Demand"       icon={TrendingUp} />
          <Stat value="100%"  label="Uptime SLA"         icon={Shield} />
        </div>

        {/* Feature grid */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl w-full blur-fade-up ${ready ? '' : 'opacity-0'}`}
          style={{ animationDelay: '0.46s' }}
        >
          <Feature
            icon={Brain} delay="0.5s"
            title="LSTM Demand Prediction"
            desc="24-hour ahead load forecasting with 96% accuracy using recurrent neural network models."
          />
          <Feature
            icon={Zap} delay="0.56s"
            title="Smart Load Scheduling"
            desc="Peak-shift optimizer redistributes charging load to valley hours, cutting grid stress by 40%."
          />
          <Feature
            icon={MapPin} delay="0.62s"
            title="Infrastructure Planning"
            desc="K-Means clustering identifies under-served corridors and recommends optimal new sites."
          />
          <Feature
            icon={Activity} delay="0.68s"
            title="Real-Time Allocation"
            desc="AI scores every nearby station on distance, availability and queue to route you to the best charger instantly."
          />
        </div>
      </div>

      {/* Footer strip */}
      <div
        className="relative z-10 flex items-center justify-between px-8 py-4 border-t"
        style={{ borderColor: 'var(--border-card)', background: 'var(--statusbar-bg)', backdropFilter: 'blur(12px)' }}
      >
        <span className="font-display text-xs" style={{ color: 'var(--text-muted)' }}>
          ChargeWise AI © {new Date().getFullYear()} · BESCOM EV Command Center
        </span>
        <button
          onClick={onEnter}
          className="flex items-center gap-1.5 text-xs font-display font-semibold transition-colors hover:opacity-80"
          style={{ color: 'var(--accent)' }}
        >
          Open Dashboard <ChevronRight size={13} />
        </button>
      </div>
    </div>
  )
}
