import React, { useState, useEffect, useRef } from 'react'
import { Search, Zap, MapPin, Clock, CheckCircle2, ChevronDown, Navigation } from 'lucide-react'
import { clsx } from 'clsx'
import { api, MOCK } from '../lib/api'

// ── Map ──────────────────────────────────────────────────────────────────── //
const BBOX = { minLat: 12.83, maxLat: 13.12, minLng: 77.48, maxLng: 77.78 }
function toXY(lat, lng, W, H) {
  return {
    x: ((lng - BBOX.minLng) / (BBOX.maxLng - BBOX.minLng)) * W,
    y: ((BBOX.maxLat - lat) / (BBOX.maxLat - BBOX.minLat)) * H,
  }
}

function AllocatorMap({ stations, userLat, userLng, bestId }) {
  const canvasRef = useRef(null)
  const animRef   = useRef(null)
  const tick      = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.clientWidth, H = canvas.clientHeight
    canvas.width = W; canvas.height = H

    function draw() {
      tick.current++
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = 'rgba(0,8,16,0.95)'
      ctx.fillRect(0, 0, W, H)

      // Grid
      ctx.strokeStyle = 'rgba(6,182,212,0.06)'; ctx.lineWidth = 1
      for (let x = 0; x < W; x += 25) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke() }
      for (let y = 0; y < H; y += 25) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke() }

      // Stations
      stations.forEach(s => {
        const { x, y } = toXY(s.lat, s.lng, W, H)
        const isBest = s.station_id === bestId
        const avail = s.available_ports / Math.max(1, s.total_ports)
        const color = avail > 0.5 ? '#22c55e' : avail > 0 ? '#eab308' : '#ef4444'

        if (isBest) {
          // Pulsing ring
          const phase = (tick.current * 0.02) % 1
          ctx.strokeStyle = '#06b6d480'; ctx.lineWidth = 1.5
          ctx.globalAlpha = 1 - phase
          ctx.beginPath(); ctx.arc(x, y, 8 + 20 * phase, 0, Math.PI * 2); ctx.stroke()
          ctx.globalAlpha = 1
        }

        ctx.beginPath(); ctx.arc(x, y, isBest ? 7 : 4, 0, Math.PI * 2)
        ctx.fillStyle = isBest ? '#06b6d4' : color
        ctx.fill()
        if (isBest) {
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke()
          // Draw line to user
          if (userLat && userLng) {
            const u = toXY(userLat, userLng, W, H)
            ctx.setLineDash([4, 4])
            ctx.strokeStyle = '#06b6d460'; ctx.lineWidth = 1
            ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(x, y); ctx.stroke()
            ctx.setLineDash([])
          }
        }
      })

      // User
      if (userLat && userLng) {
        const { x, y } = toXY(userLat, userLng, W, H)
        const pulse = 1 + 0.15 * Math.sin(tick.current * 0.08)
        ctx.beginPath(); ctx.arc(x, y, 8 * pulse, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(168,85,247,0.3)'; ctx.fill()
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2)
        ctx.fillStyle = '#a855f7'; ctx.fill()
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke()
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '8px DM Sans'; ctx.textAlign = 'center'
        ctx.fillText('You', x, y - 10)
      }

      animRef.current = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(animRef.current)
  }, [stations, userLat, userLng, bestId])

  return <canvas ref={canvasRef} className="w-full h-full rounded-xl" style={{ display: 'block' }} />
}

