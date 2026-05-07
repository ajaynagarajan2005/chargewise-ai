import React from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, ReferenceDot
} from 'recharts'
import { Info } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const val = payload[0]?.value
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <p style={{ color: 'var(--text-muted)' }}>{label}</p>
      <p className="font-display text-base font-bold mt-0.5" style={{ color: 'var(--accent)' }}>
        {val?.toFixed(2)} GW
      </p>
      {val >= 2.5 && <p className="text-red-400 text-[10px] mt-0.5">High stress zone</p>}
    </div>
  )
}

export default function DemandForecast({ forecast }) {
  const { theme } = useTheme()
  const dark = theme === 'dark'
  const tickColor = dark ? 'rgba(148,163,184,0.55)' : 'rgba(71,85,105,0.7)'
  const gridColor = dark ? 'rgba(6,182,212,0.07)' : 'rgba(8,145,178,0.09)'
  const data = forecast ?? []
  const peakPoint = data.reduce((a, b) => (b.demand_gw > a.demand_gw ? b : a), data[0] ?? {})

  return (
    <div className="glass-card flex flex-col h-full blur-fade-up" style={{ animationDelay: '0.35s' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border-card)' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full animate-pulse-slow" style={{ background: '#f59e0b' }} />
          <h3 className="font-display text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Demand Forecast (Today)
          </h3>
          <Info size={13} style={{ color: 'var(--text-muted)' }} />
        </div>
        <span className="section-label px-2 py-1 rounded-lg glass-card" style={{ fontSize: '10px' }}>Today</span>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-0 px-2 pt-2 pb-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 14, right: 18, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="demandFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="var(--accent)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.01} />
              </linearGradient>
              <filter id="lineGlow">
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: tickColor, fontSize: 9, fontFamily: 'DM Sans' }}
              axisLine={false} tickLine={false} interval={3}
            />
            <YAxis
              tick={{ fill: tickColor, fontSize: 9, fontFamily: 'DM Sans' }}
              axisLine={false} tickLine={false} domain={[0, 3.5]}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={2.5} stroke="rgba(239,68,68,0.45)" strokeDasharray="4 4"
              label={{ value: 'Threshold', fill: '#ef4444', fontSize: 9, position: 'right' }}
            />
            <Area
              type="monotone" dataKey="demand_gw"
              stroke="var(--accent)" strokeWidth={2}
              fill="url(#demandFill)"
              dot={false}
              activeDot={{ r: 4, fill: 'var(--accent)', stroke: '#fff', strokeWidth: 2 }}
              filter="url(#lineGlow)"
            />
            {peakPoint?.hour !== undefined && (
              <ReferenceDot
                x={peakPoint.label} y={peakPoint.demand_gw}
                r={6} fill="#ef4444" stroke="#fff" strokeWidth={2}
                label={{
                  value: `${peakPoint.demand_gw} GW`,
                  fill: dark ? '#fff' : '#0f172a',
                  fontSize: 10, fontFamily: 'Oxanium', position: 'top', offset: 10,
                }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
