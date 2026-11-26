import { DisasterIncident, EmergencyResource, EmergencyAlert, RegionalRiskMetric, DashboardStats } from '../types/disaster';

export const MOCK_INCIDENTS: DisasterIncident[] = [
  {
    id: 'INC-2026-081',
    title: 'Super Cyclone "Hesper" - Category 4',
    type: 'cyclone',
    severity: 'critical',
    status: 'evacuating',
    triageStatus: 'verified',
    location: {
      name: 'Bay of Bengal Coastal Sector',
      region: 'Andhra-Odisha Maritime Belt',
      country: 'India',
      coordinates: [17.6868, 83.2185],
      radiusKm: 180,
      elevationMeters: 12
    },
    impact: {
      affectedPopulation: 640000,
      displacedCount: 88500,
      casualties: 4,
      injured: 68,
      infrastructureRisk: 'extreme'
    },
    telemetry: {
      windSpeedKph: 215,
      gustKph: 250,
      rainfallMm: 310,
      waterLevelMeters: 4.8,
      humidity: 98
    },
    description: 'Category 4 tropical cyclone making rapid landfall. Storm surge of 4-5m expected across low-lying estuaries. Complete electrical grid shutdown in coastal fringe.',
    aiSummary: 'High probability of catastrophic storm surge within next 6 hours. Priority 1 is total evacuation of coastal sectors within 12km of shoreline. Pre-deploy amphibious search-and-rescue units along national highway corridor.',
    threatScore: 96,
    evacuationZones: ['Zone A-1 Coastal Estuary', 'Zone A-2 Lowland Fishing Towns', 'River Delta Basin #3'],
    recommendations: [
      'Immediate evacuation to designated concrete elevated cyclone shelters.',
      'Cut power to submerged substations to prevent widespread electrocution.',
      'Store 72-hour clean potable water in elevated cisterns.',
      'Ground all maritime and civilian aerial craft in 200km radius.'
    ],
    reportedAt: '2026-11-26T04:15:00Z',
    updatedAt: '2026-11-26T16:20:00Z',
    source: 'National Joint Typhoon Warning Center',
    verifiedByAgency: 'Disaster Management Authority (DMA-HQ)'
  },
  {
    id: 'INC-2026-079',
    title: 'Pine Crest Complex Wildfire',
    type: 'wildfire',
    severity: 'critical',
    status: 'active',
    triageStatus: 'verified',
    location: {
      name: 'Sierra Foothills & Canyon Range',
      region: 'Central Sierra Sector',
      country: 'United States',
      coordinates: [37.7749, -119.5383],
      radiusKm: 65,
      elevationMeters: 1420
    },
    impact: {
      affectedPopulation: 42000,
      displacedCount: 14200,
      casualties: 1,
      injured: 23,
      infrastructureRisk: 'extreme'
    },
    telemetry: {
      windSpeedKph: 58,
      gustKph: 82,
      containmentPercentage: 18,
      airQualityIndex: 385,
      temperatureC: 38.5,
      humidity: 8
    },
    description: 'Extreme fire behavior driven by 60+ km/h canyon winds and desiccated timber fuels. Rapid flank expansion threatening residential ridge corridors.',
    aiSummary: 'Pyrocumulus cloud formation indicates intense convective thermal uplift. Potential ember-casting up to 3.5 km downwind. Fire containment lines on western perimeter compromised.',
    threatScore: 91,
    evacuationZones: ['Sierra Ridge Sector 4', 'Cedar Creek Canyon', 'Pinecrest Valley'],
    recommendations: [
      'Mandatory Level 3 "Go Now" evacuations for Cedar Ridge residents.',
      'N95 respirator mandate for communities within 40km smoke plume.',
      'Aerial tanker fire retardant drops focused on northern containment ridge.'
    ],
    reportedAt: '2026-11-25T19:40:00Z',
    updatedAt: '2026-11-26T15:55:00Z',
    source: 'CalFire Wildfire Sensor Grid',
    verifiedByAgency: 'National Interagency Fire Center'
  },
  {
    id: 'INC-2026-083',
    title: 'Metro River Basin Flash Floods',
    type: 'flood',
    severity: 'high',
    status: 'active',
    triageStatus: 'verified',
    location: {
      name: 'Mithi River Drainage & Western Suburbs',
      region: 'Maharashtra Coastal Zone',
      country: 'India',
      coordinates: [19.0760, 72.8777],
      radiusKm: 35,
      elevationMeters: 8
    },
    impact: {
      affectedPopulation: 310000,
      displacedCount: 22000,
      casualties: 2,
      injured: 45,
      infrastructureRisk: 'high'
    },
    telemetry: {
      rainfallMm: 245,
      waterLevelMeters: 3.2,
      temperatureC: 27.2,
      humidity: 96
    },
    description: 'High-intensity cloudburst over dense urban catchment caused river overflow. Low-lying transit tunnels and rail corridors submerged under 2 to 3 meters of water.',
    aiSummary: 'Runoff coefficient is 0.88 due to impervious asphalt surfaces. Peak flood crest expected at 18:30 during high tide. High risk of waterborne bacterial contamination.',
    threatScore: 84,
    evacuationZones: ['Kurla Lowland Colony', 'Bandra-Kurla Transit Corridor', 'Kalina Flood Plain'],
    recommendations: [
      'Deploy motorized inflatable rescue boats to Kurla and Sion stations.',
      'Shut off high-voltage underground transformer stations in Sector 4.',
      'Dispatch medical teams with oral rehydration and leptospirosis prophylaxis.'
    ],
    reportedAt: '2026-11-26T08:30:00Z',
    updatedAt: '2026-11-26T16:10:00Z',
    source: 'Urban Hydrological Gauge Station #12',
    verifiedByAgency: 'Municipal Disaster Command'
  },
  {
    id: 'INC-2026-077',
    title: 'Offshore Fault Seismic Strike (M6.6)',
    type: 'earthquake',
    severity: 'high',
    status: 'monitoring',
    triageStatus: 'verified',
    location: {
      name: 'Hellenic Trench Fault Line',
      region: 'South Aegean Archipelago',
      country: 'Greece',
      coordinates: [35.3387, 25.1442],
      radiusKm: 110,
      elevationMeters: -45
    },
    impact: {
      affectedPopulation: 145000,
      displacedCount: 4800,
      casualties: 0,
      injured: 34,
      infrastructureRisk: 'high'
    },
    telemetry: {
      magnitude: 6.6,
      depthKm: 14.2
    },
    description: 'Sub-sea tectonic rupture registered at 6.6 on Richter scale. Severe shaking felt across island chains. Minor non-destructive tsunami surge of 0.8m recorded.',
    aiSummary: 'Seismic sequence analysis reveals high stress transfer to adjacent fault segment. 42 aftershocks recorded (> M3.5). Structural inspection of historic masonry required.',
    threatScore: 78,
    evacuationZones: ['Heraklion Port Waterfront', 'Chania Old Harbor', 'Coastal Marina Strip'],
    recommendations: [
      'Vacate unreinforced masonry structures until civil engineer certification.',
      'Maintain coastal harbor alert for secondary tsunami ripples.',
      'Check water transmission pipelines for shear fractures.'
    ],
    reportedAt: '2026-11-26T01:12:00Z',
    updatedAt: '2026-11-26T14:45:00Z',
    source: 'European-Mediterranean Seismological Centre',
    verifiedByAgency: 'Hellenic Civil Protection Agency'
  },
  {
    id: 'INC-2026-085',
    title: 'Alpine Valley Mass Landslide',
    type: 'landslide',
    severity: 'moderate',
    status: 'contained',
    triageStatus: 'triaged',
    location: {
      name: 'Gotthard Mountain Corridor',
      region: 'Uri-Ticino Alpine Pass',
      country: 'Switzerland',
      coordinates: [46.5584, 8.5614],
      radiusKm: 20,
      elevationMeters: 1980
    },
    impact: {
      affectedPopulation: 8500,
      displacedCount: 650,
      casualties: 0,
      injured: 4,
      infrastructureRisk: 'moderate'
    },
    telemetry: {
      rainfallMm: 120,
      temperatureC: 3.5
    },
    description: 'Massive debris flow estimated at 250,000 cubic meters sheared from peak following freeze-thaw saturation. Trans-alpine highway A2 severed.',
    aiSummary: 'Debris field stabilized but secondary slope creep detected by satellite interferometry. Heavy earthmoving machinery deployed for rock dam clearing.',
    threatScore: 62,
    evacuationZones: ['Airolo North Valley Hamlet', 'Pass Road Perimeter'],
    recommendations: [
      'Divert commercial freight to San Bernardino Pass route.',
      'Install acoustic micro-seismic sensors along upper cliff face.',
      'Inspect hydro-power reservoir downstream for silt blockage.'
    ],
    reportedAt: '2026-11-25T11:20:00Z',
    updatedAt: '2026-11-26T12:00:00Z',
    source: 'Federal Geohazard Early Warning Network',
    verifiedByAgency: 'Swiss Federal Office for Civil Protection'
  },
  {
    id: 'INC-2026-088',
    title: 'Arctic Polar Vortex Severe Blizzard',
    type: 'severe_weather',
    severity: 'high',
    status: 'active',
    triageStatus: 'verified',
    location: {
      name: 'Upper Midwest Plains Metro',
      region: 'Minnesota-Wisconsin Corridor',
      country: 'United States',
      coordinates: [44.9778, -93.2650],
      radiusKm: 140,
      elevationMeters: 250
    },
    impact: {
      affectedPopulation: 890000,
      displacedCount: 3100,
      casualties: 0,
      injured: 19,
      infrastructureRisk: 'high'
    },
    telemetry: {
      windSpeedKph: 88,
      gustKph: 105,
      temperatureC: -26.5,
      rainfallMm: 45 // Snow equivalent
    },
    description: 'Historic blizzard conditions with zero-visibility ground blizzards. Wind chill values approaching -42°C. Over 65,000 households without electricity.',
    aiSummary: 'Frostbite risk occurs in under 10 minutes on exposed skin. Power restoration crews severely hampered by drifting snow up to 2.5 meters high.',
    threatScore: 82,
    evacuationZones: ['Rural Dakota County Outskirts', 'Twin Cities Mobile Home Parks'],
    recommendations: [
      'Open emergency 24/7 warming centers with backup diesel generators.',
      'Ban non-emergency vehicular travel on interstate highways I-94 and I-35.',
      'Conduct automated welfare calls to elderly and medically vulnerable residents.'
    ],
    reportedAt: '2026-11-26T06:00:00Z',
    updatedAt: '2026-11-26T16:00:00Z',
    source: 'National Weather Service Polar Tracking',
    verifiedByAgency: 'State Emergency Operations Center'
  }
];

