import React, { useEffect, useState } from 'react'
import { Zap, Search, Filter } from 'lucide-react'
import { clsx } from 'clsx'
import { api } from '../lib/api'

function statusColor(s) {
  return s === 'active' ? 'text-emerald-400' : 'text-amber-400'
}
function availPct(s) { return Math.round((s.available_ports / Math.max(1, s.total_ports)) * 100) }

export default function StationsPage() {
  const [stations, setStations] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.stations(200).then(setStations).catch(() => setStations([])).finally(() => setLoading(false))
  }, [])

  const filtered = stations.filter(s =>
    !query || s.station_id.includes(query.toUpperCase()) || s.zone_name?.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Search bar */}
      <div className="flex gap-3 items-center blur-fade-up">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search by ID or zone…"
            className="w-full glass-card pl-8 pr-4 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400/50"
          />
        </div>
        <button className="btn-neon flex items-center gap-2"><Filter size={12} /> Filter</button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3 blur-fade-up" style={{ animationDelay: '0.1s' }}>
        {[
          { label: 'Total Stations', val: stations.length },
          { label: 'Active',         val: stations.filter(s => s.status === 'active').length,       color: 'text-emerald-400' },
          { label: 'Maintenance',    val: stations.filter(s => s.status === 'maintenance').length,  color: 'text-amber-400' },
          { label: 'Available Ports',val: stations.reduce((a,s) => a + s.available_ports, 0),        color: 'text-cyan-400' },
        ].map(c => (
          <div key={c.label} className="glass-card p-3">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">{c.label}</p>
            <p className={clsx('font-display text-xl font-bold mt-1', c.color ?? 'text-white')}>{c.val.toLocaleString()}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card flex-1 overflow-hidden flex flex-col blur-fade-up" style={{ animationDelay: '0.2s' }}>
        <div className="grid grid-cols-7 gap-2 px-4 py-2 border-b border-cyan-500/10 text-[10px] text-slate-500 uppercase tracking-widest">
          {['Station ID','Zone','Ports','Available','Rate (kW)','Utilisation','Status'].map(h => (
            <span key={h}>{h}</span>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-6 h-6 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
            </div>
          ) : filtered.map(s => {
            const pct = availPct(s)
            return (
              <div key={s.station_id} className="grid grid-cols-7 gap-2 px-4 py-2.5 border-b border-cyan-500/05 text-xs hover:bg-white/[0.02] transition-colors">
                <span className="font-display text-cyan-400">{s.station_id}</span>
                <span className="text-slate-300">{s.zone_name}</span>
                <span className="text-slate-400">{s.total_ports}</span>
                <span className={s.available_ports > 0 ? 'text-emerald-400' : 'text-red-400'}>{s.available_ports}</span>
                <span className="text-slate-400">{s.charging_rate_kw}</span>
                <div className="flex items-center gap-1.5">
                  <div className="flex-1 h-1 rounded-full bg-slate-800">
                    <div className="h-1 rounded-full bg-cyan-500 transition-all" style={{ width: `${100 - pct}%` }} />
                  </div>
                  <span className="text-slate-500 text-[9px] w-7">{100 - pct}%</span>
                </div>
                <span className={statusColor(s.status)}>{s.status}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
