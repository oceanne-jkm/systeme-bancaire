import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../../app.js';
describe('Complete Banking Flow', () => {
  let token;
  let accountId;
  let secondAccountId;

  it('complete user journey', async () => {
    // 1. Register
    const register = await request(app).post('/api/auth/register').send({
      username: 'flowuser',
      full_name: 'Flow User',
      email: 'flow@test.com',
      password: 'password123'
    });
    expect(register.status).toBe(201);
    token = register.body.token;

    // 2. Get accounts (auto-created courant)
    const accounts = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    expect(accounts.body.length).toBe(1);
    accountId = accounts.body[0].id;

    // 3. Create savings account
    const savings = await request(app)
      .post('/api/comptes')
      .set('Authorization', `Bearer ${token}`)
      .send({ account_type: 'epargne', currency: 'XOF' });
    expect(savings.status).toBe(201);
    secondAccountId = savings.body.id;

    // 4. Deposit
    const deposit = await request(app)
      .post(`/api/transactions/${accountId}/depot`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 50000, description: 'Salaire' });
    expect(deposit.status).toBe(200);

    // 5. Transfer
    const transfer = await request(app)
      .post('/api/transferts/internal')
      .set('Authorization', `Bearer ${token}`)
      .send({
        from_account_id: accountId,
        to_account_id: secondAccountId,
        amount: 10000,
        description: 'Épargne'
      });
    expect(transfer.status).toBe(200);

    // 6. Check balances
    const updatedAccounts = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    
    const courant = updatedAccounts.body.find(a => a.id === accountId);
    const epargne = updatedAccounts.body.find(a => a.id === secondAccountId);
    
    expect(courant.balance).toBe(40000);
    expect(epargne.balance).toBe(10000);

    // 7. Withdraw
    const withdraw = await request(app)
      .post(`/api/transactions/${accountId}/retrait`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 5000, description: 'Retrait' });
    expect(withdraw.status).toBe(200);

    // 8. Check final balance
    const finalAccounts = await request(app)
      .get('/api/comptes')
      .set('Authorization', `Bearer ${token}`);
    
    const finalCourant = finalAccounts.body.find(a => a.id === accountId);
    expect(finalCourant.balance).toBe(35000); // 40000 - 5000

    // 9. Check transaction history
    const history = await request(app)
      .get(`/api/transactions/${accountId}/historique`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(history.status).toBe(200);
    expect(history.body.length).toBe(3); // dépôt, transfert, retrait
  });
});