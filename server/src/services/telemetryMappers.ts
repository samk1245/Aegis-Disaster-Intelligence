export type MappedDisasterPayload = {
  externalId: string;
  feedProvider: 'usgs' | 'gdacs';
  title: string;
  type: 'flood' | 'wildfire' | 'earthquake' | 'cyclone' | 'landslide' | 'severe_weather';
  severity: 'critical' | 'high' | 'moderate' | 'low';
  status: 'active' | 'evacuating' | 'contained' | 'monitoring' | 'resolved';
  triageStatus: 'verified' | 'unverified' | 'triaged' | 'in_progress';
  location: {
    name: string;
    region: string;
    country: string;
    coordinates: [number, number]; // [lat, lng]
    radiusKm: number;
    elevationMeters?: number;
  };
  geoPoint: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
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
  threatScore: number;
  evacuationZones: string[];
  recommendations: string[];
  reportedAt: Date;
  updatedAt: Date;
  source: string;
  verifiedByAgency: string;
};

export type MappedAlertPayload = {
  externalId: string;
  feedProvider: 'noaa';
  headline: string;
  severity: 'critical' | 'warning' | 'advisory' | 'info';
  targetArea: string;
  disasterType: 'flood' | 'wildfire' | 'earthquake' | 'cyclone' | 'landslide' | 'severe_weather';
  instructions: string[];
  broadcastTime: Date;
  expiresAt: Date;
  active: boolean;
  issuedBy: string;
};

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

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function extractPlaceParts(place: string): { name: string; region: string; country: string } {
  const cleaned = (place || 'Unverified Seismic Sector').trim();
  const commaParts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  if (commaParts.length >= 2) {
    return {
      name: cleaned,
      region: commaParts[0],
      country: commaParts[commaParts.length - 1],
    };
  }
  return {
    name: cleaned,
    region: cleaned,
    country: 'International',
  };
}

export function mapUsgsFeatureToDisaster(feature: any): MappedDisasterPayload | null {
  const coords = feature?.geometry?.coordinates;
  const props = feature?.properties;
  if (!Array.isArray(coords) || coords.length < 2 || !props) return null;

  const lng = Number(coords[0]);
  const lat = Number(coords[1]);
  const depthKm = coords[2] !== undefined ? Math.max(0, Math.round(Number(coords[2]) * 10) / 10) : 10;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const mag = Number(props.mag ?? 4.5);
  const hasTsunami = Number(props.tsunami) === 1;
  const severity: MappedDisasterPayload['severity'] =
    mag >= 6.5 || hasTsunami ? 'critical' : mag >= 5.5 ? 'high' : mag >= 4.5 ? 'moderate' : 'low';

  const baseScore = Math.round((mag - 3.5) * 18) + (depthKm < 25 ? 10 : 0) + (hasTsunami ? 14 : 0);
  const threatScore = clamp(baseScore, 28, 98);

  const place = String(props.place || `Seismic Sector (${lat.toFixed(2)}, ${lng.toFixed(2)})`);
  const { name, region, country } = extractPlaceParts(place);
  const radiusKm = clamp(Math.round(Math.pow(2, mag - 2.5) * 12), 20, 250);
  const estimatedPop = Math.round(Math.pow(10, clamp(mag - 1.2, 2.5, 5.7)));
  const estimatedDisplaced = severity === 'critical' ? Math.round(estimatedPop * 0.12) : Math.round(estimatedPop * 0.03);

  const rawId = String(feature.id || `${lat.toFixed(3)}-${lng.toFixed(3)}-${props.time || Date.now()}`);
  const eventTime = props.time ? new Date(Number(props.time)) : new Date();
  const updatedTime = props.updated ? new Date(Number(props.updated)) : eventTime;

  const recommendations = [
    'Execute Drop, Cover, and Hold On during aftershock sequences.',
    'Inspect gas, electrical, and structural foundations before re-entry.',
  ];
  if (hasTsunami) {
    recommendations.unshift('TSUNAMI ADVISORY: Relocate immediately to elevation > 30m or > 3km inland.');
  }

  return {
    externalId: `usgs-${rawId}`,
    feedProvider: 'usgs',
    title: `M${mag.toFixed(1)} Earthquake — ${place}`,
    type: 'earthquake',
    severity,
    status: severity === 'critical' ? 'evacuating' : severity === 'high' ? 'active' : 'monitoring',
    triageStatus: 'verified',
    location: {
      name,
      region,
      country,
      coordinates: [lat, lng],
      radiusKm,
    },
    geoPoint: {
      type: 'Point',
      coordinates: [lng, lat],
    },
    impact: {
      affectedPopulation: estimatedPop,
      displacedCount: estimatedDisplaced,
      casualties: 0,
      injured: severity === 'critical' ? 12 : 0,
      infrastructureRisk: severity === 'critical' ? 'extreme' : severity === 'high' ? 'high' : 'moderate',
    },
    telemetry: {
      magnitude: Math.round(mag * 10) / 10,
      depthKm,
    },
    description: `Live USGS seismic event detected at depth ${depthKm} km near ${place}. ${
      hasTsunami ? 'Tsunami monitoring bulletin active.' : 'Monitoring regional fault lines for aftershocks.'
    }`,
    aiSummary: `Automated USGS assessment: Magnitude ${mag.toFixed(1)} tremor at ${depthKm} km hypocentral depth. ${
      hasTsunami
        ? 'Coastal tsunami inundation models triggered; prioritize vertical evacuation.'
        : 'Assess critical bridges, hospitals, and lifeline utilities within impact radius.'
    }`,
    threatScore,
    evacuationZones: hasTsunami ? [`Coastal Belt near ${region}`, 'Low-lying Harbor Sectors'] : [],
    recommendations,
    reportedAt: eventTime,
    updatedAt: updatedTime,
    source: 'USGS Seismic Feed (Live)',
    verifiedByAgency: 'U.S. Geological Survey (NEIC)',
  };
}

