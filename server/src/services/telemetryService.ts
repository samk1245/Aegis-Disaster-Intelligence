import { isDbConnected } from '../config/db';
import { Disaster } from '../models/Disaster';
import { Alert } from '../models/Alert';
import { upsertMemoryAlerts, upsertMemoryDisasters } from '../utils/memoryStore';
import {
  MappedAlertPayload,
  MappedDisasterPayload,
  WeatherTelemetrySnapshot,
  mapGdacsFeatureToDisaster,
  mapNoaaFeatureToAlert,
  mapOpenMeteoToTelemetry,
  mapOpenWeatherToTelemetry,
  mapUsgsFeatureToDisaster,
} from './telemetryMappers';

export type ProviderHealthState = 'online' | 'cached' | 'degraded' | 'offline' | 'idle';

export interface ProviderStatus {
  provider: 'usgs' | 'noaa' | 'gdacs' | 'weather';
  label: string;
  status: ProviderHealthState;
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  recordsFetched: number;
  recordsUpserted: number;
  latencyMs: number | null;
  error?: string;
}

export interface TelemetrySyncReport {
  syncedAt: string;
  fromCache: boolean;
  totalDisastersUpserted: number;
  totalAlertsUpserted: number;
  providers: Record<'usgs' | 'noaa' | 'gdacs' | 'weather', ProviderStatus>;
}

const DEFAULT_TIMEOUT_MS = 6000;
const FEED_CACHE_TTL_MS = Number(process.env.TELEMETRY_CACHE_TTL_MS || 5 * 60 * 1000);
const WEATHER_CACHE_TTL_MS = 3 * 60 * 1000;

const USGS_FEED_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson';
const NOAA_ALERTS_URL = 'https://api.weather.gov/alerts/active?status=actual&severity=Extreme,Severe';
const GDACS_EVENTS_URL = 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?alertlevel=Orange;Red';

let lastSyncTimestamp = 0;
let lastSyncReport: TelemetrySyncReport | null = null;
const weatherCache = new Map<string, { expiresAt: number; snapshot: WeatherTelemetrySnapshot }>();

const providerStatuses: Record<'usgs' | 'noaa' | 'gdacs' | 'weather', ProviderStatus> = {
  usgs: {
    provider: 'usgs',
    label: 'USGS Seismic Feed',
    status: 'idle',
    lastAttemptAt: null,
    lastSuccessAt: null,
    recordsFetched: 0,
    recordsUpserted: 0,
    latencyMs: null,
  },
  noaa: {
    provider: 'noaa',
    label: 'NOAA / NWS Active Alerts',
    status: 'idle',
    lastAttemptAt: null,
    lastSuccessAt: null,
    recordsFetched: 0,
    recordsUpserted: 0,
    latencyMs: null,
  },
  gdacs: {
    provider: 'gdacs',
    label: 'GDACS Global Hazards',
    status: 'idle',
    lastAttemptAt: null,
    lastSuccessAt: null,
    recordsFetched: 0,
    recordsUpserted: 0,
    latencyMs: null,
  },
  weather: {
    provider: 'weather',
    label: 'Live Weather Telemetry',
    status: 'idle',
    lastAttemptAt: null,
    lastSuccessAt: null,
    recordsFetched: 0,
    recordsUpserted: 0,
    latencyMs: null,
  },
};

function hasConfiguredOpenWeatherKey(): boolean {
  const key = process.env.WEATHER_API_KEY?.trim();
  return Boolean(key && key !== 'your_weather_api_key_here');
}

