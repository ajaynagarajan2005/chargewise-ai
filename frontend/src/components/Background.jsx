import React, { useEffect, useRef } from 'react'
import { useTheme } from '../context/ThemeContext.jsx'

export default function Background() {
  const canvasRef = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animId
    let particles = []

    function resize() {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const dark = theme === 'dark'
    const acc = dark ? '6,182,212' : '8,145,178'

    for (let i = 0; i < 50; i++) {
      particles.push({
        x:  Math.random() * window.innerWidth,
        y:  Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r:  Math.random() * 1.4 + 0.3,
        a:  Math.random() * 0.45 + 0.1,
      })
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Animated mesh blobs
      const t = Date.now() / 8000
      ;[
        { cx: 0.2 + Math.sin(t) * 0.08, cy: 0.3 + Math.cos(t * 0.7) * 0.08, r: 0.45, col: acc, a: dark ? 0.07 : 0.09 },
        { cx: 0.8 + Math.sin(t * 0.8) * 0.07, cy: 0.7 + Math.cos(t) * 0.08, r: 0.4, col: '59,130,246', a: dark ? 0.05 : 0.06 },
      ].forEach(b => {
        const g = ctx.createRadialGradient(
          canvas.width * b.cx, canvas.height * b.cy, 0,
          canvas.width * b.cx, canvas.height * b.cy, canvas.width * b.r
        )
        g.addColorStop(0, `rgba(${b.col},${b.a})`)
        g.addColorStop(1, 'transparent')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      })

      // Grid
      ctx.strokeStyle = dark ? 'rgba(6,182,212,0.05)' : 'rgba(8,145,178,0.06)'
      ctx.lineWidth = 1
      const gs = 60
      for (let x = 0; x < canvas.width; x += gs) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke()
      }
      for (let y = 0; y < canvas.height; y += gs) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke()
      }

      // Particles
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${acc},${p.a})`
        ctx.fill()
      })

      // Connections
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach(b => {
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < 110) {
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = `rgba(${acc},${(1 - d / 110) * (dark ? 0.08 : 0.1)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        })
      })

      animId = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize) }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  )
}
