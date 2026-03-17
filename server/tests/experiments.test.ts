import request from 'supertest';
import app from '../src/app';
import { createTestDatabase, closeDatabase } from '../src/database';

let experimentId: number;

beforeAll(async () => {
  await createTestDatabase();
});

afterAll(() => {
  closeDatabase();
});

describe('Experiments API', () => {
  test('POST /api/experiments creates experiment and returns 201', async () => {
    const res = await request(app)
      .post('/api/experiments')
      .send({
        name: 'Test Experiment',
        description: 'A test experiment',
        status: 'running',
        variant_a_name: 'Control',
        variant_b_name: 'Variant B',
        traffic_split: 0.5,
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe('Test Experiment');
    expect(res.body.status).toBe('running');
    experimentId = res.body.id;
  });

  test('GET /api/experiments lists all experiments', async () => {
    const res = await request(app).get('/api/experiments');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  test('POST /api/experiments/:id/conversion records conversion', async () => {
    await request(app)
      .post(`/api/experiments/${experimentId}/impression`)
      .send({ variant: 'a' });
    await request(app)
      .post(`/api/experiments/${experimentId}/impression`)
      .send({ variant: 'b' });

    const res = await request(app)
      .post(`/api/experiments/${experimentId}/conversion`)
      .send({ variant: 'b' });

    expect(res.status).toBe(200);
    expect(res.body.variant_b_conversions).toBe(1);
  });

  test('GET /api/experiments/:id/results returns stats', async () => {
    const res = await request(app).get(`/api/experiments/${experimentId}/results`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('experiment');
    expect(res.body).toHaveProperty('variant_a_rate');
    expect(res.body).toHaveProperty('variant_b_rate');
    expect(res.body).toHaveProperty('lift');
    expect(res.body).toHaveProperty('z_score');
    expect(res.body).toHaveProperty('p_value');
    expect(res.body).toHaveProperty('significant');
  });
});
