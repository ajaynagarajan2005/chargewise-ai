const BASE = '/api'

async function get(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`)
  return res.json()
}

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`API POST ${path} → ${res.status}`)
  return res.json()
}

export const api = {
  kpis:           () => get('/kpis'),
  demandForecast: () => get('/demand-forecast'),
  zones:          () => get('/zones'),
  zoneList:       () => get('/zones/list'),
  stations:       (limit = 100, zone) => get(`/stations?limit=${limit}${zone ? `&zone=${zone}` : ''}`),
  recommendations:() => get('/optimizer/recommendations'),
  tariff:         () => get('/optimizer/tariff'),
  schedule:       (kwh, deadline) => get(`/optimizer/schedule?required_kwh=${kwh}&deadline_hour=${deadline}`),
  plannedStations:() => get('/infrastructure/planned'),
  coverage:       () => get('/infrastructure/coverage'),
  allocatorMetrics:()=> get('/allocator/metrics'),
  findCharger:    (body) => post('/allocator/find', body),
  startCharging:  (body) => post('/allocator/start', body),
  endCharging:    (userId) => fetch(`${BASE}/allocator/end/${userId}`, { method: 'POST' }).then(r => r.json()),
}

// Mock data for when backend is unavailable
export const MOCK = {
  kpis: {
    total_stations: 1248, evs_charging_now: 3456,
    predicted_peak_gw: 2.85, peak_window: '7 PM – 9 PM',
    grid_stress: 'High', grid_stress_level: 'critical',
    active_zones: 9, live_load_gw: 1.94,
  },
  demandForecast: Array.from({ length: 24 }, (_, h) => {
    const base = [0.45,0.38,0.32,0.30,0.35,0.55,0.90,1.40,1.80,1.95,2.10,2.05,
                   2.00,1.85,1.70,1.90,2.20,2.55,2.75,2.85,2.60,2.20,1.70,1.10]
    return { hour: h, label: `${String(h).padStart(2,'0')}:00`, demand_gw: base[h], predicted: true }
  }),
  zones: [
    { zone_id:'Z001', zone_name:'Koramangala',    lat:12.9352, lng:77.6245, demand:0.92, level:'high' },
    { zone_id:'Z002', zone_name:'Whitefield',     lat:12.9698, lng:77.7499, demand:0.87, level:'high' },
    { zone_id:'Z003', zone_name:'Electronic City',lat:12.8399, lng:77.6770, demand:0.74, level:'high' },
    { zone_id:'Z004', zone_name:'Yelahanka',      lat:13.1007, lng:77.5963, demand:0.55, level:'medium' },
    { zone_id:'Z005', zone_name:'Hebbal',         lat:13.0358, lng:77.5970, demand:0.48, level:'medium' },
    { zone_id:'Z006', zone_name:'Maralswaram',    lat:12.9601, lng:77.5542, demand:0.41, level:'low' },
    { zone_id:'Z007', zone_name:'Jayanagar',      lat:12.9308, lng:77.5838, demand:0.52, level:'medium' },
    { zone_id:'Z008', zone_name:'Banashankari',   lat:12.9256, lng:77.5468, demand:0.38, level:'low' },
    { zone_id:'Z009', zone_name:'Indiranagar',    lat:12.9784, lng:77.6408, demand:0.63, level:'medium' },
  ],
  recommendations: [
    { id:'R001', type:'load_shift',     icon:'zap',           title:'Shift 1.2 GW of load from 6 PM – 10 PM',                           description:'Potential reduction in grid stress across 3 high-demand zones.',       priority:'high',   action:'Apply Smart Schedule' },
    { id:'R002', type:'alert',          icon:'alert-triangle', title:'High demand in Koramangala, Whitefield, Electronic City',            description:'Pre-position mobile chargers and enable demand-response tariffs.',       priority:'high',   action:'View Zones' },
    { id:'R003', type:'infrastructure', icon:'map-pin',        title:'Recommend 8 new stations in Sarjapur Road & North Bengaluru',        description:'ML clustering identified under-served growth corridors.',               priority:'medium', action:'Plan Infrastructure' },
    { id:'R004', type:'savings',        icon:'trending-up',    title:'Valley charging incentive: Save ₹2.50/kWh midnight–6 AM',           description:'14,000 opted-in users can reduce bills by ₹180/month on average.',    priority:'low',    action:'Send Notifications' },
  ],
  zoneList: [
    { id:'Z001', name:'Koramangala' },{ id:'Z002', name:'Whitefield' },
    { id:'Z003', name:'Electronic City' },{ id:'Z004', name:'Yelahanka' },
    { id:'Z005', name:'Hebbal' },{ id:'Z006', name:'Maralswaram' },
    { id:'Z007', name:'Jayanagar' },{ id:'Z008', name:'Banashankari' },
    { id:'Z009', name:'Indiranagar' },
  ],
}
