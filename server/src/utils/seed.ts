import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Disaster } from '../models/Disaster';
import { Resource } from '../models/Resource';
import { Alert } from '../models/Alert';
import { CommunityReport } from '../models/CommunityReport';
import { RiskMetric } from '../models/RiskMetric';
import {
  SEED_DISASTERS,
  SEED_RESOURCES,
  SEED_ALERTS,
  SEED_COMMUNITY_REPORTS,
  SEED_RISKS
} from './seedData';

dotenv.config();

async function runSeed() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ageis_disaster_db';

  console.log(`[AGEIS-SEED] Connecting to ${mongoUri}...`);
  try {
    await mongoose.connect(mongoUri);
    console.log('[AGEIS-SEED] Connected to MongoDB. Purging existing collections...');

    await Disaster.deleteMany({});
    await Resource.deleteMany({});
    await Alert.deleteMany({});
    await CommunityReport.deleteMany({});
    await RiskMetric.deleteMany({});

    console.log('[AGEIS-SEED] Inserting seed data...');
    const disasters = await Disaster.create(SEED_DISASTERS);
    const resources = await Resource.create(SEED_RESOURCES);
    const alerts = await Alert.create(SEED_ALERTS);
    const reports = await CommunityReport.create(SEED_COMMUNITY_REPORTS);
    const risks = await RiskMetric.create(SEED_RISKS);

    console.log(`[AGEIS-SEED] Seed complete!`);
    console.log(`- ${disasters.length} Disasters inserted`);
    console.log(`- ${resources.length} Emergency Resources inserted`);
    console.log(`- ${alerts.length} Emergency Alerts inserted`);
    console.log(`- ${reports.length} Community Reports inserted`);
    console.log(`- ${risks.length} Risk Metrics inserted`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error: any) {
    console.error('[AGEIS-SEED] Error seeding database:', error.message);
    process.exit(1);
  }
}

runSeed();
