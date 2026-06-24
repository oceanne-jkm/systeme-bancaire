import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app.js';

describe('Accounts Unit Tests', () => {
  let token;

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
        username: 'acct_' + uniqueId,
        full_name: 'Account Test',
        email: 'acct_' + uniqueId + '@test.com',
        password: 'password123'
      });
    
    expect(register.status).toBe(201);
    token = register.body.token;
  });

  it('should list user accounts (auto-created courant)', async () => {
    const res = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    expect(res.body[0].account_type).toBe('courant');
  });

  it('should create a new savings account', async () => {
    const res = await request(app)
      .post('/api/comptes')
      .set('Authorization', `Bearer ${token}`)
      .send({ account_type: 'epargne', currency: 'XOF' });
    
    expect(res.status).toBe(201);
    expect(res.body.account_type).toBe('epargne');
  });

  it('should create professional account', async () => {
    const res = await request(app)
      .post('/api/comptes')
      .set('Authorization', `Bearer ${token}`)
      .send({ account_type: 'professionnel', currency: 'XOF' });
    
    expect(res.status).toBe(201);
    expect(res.body.account_type).toBe('professionnel');
  });

  it('should create foreign currency account', async () => {
    const res = await request(app)
      .post('/api/comptes')
      .set('Authorization', `Bearer ${token}`)
      .send({ account_type: 'devise', currency: 'EUR' });
    
    expect(res.status).toBe(201);
    expect(res.body.currency).toBe('EUR');
  });

  it('should reject invalid account type', async () => {
    const res = await request(app)
      .post('/api/comptes')
      .set('Authorization', `Bearer ${token}`)
      .send({ account_type: 'invalid' });
    
    expect(res.status).toBe(400);
  });

  it('should get account details', async () => {
    const accounts = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    
    const accountId = accounts.body[0].id;

    const res = await request(app)
      .get(`/api/comptes/${accountId}`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(accountId);
  });

  it('should reject access to other user account', async () => {
    const other = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'other_' + Date.now(),
        full_name: 'Other User',
        email: 'other_' + Date.now() + '@test.com',
        password: 'password123'
      });

    const accounts = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    
    const accountId = accounts.body[0].id;

    const res = await request(app)
      .get(`/api/comptes/${accountId}`)
      .set('Authorization', `Bearer ${other.body.token}`);
    
    expect(res.status).toBe(404);
  });

  it('should delete non-courant account', async () => {
    const create = await request(app)
      .post('/api/comptes')
      .set('Authorization', `Bearer ${token}`)
      .send({ account_type: 'joint' });
    
    const deleteRes = await request(app)
      .delete(`/api/comptes/${create.body.id}`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(deleteRes.status).toBe(200);
  });

  it('should not delete last courant account', async () => {
    const accounts = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    
    const courant = accounts.body.find(a => a.account_type === 'courant');

    const res = await request(app)
      .delete(`/api/comptes/${courant.id}`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(400);
  });

  it('should return 404 for non-existent account', async () => {
  const res = await request(app)
    .get('/api/comptes/99999')
    .set('Authorization', `Bearer ${token}`);
  
  expect(res.status).toBe(404);
});

});