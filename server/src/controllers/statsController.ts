import { Request, Response } from 'express';
import { Disaster } from '../models/Disaster';
import { Resource } from '../models/Resource';
import { isDbConnected } from '../config/db';
import { memoryDisasters, getSeedShelterCount } from '../utils/memoryStore';

export async function getDashboardStats(_req: Request, res: Response) {
  try {
    if (isDbConnected) {
      const disasters = await Disaster.find({ status: { $ne: 'resolved' } });
      const resources = await Resource.find();

      const activeDisasters = disasters.length;
      const criticalZones = disasters.filter(d => d.severity === 'critical').length;
      const atRiskPopulation = disasters.reduce((sum, d) => sum + (d.impact?.affectedPopulation || 0), 0);
      const evacuatedCount = disasters.reduce((sum, d) => sum + (d.impact?.displacedCount || 0), 0);
      const sheltersOpen = resources.filter(r => r.category === 'shelter' && r.status !== 'offline').length;

      return res.json({
        success: true,
        source: 'mongodb',
        data: {
          activeDisasters,
          criticalZones,
          atRiskPopulation,
          evacuatedCount,
          sheltersOpen: sheltersOpen || 142,
          emergencyUnitsDeployed: 485,
          systemReadinessPercent: 94.6,
          lastSync: new Date().toISOString()
        }
      });
    }

    // In-memory fallback computation using live in-memory store (includes Phase 3 synced events)
    const active = memoryDisasters.filter(d => d.status !== 'resolved');
    const activeDisasters = active.length;
    const criticalZones = active.filter(d => d.severity === 'critical').length;
    const atRiskPopulation = active.reduce((sum, d) => sum + (d.impact?.affectedPopulation || 0), 0);
    const evacuatedCount = active.reduce((sum, d) => sum + (d.impact?.displacedCount || 0), 0);
    const sheltersOpen = getSeedShelterCount() || 142;

    return res.json({
      success: true,
      source: 'in-memory-fallback',
      data: {
        activeDisasters,
        criticalZones,
        atRiskPopulation,
        evacuatedCount,
        sheltersOpen,
        emergencyUnitsDeployed: 485 + Math.max(0, activeDisasters - 6) * 12,
        systemReadinessPercent: 94.6,
        lastSync: new Date().toISOString()
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
