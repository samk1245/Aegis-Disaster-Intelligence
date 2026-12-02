export type DisasterType =
  | 'flood'
  | 'wildfire'
  | 'earthquake'
  | 'cyclone'
  | 'landslide'
  | 'severe_weather';

export type SeverityLevel = 'critical' | 'high' | 'moderate' | 'low';

export type IncidentStatus =
  | 'active'
  | 'evacuating'
  | 'contained'
  | 'monitoring'
  | 'resolved';

export type TriageStatus = 'verified' | 'unverified' | 'triaged' | 'in_progress';

export type DashboardModule =
  | 'overview'
  | 'live_map'
  | 'risk'
  | 'digital_twin'
  | 'evacuation'
  | 'rescue'
  | 'sos'
  | 'damage'
  | 'analytics'
  | 'settings';

export type TheaterMode = 'prayagraj' | 'global';

export type DataOriginTag = 'live-api' | 'telemetry-feed' | 'demo-scenario' | 'simulation';

export interface DisasterIncident {
  id: string;
  title: string;
  type: DisasterType;
  severity: SeverityLevel;
  status: IncidentStatus;
  triageStatus: TriageStatus;
  location: {
    name: string;
    region: string;
    country: string;
    coordinates: [number, number]; // [lat, lng]
    radiusKm: number;
    elevationMeters?: number;
  };
  impact: {
    affectedPopulation: number;
    displacedCount: number;
    casualties: number;
    injured: number;
    infrastructureRisk: 'extreme' | 'high' | 'moderate' | 'low';
  };
  telemetry: {
    windSpeedKph?: number;
    gustKph?: number;
    magnitude?: number;
    depthKm?: number;
    waterLevelMeters?: number;
    containmentPercentage?: number;
    airQualityIndex?: number;
    rainfallMm?: number;
    temperatureC?: number;
    humidity?: number;
  };
  description: string;
  aiSummary: string;
  threatScore: number; // 0 - 100
  evacuationZones: string[];
  recommendations: string[];
  reportedAt: string;
  updatedAt: string;
  source: string;
  verifiedByAgency: string;
  isDemoScenario?: boolean;
}

export type ResourceCategory =
  | 'hospital'
  | 'shelter'
  | 'fire_station'
  | 'police'
  | 'relief_center'
  | 'airdrop_hub';

export type ResourceStatus = 'operational' | 'near_capacity' | 'full' | 'offline';

export interface EmergencyResource {
  id: string;
  name: string;
  category: ResourceCategory;
  location: {
    name: string;
    address: string;
    coordinates: [number, number];
    distanceKm: number;
  };
  status: ResourceStatus;
  capacity: {
    current: number;
    max: number;
  };
  contact: {
    phone: string;
    emergencyHotline: string;
    coordinator: string;
  };
  services: string[];
  supplyStock: {
    medical: 'adequate' | 'critical' | 'depleted';
    rations: 'adequate' | 'critical' | 'depleted';
    water: 'adequate' | 'critical' | 'depleted';
  };
  updatedAt: string;
  isDemoScenario?: boolean;
}

export interface EmergencyAlert {
  id: string;
  headline: string;
  severity: 'critical' | 'warning' | 'advisory' | 'info';
  targetArea: string;
  disasterType: DisasterType;
  instructions: string[];
  broadcastTime: string;
  expiresAt: string;
  active: boolean;
  issuedBy: string;
  isDemoScenario?: boolean;
}

export interface RegionalRiskMetric {
  id: string;
  region: string;
  country: string;
  coordinates: [number, number];
  compositeRiskScore: number; // 0-100
  category: 'Critical' | 'High' | 'Moderate' | 'Low';
  primaryHazard: DisasterType;
  factors: {
    environmental: number;
    populationDensity: number;
    infrastructureVulnerability: number;
    earlyWarningCoverage: number;
  };
  trend: 'increasing' | 'stable' | 'decreasing';
  alertCount: number;
}

export interface DashboardStats {
  activeDisasters: number;
  criticalZones: number;
  atRiskPopulation: number;
  evacuatedCount: number;
  sheltersOpen: number;
  emergencyUnitsDeployed: number;
  systemReadinessPercent: number;
  lastSync: string;
}

export interface MapFilterState {
  searchQuery: string;
  selectedTypes: DisasterType[];
  selectedSeverities: SeverityLevel[];
  selectedStatuses: IncidentStatus[];
  showRadiusZones: boolean;
  showResources: boolean;
  showSheltersOnly: boolean;
}

export type TelemetryProviderHealth = 'online' | 'cached' | 'degraded' | 'offline' | 'idle';

export interface TelemetryProviderStatus {
  provider: 'usgs' | 'noaa' | 'gdacs' | 'weather';
  label: string;
  status: TelemetryProviderHealth;
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  recordsFetched: number;
  recordsUpserted: number;
  latencyMs: number | null;
  error?: string;
}

