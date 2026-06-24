import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../../app.js';  // ← CORRIGÉ

describe('API Integration Tests', () => {
  it('should return health status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OK');
  });

  it('should reject unauthenticated access', async () => {
    const res = await request(app).get('/api/comptes');
    expect(res.status).toBe(401);
  });

  it('should reject invalid token', async () => {
    const res = await request(app)
      .get('/api/comptes')
      .set('Authorization', 'Bearer invalid-token');
    expect(res.status).toBe(401);
  });
});