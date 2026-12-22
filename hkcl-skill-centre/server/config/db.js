import mongoose from 'mongoose';

export let isDbConnected = false;

export async function connectDB() {
  const isProduction = process.env.NODE_ENV === 'production';
  const uri = process.env.MONGODB_URI || (isProduction ? '' : 'mongodb://127.0.0.1:27017/hkcl_skill_centre');

  if (!uri) {
    isDbConnected = false;
    mongoose.set('bufferCommands', false);
    console.error('[Database] MONGODB_URI is not configured in production.');
    return null;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isDbConnected = true;
    console.log(`[Database] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    isDbConnected = false;
    // Disable Mongoose command buffering so requests fail fast if MongoDB is offline
    mongoose.set('bufferCommands', false);
    console.error(`[Database] MongoDB connection failed: ${error.message}`);
    if (!isProduction) {
      console.warn('[Database] Development mode: enquiries will fall back to temporary in-memory storage until MongoDB is available.');
    }
    return null;
  }
}
