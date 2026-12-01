import mongoose from 'mongoose';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connects to MongoDB Atlas when MONGODB_URI is configured.
 * Leaves the server running without a DB connection during initial local setup.
 */
export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI?.trim();

  if (!mongoUri) {
    console.log('MONGODB_URI is not set yet. Running API without database connection.');
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB Atlas.');
    return true;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    return false;
  }
}

/**
 * Returns the live Mongoose connection state without exposing credentials.
 */
export function getDatabaseStatus() {
  if (!process.env.MONGODB_URI?.trim()) {
    return 'not_configured';
  }
  return READY_STATES[mongoose.connection.readyState] || 'unknown';
}