export interface TelemetryStatusPayload {
  cacheTtlMs: number;
  lastSyncAt: string | null;
  openWeatherConfigured: boolean;
  weatherEngine: string;
  providers: Record<'usgs' | 'noaa' | 'gdacs' | 'weather', TelemetryProviderStatus>;
}

export interface TelemetrySyncReport {
  syncedAt: string;
  fromCache: boolean;
  totalDisastersUpserted: number;
  totalAlertsUpserted: number;
  providers: Record<'usgs' | 'noaa' | 'gdacs' | 'weather', TelemetryProviderStatus>;
}

export interface WeatherTelemetrySnapshot {
  provider: 'openweathermap' | 'open-meteo' | 'offline-fallback';
  available: boolean;
  coordinates: [number, number];
  observedAt: string;
  temperatureC?: number;
  humidity?: number;
  windSpeedKph?: number;
  gustKph?: number;
  rainfallMm?: number;
  pressureHpa?: number;
  condition?: string;
  message?: string;
}

export interface FloodRiskZone {
  id: string;
  name: string;
  ward: string;
  center: [number, number];
  baseRadiusMeters: number;
  riskLevel: 'critical' | 'high' | 'moderate' | 'low';
  elevationMeters: number;
  populationEstimate: number;
  waterDepthMeters: number;
}

export interface EvacuationRoute {
  id: string;
  name: string;
  fromSector: string;
  toShelter: string;
  status: 'clear' | 'congested' | 'blocked';
  distanceKm: number;
  estimatedMinutes: number;
  transportMode: 'Vehicle / Bus' | 'Rescue Boat' | 'Foot Corridor';
  waypoints: [number, number][];
}

export interface BlockedRoad {
  id: string;
  roadName: string;
  sector: string;
  reason: string;
  waterDepthCm: number;
  status: 'submerged' | 'structural_risk' | 'restricted';
  reportedAt: string;
}

export interface RescueTeam {
  id: string;
  callsign: string;
  agency: 'NDRF' | 'SDRF' | 'Medical' | 'Civil Defense' | 'Drone Recon';
  specialty: string;
  personnelCount: number;
  assets: string;
  status: 'deployed' | 'en_route' | 'standby' | 'resupply';
  assignedSector: string;
  assignedIncidentId?: string;
  assignedIncidentTitle?: string;
  responseProgress: number; // 0 - 100
  coordinates: [number, number];
  etaMinutes?: number;
  lastCheckIn: string;
}

export interface AegisNotification {
  id: string;
  category: 'alert' | 'risk' | 'sos' | 'rescue';
  title: string;
  detail: string;
  timestamp: string;
  severity: 'critical' | 'warning' | 'info';
  targetModule: DashboardModule;
  originLabel: string;
}

export interface CitizenSosReport {
  id: string;
  title: string;
  incidentType: DisasterType | 'other';
  description: string;
  location: {
    name: string;
    address?: string;
    coordinates: [number, number];
  };
  reporterName?: string;
  reporterContact?: string;
  status: 'unverified' | 'verified' | 'resolved' | 'rejected';
  urgency: 'critical' | 'high' | 'medium' | 'low';
  verifiedBy?: string;
  verificationNotes?: string;
  reportedAt: string;
  updatedAt?: string;
  isDemoScenario?: boolean;
}

export interface DamageRecord {
  id: string;
  assetName: string;
  category: 'Road & Bridge' | 'Power & Substation' | 'Water Utility' | 'Residential Ward' | 'Hospital / School';
  sector: string;
  severity: 'critical' | 'high' | 'moderate' | 'low';
  impactDescription: string;
  estimatedAffected: number;
  inspectionStatus: 'pending' | 'inspected' | 'repair_dispatched';
  priorityRank: number;
}

export interface WaterGaugeReading {
  station: string;
  river: 'Ganga' | 'Yamuna';
  currentMeters: number;
  warningMeters: number;
  dangerMeters: number;
  trend: 'rising' | 'steady' | 'receding';
  rateCmPerHour: number;
  history: { time: string; level: number }[];
}

export interface ActivityFeedItem {
  id: string;
  timestamp: string;
  category: 'telemetry' | 'rescue' | 'alert' | 'sos' | 'evacuation' | 'simulation';
  message: string;
  sector: string;
  origin: DataOriginTag;
}

export interface AegisSettings {
  operatorName: string;
  operatorRole: string;
  commandUnit: string;
  defaultTheater: TheaterMode;
  autoRefreshSeconds: 0 | 30 | 60 | 180;
  alertSoundEnabled: boolean;
  showDemoBadges: boolean;
  units: 'metric' | 'imperial';
  emailAlerts: boolean;
  smsEscalation: boolean;
}
