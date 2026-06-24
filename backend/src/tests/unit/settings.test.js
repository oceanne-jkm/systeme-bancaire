import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app.js';

describe('Settings Unit Tests', () => {
  let token;
  let userEmail;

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

    userEmail = 'set_' + uniqueId + '@test.com';

    const register = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'set_' + uniqueId,
        full_name: 'Settings Test',
        email: userEmail,
        password: 'password123'
      });
    
    expect(register.status).toBe(201);
    token = register.body.token;
  });

  it('should get user profile', async () => {
    const res = await request(app)
      .get('/api/parametres/profile')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(userEmail);
    expect(res.body.username).toBeDefined();
  });

  it('should update profile', async () => {
    const res = await request(app)
      .put('/api/parametres/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        full_name: 'Updated Name',
        email: 'updated_' + Date.now() + '@test.com',
        phone: '0123456789'
      });
    
    expect(res.status).toBe(200);
    expect(res.body.full_name).toBe('Updated Name');
  });

  it('should update preferences', async () => {
    const res = await request(app)
      .put('/api/parametres/preferences')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currency_preference: 'EUR',
        language: 'en',
        dark_mode: true,
        notifications: false,
        email_notifications: true,
        sms_notifications: false
      });
    
    expect(res.status).toBe(200);
    expect(res.body.currency_preference).toBe('EUR');
    expect(res.body.language).toBe('en');
    expect(res.body.dark_mode).toBe(1);
  });

  it('should change password with valid current password', async () => {
    const res = await request(app)
      .put('/api/parametres/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        current_password: 'password123',
        new_password: 'newpassword456'
      });
    
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Mot de passe modifié');

    // Vérifier que le nouveau mot de passe fonctionne
    const loginCheck = await request(app)
      .post('/api/auth/login')
      .send({
        email: userEmail,
        password: 'newpassword456'
      });
    
    expect(loginCheck.status).toBe(200);
  });

  it('should reject password change with wrong current password', async () => {
    const res = await request(app)
      .put('/api/parametres/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        current_password: 'wrongpassword',
        new_password: 'newpassword456'
      });
    
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('incorrect');
  });

  it('should reject unauthorized access', async () => {
    const res = await request(app)
      .get('/api/parametres/profile');
    
    expect(res.status).toBe(401);
  });
});