import React from 'react'
import { Zap, Car, Activity, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react'

const COLOR = {
  cyan:    { text: '#06b6d4', bg: 'rgba(6,182,212,0.12)',    border: 'rgba(6,182,212,0.25)' },
  emerald: { text: '#22c55e', bg: 'rgba(34,197,94,0.12)',    border: 'rgba(34,197,94,0.25)' },
  amber:   { text: '#f59e0b', bg: 'rgba(245,158,11,0.12)',   border: 'rgba(245,158,11,0.25)' },
  red:     { text: '#ef4444', bg: 'rgba(239,68,68,0.12)',    border: 'rgba(239,68,68,0.25)' },
}

function KPICard({ icon: Icon, label, value, sub, trend, trendDir, color, delay, badge }) {
  const c = COLOR[color] ?? COLOR.cyan

  return (
    <div
      className="glass-card p-5 flex flex-col gap-3 hover:scale-[1.015] transition-transform duration-200 blur-fade-up"
      style={{ animationDelay: delay }}
    >
      {/* Top row: icon + badge/trend */}
      <div className="flex items-start justify-between">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: c.bg, border: `1px solid ${c.border}` }}
        >
          <Icon size={18} style={{ color: c.text }} />
        </div>

        {badge && (
          <span
            className="text-[11px] px-2.5 py-1 rounded-full font-display font-semibold"
            style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}
          >
            {badge}
          </span>
        )}
        {trend && !badge && (
          <span
            className="text-[11px] flex items-center gap-1"
            style={{ color: trendDir === 'up' ? '#22c55e' : '#ef4444' }}
          >
            {trendDir === 'up' ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {trend}
          </span>
        )}
      </div>

      {/* Label + Value */}
      <div>
        <p className="section-label mb-2">{label}</p>
        <p className="font-display text-[26px] font-bold leading-none" style={{ color: c.text }}>
          {value}
        </p>
        {sub && (
          <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-muted)' }}>{sub}</p>
        )}
      </div>

      {/* Bottom accent bar */}
      <div
        className="h-px w-full rounded-full opacity-50"
        style={{ background: `linear-gradient(90deg, transparent, ${c.text}, transparent)` }}
      />
    </div>
  )
}

export default function KPICards({ kpis, wsData }) {
  const evsNow   = wsData?.evs_charging_now ?? kpis?.evs_charging_now ?? 3456
  const stress   = wsData?.grid_stress      ?? kpis?.grid_stress      ?? 'High'

  const stressColor = stress === 'High' ? 'red' : stress === 'Medium' ? 'amber' : 'emerald'

  return (
    <div className="grid grid-cols-4 gap-4">
      <KPICard
        icon={Zap}           color="cyan"
        label="Total Charging Stations"
        value={(kpis?.total_stations ?? 1248).toLocaleString()}
        sub="Across Bengaluru"
        delay="0.15s"
      />
      <KPICard
        icon={Car}           color="emerald"
        label="EVs Charging Now"
        value={evsNow.toLocaleString()}
        trend="+12% vs yesterday" trendDir="up"
        delay="0.22s"
      />
      <KPICard
        icon={Activity}      color="amber"
        label="Predicted Peak Demand"
        value={`${kpis?.predicted_peak_gw ?? 2.85} GW`}
        sub={kpis?.peak_window ?? '7 PM – 9 PM'}
        delay="0.29s"
      />
      <KPICard
        icon={AlertTriangle} color={stressColor}
        label="Grid Stress Risk"
        value={stress}
        sub="in several zones"
        badge={stress}
        delay="0.36s"
      />
    </div>
  )
}
