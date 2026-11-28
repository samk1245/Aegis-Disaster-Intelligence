# Project AGEIS: AI-Powered Disaster Management & Emergency Intelligence System

> **AGEIS** transforms disparate disaster telemetry into real-time actionable intelligence by combining satellite and environmental alerts, geospatial risk mapping, emergency resource logistics, incident triage, and AI-powered decision support.

---

## 🏛️ System Architecture

The project is architected with a modular, scalable full-stack layout designed to evolve across all 6 phases:

```
Aegis Disaster Intelligence/
├── client/                     # Frontend Application (React + Vite + TypeScript)
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/         # Header (DEFCON/ZULU clock), Sidebar, StatusBar
│   │   │   ├── map/            # Interactive Leaflet tactical radar map & HUD
│   │   │   ├── dashboard/      # StatCards, AnalyticsCharts, ThreatLevelBanner
│   │   │   ├── incidents/      # IncidentFeed, IncidentCard, IncidentDetailModal
│   │   │   ├── alerts/         # EmergencyAlertBanner & Broadcast cards
│   │   │   ├── risk/           # RiskMatrixView (regional risk scores & factors)
│   │   │   ├── resources/      # ResourceDirectory (shelters, trauma centers)
│   │   │   └── ai/             # AiIntelligencePreview (Gemini assistant & Go-bag checklists)
│   │   ├── data/               # Realistic disaster scenarios & telemetry mock data
│   │   ├── types/              # Comprehensive TypeScript domain interfaces
│   │   ├── utils/              # Color palettes, hazard taxonomy, formatting helpers
│   │   ├── App.tsx             # Root command center dashboard
│   │   └── index.css           # Military dark command styling & pulsing radar keyframes
│   ├── index.html              # Leaflet & font imports
│   ├── package.json
│   ├── tailwind.config.js      # Emergency color schemes (slate-950, rose, amber, cyan)
│   └── tsconfig.json
├── server/                     # Backend Skeleton prepared for Phase 2
│   ├── src/
│   │   ├── controllers/        # Incident, alert, and resource controllers
│   │   ├── models/             # Mongoose schemas for MongoDB
│   │   ├── routes/             # REST API endpoints
│   │   ├── services/           # External API & Gemini AI integrations
│   │   └── server.ts           # Express server entrypoint with health check
│   ├── package.json
│   └── tsconfig.json
└── package.json                # Workspace orchestration scripts
```

---

## 🚀 Phase 1 Features Implemented

1. **Military-Grade Command Center UI**:
   - Dark slate and charcoal interface (`#070b14`, `#0b101c`) with emergency accents (Rose for Critical, Amber for High/Warning, Cyan for Satellite/Intel, Emerald for Safe Shelters).
   - Live Zulu & Local ticking clock, DEFCON 2 threat level indicator, and satellite mesh telemetry status.
   - Persistent bottom status bar showing 1,612 connected sensor nodes, radar frequencies, and live synchronization.

2. **Interactive Tactical Disaster Map (Leaflet)**:
   - High-contrast, dark CartoDB tile layer optimized for emergency operations centers.
   - Dynamic SVG hazard markers tailored for **6 disaster classes**: Tropical Cyclones 🌀, Wildfires 🔥, Flash Floods 🌊, Earthquakes ⚡, Alpine Landslides ⛰️, and Polar Blizzards ❄️.
   - Dynamic pulsing radar halo rings on Critical and High severity hazards.
   - Hazardous impact radius circular zones depicting danger reach.
   - Emergency resource pins (Hospitals 🏥, Shelters 🛡️, Fire Stations 🚒) with occupancy tooltips.
   - Rich interactive popup briefing with one-click tactical inspection.
   - Map controls: Reset Global View, Hazard Radius toggle, Resource Layers toggle.

3. **Live Incident Telemetry Feed**:
   - Real-time search across titles, locations, and disaster types.
   - Quick filters by severity (All, Critical, High, Moderate) and sorting by Threat Index or Recency.
   - Telemetry cards showing wind speed, Richter magnitude, flood water levels, wildfire containment %, casualties, and population at risk.

4. **Tactical Incident Briefing Modal**:
   - Deep-dive intelligence modal with coordinates, elevation, population breakdown, sensor array, and Gemini preliminary threat analysis.
   - Mandatory evacuation corridor list and civil defense directives.
   - Direct emergency broadcast action button simulation.

5. **Analytics & Threat Matrix (Recharts)**:
   - 24-Hour Composite Threat Index Trend area chart with dual-axis emergency calls load.
   - Active Hazard Distribution horizontal bar chart.
   - Key KPI metric cards: Active Disasters, Populations At Risk, Displaced/Sheltered, Emergency Units Deployed.

6. **Regional Risk Matrix**:
   - Composite risk scoring (0-100) across international theaters.
   - Environmental threat, population density exposure, infrastructure fragility, and early warning efficacy breakdown.

7. **Emergency Resource & Safe Haven Locator**:
   - Filterable directory by Hospitals, Shelters, Fire Depots, and Relief Centers.
   - Real-time capacity and occupancy progress bars.
   - Emergency stock indicators for Medical, Rations, and Water supplies.

8. **AI Disaster Preparedness Assistant (Gemini Decision Engine Preview)**:
   - Interactive chat assistant answering disaster preparedness queries.
   - Quick query triggers (Cyclone prep, 72h Go-Bag checklist, Wildfire defensible space, Earthquake safety).
   - Dynamic checklist generator with actionable survival directives.

---

## 🛠️ Running the Application

### 1. Client (Frontend Dashboard)
```bash
# Navigate to the client directory
cd client

# Install dependencies (already completed)
npm install

# Start Vite development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 2. Backend API Server (Phase 2 & Phase 3)
```bash
# Start backend Express + MongoDB/In-Memory API (port 5000)
npm run server:dev

# Run backend unit & integration tests
npm run server:test
```
New Phase 3 Telemetry Endpoints:
- `GET /api/telemetry/status` — Upstream feed diagnostics (USGS, NOAA/NWS, GDACS, OpenWeatherMap/Open-Meteo).
- `POST /api/telemetry/sync` — Pulls and deduplicates live external disaster/alert feeds with TTL caching and offline resilience.
- `GET /api/telemetry/weather?lat=<lat>&lng=<lng>` — Live coordinate atmospheric probe via OpenWeatherMap (`WEATHER_API_KEY`) or zero-key Open-Meteo fallback.

### 3. Production Build Verification
```bash
npm run client:build
npm --prefix server run build
```

---

## 🗺️ Roadmap & Phases

- **Phase 1** *(Completed)*: Military-grade tactical React + Leaflet + Recharts command dashboard.
- **Phase 2** *(Completed)*: Express.js REST API endpoints, MongoDB Mongoose models with `2dsphere` geospatial indexing, seeding, and resilient in-memory fallback.
- **Phase 3** *(Completed)*: Live external telemetry integration (USGS Earthquake GeoJSON, NOAA/NWS Severe Alerts, GDACS Global Hazards, OpenWeatherMap / Open-Meteo atmospheric probes) with TTL caching and Framer Motion tactical UI polish.
- **Phase 4**: Real Gemini API integration for automated disaster threat summarization and contextual evacuation advice.
- **Phase 5**: Community incident submission forms with geolocation, image upload, and verification workflow.
- **Phase 6**: JWT authentication, administrative verification panel, automated audit logs, and deployment.
