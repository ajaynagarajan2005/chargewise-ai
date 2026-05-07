import React from 'react'
import { Zap, AlertTriangle, MapPin, TrendingUp } from 'lucide-react'

const ICON_MAP = {
  zap:              Zap,
  'alert-triangle': AlertTriangle,
  'map-pin':        MapPin,
  'trending-up':    TrendingUp,
}

const PRIORITY = {
  high:   { dot: '#ef4444', iconBg: 'rgba(239,68,68,0.12)',   iconBorder: 'rgba(239,68,68,0.25)',   iconColor: '#ef4444', cardBorder: 'rgba(239,68,68,0.18)' },
  medium: { dot: '#f59e0b', iconBg: 'rgba(245,158,11,0.12)',  iconBorder: 'rgba(245,158,11,0.25)',  iconColor: '#f59e0b', cardBorder: 'rgba(245,158,11,0.18)' },
  low:    { dot: 'var(--accent)', iconBg: 'var(--accent-glow)', iconBorder: 'var(--border-card)', iconColor: 'var(--accent)', cardBorder: 'var(--border-card)' },
}

export default function AIRecommendations({ recs }) {
  const items = recs ?? []

  return (
    <div className="glass-card p-4 flex flex-col h-full blur-fade-up" style={{ animationDelay: '0.4s' }}>
      {/* Title */}
      <div className="flex items-center gap-2 mb-4 flex-shrink-0">
        <div className="w-1.5 h-1.5 rounded-full animate-pulse-slow" style={{ background: 'var(--accent)' }} />
        <h3 className="font-display text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          AI Recommendations
        </h3>
      </div>

      <div className="flex flex-col gap-2.5 flex-1 overflow-y-auto pr-0.5">
        {items.map((rec, i) => {
          const Icon = ICON_MAP[rec.icon] ?? Zap
          const s = PRIORITY[rec.priority] ?? PRIORITY.low

          return (
            <div
              key={rec.id}
              className="flex items-start gap-3 p-3 rounded-xl group hover:scale-[1.01] transition-all duration-200 cursor-pointer"
              style={{
                border: `1px solid ${s.cardBorder}`,
                background: 'var(--bg-card)',
                backdropFilter: 'blur(12px)',
              }}
            >
              {/* Icon */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: s.iconBg, border: `1px solid ${s.iconBorder}` }}
              >
                <Icon size={14} style={{ color: s.iconColor }} />
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-1.5 mb-1">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1" style={{ background: s.dot }} />
                  <p className="text-[12px] font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
                    {rec.title}
                  </p>
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {rec.description}
                </p>
              </div>

              {/* Action button */}
              <button
                className="btn-neon text-[10px] px-2.5 py-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
              >
                {rec.action}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
