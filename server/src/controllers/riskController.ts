import { Request, Response } from 'express';
import { RiskMetric } from '../models/RiskMetric';
import { isDbConnected } from '../config/db';
import { SEED_RISKS } from '../utils/seedData';

let memoryRisks: any[] = SEED_RISKS.map((item, idx) => ({
  ...item,
  id: `MEM-RSK-${idx + 1}`,
  _id: `MEM-RSK-${idx + 1}`
}));

export async function getRiskMetrics(req: Request, res: Response) {
  try {
    const { category } = req.query;

    if (isDbConnected) {
      const query: any = {};
      if (category && category !== 'all') query.category = category;

      const risks = await RiskMetric.find(query).sort({ compositeRiskScore: -1 });
      return res.json({
        success: true,
        count: risks.length,
        source: 'mongodb',
        data: risks
      });
    }

    let filtered = [...memoryRisks];
    if (category && category !== 'all') filtered = filtered.filter(r => r.category === category);
    filtered.sort((a, b) => b.compositeRiskScore - a.compositeRiskScore);

    return res.json({
      success: true,
      count: filtered.length,
      source: 'in-memory-fallback',
      data: filtered
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getRiskAnalysis(_req: Request, res: Response) {
  try {
    const items = isDbConnected ? await RiskMetric.find() : memoryRisks;

    const criticalCount = items.filter((r: any) => r.category === 'Critical').length;
    const highCount = items.filter((r: any) => r.category === 'High').length;
    const moderateCount = items.filter((r: any) => r.category === 'Moderate').length;
    const lowCount = items.filter((r: any) => r.category === 'Low').length;

    const totalScore = items.reduce((acc: number, r: any) => acc + (r.compositeRiskScore || 0), 0);
    const avgScore = items.length ? Math.round(totalScore / items.length) : 0;

    return res.json({
      success: true,
      data: {
        totalTheatersMonitored: items.length,
        averageCompositeScore: avgScore,
        breakdown: {
          critical: criticalCount,
          high: highCount,
          moderate: moderateCount,
          low: lowCount
        },
        highestRiskTheaters: items
          .slice()
          .sort((a: any, b: any) => b.compositeRiskScore - a.compositeRiskScore)
          .slice(0, 3)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function createRiskMetric(req: Request, res: Response) {
  try {
    const payload = req.body;
    if (!payload.region || !payload.country || !payload.compositeRiskScore) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: region, country, compositeRiskScore'
      });
    }

    if (isDbConnected) {
      const metric = new RiskMetric(payload);
      await metric.save();
      return res.status(201).json({ success: true, source: 'mongodb', data: metric });
    }

    const newId = `MEM-RSK-${Date.now()}`;
    const newMetric = { ...payload, id: newId, _id: newId, updatedAt: new Date() };
    memoryRisks.push(newMetric);

    return res.status(201).json({ success: true, source: 'in-memory-fallback', data: newMetric });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