export const MOCK_RESOURCES: EmergencyResource[] = [
  {
    id: 'RES-001',
    name: 'Apollo Apex Trauma & Emergency Center',
    category: 'hospital',
    location: {
      name: 'Coastal City Medical District',
      address: 'Harbor Blvd 402, Visakhapatnam',
      coordinates: [17.7215, 83.3050],
      distanceKm: 8.4
    },
    status: 'operational',
    capacity: {
      current: 420,
      max: 550
    },
    contact: {
      phone: '+91 891 272 5000',
      emergencyHotline: '108',
      coordinator: 'Dr. Anita Roy (Chief Medical Officer)'
    },
    services: ['Level 1 Trauma', 'Amphibious Ambulance', 'Burn Unit', 'Blood Bank', 'Decontamination'],
    supplyStock: {
      medical: 'adequate',
      rations: 'adequate',
      water: 'adequate'
    },
    updatedAt: '2026-11-26T16:05:00Z'
  },
  {
    id: 'RES-002',
    name: 'Sector 4 Reinforced Cyclone Haven',
    category: 'shelter',
    location: {
      name: 'Highland Municipal Complex',
      address: 'Hilltop Road, Zone 2',
      coordinates: [17.7550, 83.2500],
      distanceKm: 12.1
    },
    status: 'near_capacity',
    capacity: {
      current: 2840,
      max: 3000
    },
    contact: {
      phone: '+91 891 255 1122',
      emergencyHotline: '1077',
      coordinator: 'Commander R. Sharma (Civil Defense)'
    },
    services: ['Reinforced Concrete Shell', 'Diesel Generator Grid', 'Child Care Hub', 'Satellite Comms'],
    supplyStock: {
      medical: 'adequate',
      rations: 'adequate',
      water: 'critical'
    },
    updatedAt: '2026-11-26T15:40:00Z'
  },
  {
    id: 'RES-003',
    name: 'Central Fire & Technical Rescue Depot #7',
    category: 'fire_station',
    location: {
      name: 'Westside Logistics Sector',
      address: 'Industrial Avenue 88',
      coordinates: [17.7010, 83.1890],
      distanceKm: 15.3
    },
    status: 'operational',
    capacity: {
      current: 18,
      max: 20
    },
    contact: {
      phone: '+91 891 289 4400',
      emergencyHotline: '101',
      coordinator: 'Captain Liam Vance'
    },
    services: ['High-Water Rescue Boats', 'Thermal Drone Recon', 'Hazardous Material Handling'],
    supplyStock: {
      medical: 'adequate',
      rations: 'adequate',
      water: 'adequate'
    },
    updatedAt: '2026-11-26T16:15:00Z'
  },
  {
    id: 'RES-004',
    name: 'Red Cross Forward Humanitarian Hub',
    category: 'relief_center',
    location: {
      name: 'Civic Exhibition Grounds',
      address: 'Pavilion Drive, Sector 1',
      coordinates: [17.7340, 83.3150],
      distanceKm: 9.2
    },
    status: 'operational',
    capacity: {
      current: 1200,
      max: 2500
    },
    contact: {
      phone: '+91 891 290 8822',
      emergencyHotline: '112',
      coordinator: 'Elena Rostova (Field Lead)'
    },
    services: ['Food Rations Distribution', 'Water Purification Plant', 'Family Reunification Desk'],
    supplyStock: {
      medical: 'adequate',
      rations: 'adequate',
      water: 'adequate'
    },
    updatedAt: '2026-11-26T15:50:00Z'
  },
  {
    id: 'RES-005',
    name: 'Sierra Wildland Fire Command Base',
    category: 'fire_station',
    location: {
      name: 'Foothills Airfield',
      address: 'Helibase Way 10, Mariposa',
      coordinates: [37.5120, -119.9800],
      distanceKm: 34.0
    },
    status: 'operational',
    capacity: {
      current: 65,
      max: 80
    },
    contact: {
      phone: '+1 209 555 0192',
      emergencyHotline: '911',
      coordinator: 'Battalion Chief M. Hernandez'
    },
    services: ['Type 1 Helitack Unit', 'Bulldozer Strike Team', 'Smokejumper Transit'],
    supplyStock: {
      medical: 'adequate',
      rations: 'adequate',
      water: 'adequate'
    },
    updatedAt: '2026-11-26T15:30:00Z'
  },
  {
    id: 'RES-006',
    name: 'Kurla Civic Emergency Evacuation Center',
    category: 'shelter',
    location: {
      name: 'Kurla Sports Arena',
      address: 'LBS Marg, Kurla West',
      coordinates: [19.0680, 72.8850],
      distanceKm: 3.1
    },
    status: 'full',
    capacity: {
      current: 2500,
      max: 2500
    },
    contact: {
      phone: '+91 22 2652 0900',
      emergencyHotline: '1916',
      coordinator: 'S. Patil (Ward Officer)'
    },
    services: ['Dry Blankets', 'Hot Meals', 'First Aid Station', 'Ambulance Shuttle'],
    supplyStock: {
      medical: 'critical',
      rations: 'adequate',
      water: 'critical'
    },
    updatedAt: '2026-11-26T16:12:00Z'
  }
];

