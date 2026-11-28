import {
  DisasterIncident,
  EmergencyResource,
  EmergencyAlert,
  RegionalRiskMetric,
  DashboardStats,
  TelemetryStatusPayload,
  TelemetrySyncReport,
  WeatherTelemetrySnapshot,
} from '../types/disaster';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export interface BackendHealth {
  status: string;
  version: string;
  database: {
    connected: boolean;
    engine: string;
  };
  telemetry?: TelemetryStatusPayload;
}

export interface ApiSyncPayload {
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  alerts: EmergencyAlert[];
  risks: RegionalRiskMetric[];
  stats: DashboardStats;
  source: string;
  dbEngine: string;
  telemetry?: TelemetryStatusPayload;
}

async function fetchJson<T>(endpoint: string, init?: RequestInit, timeoutMs = 4500): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} on ${endpoint}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchCommandCenterData(): Promise<ApiSyncPayload> {
  const [health, disastersRes, resourcesRes, alertsRes, risksRes, statsRes] =
    await Promise.all([
      fetchJson<BackendHealth>('/health'),
      fetchJson<{ success: boolean; source: string; data: DisasterIncident[] }>('/disasters'),
      fetchJson<{ success: boolean; data: EmergencyResource[] }>('/resources'),
      fetchJson<{ success: boolean; data: EmergencyAlert[] }>('/alerts'),
      fetchJson<{ success: boolean; data: RegionalRiskMetric[] }>('/risks'),
      fetchJson<{ success: boolean; data: DashboardStats }>('/stats'),
    ]);

  return {
    incidents: disastersRes.data,
    resources: resourcesRes.data,
    alerts: alertsRes.data,
    risks: risksRes.data,
    stats: statsRes.data,
    source: disastersRes.source || 'api',
    dbEngine: health.database?.engine || 'AGEIS Command API',
    telemetry: health.telemetry,
  };
}

export async function syncLiveTelemetry(force = false): Promise<TelemetrySyncReport> {
  const res = await fetchJson<{ success: boolean; data: TelemetrySyncReport }>(
    '/telemetry/sync',
    {
      method: 'POST',
      body: JSON.stringify({ force }),
    },
    9000
  );
  return res.data;
}

export async function fetchLiveWeatherAtCoords(
  lat: number,
  lng: number
): Promise<WeatherTelemetrySnapshot> {
  const res = await fetchJson<{ success: boolean; data: WeatherTelemetrySnapshot }>(
    `/telemetry/weather?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`,
    undefined,
    6500
  );
  return res.data;
}

export async function createEmergencyBroadcast(payload: {
  headline: string;
  severity: EmergencyAlert['severity'];
  targetArea: string;
  disasterType: EmergencyAlert['disasterType'];
  instructions: string[];
  issuedBy: string;
}): Promise<EmergencyAlert> {
  const res = await fetchJson<{ success: boolean; data: EmergencyAlert }>('/alerts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}
