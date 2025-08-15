// Test setup file
import mongoose from 'mongoose';
import { config } from '../src/config/env.js';

// Connect to real MongoDB for tests
beforeAll(async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log('Connected to MongoDB for testing');
  } catch (error) {
    console.error('Failed to connect to MongoDB for testing:', error);
    throw error;
  }
});

// Clean up after each test
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany();
  }
});

// Close connection after all tests
afterAll(async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed');
});
