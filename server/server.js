import mongoose from 'mongoose';
import config from './config.js';
import app from './app.js';

async function startServer() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('Connected to MongoDB');

    app.listen(config.port, '0.0.0.0', () => {
      console.log(`Server listening on 0.0.0.0:${config.port} (${config.nodeEnv})`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

startServer();