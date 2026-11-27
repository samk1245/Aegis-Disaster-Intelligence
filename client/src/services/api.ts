import {
  DisasterIncident,
  EmergencyResource,
  EmergencyAlert,
  RegionalRiskMetric,
  DashboardStats,
} from '../types/disaster';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export interface BackendHealth {
  status: string;
  version: string;
  database: {
    connected: boolean;
    engine: string;
  };
}

export interface ApiSyncPayload {
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  alerts: EmergencyAlert[];
  risks: RegionalRiskMetric[];
  stats: DashboardStats;
  source: string;
  dbEngine: string;
}

async function fetchJson<T>(endpoint: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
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
  };
}
