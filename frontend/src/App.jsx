import React, { useState, useEffect } from 'react'
import { ThemeProvider, useTheme } from './context/ThemeContext.jsx'
import Background        from './components/Background.jsx'
import Sidebar           from './components/Sidebar.jsx'
import Header            from './components/Header.jsx'
import LandingPage       from './pages/LandingPage.jsx'
import OverviewPage      from './pages/OverviewPage.jsx'
import ForecastPage      from './pages/ForecastPage.jsx'
import SchedulingPage    from './pages/SchedulingPage.jsx'
import InfraPage         from './pages/InfraPage.jsx'
import StationsPage      from './pages/StationsPage.jsx'
import AnalyticsPage     from './pages/AnalyticsPage.jsx'
import AlertsPage        from './pages/AlertsPage.jsx'
import { useWebSocket }  from './hooks/useWebSocket.js'
import { api, MOCK }     from './lib/api.js'

/* ── Live ticker (fallback when no WS backend) ───────────────────────────── */
function useLiveTicker(wsData) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 5000)
    return () => clearInterval(t)
  }, [])

  if (wsData) return wsData
  const base = MOCK.demandForecast[new Date().getHours()]?.demand_gw ?? 1.8
  const j = Math.sin(tick * 0.7) * 0.04
  return {
    evs_charging_now: 3400 + Math.round(Math.sin(tick * 0.5) * 80),
    live_load_gw:     +(base + j).toFixed(3),
    grid_stress:      base + j > 2.0 ? 'High' : 'Medium',
  }
}

/* ── Page router ─────────────────────────────────────────────────────────── */
function PageContent({ page, kpis, forecast, zones, recs, wsLive }) {
  const placeholder = (title) => (
    <div className="flex items-center justify-center h-full">
      <div className="glass-card p-12 text-center">
        <p className="font-display text-2xl mb-2" style={{ color: 'var(--accent)' }}>{title}</p>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Coming in Phase 2</p>
      </div>
    </div>
  )

  switch (page) {
    case 'overview':    return <OverviewPage kpis={kpis} forecast={forecast} zones={zones} recs={recs} wsData={wsLive} />
    case 'forecast':    return <ForecastPage forecast={forecast} />
    case 'scheduling':  return <SchedulingPage />
    case 'infra':       return <InfraPage />
    case 'stations':    return <StationsPage />
    case 'analytics':   return <AnalyticsPage zones={zones} />
    case 'alerts':      return <AlertsPage />
    case 'reports':     return placeholder('Reports')
    case 'settings':    return placeholder('Settings')
    default:            return null
  }
}

/* ── Dashboard shell ─────────────────────────────────────────────────────── */
function Dashboard() {
  const { theme } = useTheme()
  const [page,      setPage]      = useState('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [kpis,      setKpis]      = useState(MOCK.kpis)
  const [forecast,  setForecast]  = useState(MOCK.demandForecast)
  const [zones,     setZones]     = useState(MOCK.zones)
  const [recs,      setRecs]      = useState(MOCK.recommendations)
  const [ready,     setReady]     = useState(false)

  const { data: wsData, connected: wsConnected } = useWebSocket('ws://localhost:8000/ws/live')
  const wsLive = useLiveTicker(wsData)

  useEffect(() => {
    Promise.allSettled([
      api.kpis().then(setKpis),
      api.demandForecast().then(setForecast),
      api.zones().then(setZones),
      api.recommendations().then(setRecs),
    ]).finally(() => setReady(true))
  }, [])

  useEffect(() => {
    const t = setInterval(() => api.kpis().then(setKpis).catch(() => {}), 10000)
    return () => clearInterval(t)
  }, [])

  return (
    <div
      className="fixed inset-0 flex overflow-hidden"
      style={{ background: 'var(--bg-page)', fontFamily: "'DM Sans', sans-serif" }}
    >
      <Background />

      {/* Sidebar */}
      <Sidebar
        active={page} onNav={setPage}
        collapsed={collapsed} onToggle={() => setCollapsed(c => !c)}
      />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden" style={{ position: 'relative', zIndex: 1 }}>
        <Header wsConnected={wsConnected} />

        <main className="flex-1 overflow-hidden" style={{ padding: '20px 20px 0 20px' }}>
          {ready ? (
            <div style={{ height: '100%' }}>
              <PageContent
                page={page} kpis={kpis} forecast={forecast}
                zones={zones} recs={recs} wsLive={wsLive}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <div style={{ position: 'relative', width: 56, height: 56 }}>
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid var(--border-card)' }} />
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid transparent', borderTopColor: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
                  <div style={{ position: 'absolute', inset: 14, borderRadius: '50%', background: 'var(--accent-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 2s infinite' }} />
                  </div>
                </div>
                <p className="font-display text-sm tracking-widest animate-pulse-slow" style={{ color: 'var(--accent)' }}>
                  INITIALISING AI SYSTEMS
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Status bar */}
        <div
          className="flex items-center gap-3 px-5 py-1.5 flex-shrink-0"
          style={{
            borderTop: '1px solid var(--border-card)',
            background: 'var(--statusbar-bg)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <span className="font-display text-[10px]" style={{ color: 'var(--accent)', opacity: 0.7 }}>ChargeWise AI v2.0</span>
          <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>·</span>
          <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>BESCOM EV Command Center</span>
          <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>·</span>
          <span style={{ fontSize: 10, color: wsConnected ? '#22c55e' : 'var(--text-muted)' }}>
            {wsConnected ? 'Live WebSocket' : 'Simulation Mode'}
          </span>
          <span className="ml-auto" style={{ color: 'var(--text-muted)', fontSize: 10 }}>
            Bengaluru · {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </div>
  )
}

/* ── Root: Landing → Dashboard flow ─────────────────────────────────────── */
function AppContent() {
  const [showDashboard, setShowDashboard] = useState(false)

  return showDashboard
    ? <Dashboard />
    : <LandingPage onEnter={() => setShowDashboard(true)} />
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}
