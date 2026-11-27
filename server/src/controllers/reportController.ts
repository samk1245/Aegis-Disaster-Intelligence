import { Request, Response } from 'express';
import { CommunityReport } from '../models/CommunityReport';
import { isDbConnected } from '../config/db';
import { SEED_COMMUNITY_REPORTS } from '../utils/seedData';

let memoryReports: any[] = SEED_COMMUNITY_REPORTS.map((item, idx) => ({
  ...item,
  id: `MEM-REP-${idx + 1}`,
  _id: `MEM-REP-${idx + 1}`
}));

export async function getReports(req: Request, res: Response) {
  try {
    const { status, incidentType } = req.query;

    if (isDbConnected) {
      const query: any = {};
      if (status && status !== 'all') query.status = status;
      if (incidentType && incidentType !== 'all') query.incidentType = incidentType;

      const reports = await CommunityReport.find(query).sort({ reportedAt: -1 });
      return res.json({
        success: true,
        count: reports.length,
        source: 'mongodb',
        data: reports
      });
    }

    let filtered = [...memoryReports];
    if (status && status !== 'all') filtered = filtered.filter(r => r.status === status);
    if (incidentType && incidentType !== 'all') filtered = filtered.filter(r => r.incidentType === incidentType);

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

export async function getReportById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (isDbConnected) {
      const report = await CommunityReport.findById(id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Community report not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: report });
    }

    const item = memoryReports.find(r => r.id === id || r._id === id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Community report not found' });
    }
    return res.json({ success: true, source: 'in-memory-fallback', data: item });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function createReport(req: Request, res: Response) {
  try {
    const payload = req.body;
    if (!payload.title || !payload.incidentType || !payload.description || !payload.location) {
      return res.status(400).json({
        success: false,
        message: 'Missing required report fields: title, incidentType, description, location'
      });
    }

    if (isDbConnected) {
      const report = new CommunityReport(payload);
      await report.save();
      return res.status(201).json({ success: true, source: 'mongodb', data: report });
    }

    const newId = `MEM-REP-${Date.now()}`;
    const newReport = {
      ...payload,
      id: newId,
      _id: newId,
      status: 'unverified',
      reportedAt: new Date(),
      updatedAt: new Date()
    };
    memoryReports.unshift(newReport);

    return res.status(201).json({ success: true, source: 'in-memory-fallback', data: newReport });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateReportStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status, verifiedBy, verificationNotes } = req.body;

    if (!status || !['unverified', 'verified', 'resolved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be unverified, verified, resolved, or rejected.'
      });
    }

    if (isDbConnected) {
      const report = await CommunityReport.findByIdAndUpdate(
        id,
        {
          status,
          verifiedBy: verifiedBy || 'Emergency Dispatch Unit',
          verificationNotes: verificationNotes || '',
          updatedAt: new Date()
        },
        { new: true }
      );

      if (!report) {
        return res.status(404).json({ success: false, message: 'Community report not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: report });
    }

    const idx = memoryReports.findIndex(r => r.id === id || r._id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Community report not found' });
    }

    memoryReports[idx] = {
      ...memoryReports[idx],
      status,
      verifiedBy: verifiedBy || 'Emergency Dispatch Unit',
      verificationNotes: verificationNotes || '',
      updatedAt: new Date()
    };

    return res.json({ success: true, source: 'in-memory-fallback', data: memoryReports[idx] });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
