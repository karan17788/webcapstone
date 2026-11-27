import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../models/index.js';

const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();

if (!email) {
  throw new Error('Set ADMIN_EMAIL to the existing account that should receive admin access');
}
if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is required');
}

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOneAndUpdate({ email }, { $set: { role: 'admin' } }, { new: true }).select('email role');
  if (!user) throw new Error(`No SprintFlow account found for ${email}`);
  console.log(`Administrator role granted to ${user.email}`);
} finally {
  await mongoose.disconnect();
}
