import request from 'supertest';
import app from '../app.js';

describe('Health endpoint', () => {
  test('returns API health', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body.data).toBeUndefined();
    expect(response.body.status).toBe('ok');
  });
});
