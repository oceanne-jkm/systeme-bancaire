import { run, get, all } from '../config/database.js';
import crypto from 'crypto';

export class Account {
  static async create({ user_id, account_type, currency = 'XOF' }) {
    const accountNumber = this.generateAccountNumber(user_id);
    const result = await run(
      `INSERT INTO accounts (user_id, account_number, account_type, currency) 
       VALUES (?, ?, ?, ?)`,
      [user_id, accountNumber, account_type, currency]
    );
    return this.findById(result.lastID);
  }

  static generateAccountNumber(userId) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    return 'BF' + userId + timestamp + random;
  }

  static async findByUser(user_id) {
    return all('SELECT * FROM accounts WHERE user_id = ? ORDER BY created_at DESC', [user_id]);
  }

  static async findById(id) {
    return get('SELECT * FROM accounts WHERE id = ?', [id]);
  }

  static async updateBalance(id, amount) {
    await run('UPDATE accounts SET balance = balance + ? WHERE id = ?', [amount, id]);
    return this.findById(id);
  }

  static async delete(id, user_id) {
    const account = await this.findById(id);
    if (!account || account.user_id !== user_id) return false;
    if (account.account_type === 'courant') {
      const count = await get('SELECT COUNT(*) as count FROM accounts WHERE user_id = ?', [user_id]);
      if (count.count === 1) return false;
    }
    await run('DELETE FROM accounts WHERE id = ?', [id]);
    return true;
  }
}