// ── Main Component ────────────────────────────────────────────────────────── //
export default function ChargingAllocator({ zones }) {
  const [zoneId,   setZoneId]   = useState('Z001')
  const [battery,  setBattery]  = useState(30)
  const [required, setRequired] = useState(60)
  const [vehicle,  setVehicle]  = useState('Car')
  const [loading,  setLoading]  = useState(false)
  const [result,   setResult]   = useState(null)
  const [stations, setStations] = useState([])

  useEffect(() => {
    api.stations(80).catch(() => []).then(setStations)
  }, [])

  async function handleFind() {
    setLoading(true); setResult(null)
    const cap = { 'Two-Wheeler': 3, Car: 40, SUV: 75, Bus: 200, Auto: 5 }
    await new Promise(r => setTimeout(r, 1800))
    try {
      const data = await api.findCharger({
        user_id: 'USR-DEMO', zone_id: zoneId,
        battery_level: battery, required_charge: required,
        vehicle_type: vehicle, battery_capacity_kwh: cap[vehicle] ?? 40,
      })
      setResult(data)
    } catch {
      // Generate mock result
      const zone = zones?.find(z => z.zone_id === zoneId) ?? zones?.[0]
      const mockStation = {
        station_id: 'STN-0042', zone_name: zone?.zone_name ?? 'Koramangala',
        lat: (zone?.lat ?? 12.935) + 0.01, lng: (zone?.lng ?? 77.624) + 0.01,
        total_ports: 8, available_ports: 3, charging_rate_kw: 22,
        score: 0.84, distance_km: 0.8, wait_time_min: 0, charge_time_min: 54.5,
      }
      setResult({
        recommended: mockStation,
        alternatives: [
          { station_id:'STN-0118', zone_name: zone?.zone_name, available_ports:1, total_ports:4, charging_rate_kw:7.2,  score:0.71, distance_km:1.4, wait_time_min:0,  charge_time_min:136, lat:(zone?.lat??12.935)+0.015, lng:(zone?.lng??77.624)-0.01 },
          { station_id:'STN-0255', zone_name: zone?.zone_name, available_ports:0, total_ports:6, charging_rate_kw:50.0, score:0.65, distance_km:2.1, wait_time_min:12, charge_time_min:24,  lat:(zone?.lat??12.935)-0.01,  lng:(zone?.lng??77.624)+0.02 },
        ],
        user_lat: zone?.lat ?? 12.935,
        user_lng: zone?.lng ?? 77.624,
      })
    }
    setLoading(false)
  }

  const best = result?.recommended

  return (
    <div className="glass-card p-5 flex flex-col gap-4 h-full blur-fade-up" style={{ animationDelay: '0.6s' }}>
      {/* Title */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
          <Navigation size={15} className="text-cyan-400" />
        </div>
        <div>
          <h3 className="font-display text-sm font-bold text-white">Find Optimal Charging Station</h3>
          <p className="text-[10px] text-slate-500">AI-powered real-time allocation</p>
        </div>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Left: Form + Results */}
        <div className="flex flex-col gap-3 w-64 flex-shrink-0">
          {/* Zone */}
          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 block">Zone</label>
            <div className="relative">
              <select
                value={zoneId}
                onChange={e => setZoneId(e.target.value)}
                className="w-full glass-card px-3 py-2 text-xs text-white bg-transparent appearance-none cursor-pointer pr-7 focus:outline-none focus:border-cyan-400/50"
              >
                {(zones ?? MOCK.zoneList).map(z => (
                  <option key={z.zone_id ?? z.id} value={z.zone_id ?? z.id} className="bg-slate-900">
                    {z.zone_name ?? z.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* Vehicle */}
          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 block">Vehicle Type</label>
            <div className="relative">
              <select
                value={vehicle}
                onChange={e => setVehicle(e.target.value)}
                className="w-full glass-card px-3 py-2 text-xs text-white bg-transparent appearance-none cursor-pointer pr-7 focus:outline-none"
              >
                {['Two-Wheeler','Car','SUV','Bus','Auto'].map(v => (
                  <option key={v} value={v} className="bg-slate-900">{v}</option>
                ))}
              </select>
              <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* Battery level */}
          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 block">
              Current Battery — <span className="text-cyan-400 font-display">{battery}%</span>
            </label>
            <input type="range" min={0} max={100} value={battery} onChange={e => setBattery(+e.target.value)}
              className="w-full accent-cyan-400 h-1" />
          </div>

          {/* Required charge */}
          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 block">
              Required Charge — <span className="text-cyan-400 font-display">{required}%</span>
            </label>
            <input type="range" min={5} max={100} value={required} onChange={e => setRequired(+e.target.value)}
              className="w-full accent-cyan-400 h-1" />
          </div>

          {/* Button */}
          <button
            onClick={handleFind}
            disabled={loading}
            className={clsx(
              'relative flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-display text-sm font-semibold',
              'border border-cyan-500/50 bg-cyan-500/15 text-cyan-400',
              'hover:bg-cyan-500/25 hover:border-cyan-400/70 active:scale-95',
              'transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
            )}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
                AI Processing…
              </>
            ) : (
              <>
                <Search size={14} /> Find Charger
              </>
            )}
            {!loading && <div className="absolute inset-0 rounded-xl bg-cyan-400/5 hover:bg-cyan-400/10 transition-colors" />}
          </button>

          {/* Recommended result */}
          {best && (
            <div className="glass-card p-3 border-cyan-400/30 animate-glow space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-400" />
                <span className="text-xs font-display font-bold text-white">Best Match</span>
                <span className="ml-auto text-[10px] font-display text-cyan-400">{(best.score * 100).toFixed(0)}% score</span>
              </div>
              <p className="text-xs font-semibold text-cyan-400">{best.station_id}</p>
              <p className="text-[10px] text-slate-400">{best.zone_name}</p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {[
                  { icon: MapPin,  label: 'Distance', val: `${best.distance_km} km` },
                  { icon: Zap,     label: 'Ports',    val: `${best.available_ports}/${best.total_ports}` },
                  { icon: Clock,   label: 'Wait',     val: best.wait_time_min === 0 ? 'None' : `${best.wait_time_min} min` },
                  { icon: Clock,   label: 'Charge',   val: `~${Math.round(best.charge_time_min)} min` },
                ].map(({ icon: Ico, label, val }) => (
                  <div key={label} className="bg-white/[0.03] rounded-lg p-2">
                    <div className="flex items-center gap-1 mb-0.5">
                      <Ico size={9} className="text-slate-500" />
                      <span className="text-[9px] text-slate-500 uppercase tracking-wider">{label}</span>
                    </div>
                    <p className="text-xs font-display font-bold text-white">{val}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alternatives */}
          {result?.alternatives?.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">Alternatives</p>
              {result.alternatives.map(s => (
                <div key={s.station_id} className="glass-card px-3 py-2 flex items-center gap-3">
                  <Zap size={11} className="text-slate-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-slate-300 font-semibold truncate">{s.station_id}</p>
                    <p className="text-[9px] text-slate-600">{s.distance_km} km · {s.available_ports} ports free</p>
                  </div>
                  <span className="text-[10px] font-display text-slate-400">{(s.score * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Map */}
        <div className="flex-1 relative rounded-xl overflow-hidden border border-cyan-500/10 min-h-0">
          <AllocatorMap
            stations={stations.length ? stations : []}
            userLat={result?.user_lat}
            userLng={result?.user_lng}
            bestId={best?.station_id}
          />
          {!result && !loading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full border border-cyan-500/20 bg-cyan-500/05 flex items-center justify-center mx-auto mb-2">
                  <MapPin size={20} className="text-cyan-400/40" />
                </div>
                <p className="text-xs text-slate-600">Select zone and click Find Charger</p>
              </div>
            </div>
          )}
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
              <div className="text-center space-y-2">
                <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin mx-auto" />
                <p className="text-xs text-cyan-400 font-display">AI allocating…</p>
              </div>
            </div>
          )}
          {/* Map legend */}
          <div className="absolute bottom-2 right-2 glass-card px-2 py-1.5 space-y-1">
            {[['#22c55e','Available'],['#eab308','Low'],['#ef4444','Full'],['#06b6d4','Best'],['#a855f7','You']].map(([c,l]) => (
              <div key={l} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: c }} />
                <span className="text-[9px] text-slate-400">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
