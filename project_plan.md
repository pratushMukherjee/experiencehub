# ExperienceHub - Project Plan

## Overview
ExperienceHub is a Real-Time Digital Experience Dashboard inspired by Adobe Experience Platform. It provides analytics tracking, A/B experiment management, and customer journey visualization.

## Architecture Decisions

### Monorepo Structure
- Server and client are separate packages in a single repository
- Shared TypeScript base configuration
- Independent build and test pipelines

### Data Flow
1. Browser sends events via REST API or receives updates via WebSocket
2. Express API routes requests to service layer
3. Services interact with SQLite database via better-sqlite3 (synchronous)
4. WebSocket handler broadcasts real-time updates to connected clients

### Database
- SQLite via better-sqlite3 for simplicity and zero configuration
- Synchronous API avoids callback complexity
- JSON stored as TEXT fields for flexible event properties and journey steps

### Real-Time Communication
- WebSocket (ws) for bidirectional real-time updates
- SSE endpoint as alternative for one-way streaming
- Client reconnects automatically on disconnect

### Testing Strategy
- Backend: Jest + ts-jest + supertest for API integration tests
- Frontend: Vitest + React Testing Library for component tests
- Separate test databases for isolation

## API Design
- RESTful endpoints under /api namespace
- JSON request/response format
- Consistent error handling via middleware

## Frontend Architecture
- Tab-based navigation (no router dependency)
- Custom useWebSocket hook for real-time data
- Auto-refreshing dashboard metrics
- Dark theme matching Adobe aesthetic
