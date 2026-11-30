import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/server';
import { resetMemoryStore } from '../src/utils/memoryStore';

describe('AGEIS Command API Integration', () => {
  let server: http.Server;
  let baseUrl: string;

  before(async () => {
    process.env.NODE_ENV = 'test';
    resetMemoryStore();
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it('serves /api/health with Phase 3 metadata and telemetry diagnostics', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as any;
    assert.equal(body.status, 'online');
    assert.equal(body.version, '2.0.0-phase3');
    assert.ok(body.endpoints.includes('/api/telemetry'));
    assert.ok(body.telemetry?.providers?.usgs);
  });

  it('serves disasters, resources, alerts, risks, and stats endpoints', async () => {
    const endpoints = ['/api/disasters', '/api/resources', '/api/alerts', '/api/risks', '/api/stats'];
    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.equal(res.status, 200, `Expected 200 on ${ep}`);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data);
    }
  });

  it('validates coordinates on /api/telemetry/weather and exposes /api/telemetry/status', async () => {
    const statusRes = await fetch(`${baseUrl}/api/telemetry/status`);
    assert.equal(statusRes.status, 200);
    const statusBody = (await statusRes.json()) as any;
    assert.equal(statusBody.success, true);
    assert.ok(statusBody.data.providers.gdacs);

    const badWeatherRes = await fetch(`${baseUrl}/api/telemetry/weather?lat=999&lng=12`);
    assert.equal(badWeatherRes.status, 400);
  });

  it('creates an emergency broadcast via POST /api/alerts', async () => {
    const createRes = await fetch(`${baseUrl}/api/alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        headline: 'TEST EOC BROADCAST',
        severity: 'critical',
        targetArea: 'Coastal Sector Alpha',
        disasterType: 'cyclone',
        instructions: ['Proceed to elevated shelter immediately.'],
        issuedBy: 'AGEIS Integration Test',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as any;
    assert.equal(created.success, true);
    assert.equal(created.data.headline, 'TEST EOC BROADCAST');
  });

  it('creates and updates a Citizen SOS report via /api/reports', async () => {
    const createRes = await fetch(`${baseUrl}/api/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Stranded boat request near Sangam Ghat',
        incidentType: 'flood',
        description: 'Water level rising rapidly along lower ghat steps.',
        location: {
          name: 'Sangam Lower Camp',
          coordinates: [25.4312, 81.8842],
        },
        urgency: 'high',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as any;
    assert.equal(created.success, true);
    assert.equal(created.data.status, 'unverified');

    const patchRes = await fetch(`${baseUrl}/api/reports/${created.data.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'verified',
        verifiedBy: 'Integration Test Desk',
      }),
    });
    assert.equal(patchRes.status, 200);
    const updated = (await patchRes.json()) as any;
    assert.equal(updated.data.status, 'verified');
  });
});
