const { initApp } = require('./app');
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

/**
 * Start the server
 */
const startServer = async () => {
  try {
    // Initialize application and database
    const app = await initApp();

    // Start listening
    const server = app.listen(PORT, HOST, () => {
      console.log('');
      console.log('═══════════════════════════════════════════════════');
      console.log('  Ekksaath Super App API Server');
      console.log('═══════════════════════════════════════════════════');
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  Server running on: http://${HOST}:${PORT}`);
      console.log(`  Health check: http://${HOST}:${PORT}/health`);
      console.log('═══════════════════════════════════════════════════');
      console.log('');
    });

    // Initialize Socket.io for real-time features
    const SocketService = require('./services/SocketService');
    SocketService.initialize(server);
    console.log('✓ Socket.io initialized for real-time tracking');

    // Graceful shutdown
    const gracefulShutdown = async (signal) => {
      console.log(`\n${signal} received. Starting graceful shutdown...`);

      // Close Socket.io connections
      if (SocketService.getIO()) {
        SocketService.getIO().close();
        console.log('✓ Socket.io connections closed');
      }

      server.close(async () => {
        console.log('✓ HTTP server closed');

        try {
          // Close database connections
          const { sequelize } = require('./models');
          await sequelize.close();
          console.log('✓ Database connections closed');

          process.exit(0);
        } catch (error) {
          console.error('✗ Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('✗ Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught errors
    process.on('uncaughtException', (error) => {
      console.error('✗ Uncaught Exception:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('✗ Unhandled Rejection at:', promise, 'reason:', reason);
      process.exit(1);
    });

  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();