export const MOCK_ALERTS: EmergencyAlert[] = [
  {
    id: 'ALT-901',
    headline: 'IMMEDIATE EVACUATION ORDER: Super Cyclone Hesper Shoreline Surge',
    severity: 'critical',
    targetArea: 'Andhra-Odisha Maritime Belt (Within 15km of coast)',
    disasterType: 'cyclone',
    instructions: [
      'Move inland immediately to concrete multi-story shelters.',
      'Do not attempt to cross coastal causeways or estuaries.',
      'Keep battery-operated emergency radios tuned to 98.4 FM.'
    ],
    broadcastTime: '2026-11-26T15:00:00Z',
    expiresAt: '2026-11-27T06:00:00Z',
    active: true,
    issuedBy: 'Joint Disaster Management Authority'
  },
  {
    id: 'ALT-902',
    headline: 'CRITICAL AIR QUALITY & EVACUATION WARNING: Pine Crest Fire Expansion',
    severity: 'critical',
    targetArea: 'Sierra Foothills Sector 4 & Cedar Canyon',
    disasterType: 'wildfire',
    instructions: [
      'Evacuate immediately via Highway 120 Westbound.',
      'Close all residential ventilation dampers and windows.',
      'Turn on vehicle headlights through dense particulate smoke.'
    ],
    broadcastTime: '2026-11-26T14:30:00Z',
    expiresAt: '2026-11-27T02:00:00Z',
    active: true,
    issuedBy: 'Interagency Wildfire Command'
  },
  {
    id: 'ALT-903',
    headline: 'FLASH FLOOD EMERGENCY: Rapid River Inundation Mithi Catchment',
    severity: 'warning',
    targetArea: 'Mumbai Suburbs - Kurla, Sion, Bandra East',
    disasterType: 'flood',
    instructions: [
      'Avoid all subway and underground pedestrian underpasses.',
      'Do not drive through standing water of unknown depth.',
      'Move valuable electronic equipment and pharmaceuticals to upper floors.'
    ],
    broadcastTime: '2026-11-26T13:45:00Z',
    expiresAt: '2026-11-26T22:00:00Z',
    active: true,
    issuedBy: 'Municipal Hydro-Meteorological Center'
  },
  {
    id: 'ALT-904',
    headline: 'LIFE-THREATENING COLD ADVISORY: Polar Vortex Windchill Alert',
    severity: 'warning',
    targetArea: 'Minnesota Twin Cities & Red River Valley',
    disasterType: 'severe_weather',
    instructions: [
      'Avoid prolonged outdoor exposure; frostbite danger in 10 minutes.',
      'Keep winter survival kit and extra thermal blankets in automobiles.',
      'Ensure space heaters have 3-foot clearance from combustible materials.'
    ],
    broadcastTime: '2026-11-26T12:00:00Z',
    expiresAt: '2026-11-27T18:00:00Z',
    active: true,
    issuedBy: 'National Severe Weather Bureau'
  }
];

