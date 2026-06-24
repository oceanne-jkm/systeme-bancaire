import { run, get, all } from '../config/database.js';

export class Transaction {
  static async create({ account_id, type, amount, description, beneficiary_account_id = null }) {
    const result = await run(
      `INSERT INTO transactions (account_id, type, amount, description, beneficiary_account_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [account_id, type, amount, description, beneficiary_account_id]
    );
    return this.findById(result.lastID);
  }

  static async findByAccount(account_id) {
    return all(
      `SELECT t.*, a.account_number as account_num 
       FROM transactions t 
       JOIN accounts a ON t.account_id = a.id 
       WHERE t.account_id = ? 
       ORDER BY t.created_at DESC LIMIT 50`,
      [account_id]
    );
  }

  static async findByUser(user_id) {
    return all(
      `SELECT t.*, a.account_number, a.account_type 
       FROM transactions t 
       JOIN accounts a ON t.account_id = a.id 
       WHERE a.user_id = ? 
       ORDER BY t.created_at DESC LIMIT 20`,
      [user_id]
    );
  }

  static async findById(id) {
    return get('SELECT * FROM transactions WHERE id = ?', [id]);
  }
}