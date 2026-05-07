import React from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const SLICES = [
  { name: 'Residential',     value: 48, color: '#22c55e' },
  { name: 'Commercial',      value: 27, color: '#3b82f6' },
  { name: 'Public Stations', value: 25, color: '#a855f7' },
]

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { name, color, value } = payload[0].payload
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{name}</p>
      <p className="font-display text-base font-bold" style={{ color }}>{value}%</p>
    </div>
  )
}

export default function LoadDistribution() {
  return (
    <div className="glass-card p-4 flex flex-col h-full blur-fade-up" style={{ animationDelay: '0.5s' }}>
      <h3 className="font-display text-sm font-semibold mb-3 flex-shrink-0" style={{ color: 'var(--text-primary)' }}>
        Load Distribution
      </h3>
      <div className="flex items-center gap-3 flex-1 min-h-0">
        {/* Pie */}
        <div className="w-24 h-24 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={SLICES} cx="50%" cy="50%" innerRadius={28} outerRadius={46}
                paddingAngle={3} dataKey="value" strokeWidth={0}>
                {SLICES.map((s, i) => <Cell key={i} fill={s.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          {SLICES.map(s => (
            <div key={s.name} className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: s.color, boxShadow: `0 0 5px ${s.color}` }}
              />
              <span className="text-[11px] flex-1 truncate" style={{ color: 'var(--text-secondary)' }}>{s.name}</span>
              <span className="text-[11px] font-display font-bold" style={{ color: 'var(--text-primary)' }}>{s.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
