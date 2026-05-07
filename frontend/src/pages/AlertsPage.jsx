import React, { useState } from 'react'
import { AlertTriangle, Info, CheckCircle2, Zap, X } from 'lucide-react'
import { clsx } from 'clsx'

const INITIAL_ALERTS = [
  { id: 1, type: 'critical', icon: AlertTriangle, title: 'Grid Stress – Koramangala',          msg: 'Demand 0.92 GW exceeds threshold. Activate demand-response protocol.',                          time: '2 min ago',  dismissed: false },
  { id: 2, type: 'critical', icon: AlertTriangle, title: 'Grid Stress – Whitefield',            msg: 'Demand 0.87 GW. Recommend enabling peak pricing.',                                               time: '5 min ago',  dismissed: false },
  { id: 3, type: 'warning',  icon: Zap,           title: 'Station STN-0042 – Low Ports',        msg: 'Only 1 of 8 ports available. Queue building up (6 users).',                                     time: '8 min ago',  dismissed: false },
  { id: 4, type: 'warning',  icon: Zap,           title: 'Maintenance Due – STN-0118',          msg: 'Scheduled maintenance overdue by 3 days. Schedule service.',                                    time: '12 min ago', dismissed: false },
  { id: 5, type: 'info',     icon: Info,          title: 'Valley Charging Window Active',       msg: 'Off-peak tariff ₹3.20/kWh active. 4,200 users notified.',                                      time: '22 min ago', dismissed: false },
  { id: 6, type: 'success',  icon: CheckCircle2,  title: 'Load Balancing Successful',           msg: '1.1 GW shifted from peak to off-peak. Grid stress normalised in Hebbal.',                      time: '35 min ago', dismissed: false },
  { id: 7, type: 'info',     icon: Info,          title: '8 New Sites Approved',                msg: 'Infrastructure planning approved 8 new charging sites in Sarjapur Road corridor.',             time: '1 hr ago',   dismissed: false },
  { id: 8, type: 'success',  icon: CheckCircle2,  title: 'LSTM Model Retrained',                msg: 'Demand prediction model updated with latest 7 days of data. Accuracy: 96.2%.',                 time: '2 hr ago',   dismissed: false },
]

const TYPE_STYLE = {
  critical: { border: 'border-red-500/30',     bg: 'bg-red-500/10',     text: 'text-red-400',     dot: 'bg-red-400' },
  warning:  { border: 'border-amber-500/30',   bg: 'bg-amber-500/10',   text: 'text-amber-400',   dot: 'bg-amber-400' },
  info:     { border: 'border-cyan-500/30',    bg: 'bg-cyan-500/10',    text: 'text-cyan-400',    dot: 'bg-cyan-400' },
  success:  { border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400' },
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(INITIAL_ALERTS)
  const dismiss = (id) => setAlerts(a => a.map(x => x.id === id ? { ...x, dismissed: true } : x))

  const active = alerts.filter(a => !a.dismissed)

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-3 blur-fade-up">
        {[
          { label: 'Critical', count: active.filter(a => a.type === 'critical').length, color: 'text-red-400' },
          { label: 'Warning',  count: active.filter(a => a.type === 'warning').length,  color: 'text-amber-400' },
          { label: 'Info',     count: active.filter(a => a.type === 'info').length,     color: 'text-cyan-400' },
          { label: 'Success',  count: active.filter(a => a.type === 'success').length,  color: 'text-emerald-400' },
        ].map(c => (
          <div key={c.label} className="glass-card p-4">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">{c.label}</p>
            <p className={`font-display text-3xl font-bold mt-1 ${c.color}`}>{c.count}</p>
          </div>
        ))}
      </div>

      {/* Alert list */}
      <div className="flex flex-col gap-2">
        {active.map((a, i) => {
          const s = TYPE_STYLE[a.type]
          const Icon = a.icon
          return (
            <div key={a.id} className={clsx('flex items-start gap-3 p-4 rounded-xl border backdrop-blur-xl blur-fade-up', s.border, s.bg)} style={{ animationDelay: `${i * 0.05}s` }}>
              <div className={clsx('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', s.bg, 'border', s.border)}>
                <Icon size={15} className={s.text} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <div className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', s.dot, a.type === 'critical' && 'animate-pulse')} />
                  <p className="text-xs font-semibold text-white">{a.title}</p>
                  <span className="text-[10px] text-slate-600 ml-auto flex-shrink-0">{a.time}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{a.msg}</p>
              </div>
              <button onClick={() => dismiss(a.id)} className="text-slate-600 hover:text-slate-400 transition-colors flex-shrink-0">
                <X size={13} />
              </button>
            </div>
          )
        })}
        {active.length === 0 && (
          <div className="text-center py-16">
            <CheckCircle2 size={32} className="text-emerald-400 mx-auto mb-2" />
            <p className="text-sm text-slate-500">All alerts resolved</p>
          </div>
        )}
      </div>
    </div>
  )
}