function mapGdacsEventType(code: string): MappedDisasterPayload['type'] {
  switch ((code || '').toUpperCase()) {
    case 'TC':
      return 'cyclone';
    case 'FL':
      return 'flood';
    case 'EQ':
      return 'earthquake';
    case 'WF':
      return 'wildfire';
    case 'LS':
      return 'landslide';
    default:
      return 'severe_weather';
  }
}

export function mapGdacsFeatureToDisaster(feature: any): MappedDisasterPayload | null {
  const coords = feature?.geometry?.coordinates;
  const props = feature?.properties;
  if (!Array.isArray(coords) || coords.length < 2 || !props) return null;

  const lng = Number(coords[0]);
  const lat = Number(coords[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const alertLevel = String(props.alertlevel || 'Orange').toLowerCase();
  const severity: MappedDisasterPayload['severity'] =
    alertLevel === 'red' ? 'critical' : alertLevel === 'orange' ? 'high' : 'moderate';

  const type = mapGdacsEventType(String(props.eventtype || ''));
  const eventName = String(props.eventname || props.name || `${type.toUpperCase()} Alert`);
  const country = String(props.country || 'International');
  const rawScore = Number(props.alertscore ?? (severity === 'critical' ? 3 : 2));
  const threatScore = clamp(Math.round(severity === 'critical' ? 84 + rawScore * 3 : 66 + rawScore * 4), 45, 97);

  const eventId = String(props.eventid || feature.id || `${lat.toFixed(2)}-${lng.toFixed(2)}`);
  const eventTypeCode = String(props.eventtype || 'GEN').toLowerCase();
  const populationNum = Number(props.population?.value ?? props.severitydata?.severity ?? 25000);
  const affectedPopulation = Number.isFinite(populationNum) && populationNum > 0 ? Math.round(populationNum) : 25000;

  const reportedAt = props.fromdate ? new Date(props.fromdate) : new Date();
  const updatedAt = props.datemodified ? new Date(props.datemodified) : new Date();

  return {
    externalId: `gdacs-${eventTypeCode}-${eventId}`,
    feedProvider: 'gdacs',
    title: String(props.name || `GDACS ${alertLevel.toUpperCase()}: ${eventName}`),
    type,
    severity,
    status: severity === 'critical' ? 'evacuating' : 'active',
    triageStatus: 'verified',
    location: {
      name: eventName,
      region: country,
      country,
      coordinates: [lat, lng],
      radiusKm: type === 'cyclone' ? 160 : type === 'flood' ? 75 : 55,
    },
    geoPoint: {
      type: 'Point',
      coordinates: [lng, lat],
    },
    impact: {
      affectedPopulation,
      displacedCount: Math.round(affectedPopulation * (severity === 'critical' ? 0.14 : 0.05)),
      casualties: 0,
      injured: 0,
      infrastructureRisk: severity === 'critical' ? 'extreme' : 'high',
    },
    telemetry: {
      windSpeedKph: type === 'cyclone' && props.severitydata?.severity ? Number(props.severitydata.severity) : undefined,
      magnitude: type === 'earthquake' && props.severitydata?.severity ? Number(props.severitydata.severity) : undefined,
    },
    description: String(
      props.description || `Global Disaster Alert and Coordination System (${alertLevel.toUpperCase()}) bulletin for ${country}.`
    ),
    aiSummary: `GDACS ${alertLevel.toUpperCase()} Alert: Multi-hazard coordination active in ${country}. Pre-position logistics corridors and monitor satellite pass telemetry.`,
    threatScore,
    evacuationZones: severity === 'critical' ? [`Primary Impact Sector — ${country}`] : [],
    recommendations: [
      'Coordinate regional civil defense & humanitarian shelter readiness.',
      'Monitor GDACS satellite footprint updates and local emergency advisories.',
    ],
    reportedAt: Number.isNaN(reportedAt.getTime()) ? new Date() : reportedAt,
    updatedAt: Number.isNaN(updatedAt.getTime()) ? new Date() : updatedAt,
    source: 'GDACS Global Feed (Live)',
    verifiedByAgency: 'UN / EC GDACS Coordination',
  };
}

function mapNoaaEventToDisasterType(eventName: string): MappedAlertPayload['disasterType'] {
  const lower = (eventName || '').toLowerCase();
  if (lower.includes('flood') || lower.includes('flash')) return 'flood';
  if (lower.includes('fire') || lower.includes('smoke')) return 'wildfire';
  if (lower.includes('hurricane') || lower.includes('tropical') || lower.includes('typhoon') || lower.includes('cyclone')) {
    return 'cyclone';
  }
  if (lower.includes('tsunami') || lower.includes('earthquake')) return 'earthquake';
  if (lower.includes('landslide') || lower.includes('debris')) return 'landslide';
  return 'severe_weather';
}

export function mapNoaaFeatureToAlert(feature: any): MappedAlertPayload | null {
  const props = feature?.properties;
  if (!props || !props.event) return null;

  const rawId = String(props.id || feature.id || `${props.event}-${props.sent || Date.now()}`);
  const noaaSeverity = String(props.severity || '').toLowerCase();
  const severity: MappedAlertPayload['severity'] =
    noaaSeverity === 'extreme' ? 'critical' : noaaSeverity === 'severe' ? 'warning' : 'advisory';

  const rawInstructions = String(props.instruction || props.description || '')
    .split(/\n+|\.\s+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 12)
    .slice(0, 4);

  const instructions =
    rawInstructions.length > 0
      ? rawInstructions
      : ['Monitor NOAA Weather Radio and comply with local emergency management orders.'];

  const broadcastTime = props.effective || props.sent ? new Date(props.effective || props.sent) : new Date();
  const expiresAt = props.expires
    ? new Date(props.expires)
    : new Date(Date.now() + 12 * 3600 * 1000);

  return {
    externalId: `noaa-${rawId}`,
    feedProvider: 'noaa',
    headline: String(props.headline || `${props.event} — ${props.areaDesc || 'Active Sector'}`),
    severity,
    targetArea: String(props.areaDesc || 'NOAA Monitored Sector'),
    disasterType: mapNoaaEventToDisasterType(String(props.event)),
    instructions,
    broadcastTime: Number.isNaN(broadcastTime.getTime()) ? new Date() : broadcastTime,
    expiresAt: Number.isNaN(expiresAt.getTime()) ? new Date(Date.now() + 12 * 3600 * 1000) : expiresAt,
    active: true,
    issuedBy: String(props.senderName || 'NOAA National Weather Service'),
  };
}

export function mapOpenWeatherToTelemetry(data: any, lat: number, lng: number): WeatherTelemetrySnapshot {
  const windMs = Number(data?.wind?.speed ?? 0);
  const gustMs = data?.wind?.gust !== undefined ? Number(data.wind.gust) : undefined;
  return {
    provider: 'openweathermap',
    available: true,
    coordinates: [lat, lng],
    observedAt: new Date().toISOString(),
    temperatureC: data?.main?.temp !== undefined ? Math.round(Number(data.main.temp) * 10) / 10 : undefined,
    humidity: data?.main?.humidity !== undefined ? Math.round(Number(data.main.humidity)) : undefined,
    windSpeedKph: Math.round(windMs * 3.6 * 10) / 10,
    gustKph: gustMs !== undefined ? Math.round(gustMs * 3.6 * 10) / 10 : undefined,
    rainfallMm: data?.rain?.['1h'] !== undefined ? Number(data.rain['1h']) : 0,
    pressureHpa: data?.main?.pressure !== undefined ? Math.round(Number(data.main.pressure)) : undefined,
    condition: data?.weather?.[0]?.description || data?.weather?.[0]?.main || 'Clear',
  };
}

function wmoWeatherCodeToText(code: number | undefined): string {
  if (code === undefined) return 'Observed';
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Fog / Haze';
  if (code <= 67) return 'Rain / Precipitation';
  if (code <= 77) return 'Snow / Blizzard';
  if (code <= 82) return 'Heavy Rain Showers';
  if (code >= 95) return 'Thunderstorm / Severe Convection';
  return 'Active Weather';
}

export function mapOpenMeteoToTelemetry(data: any, lat: number, lng: number): WeatherTelemetrySnapshot {
  const current = data?.current || {};
  return {
    provider: 'open-meteo',
    available: true,
    coordinates: [lat, lng],
    observedAt: current.time ? new Date(current.time).toISOString() : new Date().toISOString(),
    temperatureC: current.temperature_2m !== undefined ? Math.round(Number(current.temperature_2m) * 10) / 10 : undefined,
    humidity: current.relative_humidity_2m !== undefined ? Math.round(Number(current.relative_humidity_2m)) : undefined,
    windSpeedKph: current.wind_speed_10m !== undefined ? Math.round(Number(current.wind_speed_10m) * 10) / 10 : undefined,
    gustKph: current.wind_gusts_10m !== undefined ? Math.round(Number(current.wind_gusts_10m) * 10) / 10 : undefined,
    rainfallMm: current.precipitation !== undefined ? Math.round(Number(current.precipitation) * 10) / 10 : 0,
    pressureHpa: current.surface_pressure !== undefined ? Math.round(Number(current.surface_pressure)) : undefined,
    condition: wmoWeatherCodeToText(current.weather_code),
  };
}
