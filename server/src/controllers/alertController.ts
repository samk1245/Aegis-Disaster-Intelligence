import { Request, Response } from 'express';
import { Alert } from '../models/Alert';
import { isDbConnected } from '../config/db';
import { SEED_ALERTS } from '../utils/seedData';

let memoryAlerts: any[] = SEED_ALERTS.map((item, idx) => ({
  ...item,
  id: `MEM-ALT-${idx + 1}`,
  _id: `MEM-ALT-${idx + 1}`
}));

export async function getAlerts(req: Request, res: Response) {
  try {
    const { severity, active } = req.query;

    if (isDbConnected) {
      const query: any = {};
      if (severity && severity !== 'all') query.severity = severity;
      if (active !== undefined) query.active = active === 'true';

      const alerts = await Alert.find(query).sort({ severity: 1, broadcastTime: -1 });
      return res.json({
        success: true,
        count: alerts.length,
        source: 'mongodb',
        data: alerts
      });
    }

    let filtered = [...memoryAlerts];
    if (severity && severity !== 'all') filtered = filtered.filter(a => a.severity === severity);
    if (active !== undefined) filtered = filtered.filter(a => String(a.active) === active);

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

export async function getAlertById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (isDbConnected) {
      const alert = await Alert.findById(id);
      if (!alert) {
        return res.status(404).json({ success: false, message: 'Alert not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: alert });
    }

    const item = memoryAlerts.find(a => a.id === id || a._id === id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }
    return res.json({ success: true, source: 'in-memory-fallback', data: item });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function createAlert(req: Request, res: Response) {
  try {
    const payload = req.body;
    if (!payload.headline || !payload.severity || !payload.targetArea || !payload.instructions) {
      return res.status(400).json({
        success: false,
        message: 'Missing required alert fields: headline, severity, targetArea, instructions'
      });
    }

    if (!payload.expiresAt) {
      payload.expiresAt = new Date(Date.now() + 24 * 3600 * 1000);
    }

    if (isDbConnected) {
      const alert = new Alert(payload);
      await alert.save();
      return res.status(201).json({ success: true, source: 'mongodb', data: alert });
    }

    const newId = `MEM-ALT-${Date.now()}`;
    const newAlert = {
      ...payload,
      id: newId,
      _id: newId,
      broadcastTime: new Date(),
      active: true
    };
    memoryAlerts.unshift(newAlert);

    return res.status(201).json({ success: true, source: 'in-memory-fallback', data: newAlert });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function dismissAlert(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (isDbConnected) {
      const alert = await Alert.findByIdAndUpdate(id, { active: false }, { new: true });
      if (!alert) {
        return res.status(404).json({ success: false, message: 'Alert not found' });
      }
      return res.json({ success: true, message: 'Alert dismissed', data: alert });
    }

    const idx = memoryAlerts.findIndex(a => a.id === id || a._id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }
    memoryAlerts[idx].active = false;

    return res.json({ success: true, message: 'Alert dismissed', data: memoryAlerts[idx] });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
