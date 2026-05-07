import React from 'react'
import { ArrowRight } from 'lucide-react'

const LEVEL_STYLE = {
  high:   { bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.28)',  text: '#ef4444' },
  medium: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.28)', text: '#f59e0b' },
  low:    { bg: 'rgba(34,197,94,0.12)',  border: 'rgba(34,197,94,0.28)',  text: '#22c55e' },
}

export default function TopZones({ zones }) {
  const top = (zones ?? []).slice(0, 5)

  return (
    <div className="glass-card p-4 flex flex-col h-full blur-fade-up" style={{ animationDelay: '0.55s' }}>
      <h3 className="font-display text-sm font-semibold mb-3 flex-shrink-0" style={{ color: 'var(--text-primary)' }}>
        Top High Demand Zones
      </h3>
      <div className="flex flex-col gap-2 flex-1 overflow-y-auto">
        {top.map((z, i) => {
          const s = LEVEL_STYLE[z.level] ?? LEVEL_STYLE.low
          return (
            <div
              key={z.zone_id}
              className="flex items-center gap-2.5 py-1.5"
              style={{ borderBottom: '1px solid var(--border-card)' }}
            >
              <span className="font-display text-xs w-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }}>{i + 1}</span>
              <span className="flex-1 text-[12px] truncate" style={{ color: 'var(--text-secondary)' }}>{z.zone_name}</span>
              <span className="text-[11px] font-display font-bold" style={{ color: 'var(--text-primary)' }}>
                {(z.demand * 100).toFixed(0)}%
              </span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full capitalize font-display font-semibold"
                style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.text }}
              >
                {z.level}
              </span>
            </div>
          )
        })}
      </div>
      <button
        className="flex items-center gap-1 text-xs mt-3 flex-shrink-0 hover:opacity-70 transition-opacity"
        style={{ color: 'var(--accent)' }}
      >
        View All Zones <ArrowRight size={11} />
      </button>
    </div>
  )
}
