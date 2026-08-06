import mongoose from 'mongoose';
import seedRoles from './seedRoles.js';
import seedUsers from './seedUsers.js';
import seedStages from './seedStages.js';
import seedProspects from './seedProspects.js';

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI is not set. MongoDB connection skipped.');
    return false;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    await seedRoles();
    await seedUsers();
    await seedStages();
    await seedProspects();
    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    return false;
  }
};

export default connectDB;
