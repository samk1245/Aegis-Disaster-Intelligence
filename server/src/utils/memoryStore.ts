import { SEED_ALERTS, SEED_DISASTERS, SEED_RESOURCES } from './seedData';

export const memoryDisasters: any[] = SEED_DISASTERS.map((item, idx) => ({
  ...item,
  id: `MEM-DIS-${idx + 1}`,
  _id: `MEM-DIS-${idx + 1}`,
  feedProvider: 'seed',
}));

export const memoryAlerts: any[] = SEED_ALERTS.map((item, idx) => ({
  ...item,
  id: `MEM-ALT-${idx + 1}`,
  _id: `MEM-ALT-${idx + 1}`,
  feedProvider: 'seed',
}));

export function upsertMemoryDisasters(incoming: any[]): { inserted: number; updated: number } {
  let inserted = 0;
  let updated = 0;

  for (const item of incoming) {
    if (!item.externalId) continue;
    const existingIdx = memoryDisasters.findIndex((d) => d.externalId === item.externalId);
    if (existingIdx !== -1) {
      const existing = memoryDisasters[existingIdx];
      memoryDisasters[existingIdx] = {
        ...existing,
        ...item,
        id: existing.id,
        _id: existing._id,
        updatedAt: item.updatedAt || new Date(),
      };
      updated++;
    } else {
      const stableId = `MEM-EXT-${item.externalId}`;
      memoryDisasters.push({
        ...item,
        id: stableId,
        _id: stableId,
      });
      inserted++;
    }
  }

  return { inserted, updated };
}

export function upsertMemoryAlerts(incoming: any[]): { inserted: number; updated: number } {
  let inserted = 0;
  let updated = 0;

  for (const item of incoming) {
    if (!item.externalId) continue;
    const existingIdx = memoryAlerts.findIndex((a) => a.externalId === item.externalId);
    if (existingIdx !== -1) {
      const existing = memoryAlerts[existingIdx];
      memoryAlerts[existingIdx] = {
        ...existing,
        ...item,
        id: existing.id,
        _id: existing._id,
        active: existing.active === false ? false : item.active ?? true,
      };
      updated++;
    } else {
      const stableId = `MEM-EXT-${item.externalId}`;
      memoryAlerts.unshift({
        ...item,
        id: stableId,
        _id: stableId,
      });
      inserted++;
    }
  }

  return { inserted, updated };
}

export function getSeedShelterCount(): number {
  return SEED_RESOURCES.filter((r) => r.category === 'shelter' && r.status !== 'offline').length;
}

export function resetMemoryStore(): void {
  memoryDisasters.splice(
    0,
    memoryDisasters.length,
    ...SEED_DISASTERS.map((item, idx) => ({
      ...item,
      id: `MEM-DIS-${idx + 1}`,
      _id: `MEM-DIS-${idx + 1}`,
      feedProvider: 'seed',
    }))
  );
  memoryAlerts.splice(
    0,
    memoryAlerts.length,
    ...SEED_ALERTS.map((item, idx) => ({
      ...item,
      id: `MEM-ALT-${idx + 1}`,
      _id: `MEM-ALT-${idx + 1}`,
      feedProvider: 'seed',
    }))
  );
}
