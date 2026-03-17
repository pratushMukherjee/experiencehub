import http from 'http';
import WebSocket from 'ws';
import app from '../src/app';
import { createTestDatabase, closeDatabase } from '../src/database';
import { setupWebSocket } from '../src/websocket/handler';

let server: http.Server;
let port: number;

beforeAll(async () => {
  await createTestDatabase();

  server = http.createServer(app);
  setupWebSocket(server);

  await new Promise<void>((resolve) => {
    server.listen(0, () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        port = addr.port;
      }
      resolve();
    });
  });
});

afterAll((done) => {
  closeDatabase();
  server.close(done);
});

describe('WebSocket', () => {
  test('connection receives initial state', (done) => {
    const ws = new WebSocket(`ws://localhost:${port}`);

    ws.on('message', (data: Buffer) => {
      const message = JSON.parse(data.toString());
      expect(message.type).toBe('initial_state');
      expect(message.data).toHaveProperty('connected', true);
      expect(message.data).toHaveProperty('timestamp');
      ws.close();
      done();
    });

    ws.on('error', (err) => {
      ws.close();
      done(err);
    });
  });
});
