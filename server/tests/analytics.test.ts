import request from 'supertest';
import app from '../src/app';
import { createTestDatabase, closeDatabase } from '../src/database';

beforeAll(async () => {
  await createTestDatabase();
});

afterAll(() => {
  closeDatabase();
});

describe('Analytics API', () => {
  test('POST /api/analytics/events tracks event and returns 201', async () => {
    const res = await request(app)
      .post('/api/analytics/events')
      .send({
        event_type: 'pageview',
        event_name: 'Page View',
        user_id: 'user-1',
        session_id: 'session-1',
        page_url: '/home',
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.event_type).toBe('pageview');
    expect(res.body.user_id).toBe('user-1');
  });

  test('GET /api/analytics/summary returns event counts', async () => {
    await request(app)
      .post('/api/analytics/events')
      .send({
        event_type: 'click',
        event_name: 'Button Click',
        user_id: 'user-2',
        session_id: 'session-2',
        page_url: '/products',
      });

    const res = await request(app).get('/api/analytics/summary');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('GET /api/analytics/users returns user metrics', async () => {
    const res = await request(app).get('/api/analytics/users');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('unique_users');
    expect(res.body).toHaveProperty('total_sessions');
    expect(res.body).toHaveProperty('avg_events_per_session');
    expect(res.body.unique_users).toBeGreaterThanOrEqual(1);
  });
});