export const MOCK_REGIONAL_RISKS: RegionalRiskMetric[] = [
  {
    id: 'RSK-01',
    region: 'South Asian Coastal Estuaries',
    country: 'India / Bangladesh',
    coordinates: [18.5, 84.0],
    compositeRiskScore: 94,
    category: 'Critical',
    primaryHazard: 'cyclone',
    factors: {
      environmental: 98,
      populationDensity: 92,
      infrastructureVulnerability: 88,
      earlyWarningCoverage: 90
    },
    trend: 'increasing',
    alertCount: 14
  },
  {
    id: 'RSK-02',
    region: 'Western Sierra Forestry Belt',
    country: 'United States',
    coordinates: [37.8, -119.5],
    compositeRiskScore: 89,
    category: 'Critical',
    primaryHazard: 'wildfire',
    factors: {
      environmental: 95,
      populationDensity: 65,
      infrastructureVulnerability: 82,
      earlyWarningCoverage: 88
    },
    trend: 'increasing',
    alertCount: 9
  },
  {
    id: 'RSK-03',
    region: 'Western Ghats Urban Catchment',
    country: 'India',
    coordinates: [19.1, 73.0],
    compositeRiskScore: 82,
    category: 'High',
    primaryHazard: 'flood',
    factors: {
      environmental: 85,
      populationDensity: 98,
      infrastructureVulnerability: 84,
      earlyWarningCoverage: 78
    },
    trend: 'stable',
    alertCount: 11
  },
  {
    id: 'RSK-04',
    region: 'Aegean Tectonic Arc',
    country: 'Greece',
    coordinates: [35.5, 25.2],
    compositeRiskScore: 76,
    category: 'High',
    primaryHazard: 'earthquake',
    factors: {
      environmental: 82,
      populationDensity: 68,
      infrastructureVulnerability: 74,
      earlyWarningCoverage: 85
    },
    trend: 'stable',
    alertCount: 6
  },
  {
    id: 'RSK-05',
    region: 'Central Alps Transit Corridors',
    country: 'Switzerland',
    coordinates: [46.6, 8.6],
    compositeRiskScore: 58,
    category: 'Moderate',
    primaryHazard: 'landslide',
    factors: {
      environmental: 72,
      populationDensity: 42,
      infrastructureVulnerability: 60,
      earlyWarningCoverage: 95
    },
    trend: 'decreasing',
    alertCount: 3
  },
  {
    id: 'RSK-06',
    region: 'Upper Mississippi Plains',
    country: 'United States',
    coordinates: [45.0, -93.3],
    compositeRiskScore: 79,
    category: 'High',
    primaryHazard: 'severe_weather',
    factors: {
      environmental: 90,
      populationDensity: 74,
      infrastructureVulnerability: 68,
      earlyWarningCoverage: 92
    },
    trend: 'increasing',
    alertCount: 8
  }
];

