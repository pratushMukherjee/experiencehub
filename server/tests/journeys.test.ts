import request from 'supertest';
import app from '../src/app';
import { createTestDatabase, closeDatabase } from '../src/database';

let journeyId: number;

beforeAll(async () => {
  await createTestDatabase();
});

afterAll(() => {
  closeDatabase();
});

describe('Journeys API', () => {
  test('POST /api/journeys creates journey and returns 201', async () => {
    const res = await request(app)
      .post('/api/journeys')
      .send({
        name: 'Test Journey',
        description: 'A test customer journey',
        steps: JSON.stringify([
          { name: 'Step 1', type: 'page' },
          { name: 'Step 2', type: 'action' },
          { name: 'Step 3', type: 'conversion' },
        ]),
        total_users: 1000,
        conversion_rate: 10.5,
        avg_duration_seconds: 3600,
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe('Test Journey');
    journeyId = res.body.id;

    // Add step metrics
    for (let i = 0; i < 3; i++) {
      await request(app)
        .put(`/api/journeys/${journeyId}/steps/${i}`)
        .send({
          step_name: `Step ${i + 1}`,
          users_entered: 1000 - i * 300,
          users_completed: 1000 - (i + 1) * 200,
          drop_off_rate: 20 + i * 10,
          avg_time_seconds: 60 + i * 30,
        });
    }
  });

  test('GET /api/journeys/:id returns journey with step metrics', async () => {
    const res = await request(app).get(`/api/journeys/${journeyId}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Test Journey');
    expect(res.body).toHaveProperty('step_metrics');
    expect(Array.isArray(res.body.step_metrics)).toBe(true);
  });

  test('GET /api/journeys/:id/funnel returns funnel data', async () => {
    const res = await request(app).get(`/api/journeys/${journeyId}/funnel`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    expect(res.body[0]).toHaveProperty('step_name');
    expect(res.body[0]).toHaveProperty('users_entered');
    expect(res.body[0]).toHaveProperty('drop_off_rate');
  });
});
