import { Request, Response } from 'express';
import { Disaster, IDisaster } from '../models/Disaster';
import { isDbConnected } from '../config/db';
import { SEED_DISASTERS } from '../utils/seedData';

// In-memory store for fallback mode
let memoryDisasters: any[] = SEED_DISASTERS.map((item, idx) => ({
  ...item,
  id: `MEM-DIS-${idx + 1}`,
  _id: `MEM-DIS-${idx + 1}`
}));

export async function getDisasters(req: Request, res: Response) {
  try {
    const { type, severity, status, search, sortBy } = req.query;

    if (isDbConnected) {
      const query: any = {};
      if (type && type !== 'all') query.type = type;
      if (severity && severity !== 'all') query.severity = severity;
      if (status && status !== 'all') query.status = status;

      if (search) {
        query.$or = [
          { title: { $regex: String(search), $options: 'i' } },
          { 'location.name': { $regex: String(search), $options: 'i' } },
          { 'location.country': { $regex: String(search), $options: 'i' } },
          { description: { $regex: String(search), $options: 'i' } },
        ];
      }

      let sortOptions: any = { threatScore: -1 };
      if (sortBy === 'recent') sortOptions = { updatedAt: -1 };

      const disasters = await Disaster.find(query).sort(sortOptions);
      return res.json({
        success: true,
        count: disasters.length,
        source: 'mongodb',
        data: disasters
      });
    }

    // In-Memory Fallback
    let filtered = [...memoryDisasters];
    if (type && type !== 'all') filtered = filtered.filter(d => d.type === type);
    if (severity && severity !== 'all') filtered = filtered.filter(d => d.severity === severity);
    if (status && status !== 'all') filtered = filtered.filter(d => d.status === status);
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(d =>
        d.title.toLowerCase().includes(q) ||
        d.location.name.toLowerCase().includes(q) ||
        d.location.country.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'recent') {
      filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    } else {
      filtered.sort((a, b) => b.threatScore - a.threatScore);
    }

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

export async function getDisasterById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (isDbConnected) {
      const disaster = await Disaster.findById(id);
      if (!disaster) {
        return res.status(404).json({ success: false, message: 'Disaster incident not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: disaster });
    }

    const item = memoryDisasters.find(d => d.id === id || d._id === id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Disaster incident not found' });
    }
    return res.json({ success: true, source: 'in-memory-fallback', data: item });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function createDisaster(req: Request, res: Response) {
  try {
    const payload = req.body;

    if (!payload.title || !payload.type || !payload.severity || !payload.location) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: title, type, severity, location'
      });
    }

    if (isDbConnected) {
      const disaster = new Disaster(payload);
      await disaster.save();
      return res.status(201).json({ success: true, source: 'mongodb', data: disaster });
    }

    const newId = `MEM-DIS-${Date.now()}`;
    const newDisaster = {
      ...payload,
      id: newId,
      _id: newId,
      reportedAt: new Date(),
      updatedAt: new Date()
    };
    memoryDisasters.unshift(newDisaster);

    return res.status(201).json({ success: true, source: 'in-memory-fallback', data: newDisaster });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateDisaster(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const updates = req.body;
    updates.updatedAt = new Date();

    if (isDbConnected) {
      const disaster = await Disaster.findByIdAndUpdate(id, updates, { new: true });
      if (!disaster) {
        return res.status(404).json({ success: false, message: 'Disaster incident not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: disaster });
    }

    const idx = memoryDisasters.findIndex(d => d.id === id || d._id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Disaster incident not found' });
    }
    memoryDisasters[idx] = { ...memoryDisasters[idx], ...updates };

    return res.json({ success: true, source: 'in-memory-fallback', data: memoryDisasters[idx] });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function deleteDisaster(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (isDbConnected) {
      const disaster = await Disaster.findByIdAndDelete(id);
      if (!disaster) {
        return res.status(404).json({ success: false, message: 'Disaster incident not found' });
      }
      return res.json({ success: true, message: 'Disaster incident removed from active tracking' });
    }

    const idx = memoryDisasters.findIndex(d => d.id === id || d._id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Disaster incident not found' });
    }
    memoryDisasters.splice(idx, 1);

    return res.json({ success: true, message: 'Disaster incident removed from active tracking' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
