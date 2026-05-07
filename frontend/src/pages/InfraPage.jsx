import React, { useEffect, useState, useRef } from 'react'
import { MapPin, TrendingUp, Cpu } from 'lucide-react'
import { api } from '../lib/api'

const BBOX = { minLat: 12.83, maxLat: 13.12, minLng: 77.48, maxLng: 77.78 }
function toXY(lat, lng, W, H) {
  return {
    x: ((lng - BBOX.minLng) / (BBOX.maxLng - BBOX.minLng)) * W,
    y: ((BBOX.maxLat - lat) / (BBOX.maxLat - BBOX.minLat)) * H,
  }
}

function InfraMap({ planned }) {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas || !planned?.length) return
    const ctx = canvas.getContext('2d')
    const W = canvas.clientWidth, H = canvas.clientHeight
    canvas.width = W; canvas.height = H
    ctx.fillStyle = 'rgba(0,8,16,0.95)'; ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = 'rgba(6,182,212,0.06)'; ctx.lineWidth = 1
    for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke() }
    for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke() }

    planned.forEach((p, i) => {
      const { x, y } = toXY(p.lat, p.lng, W, H)
      const alpha = p.score
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(168,85,247,${alpha * 0.4})`; ctx.fill()
      ctx.strokeStyle = `rgba(168,85,247,${alpha})`; ctx.lineWidth = 1.5; ctx.stroke()
      ctx.fillStyle = '#fff'; ctx.font = 'bold 9px DM Sans'; ctx.textAlign = 'center'
      ctx.fillText(i + 1, x, y + 3)
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '8px DM Sans'
      ctx.fillText(`${(p.score * 100).toFixed(0)}%`, x, y + 16)
    })
  }, [planned])

  return <canvas ref={canvasRef} className="w-full h-full rounded-xl" style={{ display: 'block' }} />
}

export default function InfraPage() {
  const [planned, setPlanned] = useState([])
  const [coverage, setCoverage] = useState(null)

  useEffect(() => {
    api.plannedStations().then(setPlanned).catch(() => setPlanned(MOCK_PLANNED))
    api.coverage().then(setCoverage).catch(() => setCoverage({ coverage_pct:78.4, uncovered_zones:4, avg_distance_km:1.2, proposed_new:8 }))
  }, [])

  const MOCK_PLANNED = Array.from({ length: 8 }, (_, i) => ({
    site_id: `PROPOSED-${String(i+1).padStart(3,'0')}`,
    lat: 12.83 + Math.random() * 0.29, lng: 77.48 + Math.random() * 0.30,
    score: 0.72 + Math.random() * 0.27,
    reason: ['High EV density','Growth corridor','Commercial hub','Transit node'][i % 4],
    recommended_ports: [4,6,8,12][i % 4],
    estimated_capex_lakh: 20 + i * 5,
  }))

  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto pr-1">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 blur-fade-up">
        {[
          { label: 'Coverage', val: `${coverage?.coverage_pct ?? 78.4}%`, color: 'text-cyan-400', icon: TrendingUp },
          { label: 'Uncovered Zones', val: coverage?.uncovered_zones ?? 4, color: 'text-amber-400', icon: MapPin },
          { label: 'Avg Distance', val: `${coverage?.avg_distance_km ?? 1.2} km`, color: 'text-blue-400', icon: MapPin },
          { label: 'Proposed Sites', val: coverage?.proposed_new ?? 8, color: 'text-purple-400', icon: Cpu },
        ].map(c => (
          <div key={c.label} className="glass-card p-4">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">{c.label}</p>
            <p className={`font-display text-2xl font-bold mt-1 ${c.color}`}>{c.val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-3 flex-1" style={{ minHeight: 350 }}>
        {/* Map */}
        <div className="col-span-3 glass-card overflow-hidden blur-fade-up" style={{ animationDelay: '0.15s' }}>
          <div className="px-4 py-3 border-b border-cyan-500/10">
            <h3 className="font-display text-sm font-semibold text-white">Proposed Station Sites (ML Clustering)</h3>
          </div>
          <div className="relative" style={{ height: 'calc(100% - 44px)' }}>
            <InfraMap planned={planned.length ? planned : MOCK_PLANNED} />
          </div>
        </div>

        {/* Site list */}
        <div className="col-span-2 glass-card flex flex-col blur-fade-up" style={{ animationDelay: '0.2s' }}>
          <div className="px-4 py-3 border-b border-cyan-500/10">
            <h3 className="font-display text-sm font-semibold text-white">Site Rankings</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {(planned.length ? planned : MOCK_PLANNED).map((p, i) => (
              <div key={p.site_id} className="px-4 py-3 border-b border-cyan-500/05 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-[10px] font-display font-bold text-purple-400 flex-shrink-0">{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white">{p.site_id}</p>
                    <p className="text-[10px] text-slate-500 truncate">{p.reason}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-display font-bold text-purple-400">{(p.score * 100).toFixed(0)}%</p>
                    <p className="text-[9px] text-slate-600">score</p>
                  </div>
                </div>
                <div className="mt-2 flex gap-4 text-[10px] text-slate-500">
                  <span>{p.recommended_ports} ports</span>
                  <span>₹{p.estimated_capex_lakh}L capex</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
