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
    environmental: number; // 0-100
    populationDensity: number; // 0-100
    infrastructureVulnerability: number; // 0-100
    earlyWarningCoverage: number; // 0-100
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
