import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app.js';

describe('Transfers Unit Tests', () => {
  let token;
  let fromAccountId;
  let toAccountId;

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
        username: 'trf_' + uniqueId,
        full_name: 'Transfer Test',
        email: 'trf_' + uniqueId + '@test.com',
        password: 'password123'
      });
    
    expect(register.status).toBe(201);
    token = register.body.token;

    const accounts = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    
    expect(accounts.status).toBe(200);
    expect(accounts.body.length).toBeGreaterThanOrEqual(1);
    
    fromAccountId = accounts.body.find(a => a.account_type === 'courant').id;
    
    const epargne = await request(app)
      .post('/api/comptes')
      .set('Authorization', `Bearer ${token}`)
      .send({ account_type: 'epargne' });
    
    expect(epargne.status).toBe(201);
    toAccountId = epargne.body.id;
    
    await request(app)
      .post(`/api/transactions/${fromAccountId}/depot`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 50000 });
  });

  it('should transfer between accounts', async () => {
    const res = await request(app)
      .post('/api/transferts/internal')
      .set('Authorization', `Bearer ${token}`)
      .send({
        from_account_id: fromAccountId,
        to_account_id: toAccountId,
        amount: 10000
      });
    
    expect(res.status).toBe(200);
  });

  it('should reject same account transfer', async () => {
    const res = await request(app)
      .post('/api/transferts/internal')
      .set('Authorization', `Bearer ${token}`)
      .send({
        from_account_id: fromAccountId,
        to_account_id: fromAccountId,
        amount: 1000
      });
    
    expect(res.status).toBe(400);
  });

  it('should reject insufficient balance', async () => {
    const res = await request(app)
      .post('/api/transferts/internal')
      .set('Authorization', `Bearer ${token}`)
      .send({
        from_account_id: fromAccountId,
        to_account_id: toAccountId,
        amount: 999999999
      });
    
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Solde');
  });

  it('should verify balances after transfer', async () => {
    await request(app)
      .post('/api/transferts/internal')
      .set('Authorization', `Bearer ${token}`)
      .send({
        from_account_id: fromAccountId,
        to_account_id: toAccountId,
        amount: 10000
      });

    const accounts = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    
    const courant = accounts.body.find(a => a.id === fromAccountId);
    const epargne = accounts.body.find(a => a.id === toAccountId);
    
    expect(courant.balance).toBe(40000);
    expect(epargne.balance).toBe(10000);
  });
});