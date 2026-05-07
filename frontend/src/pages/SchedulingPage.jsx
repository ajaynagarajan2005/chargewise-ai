import React, { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { CalendarClock, IndianRupee, Zap } from 'lucide-react'
import { api } from '../lib/api'

const TARIFF = [4.0,3.5,3.2,3.0,3.2,4.0,5.5,6.5,7.0,7.2,7.5,7.2,7.0,6.8,6.5,7.0,7.8,8.5,9.0,9.5,9.0,8.0,6.5,5.0]

export default function SchedulingPage() {
  const [kwh,      setKwh]      = useState(30)
  const [deadline, setDeadline] = useState(8)
  const [schedule, setSchedule] = useState(null)
  const [loading,  setLoading]  = useState(false)

  async function compute() {
    setLoading(true)
    try {
      const data = await api.schedule(kwh, deadline)
      setSchedule(data)
    } catch {
      // mock
      const slots = []
      let rem = kwh
      const valley = [0,1,2,3,4,5,6]
      for (const h of valley) {
        if (h >= deadline || rem <= 0) break
        const can = Math.min(rem, 11)
        slots.push({ hour: h, label: `${String(h).padStart(2,'0')}:00`, kwh: +can.toFixed(2), tariff: TARIFF[h] })
        rem -= can
      }
      const cost = slots.reduce((a, s) => a + s.kwh * s.tariff, 0)
      setSchedule({ schedule: slots, total_cost_inr: +cost.toFixed(2), savings_inr: +(kwh * 2.5).toFixed(2), peak_load_shifted_gw: +(kwh * 0.001).toFixed(4) })
    }
    setLoading(false)
  }

  const chartData = TARIFF.map((t, h) => ({
    hour: `${String(h).padStart(2,'0')}:00`, tariff: t,
    scheduled: schedule?.schedule?.find(s => s.hour === h)?.kwh ?? 0,
  }))

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      <div className="grid grid-cols-3 gap-4">
        {/* Controls */}
        <div className="glass-card p-5 flex flex-col gap-4 blur-fade-up">
          <h3 className="font-display text-sm font-semibold text-white flex items-center gap-2"><CalendarClock size={15} className="text-cyan-400" /> Charging Scheduler</h3>

          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-widest mb-2 block">Energy Needed: <span className="text-cyan-400 font-display">{kwh} kWh</span></label>
            <input type="range" min={5} max={100} value={kwh} onChange={e => setKwh(+e.target.value)} className="w-full accent-cyan-400 h-1" />
          </div>

          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-widest mb-2 block">Must be charged by: <span className="text-cyan-400 font-display">{String(deadline).padStart(2,'0')}:00</span></label>
            <input type="range" min={1} max={23} value={deadline} onChange={e => setDeadline(+e.target.value)} className="w-full accent-cyan-400 h-1" />
          </div>

          <button onClick={compute} disabled={loading} className="btn-neon flex items-center justify-center gap-2">
            {loading ? <div className="w-4 h-4 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" /> : <Zap size={13} />}
            Compute Optimal Schedule
          </button>

          {schedule && (
            <div className="space-y-2 pt-2 border-t border-cyan-500/10">
              {[
                { icon: IndianRupee, label: 'Estimated Cost', val: `₹${schedule.total_cost_inr}`, color: 'text-cyan-400' },
                { icon: IndianRupee, label: 'Savings vs Peak', val: `₹${schedule.savings_inr}`, color: 'text-emerald-400' },
                { icon: Zap, label: 'Grid Load Shifted', val: `${schedule.peak_load_shifted_gw} GW`, color: 'text-purple-400' },
              ].map(({ icon: Ico, label, val, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <Ico size={13} className={color} />
                  <span className="text-xs text-slate-400 flex-1">{label}</span>
                  <span className={`font-display text-sm font-bold ${color}`}>{val}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="col-span-2 glass-card p-5 blur-fade-up" style={{ animationDelay: '0.15s' }}>
          <h3 className="font-display text-sm font-semibold text-white mb-4">Tariff & Scheduled Load by Hour</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(6,182,212,0.07)" vertical={false} />
              <XAxis dataKey="hour" tick={{ fill: 'rgba(148,163,184,0.5)', fontSize: 9 }} axisLine={false} tickLine={false} interval={3} />
              <YAxis yAxisId="tariff" tick={{ fill: 'rgba(148,163,184,0.5)', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="kwh" orientation="right" tick={{ fill: 'rgba(148,163,184,0.5)', fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0a0f1a', border: '1px solid #06b6d430', borderRadius: 8, fontSize: 11 }} />
              <Bar yAxisId="tariff" dataKey="tariff" name="₹/kWh" radius={[3,3,0,0]} fill="#f59e0b60" />
              <Bar yAxisId="kwh"    dataKey="scheduled" name="Scheduled kWh" radius={[3,3,0,0]} fill="#06b6d4" />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-[10px] text-slate-500 mt-2 text-center">Orange = tariff · Cyan = scheduled charging · Off-peak slots minimise cost</p>
        </div>
      </div>

      {/* Schedule table */}
      {schedule?.schedule?.length > 0 && (
        <div className="glass-card blur-fade-up" style={{ animationDelay: '0.2s' }}>
          <div className="px-4 py-3 border-b border-cyan-500/10">
            <h3 className="font-display text-sm font-semibold text-white">Optimised Charging Windows</h3>
          </div>
          <div className="grid grid-cols-4 gap-0">
            {['Hour','Energy (kWh)','Tariff (₹/kWh)','Cost (₹)'].map(h => (
              <div key={h} className="px-4 py-2 text-[10px] text-slate-500 uppercase tracking-widest border-b border-cyan-500/10">{h}</div>
            ))}
            {schedule.schedule.map(s => (
              <React.Fragment key={s.hour}>
                <div className="px-4 py-2.5 text-xs font-display text-cyan-400 border-b border-cyan-500/05">{s.label}</div>
                <div className="px-4 py-2.5 text-xs text-slate-300 border-b border-cyan-500/05">{s.kwh}</div>
                <div className="px-4 py-2.5 text-xs text-emerald-400 border-b border-cyan-500/05">₹{s.tariff}</div>
                <div className="px-4 py-2.5 text-xs text-white font-semibold border-b border-cyan-500/05">₹{(s.kwh * s.tariff).toFixed(2)}</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
