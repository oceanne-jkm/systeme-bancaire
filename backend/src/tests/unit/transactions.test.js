import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app.js';

describe('Transactions Unit Tests', () => {
  let token;
  let accountId;

  beforeEach(async () => {
    const { getDb } = await import('../../config/database.js');
    const db = await getDb();
    
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM transactions', (err) => { if (err) reject(err); else resolve(); });
    });
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM accounts', (err) => { if (err) reject(err); else resolve(); });
    });
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM users', (err) => { if (err) reject(err); else resolve(); });
    });

    const uniqueId = Date.now() + Math.random().toString(36).substring(2, 8);

    const register = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'tx_' + uniqueId,
        full_name: 'Transaction Test',
        email: 'tx_' + uniqueId + '@test.com',
        password: 'password123'
      });
    
    expect(register.status).toBe(201);
    token = register.body.token;

    const accounts = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    
    expect(accounts.status).toBe(200);
    expect(accounts.body.length).toBeGreaterThanOrEqual(1);
    accountId = accounts.body[0].id;
  });

  it('should deposit money', async () => {
    const res = await request(app)
      .post(`/api/transactions/${accountId}/depot`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 10000 });
    
    expect(res.status).toBe(200);
    expect(res.body.type).toBe('depot');
  });

  it('should reject negative deposit', async () => {
    const res = await request(app)
      .post(`/api/transactions/${accountId}/depot`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: -100 });
    
    expect(res.status).toBe(400);
  });

  it('should reject zero deposit', async () => {
    const res = await request(app)
      .post(`/api/transactions/${accountId}/depot`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 0 });
    
    expect(res.status).toBe(400);
  });

  it('should withdraw money', async () => {
    await request(app)
      .post(`/api/transactions/${accountId}/depot`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 50000 });

    const res = await request(app)
      .post(`/api/transactions/${accountId}/retrait`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 10000 });
    
    expect(res.status).toBe(200);
    expect(res.body.type).toBe('retrait');
  });

  it('should reject overdraft', async () => {
    const res = await request(app)
      .post(`/api/transactions/${accountId}/retrait`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 999999 });
    
    expect(res.status).toBe(400);
  });

  it('should get transaction history', async () => {
    await request(app)
      .post(`/api/transactions/${accountId}/depot`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 10000 });

    const res = await request(app)
      .get(`/api/transactions/${accountId}/historique`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  it('should reject unauthorized access', async () => {
    const res = await request(app)
      .get(`/api/transactions/${accountId}/historique`);
    
    expect(res.status).toBe(401);
  });

  it('should return 404 for non-existent account deposit', async () => {
  const res = await request(app)
    .post('/api/transactions/99999/depot')
    .set('Authorization', `Bearer ${token}`)
    .send({ amount: 10000 });
  
  expect(res.status).toBe(404);
});

   it('should return 404 for non-existent account deposit', async () => {
    const res = await request(app)
      .post('/api/transactions/99999/depot')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 10000 });
    
    expect(res.status).toBe(404);
  });

  it('should return 404 for non-existent account history', async () => {
    const res = await request(app)
      .get('/api/transactions/99999/historique')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(404);
  });

});