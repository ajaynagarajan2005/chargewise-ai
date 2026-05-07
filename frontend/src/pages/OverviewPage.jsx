import React from 'react'
import KPICards          from '../components/KPICards.jsx'
import HeatMap           from '../components/HeatMap.jsx'
import DemandForecast    from '../components/DemandForecast.jsx'
import LoadDistribution  from '../components/LoadDistribution.jsx'
import TopZones          from '../components/TopZones.jsx'
import AIRecommendations from '../components/AIRecommendations.jsx'
import ChargingAllocator from '../components/ChargingAllocator.jsx'

export default function OverviewPage({ kpis, forecast, zones, recs, wsData }) {
  const zoneList = zones?.map(z => ({
    zone_id: z.zone_id, zone_name: z.zone_name, lat: z.lat, lng: z.lng,
  }))

  return (
    <div
      className="flex flex-col h-full overflow-y-auto"
      style={{ gap: '16px', paddingRight: '4px', scrollbarWidth: 'thin' }}
    >
      {/* ── Row 1 : KPI cards ─────────────────────────────────────────────── */}
      <section style={{ flexShrink: 0 }}>
        <KPICards kpis={kpis} wsData={wsData} />
      </section>

      {/* ── Row 2 : Heatmap (60%) + Demand forecast (40%) ────────────────── */}
      <section
        className="grid"
        style={{
          gridTemplateColumns: '3fr 2fr',
          gap: '16px',
          minHeight: '280px',
          flexShrink: 0,
        }}
      >
        <HeatMap zones={zones} />
        <DemandForecast forecast={forecast} />
      </section>

      {/* ── Row 3 : Load dist + Top zones + AI recommendations ───────────── */}
      <section
        className="grid"
        style={{
          gridTemplateColumns: '1fr 1fr 3fr',
          gap: '16px',
          minHeight: '210px',
          flexShrink: 0,
        }}
      >
        <LoadDistribution />
        <TopZones zones={zones} />
        <AIRecommendations recs={recs} />
      </section>

      {/* ── Row 4 : Smart charging allocator ─────────────────────────────── */}
      <section style={{ minHeight: '360px', flexShrink: 0, paddingBottom: '8px' }}>
        <ChargingAllocator zones={zoneList} />
      </section>
    </div>
  )
}
