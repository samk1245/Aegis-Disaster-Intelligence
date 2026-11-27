import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, isDbConnected } from './config/db';
import apiRoutes from './routes/index';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middleware
app.use(cors({
  origin: '*', // Allow frontend client access
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Tactical Request Logger Middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  const timestamp = new Date().toISOString();
  console.log(`[AGEIS-HTTP] ${timestamp} | ${req.method} ${req.originalUrl}`);
  next();
});

// System Health & Diagnostics
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    system: 'AGEIS Emergency Intelligence Command API',
    version: '2.0.0-phase2',
    timestamp: new Date().toISOString(),
    database: {
      connected: isDbConnected,
      engine: isDbConnected ? 'MongoDB 2dsphere Geospatial' : 'Resilient In-Memory Fallback'
    },
    endpoints: [
      '/api/disasters',
      '/api/resources',
      '/api/alerts',
      '/api/reports',
      '/api/risks',
      '/api/stats'
    ]
  });
});

// Mount All Domain Routes under /api
app.use('/api', apiRoutes);

// 404 Catch-All
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Resource not found on AGEIS Command Server: ${req.method} ${req.originalUrl}`
  });
});

// Centralized Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[AGEIS-ERROR]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error in Emergency Command Server',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Start Server Immediately & Connect DB in Background
const server = app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`  🛡️  AGEIS DISASTER MANAGEMENT COMMAND API (PHASE 2) `);
  console.log(`=======================================================`);
  console.log(`  Status   : ONLINE`);
  console.log(`  Port     : ${PORT}`);
  console.log(`  Health   : http://localhost:${PORT}/api/health`);
  console.log(`  Disasters: http://localhost:${PORT}/api/disasters`);
  console.log(`  Resources: http://localhost:${PORT}/api/resources`);
  console.log(`  Alerts   : http://localhost:${PORT}/api/alerts`);
  console.log(`  Reports  : http://localhost:${PORT}/api/reports`);
  console.log(`  Risks    : http://localhost:${PORT}/api/risks`);
  console.log(`  Stats    : http://localhost:${PORT}/api/stats`);
  console.log(`=======================================================`);
});

connectDB().catch((err) => {
  console.warn('[AGEIS-DB] Background connect notice:', err.message);
});

export default app;
