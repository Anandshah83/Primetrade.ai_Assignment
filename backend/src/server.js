require('dotenv').config();
const app = require('./app');
const { connectDB, disconnectDB } = require('./config/database');
const logger = require('./utils/logger');
const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect to MongoDB first
  await connectDB();

  // Seed default admin if not present
  await seedAdmin();

  const server = app.listen(PORT, () => {
    logger.info(`🚀 TaskFlow API running on http://localhost:${PORT}`);
    logger.info(`📚 Swagger Docs   → http://localhost:${PORT}/api/docs`);
    logger.info(`🏥 Health Check   → http://localhost:${PORT}/health`);
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
};

// Seed a default admin user on first run
const seedAdmin = async () => {
  try {
    const User = require('./models/User');
    const adminEmail = 'admin@taskflow.io';
    const exists = await User.findOne({ email: adminEmail });
    if (!exists) {
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: 'Admin@1234',
        role: 'admin',
      });
      logger.info(`🌱 Default admin seeded → ${adminEmail} / Admin@1234`);
    }
  } catch (err) {
    logger.warn('Admin seed skipped:', err.message);
  }
};

startServer().catch(err => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
