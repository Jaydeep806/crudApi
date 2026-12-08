import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the provided connection URI.
 */
export async function connectDB(uri: string): Promise<void> {
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}
