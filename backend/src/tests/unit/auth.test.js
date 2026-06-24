import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app.js';

describe('Auth Unit Tests', () => {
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
  });

  it('should register a new user', async () => {
    const uniqueId = Date.now() + Math.random().toString(36).substring(2, 8);
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'test_' + uniqueId,
        full_name: 'Test User',
        email: 'test_' + uniqueId + '@test.com',
        password: 'password123'
      });
    
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user).toBeDefined();
  });

  it('should reject duplicate email', async () => {
    const uniqueId = Date.now() + Math.random().toString(36).substring(2, 8);
    
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'user1_' + uniqueId,
        full_name: 'User 1',
        email: 'dup_' + uniqueId + '@test.com',
        password: 'password123'
      });

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'user2_' + uniqueId,
        full_name: 'User 2',
        email: 'dup_' + uniqueId + '@test.com',
        password: 'password123'
      });
    
    expect(res.status).toBe(400);
  });

  it('should reject invalid email', async () => {
    const uniqueId = Date.now() + Math.random().toString(36).substring(2, 8);
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'test_' + uniqueId,
        full_name: 'Test',
        email: 'invalid-email',
        password: 'password123'
      });
    
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it('should reject short password', async () => {
    const uniqueId = Date.now() + Math.random().toString(36).substring(2, 8);
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'test_' + uniqueId,
        full_name: 'Test',
        email: 'short_' + uniqueId + '@test.com',
        password: '123'
      });
    
    expect(res.status).toBe(400);
  });

  it('should login with valid credentials', async () => {
    const uniqueId = Date.now() + Math.random().toString(36).substring(2, 8);
    
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'login_' + uniqueId,
        full_name: 'Login Test',
        email: 'login_' + uniqueId + '@test.com',
        password: 'password123'
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login_' + uniqueId + '@test.com',
        password: 'password123'
      });
    
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('login_' + uniqueId + '@test.com');
  });

  it('should reject invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@test.com',
        password: 'wrongpassword'
      });
    
    expect(res.status).toBe(401);
  });

  it('should reject non-existent user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nonexistent@test.com',
        password: 'password123'
      });
    
    expect(res.status).toBe(401);
  });
});