# ExperienceHub - Real-Time Digital Experience Dashboard

A full-stack TypeScript application inspired by Adobe Experience Platform for tracking analytics events, managing A/B experiments, and visualizing customer journeys.

## Architecture

```
Browser --> React App <--> WebSocket <--> Express API --> Services --> SQLite
              |                              |
              +--- REST API (fetch) ---------+
```

## Tech Stack

- **Backend**: TypeScript, Node.js, Express.js, better-sqlite3, ws (WebSocket)
- **Frontend**: React + TypeScript (Vite), CSS Grid layout
- **Testing**: Jest (backend), Vitest + React Testing Library (frontend)
- **Database**: SQLite (via better-sqlite3)

## Setup

```bash
# Install all dependencies
cd server && npm install && cd ../client && npm install && cd ..

# Seed the database with sample data
cd server && npm run seed && cd ..

# Run development servers
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

## API Endpoints

| Method | Endpoint                          | Description                       |
|--------|-----------------------------------|-----------------------------------|
| POST   | /api/analytics/events             | Track a new event                 |
| GET    | /api/analytics/summary            | Event summary (?hours=24)         |
| GET    | /api/analytics/top-pages          | Top pages by visits               |
| GET    | /api/analytics/users              | User metrics                      |
| GET    | /api/analytics/realtime           | Real-time metrics (last 5 min)    |
| POST   | /api/experiments                  | Create experiment                 |
| GET    | /api/experiments                  | List experiments                  |
| GET    | /api/experiments/:id              | Get experiment                    |
| PUT    | /api/experiments/:id              | Update experiment                 |
| POST   | /api/experiments/:id/impression   | Record impression                 |
| POST   | /api/experiments/:id/conversion   | Record conversion                 |
| GET    | /api/experiments/:id/results      | Get experiment results with stats |
| POST   | /api/journeys                     | Create journey                    |
| GET    | /api/journeys                     | List journeys                     |
| GET    | /api/journeys/:id                 | Get journey with metrics          |
| GET    | /api/journeys/:id/funnel          | Get funnel visualization data     |
| PUT    | /api/journeys/:id/steps/:stepIndex| Update step metrics               |
| GET    | /api/events/stream                | SSE event stream                  |

## WebSocket Protocol

Connect to `ws://localhost:3001` for real-time updates.

**Server messages:**
- `{ type: "initial_state", data: {...} }` - Sent on connection
- `{ type: "new_event", data: {...} }` - Broadcast when event is tracked
- `{ type: "experiment_update", data: {...} }` - Broadcast on experiment changes

**Client messages:**
- `{ type: "subscribe", eventTypes: ["pageview", "click"] }` - Filter events

## Testing

```bash
# Run all tests
cd server && npm test && cd ../client && npm test

# Run server tests only
cd server && npm test

# Run client tests only
cd client && npm test
```

## Screenshots

- **Dashboard**: Real-time metrics, event feed, and top pages
- **Experiments**: A/B test management with statistical significance
- **Journeys**: Customer journey funnel visualization
