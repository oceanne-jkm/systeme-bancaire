import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app.js';

describe('Beneficiaries Unit Tests', () => {
  let token;

  beforeEach(async () => {
    const { getDb } = await import('../../config/database.js');
    const db = await getDb();
    
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM beneficiaries', (err) => { if (err) reject(err); else resolve(); });
    });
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
        username: 'ben_' + uniqueId,
        full_name: 'Beneficiary Test',
        email: 'ben_' + uniqueId + '@test.com',
        password: 'password123'
      });
    
    expect(register.status).toBe(201);
    token = register.body.token;
  });

  it('should list beneficiaries (empty)', async () => {
    const res = await request(app)
      .get('/api/beneficiaires')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(0);
  });

  it('should create a beneficiary', async () => {
    const res = await request(app)
      .post('/api/beneficiaires')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'John Doe',
        account_number: 'BF123456789',
        bank_name: 'Bank of Africa'
      });
    
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('John Doe');
    expect(res.body.account_number).toBe('BF123456789');
  });

  it('should list beneficiaries after creation', async () => {
    await request(app)
      .post('/api/beneficiaires')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'John Doe',
        account_number: 'BF123456789',
        bank_name: 'Bank of Africa'
      });

    const res = await request(app)
      .get('/api/beneficiaires')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].name).toBe('John Doe');
  });

  it('should delete a beneficiary', async () => {
    const create = await request(app)
      .post('/api/beneficiaires')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'John Doe',
        account_number: 'BF123456789',
        bank_name: 'Bank of Africa'
      });
    
    const res = await request(app)
      .delete(`/api/beneficiaires/${create.body.id}`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Bénéficiaire supprimé');
  });

  it('should reject delete non-existent beneficiary', async () => {
    const res = await request(app)
      .delete('/api/beneficiaires/99999')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(404);
  });

  it('should reject unauthorized access', async () => {
    const res = await request(app)
      .get('/api/beneficiaires');
    
    expect(res.status).toBe(401);
  });
});