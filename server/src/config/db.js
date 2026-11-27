import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGO_URI is required');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  if (mongoose.connection.readyState !== 1) {
    throw new Error('MongoDB connection did not reach the ready state');
  }
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}
