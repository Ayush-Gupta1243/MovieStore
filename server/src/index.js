const path = require('path');

if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: path.join(__dirname, '../.env') });
}

const app = require('./app');
const { connectToDatabase, mongoose } = require('./db/mongoose');
const User = require('./models/user');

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


async function ensureBootstrapSuperadmin() {
  const name = process.env.BOOTSTRAP_SUPERADMIN_NAME;
  const username = process.env.BOOTSTRAP_SUPERADMIN_USERNAME;
  const email = process.env.BOOTSTRAP_SUPERADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_SUPERADMIN_PASSWORD;
  const values = [name, username, email, password];
  const suppliedCount = values.filter(Boolean).length;

  if (suppliedCount === 0) {
    console.log('No bootstrap super-admin configured; skipping admin bootstrap.');
    return;
  }

  if (suppliedCount !== values.length) {
    throw new Error(
      'Set all four BOOTSTRAP_SUPERADMIN_NAME, BOOTSTRAP_SUPERADMIN_USERNAME, BOOTSTRAP_SUPERADMIN_EMAIL, and BOOTSTRAP_SUPERADMIN_PASSWORD variables together.'
    );
  }

  if (password.length < 16 || password.toLowerCase().includes('password')) {
    throw new Error('BOOTSTRAP_SUPERADMIN_PASSWORD must be at least 16 characters and must not contain the word "password".');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedUsername = username.toLowerCase().trim();
  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });

  if (existing) {
    if (existing.role !== 'superadmin') {
      throw new Error('Bootstrap admin email/username already belongs to a non-superadmin user. Use a new email and username.');
    }
    console.log('Bootstrap super-admin already exists.');
    return;
  }

  const user = new User({
    name,
    username: normalizedUsername,
    email: normalizedEmail,
    password,
    role: 'superadmin',
  });

  await user.save();
  console.log('Bootstrap super-admin account created.');
}

async function startServer() {
  await connectToDatabase();
  await ensureBootstrapSuperadmin();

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
