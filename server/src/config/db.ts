import mongoose from 'mongoose';

export let isDbConnected = false;

export async function connectDB(): Promise<boolean> {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ageis_disaster_db';

  try {
    mongoose.set('strictQuery', false);
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000, // Fast timeout for responsive fallback
    });

    isDbConnected = true;
    console.log(`[AGEIS-DB] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on('disconnected', () => {
      isDbConnected = false;
      console.warn('[AGEIS-DB] MongoDB connection disconnected.');
    });

    mongoose.connection.on('reconnected', () => {
      isDbConnected = true;
      console.log('[AGEIS-DB] MongoDB reconnected.');
    });

    return true;
  } catch (error: any) {
    isDbConnected = false;
    console.warn(`[AGEIS-DB] Notice: Could not connect to MongoDB at ${mongoUri}.`);
    console.warn(`[AGEIS-DB] Server will operate in resilient In-Memory/Fallback Data mode.`);
    console.warn(`[AGEIS-DB] (${error.message || 'Connection timeout'})`);
    return false;
  }
}
