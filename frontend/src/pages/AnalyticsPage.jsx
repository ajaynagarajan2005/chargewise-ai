import React from 'react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const ZONE_DATA = [
  { zone: 'Koramangala', demand: 92, stations: 87, growth: 78 },
  { zone: 'Whitefield',  demand: 87, stations: 72, growth: 91 },
  { zone: 'Elec City',   demand: 74, stations: 65, growth: 69 },
  { zone: 'Yelahanka',   demand: 55, stations: 48, growth: 82 },
  { zone: 'Hebbal',      demand: 48, stations: 55, growth: 60 },
  { zone: 'Indiranagar', demand: 63, stations: 70, growth: 55 },
]

const RADAR_DATA = [
  { metric: 'Demand', value: 85 },
  { metric: 'Coverage', value: 78 },
  { metric: 'Reliability', value: 92 },
  { metric: 'Efficiency', value: 70 },
  { metric: 'Growth', value: 88 },
  { metric: 'Satisfaction', value: 74 },
]

const TIP_STYLE = { background: '#0a0f1a', border: '1px solid #06b6d430', borderRadius: 8, fontSize: 11 }

export default function AnalyticsPage({ zones }) {
  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-4">
        {/* Zone Comparison Bar */}
        <div className="glass-card p-5 blur-fade-up">
          <h3 className="font-display text-sm font-semibold text-white mb-4">Zone Performance Comparison</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ZONE_DATA} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(6,182,212,0.07)" vertical={false} />
              <XAxis dataKey="zone" tick={{ fill: 'rgba(148,163,184,0.5)', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(148,163,184,0.5)', fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 10, color: '#94a3b8' }} />
              <Bar dataKey="demand"   name="Demand"   radius={[3,3,0,0]} fill="#ef4444" fillOpacity={0.8} />
              <Bar dataKey="stations" name="Stations" radius={[3,3,0,0]} fill="#06b6d4" fillOpacity={0.8} />
              <Bar dataKey="growth"   name="Growth"   radius={[3,3,0,0]} fill="#22c55e" fillOpacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar */}
        <div className="glass-card p-5 blur-fade-up" style={{ animationDelay: '0.1s' }}>
          <h3 className="font-display text-sm font-semibold text-white mb-4">System Health Radar</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={RADAR_DATA}>
              <PolarGrid stroke="rgba(6,182,212,0.15)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(148,163,184,0.6)', fontSize: 10 }} />
              <Radar dataKey="value" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.15} strokeWidth={2} dot={{ fill: '#06b6d4', r: 3 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-6 gap-3 blur-fade-up" style={{ animationDelay: '0.2s' }}>
        {[
          { label: 'Total kWh Delivered Today', val: '48,200', color: 'text-cyan-400' },
          { label: 'Carbon Offset (kg CO₂)',    val: '32,900', color: 'text-emerald-400' },
          { label: 'Revenue (₹ Lakh)',           val: '₹23.4L', color: 'text-amber-400' },
          { label: 'Avg Session Duration',       val: '47 min', color: 'text-blue-400' },
          { label: 'User Satisfaction',          val: '4.7/5',  color: 'text-purple-400' },
          { label: 'Peak Utilisation',           val: '84%',    color: 'text-red-400' },
        ].map(c => (
          <div key={c.label} className="glass-card p-3">
            <p className="text-[9px] text-slate-500 uppercase tracking-widest leading-tight">{c.label}</p>
            <p className={`font-display text-lg font-bold mt-1 ${c.color}`}>{c.val}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
