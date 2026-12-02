const path = require('path');

// Load local environment variables for development.
// Production hosts should provide variables through their encrypted settings.
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const app = require('./app');
const { connectToDatabase, mongoose } = require('./db/mongoose');

const requiredVariables = ['MONGODB_URI', 'JWT_SECRET'];
const missingVariables = requiredVariables.filter((name) => !process.env[name]);

if (missingVariables.length) {
  console.error(`Missing required environment variables: ${missingVariables.join(', ')}`);
  process.exit(1);
}

if (process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be at least 32 characters long.');
  process.exit(1);
}

const port = Number(process.env.PORT) || 8080;

async function startServer() {
  await connectToDatabase();

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`MovieStore API listening on port ${port}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received; shutting down MovieStore API`);
    server.close(async () => {
      try {
        await mongoose.disconnect();
        process.exit(0);
      } catch (error) {
        console.error('Error while closing MongoDB connection:', error.message);
        process.exit(1);
      }
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((error) => {
  console.error('Unable to start MovieStore API:', error.message);
  process.exit(1);
});
