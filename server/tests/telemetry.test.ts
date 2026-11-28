import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  mapGdacsFeatureToDisaster,
  mapNoaaFeatureToAlert,
  mapOpenMeteoToTelemetry,
  mapOpenWeatherToTelemetry,
  mapUsgsFeatureToDisaster,
} from '../src/services/telemetryMappers';
import {
  getWeatherAtCoordinates,
  resetTelemetryCacheForTests,
  syncExternalTelemetry,
} from '../src/services/telemetryService';
import { memoryAlerts, memoryDisasters, resetMemoryStore } from '../src/utils/memoryStore';

describe('Phase 3 Telemetry Mappers', () => {
  it('maps USGS earthquake GeoJSON features with tsunami awareness', () => {
    const mapped = mapUsgsFeatureToDisaster({
      id: 'us7000abcd',
      geometry: { coordinates: [142.5, 38.2, 18.4] },
      properties: {
        mag: 7.1,
        place: '45 km ESE of Sendai, Japan',
        tsunami: 1,
        time: Date.UTC(2026, 10, 28, 10, 0, 0),
        updated: Date.UTC(2026, 10, 28, 10, 5, 0),
      },
    });

    assert.ok(mapped);
    assert.equal(mapped.externalId, 'usgs-us7000abcd');
    assert.equal(mapped.type, 'earthquake');
    assert.equal(mapped.severity, 'critical');
    assert.equal(mapped.status, 'evacuating');
    assert.deepEqual(mapped.location.coordinates, [38.2, 142.5]);
    assert.deepEqual(mapped.geoPoint.coordinates, [142.5, 38.2]);
    assert.equal(mapped.telemetry.magnitude, 7.1);
    assert.equal(mapped.telemetry.depthKm, 18.4);
    assert.ok(mapped.recommendations[0].includes('TSUNAMI ADVISORY'));
  });

  it('returns null for malformed USGS coordinates', () => {
    assert.equal(mapUsgsFeatureToDisaster({ geometry: { coordinates: [NaN, 10] }, properties: {} }), null);
  });

  it('maps GDACS cyclone and flood events accurately', () => {
    const cyclone = mapGdacsFeatureToDisaster({
      geometry: { coordinates: [88.4, 20.1] },
      properties: {
        eventid: '1001',
        eventtype: 'TC',
        alertlevel: 'Red',
        alertscore: 3,
        name: 'Tropical Cyclone AMARA',
        country: 'India',
      },
    });

    assert.ok(cyclone);
    assert.equal(cyclone.externalId, 'gdacs-tc-1001');
    assert.equal(cyclone.type, 'cyclone');
    assert.equal(cyclone.severity, 'critical');
    assert.equal(cyclone.location.country, 'India');
  });

  it('maps NOAA NWS extreme alerts into AGEIS Alert format', () => {
    const alert = mapNoaaFeatureToAlert({
      id: 'urn:oid:noaa-123',
      properties: {
        id: 'NWS-FLASH-99',
        event: 'Flash Flood Warning',
        severity: 'Extreme',
        headline: 'Flash Flood Warning issued for Harris County',
        areaDesc: 'Harris County, TX',
        instruction: 'Move to higher ground immediately. Do not drive into flooded roadways.',
        senderName: 'NWS Houston/Galveston TX',
      },
    });

    assert.ok(alert);
    assert.equal(alert.externalId, 'noaa-NWS-FLASH-99');
    assert.equal(alert.severity, 'critical');
    assert.equal(alert.disasterType, 'flood');
    assert.equal(alert.instructions.length, 2);
  });

  it('normalizes OpenWeatherMap and Open-Meteo payloads uniformly', () => {
    const owm = mapOpenWeatherToTelemetry(
      {
        main: { temp: 29.44, humidity: 82, pressure: 1004 },
        wind: { speed: 12.5, gust: 18.0 },
        rain: { '1h': 14.2 },
        weather: [{ description: 'heavy intensity rain' }],
      },
      19.07,
      72.87
    );
    assert.equal(owm.provider, 'openweathermap');
    assert.equal(owm.windSpeedKph, 45);
    assert.equal(owm.gustKph, 64.8);
    assert.equal(owm.rainfallMm, 14.2);

    const meteo = mapOpenMeteoToTelemetry(
      {
        current: {
          time: '2026-11-28T10:00',
          temperature_2m: 26.1,
          relative_humidity_2m: 74,
          precipitation: 3.4,
          wind_speed_10m: 31.2,
          wind_gusts_10m: 48.6,
          surface_pressure: 1009.4,
          weather_code: 95,
        },
      },
      19.07,
      72.87
    );
    assert.equal(meteo.provider, 'open-meteo');
    assert.equal(meteo.temperatureC, 26.1);
    assert.equal(meteo.windSpeedKph, 31.2);
    assert.equal(meteo.condition, 'Thunderstorm / Severe Convection');
  });
});

