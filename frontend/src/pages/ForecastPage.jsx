import React from 'react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'

function Tip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <p className="text-slate-400">{label}</p>
      <p className="font-display text-cyan-400 text-base font-bold">{payload[0]?.value?.toFixed(3)} GW</p>
    </div>
  )
}

const TARIFF = [4.0,3.5,3.2,3.0,3.2,4.0,5.5,6.5,7.0,7.2,7.5,7.2,7.0,6.8,6.5,7.0,7.8,8.5,9.0,9.5,9.0,8.0,6.5,5.0]

export default function ForecastPage({ forecast }) {
  const tariffData = TARIFF.map((t, h) => ({ hour: `${String(h).padStart(2,'0')}:00`, tariff: t }))

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      <div className="glass-card p-5 blur-fade-up" style={{ minHeight: 280 }}>
        <h3 className="font-display text-sm font-semibold text-white mb-4">24-Hour Demand Forecast (GW)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={forecast ?? []} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(6,182,212,0.07)" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: 'rgba(148,163,184,0.5)', fontSize: 9 }} axisLine={false} tickLine={false} interval={3} />
            <YAxis tick={{ fill: 'rgba(148,163,184,0.5)', fontSize: 9 }} axisLine={false} tickLine={false} domain={[0, 3.5]} />
            <Tooltip content={<Tip />} />
            <ReferenceLine y={2.5} stroke="#ef444460" strokeDasharray="4 4" />
            <Area type="monotone" dataKey="demand_gw" stroke="#06b6d4" strokeWidth={2} fill="url(#fg)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-card p-5 blur-fade-up" style={{ animationDelay: '0.2s', minHeight: 260 }}>
        <h3 className="font-display text-sm font-semibold text-white mb-4">Dynamic Tariff (₹/kWh)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={tariffData} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(6,182,212,0.07)" vertical={false} />
            <XAxis dataKey="hour" tick={{ fill: 'rgba(148,163,184,0.5)', fontSize: 9 }} axisLine={false} tickLine={false} interval={3} />
            <YAxis tick={{ fill: 'rgba(148,163,184,0.5)', fontSize: 9 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => [`₹${v}/kWh`, 'Tariff']} contentStyle={{ background: '#0a0f1a', border: '1px solid #06b6d430', borderRadius: 8, fontSize: 11 }} />
            <Bar dataKey="tariff" radius={[3,3,0,0]}
              fill="url(#tariffBar)"
            />
            <defs>
              <linearGradient id="tariffBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#ef4444" stopOpacity={0.6} />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-3 blur-fade-up" style={{ animationDelay: '0.3s' }}>
        {[
          { label: 'Peak Demand', value: '2.85 GW', sub: '7 PM – 9 PM', color: 'text-red-400' },
          { label: 'Valley Demand', value: '0.30 GW', sub: '3 AM – 4 AM', color: 'text-emerald-400' },
          { label: 'Avg Daily Load', value: '1.62 GW', sub: '24h average', color: 'text-cyan-400' },
        ].map(c => (
          <div key={c.label} className="glass-card p-4">
            <p className="text-xs text-slate-500 uppercase tracking-widest">{c.label}</p>
            <p className={`font-display text-2xl font-bold mt-1 ${c.color}`}>{c.value}</p>
            <p className="text-xs text-slate-500 mt-1">{c.sub}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