async function fetchJsonWithTimeout(
  url: string,
  fetchImpl: typeof fetch,
  headers: Record<string, string> = {}
): Promise<{ data: any; latencyMs: number }> {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetchImpl(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'AGEIS-Disaster-Intelligence/3.0 (Emergency Operations Telemetry)',
        ...headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return { data, latencyMs: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

async function persistDisasters(items: MappedDisasterPayload[]): Promise<{ inserted: number; updated: number }> {
  if (items.length === 0) return { inserted: 0, updated: 0 };

  if (isDbConnected) {
    let inserted = 0;
    let updated = 0;
    for (const item of items) {
      const existing = await Disaster.findOne({ externalId: item.externalId }).select('_id');
      await Disaster.findOneAndUpdate(
        { externalId: item.externalId },
        { $set: item },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      if (existing) updated++;
      else inserted++;
    }
    return { inserted, updated };
  }

  return upsertMemoryDisasters(items);
}

async function persistAlerts(items: MappedAlertPayload[]): Promise<{ inserted: number; updated: number }> {
  if (items.length === 0) return { inserted: 0, updated: 0 };

  if (isDbConnected) {
    let inserted = 0;
    let updated = 0;
    for (const item of items) {
      const existing = await Alert.findOne({ externalId: item.externalId }).select('_id active');
      const payloadToSet = existing?.active === false ? { ...item, active: false } : item;
      await Alert.findOneAndUpdate(
        { externalId: item.externalId },
        { $set: payloadToSet },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      if (existing) updated++;
      else inserted++;
    }
    return { inserted, updated };
  }

  return upsertMemoryAlerts(items);
}

export async function syncExternalTelemetry(options: {
  force?: boolean;
  fetchImpl?: typeof fetch;
} = {}): Promise<TelemetrySyncReport> {
  const { force = false, fetchImpl = globalThis.fetch } = options;
  const now = Date.now();

  if (!force && lastSyncReport && now - lastSyncTimestamp < FEED_CACHE_TTL_MS) {
    const cachedProviders = { ...providerStatuses };
    for (const key of ['usgs', 'noaa', 'gdacs', 'weather'] as const) {
      if (cachedProviders[key].status === 'online') {
        cachedProviders[key] = { ...cachedProviders[key], status: 'cached' };
      }
    }
    return {
      ...lastSyncReport,
      fromCache: true,
      providers: cachedProviders,
    };
  }

  const attemptIso = new Date().toISOString();

  const [usgsResult, gdacsResult, noaaResult] = await Promise.allSettled([
    fetchJsonWithTimeout(USGS_FEED_URL, fetchImpl),
    fetchJsonWithTimeout(GDACS_EVENTS_URL, fetchImpl),
    fetchJsonWithTimeout(NOAA_ALERTS_URL, fetchImpl, { Accept: 'application/geo+json' }),
  ]);

  let totalDisastersUpserted = 0;
  let totalAlertsUpserted = 0;

  // 1. USGS Earthquakes
  if (usgsResult.status === 'fulfilled') {
    const features = Array.isArray(usgsResult.value.data?.features) ? usgsResult.value.data.features : [];
    const mapped = features
      .slice(0, 8)
      .map(mapUsgsFeatureToDisaster)
      .filter((item: MappedDisasterPayload | null): item is MappedDisasterPayload => item !== null);
    const { inserted, updated } = await persistDisasters(mapped);
    totalDisastersUpserted += inserted + updated;
    providerStatuses.usgs = {
      ...providerStatuses.usgs,
      status: 'online',
      lastAttemptAt: attemptIso,
      lastSuccessAt: attemptIso,
      recordsFetched: features.length,
      recordsUpserted: inserted + updated,
      latencyMs: usgsResult.value.latencyMs,
      error: undefined,
    };
  } else {
    providerStatuses.usgs = {
      ...providerStatuses.usgs,
      status: 'offline',
      lastAttemptAt: attemptIso,
      recordsFetched: 0,
      recordsUpserted: 0,
      latencyMs: null,
      error: usgsResult.reason?.message || 'USGS feed unreachable',
    };
  }

  // 2. GDACS Global Hazards
  if (gdacsResult.status === 'fulfilled') {
    const features = Array.isArray(gdacsResult.value.data?.features) ? gdacsResult.value.data.features : [];
    const mapped = features
      .slice(0, 8)
      .map(mapGdacsFeatureToDisaster)
      .filter((item: MappedDisasterPayload | null): item is MappedDisasterPayload => item !== null);
    const { inserted, updated } = await persistDisasters(mapped);
    totalDisastersUpserted += inserted + updated;
    providerStatuses.gdacs = {
      ...providerStatuses.gdacs,
      status: 'online',
      lastAttemptAt: attemptIso,
      lastSuccessAt: attemptIso,
      recordsFetched: features.length,
      recordsUpserted: inserted + updated,
      latencyMs: gdacsResult.value.latencyMs,
      error: undefined,
    };
  } else {
    providerStatuses.gdacs = {
      ...providerStatuses.gdacs,
      status: 'offline',
      lastAttemptAt: attemptIso,
      recordsFetched: 0,
      recordsUpserted: 0,
      latencyMs: null,
      error: gdacsResult.reason?.message || 'GDACS feed unreachable',
    };
  }

  // 3. NOAA Active Severe Alerts
  if (noaaResult.status === 'fulfilled') {
    const features = Array.isArray(noaaResult.value.data?.features) ? noaaResult.value.data.features : [];
    const mapped = features
      .slice(0, 6)
      .map(mapNoaaFeatureToAlert)
      .filter((item: MappedAlertPayload | null): item is MappedAlertPayload => item !== null);
    const { inserted, updated } = await persistAlerts(mapped);
    totalAlertsUpserted += inserted + updated;
    providerStatuses.noaa = {
      ...providerStatuses.noaa,
      status: 'online',
      lastAttemptAt: attemptIso,
      lastSuccessAt: attemptIso,
      recordsFetched: features.length,
      recordsUpserted: inserted + updated,
      latencyMs: noaaResult.value.latencyMs,
      error: undefined,
    };
  } else {
    providerStatuses.noaa = {
      ...providerStatuses.noaa,
      status: 'offline',
      lastAttemptAt: attemptIso,
      recordsFetched: 0,
      recordsUpserted: 0,
      latencyMs: null,
      error: noaaResult.reason?.message || 'NOAA NWS feed unreachable',
    };
  }

  const report: TelemetrySyncReport = {
    syncedAt: attemptIso,
    fromCache: false,
    totalDisastersUpserted,
    totalAlertsUpserted,
    providers: {
      usgs: { ...providerStatuses.usgs },
      noaa: { ...providerStatuses.noaa },
      gdacs: { ...providerStatuses.gdacs },
      weather: { ...providerStatuses.weather },
    },
  };

  lastSyncTimestamp = now;
  lastSyncReport = report;
  return report;
}

export async function getWeatherAtCoordinates(
  lat: number,
  lng: number,
  options: { fetchImpl?: typeof fetch; force?: boolean } = {}
): Promise<WeatherTelemetrySnapshot> {
  const { fetchImpl = globalThis.fetch, force = false } = options;
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (!force && cached && cached.expiresAt > Date.now()) {
    return cached.snapshot;
  }

  const attemptIso = new Date().toISOString();

  // Prefer OpenWeatherMap when WEATHER_API_KEY is configured, otherwise Open-Meteo (zero-key live API)
  if (hasConfiguredOpenWeatherKey()) {
    try {
      const apiKey = encodeURIComponent(process.env.WEATHER_API_KEY!.trim());
      const owmUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`;
      const { data, latencyMs } = await fetchJsonWithTimeout(owmUrl, fetchImpl);
      const snapshot = mapOpenWeatherToTelemetry(data, lat, lng);
      weatherCache.set(cacheKey, { expiresAt: Date.now() + WEATHER_CACHE_TTL_MS, snapshot });
      providerStatuses.weather = {
        ...providerStatuses.weather,
        label: 'OpenWeatherMap Live',
        status: 'online',
        lastAttemptAt: attemptIso,
        lastSuccessAt: attemptIso,
        recordsFetched: 1,
        recordsUpserted: 0,
        latencyMs,
        error: undefined,
      };
      return snapshot;
    } catch (err: any) {
      // Fall through to Open-Meteo
      providerStatuses.weather = {
        ...providerStatuses.weather,
        status: 'degraded',
        lastAttemptAt: attemptIso,
        error: `OpenWeatherMap fallback: ${err.message}`,
      };
    }
  }

  try {
    const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,wind_gusts_10m,surface_pressure,weather_code&wind_speed_unit=kmh`;
    const { data, latencyMs } = await fetchJsonWithTimeout(meteoUrl, fetchImpl);
    const snapshot = mapOpenMeteoToTelemetry(data, lat, lng);
    weatherCache.set(cacheKey, { expiresAt: Date.now() + WEATHER_CACHE_TTL_MS, snapshot });
    providerStatuses.weather = {
      ...providerStatuses.weather,
      label: 'Open-Meteo Live Atmospheric',
      status: 'online',
      lastAttemptAt: attemptIso,
      lastSuccessAt: attemptIso,
      recordsFetched: 1,
      recordsUpserted: 0,
      latencyMs,
      error: undefined,
    };
    return snapshot;
  } catch (err: any) {
    providerStatuses.weather = {
      ...providerStatuses.weather,
      status: 'offline',
      lastAttemptAt: attemptIso,
      latencyMs: null,
      error: err.message || 'Live atmospheric telemetry unreachable',
    };
    return {
      provider: 'offline-fallback',
      available: false,
      coordinates: [lat, lng],
      observedAt: attemptIso,
      message: 'External weather telemetry unavailable — retaining local sensor array readings.',
    };
  }
}

export function getTelemetryStatus() {
  return {
    cacheTtlMs: FEED_CACHE_TTL_MS,
    lastSyncAt: lastSyncReport?.syncedAt || null,
    openWeatherConfigured: hasConfiguredOpenWeatherKey(),
    weatherEngine: hasConfiguredOpenWeatherKey() ? 'OpenWeatherMap + Open-Meteo Fallback' : 'Open-Meteo Live (No Key Required)',
    providers: {
      usgs: { ...providerStatuses.usgs },
      noaa: { ...providerStatuses.noaa },
      gdacs: { ...providerStatuses.gdacs },
      weather: { ...providerStatuses.weather },
    },
  };
}

export function resetTelemetryCacheForTests(): void {
  lastSyncTimestamp = 0;
  lastSyncReport = null;
  weatherCache.clear();
  for (const key of ['usgs', 'noaa', 'gdacs', 'weather'] as const) {
    providerStatuses[key] = {
      ...providerStatuses[key],
      status: 'idle',
      lastAttemptAt: null,
      lastSuccessAt: null,
      recordsFetched: 0,
      recordsUpserted: 0,
      latencyMs: null,
      error: undefined,
    };
  }
}
