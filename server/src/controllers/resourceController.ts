import { Request, Response } from 'express';
import { Resource } from '../models/Resource';
import { isDbConnected } from '../config/db';
import { SEED_RESOURCES } from '../utils/seedData';

let memoryResources: any[] = SEED_RESOURCES.map((item, idx) => ({
  ...item,
  id: `MEM-RES-${idx + 1}`,
  _id: `MEM-RES-${idx + 1}`
}));

export async function getResources(req: Request, res: Response) {
  try {
    const { category, status, search } = req.query;

    if (isDbConnected) {
      const query: any = {};
      if (category && category !== 'all') query.category = category;
      if (status && status !== 'all') query.status = status;
      if (search) {
        query.$or = [
          { name: { $regex: String(search), $options: 'i' } },
          { 'location.name': { $regex: String(search), $options: 'i' } },
          { 'location.address': { $regex: String(search), $options: 'i' } },
          { services: { $regex: String(search), $options: 'i' } }
        ];
      }

      const resources = await Resource.find(query).sort({ 'capacity.current': -1 });
      return res.json({
        success: true,
        count: resources.length,
        source: 'mongodb',
        data: resources
      });
    }

    let filtered = [...memoryResources];
    if (category && category !== 'all') filtered = filtered.filter(r => r.category === category);
    if (status && status !== 'all') filtered = filtered.filter(r => r.status === status);
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.location.address.toLowerCase().includes(q) ||
        r.services.some((s: string) => s.toLowerCase().includes(q))
      );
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

export async function getResourceById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (isDbConnected) {
      const resource = await Resource.findById(id);
      if (!resource) {
        return res.status(404).json({ success: false, message: 'Resource not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: resource });
    }

    const item = memoryResources.find(r => r.id === id || r._id === id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    return res.json({ success: true, source: 'in-memory-fallback', data: item });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function createResource(req: Request, res: Response) {
  try {
    const payload = req.body;
    if (!payload.name || !payload.category || !payload.location || !payload.contact) {
      return res.status(400).json({
        success: false,
        message: 'Missing required resource fields: name, category, location, contact'
      });
    }

    if (isDbConnected) {
      const resource = new Resource(payload);
      await resource.save();
      return res.status(201).json({ success: true, source: 'mongodb', data: resource });
    }

    const newId = `MEM-RES-${Date.now()}`;
    const newRes = {
      ...payload,
      id: newId,
      _id: newId,
      updatedAt: new Date()
    };
    memoryResources.push(newRes);

    return res.status(201).json({ success: true, source: 'in-memory-fallback', data: newRes });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateResource(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const updates = req.body;
    updates.updatedAt = new Date();

    if (isDbConnected) {
      const resource = await Resource.findByIdAndUpdate(id, updates, { new: true });
      if (!resource) {
        return res.status(404).json({ success: false, message: 'Resource not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: resource });
    }

    const idx = memoryResources.findIndex(r => r.id === id || r._id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    memoryResources[idx] = { ...memoryResources[idx], ...updates };

    return res.json({ success: true, source: 'in-memory-fallback', data: memoryResources[idx] });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function deleteResource(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (isDbConnected) {
      const resource = await Resource.findByIdAndDelete(id);
      if (!resource) {
        return res.status(404).json({ success: false, message: 'Resource not found' });
      }
      return res.json({ success: true, message: 'Resource successfully deleted' });
    }

    const idx = memoryResources.findIndex(r => r.id === id || r._id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    memoryResources.splice(idx, 1);

    return res.json({ success: true, message: 'Resource successfully deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