export const MOCK_STATS: DashboardStats = {
  activeDisasters: 6,
  criticalZones: 2,
  atRiskPopulation: 2035500,
  evacuatedCount: 133250,
  sheltersOpen: 142,
  emergencyUnitsDeployed: 485,
  systemReadinessPercent: 94.6,
  lastSync: '2026-11-26T16:30:00Z'
};

export const MOCK_SENSOR_TIMELINE = [
  { time: '00:00', threatLevel: 42, activeSensors: 1120, emergencyCalls: 45 },
  { time: '03:00', threatLevel: 48, activeSensors: 1135, emergencyCalls: 62 },
  { time: '06:00', threatLevel: 65, activeSensors: 1210, emergencyCalls: 180 },
  { time: '09:00', threatLevel: 78, activeSensors: 1340, emergencyCalls: 340 },
  { time: '12:00', threatLevel: 88, activeSensors: 1490, emergencyCalls: 512 },
  { time: '15:00', threatLevel: 94, activeSensors: 1580, emergencyCalls: 680 },
  { time: '16:30', threatLevel: 92, activeSensors: 1612, emergencyCalls: 624 }
];

export const MOCK_DISASTER_DISTRIBUTION = [
  { name: 'Cyclone', count: 1, percentage: 17, color: '#06b6d4' },
  { name: 'Wildfire', count: 1, percentage: 17, color: '#f97316' },
  { name: 'Flood', count: 1, percentage: 17, color: '#3b82f6' },
  { name: 'Earthquake', count: 1, percentage: 17, color: '#eab308' },
  { name: 'Landslide', count: 1, percentage: 17, color: '#a855f7' },
  { name: 'Blizzard', count: 1, percentage: 17, color: '#38bdf8' }
];