describe('Phase 3 Telemetry Sync & Resilience', () => {
  beforeEach(() => {
    resetMemoryStore();
    resetTelemetryCacheForTests();
    delete process.env.WEATHER_API_KEY;
  });

  it('ingests external feeds, deduplicates on forced re-sync, and uses TTL cache', async () => {
    let fetchCalls = 0;
    const mockFetch: typeof fetch = async (input) => {
      fetchCalls++;
      const url = String(input);
      if (url.includes('earthquake.usgs.gov')) {
        return new Response(
          JSON.stringify({
            features: [
              {
                id: 'eq-live-1',
                geometry: { coordinates: [121.5, 23.9, 12.0] },
                properties: { mag: 5.8, place: '12 km E of Hualien, Taiwan', tsunami: 0, time: Date.now() },
              },
            ],
          }),
          { status: 200 }
        );
      }
      if (url.includes('gdacs.org')) {
        return new Response(
          JSON.stringify({
            features: [
              {
                geometry: { coordinates: [105.8, 21.0] },
                properties: {
                  eventid: 'gd-900',
                  eventtype: 'FL',
                  alertlevel: 'Orange',
                  name: 'Red River Basin Flood',
                  country: 'Vietnam',
                },
              },
            ],
          }),
          { status: 200 }
        );
      }
      if (url.includes('api.weather.gov')) {
        return new Response(
          JSON.stringify({
            features: [
              {
                properties: {
                  id: 'noaa-alert-1',
                  event: 'Tornado Warning',
                  severity: 'Extreme',
                  headline: 'Tornado Warning for Central Sector',
                  areaDesc: 'Oklahoma County, OK',
                  instruction: 'Take shelter in an interior basement immediately.',
                },
              },
            ],
          }),
          { status: 200 }
        );
      }
      throw new Error(`Unexpected URL: ${url}`);
    };

    const initialDisasterCount = memoryDisasters.length;
    const initialAlertCount = memoryAlerts.length;

    const first = await syncExternalTelemetry({ fetchImpl: mockFetch });
    assert.equal(first.fromCache, false);
    assert.equal(first.totalDisastersUpserted, 2);
    assert.equal(first.totalAlertsUpserted, 1);
    assert.equal(memoryDisasters.length, initialDisasterCount + 2);
    assert.equal(memoryAlerts.length, initialAlertCount + 1);
    assert.equal(fetchCalls, 3);

    // Non-forced call should hit TTL cache with zero upstream fetches
    const cached = await syncExternalTelemetry({ fetchImpl: mockFetch });
    assert.equal(cached.fromCache, true);
    assert.equal(cached.providers.usgs.status, 'cached');
    assert.equal(fetchCalls, 3);

    // Forced call should upsert in place without creating duplicates
    const forced = await syncExternalTelemetry({ force: true, fetchImpl: mockFetch });
    assert.equal(forced.fromCache, false);
    assert.equal(fetchCalls, 6);
    assert.equal(memoryDisasters.length, initialDisasterCount + 2);
    assert.equal(memoryAlerts.length, initialAlertCount + 1);
  });

  it('degrades gracefully when one upstream feed fails and falls back to Open-Meteo for weather', async () => {
    const partialFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes('gdacs.org')) {
        return new Response('Service Unavailable', { status: 503, statusText: 'Service Unavailable' });
      }
      if (url.includes('earthquake.usgs.gov')) {
        return new Response(JSON.stringify({ features: [] }), { status: 200 });
      }
      if (url.includes('api.weather.gov')) {
        return new Response(JSON.stringify({ features: [] }), { status: 200 });
      }
      if (url.includes('open-meteo.com')) {
        return new Response(
          JSON.stringify({
            current: {
              temperature_2m: 22.5,
              relative_humidity_2m: 65,
              precipitation: 0,
              wind_speed_10m: 18.2,
              wind_gusts_10m: 25.0,
              surface_pressure: 1014,
              weather_code: 1,
            },
          }),
          { status: 200 }
        );
      }
      throw new Error('Network error');
    };

    const syncReport = await syncExternalTelemetry({ force: true, fetchImpl: partialFetch });
    assert.equal(syncReport.providers.usgs.status, 'online');
    assert.equal(syncReport.providers.noaa.status, 'online');
    assert.equal(syncReport.providers.gdacs.status, 'offline');
    assert.ok(syncReport.providers.gdacs.error?.includes('503'));

    const weather = await getWeatherAtCoordinates(17.68, 83.21, { fetchImpl: partialFetch });
    assert.equal(weather.available, true);
    assert.equal(weather.provider, 'open-meteo');
    assert.equal(weather.temperatureC, 22.5);

    const offlineWeather = await getWeatherAtCoordinates(10.0, 20.0, {
      fetchImpl: async () => {
        throw new Error('Offline');
      },
    });
    assert.equal(offlineWeather.available, false);
    assert.equal(offlineWeather.provider, 'offline-fallback');
  });
});
