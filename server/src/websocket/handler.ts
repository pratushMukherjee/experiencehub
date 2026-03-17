import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { WebSocketMessage } from '../types';

interface ClientInfo {
  ws: WebSocket;
  subscribedTypes: string[];
}

let wss: WebSocketServer | null = null;
const clients: ClientInfo[] = [];

export function setupWebSocket(server: Server): WebSocketServer {
  wss = new WebSocketServer({ server });

  wss.on('connection', (ws: WebSocket) => {
    const clientInfo: ClientInfo = { ws, subscribedTypes: [] };
    clients.push(clientInfo);

    // Send initial state
    const initialMessage: WebSocketMessage = {
      type: 'initial_state',
      data: {
        connected: true,
        timestamp: new Date().toISOString(),
      },
    };
    ws.send(JSON.stringify(initialMessage));

    ws.on('message', (raw: Buffer) => {
      try {
        const message = JSON.parse(raw.toString()) as WebSocketMessage;
        if (message.type === 'subscribe' && message.eventTypes) {
          clientInfo.subscribedTypes = message.eventTypes as string[];
        }
      } catch {
        // Ignore invalid messages
      }
    });

    ws.on('close', () => {
      const index = clients.indexOf(clientInfo);
      if (index > -1) clients.splice(index, 1);
    });
  });

  return wss;
}

export function broadcastEvent(event: unknown): void {
  const message = JSON.stringify({ type: 'new_event', data: event });
  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(message);
    }
  }
}

export function broadcastExperimentUpdate(experiment: unknown): void {
  const message = JSON.stringify({ type: 'experiment_update', data: experiment });
  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(message);
    }
  }
}

export function getWebSocketServer(): WebSocketServer | null {
  return wss;
}
