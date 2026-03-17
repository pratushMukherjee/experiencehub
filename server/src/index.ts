import http from 'http';
import app from './app';
import { config } from './config';
import { initDatabase } from './database';
import { setupWebSocket } from './websocket/handler';

async function start(): Promise<void> {
  // Initialize database
  await initDatabase();

  const server = http.createServer(app);

  // Setup WebSocket
  setupWebSocket(server);

  server.listen(config.port, () => {
    console.log(`ExperienceHub server running on port ${config.port}`);
    console.log(`WebSocket server ready`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
