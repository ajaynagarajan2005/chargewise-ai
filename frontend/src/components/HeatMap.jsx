import React, { useEffect, useRef } from 'react'
import { Info, Crosshair } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

const BBOX = { minLat: 12.83, maxLat: 13.12, minLng: 77.48, maxLng: 77.78 }

function latLngToXY(lat, lng, W, H) {
  return {
    x: ((lng - BBOX.minLng) / (BBOX.maxLng - BBOX.minLng)) * W,
    y: ((BBOX.maxLat - lat) / (BBOX.maxLat - BBOX.minLat)) * H,
  }
}

function demandColor(level) {
  if (level === 'high')   return { fill: 'rgba(239,68,68,0.82)',  glow: '#ef4444', ring: 'rgba(239,68,68,0.5)' }
  if (level === 'medium') return { fill: 'rgba(234,179,8,0.78)',  glow: '#eab308', ring: 'rgba(234,179,8,0.4)' }
  return                         { fill: 'rgba(34,197,94,0.72)',  glow: '#22c55e', ring: 'rgba(34,197,94,0.35)' }
}

export default function HeatMap({ zones }) {
  const canvasRef = useRef(null)
  const animRef   = useRef(null)
  const tickRef   = useRef(0)
  const { theme } = useTheme()

  useEffect(() => {
    if (!zones?.length) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dark = theme === 'dark'

    function setSize() {
      canvas.width  = canvas.clientWidth
      canvas.height = canvas.clientHeight
    }
    setSize()
    const ro = new ResizeObserver(setSize)
    ro.observe(canvas)

    function draw() {
      tickRef.current++
      const W = canvas.width, H = canvas.height
      ctx.clearRect(0, 0, W, H)

      // Map base
      ctx.fillStyle = dark ? 'rgba(0,8,18,0.88)' : 'rgba(230,242,255,0.88)'
      ctx.fillRect(0, 0, W, H)

      // Grid
      ctx.strokeStyle = dark ? 'rgba(6,182,212,0.07)' : 'rgba(8,145,178,0.09)'
      ctx.lineWidth = 1
      for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke() }
      for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke() }

      // Decorative road lines
      const roads = [
        [{lat:12.83,lng:77.58},{lat:13.12,lng:77.62}],
        [{lat:12.96,lng:77.48},{lat:12.97,lng:77.78}],
        [{lat:12.83,lng:77.65},{lat:13.10,lng:77.70}],
      ]
      ctx.strokeStyle = dark ? 'rgba(6,182,212,0.13)' : 'rgba(8,145,178,0.18)'
      ctx.lineWidth = 1.5
      roads.forEach(([a, b]) => {
        const pa = latLngToXY(a.lat, a.lng, W, H)
        const pb = latLngToXY(b.lat, b.lng, W, H)
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke()
      })

      // Heat zones
      zones.forEach(z => {
        const { x, y } = latLngToXY(z.lat, z.lng, W, H)
        const { fill, glow, ring } = demandColor(z.level)
        const pulse = 1 + 0.07 * Math.sin(tickRef.current * 0.04 + z.lat)
        const r = z.demand * 52 * pulse

        const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
        grad.addColorStop(0, fill)
        grad.addColorStop(0.55, fill.replace(/[\d.]+\)$/, '0.28)'))
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()

        // Pulse ring for high demand
        if (z.level === 'high') {
          const phase = (tickRef.current * 0.014 + z.lng) % 1
          ctx.strokeStyle = ring
          ctx.lineWidth = 1.5
          ctx.globalAlpha = 1 - phase
          ctx.beginPath(); ctx.arc(x, y, r * 0.45 + r * phase, 0, Math.PI * 2); ctx.stroke()
          ctx.globalAlpha = 1
        }

        // Station dot
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2)
        ctx.fillStyle = '#fff'; ctx.fill()
        ctx.strokeStyle = glow; ctx.lineWidth = 1.5; ctx.stroke()

        // Station pin — draw a small power symbol instead of emoji
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(x, y, 2.5, 0, Math.PI * 2)
        ctx.fill()

        // Zone label
        ctx.fillStyle = dark ? 'rgba(255,255,255,0.88)' : 'rgba(10,20,40,0.85)'
        ctx.font = `600 9px DM Sans`
        ctx.textAlign = 'center'
        ctx.fillText(z.zone_name, x, y + 19)
      })

      animRef.current = requestAnimationFrame(draw)
    }
    draw()
    return () => {
      cancelAnimationFrame(animRef.current)
      ro.disconnect()
    }
  }, [zones, theme])

  return (
    <div className="glass-card overflow-hidden flex flex-col h-full blur-fade-up" style={{ animationDelay: '0.3s' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border-card)' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full animate-pulse-slow" style={{ background: 'var(--accent)' }} />
          <h3 className="font-display text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            EV Charging Demand – Live Heatmap
          </h3>
        </div>
        <Info size={14} style={{ color: 'var(--text-muted)' }} className="cursor-pointer" />
      </div>

      {/* Map canvas */}
      <div className="relative flex-1 min-h-0">
        <canvas ref={canvasRef} className="w-full h-full" style={{ display: 'block' }} />
        <div className="scan-line opacity-40" />
        <div className="absolute top-2 right-2 opacity-30">
          <Crosshair size={13} style={{ color: 'var(--accent)' }} />
        </div>
      </div>

      {/* Legend */}
      <div
        className="flex items-center gap-3 px-4 py-2 flex-shrink-0"
        style={{ borderTop: '1px solid var(--border-card)' }}
      >
        <span className="section-label">Low</span>
        <div className="flex-1 h-1.5 rounded-full" style={{ background: 'linear-gradient(90deg, #22c55e, #eab308, #ef4444)' }} />
        <span className="section-label">High</span>
        <div className="ml-3 w-6 h-6 rounded-lg flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
          style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-card)' }}>
          <Crosshair size={11} style={{ color: 'var(--accent)' }} />
        </div>
      </div>
    </div>
  )
}
