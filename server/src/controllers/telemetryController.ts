import { Request, Response } from 'express';
import {
  getTelemetryStatus,
  getWeatherAtCoordinates,
  syncExternalTelemetry,
} from '../services/telemetryService';

export async function getTelemetryDiagnostics(_req: Request, res: Response) {
  try {
    const status = getTelemetryStatus();
    return res.json({
      success: true,
      data: status,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function triggerTelemetrySync(req: Request, res: Response) {
  try {
    const force = req.body?.force === true || req.query.force === 'true';
    const report = await syncExternalTelemetry({ force });
    return res.json({
      success: true,
      data: report,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getCoordinateWeather(req: Request, res: Response) {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const force = req.query.force === 'true';

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        success: false,
        message: 'Valid numeric lat (-90..90) and lng (-180..180) query parameters are required.',
      });
    }

    const snapshot = await getWeatherAtCoordinates(lat, lng, { force });
    return res.json({
      success: true,
      data: snapshot,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
