import { run, get, all } from '../config/database.js';

export class Beneficiary {
  static async create({ user_id, name, account_number, bank_name }) {
    const result = await run(
      'INSERT INTO beneficiaries (user_id, name, account_number, bank_name) VALUES (?, ?, ?, ?)',
      [user_id, name, account_number, bank_name || null]
    );
    return this.findById(result.lastID);
  }

  static async findByUser(user_id) {
    return all('SELECT * FROM beneficiaries WHERE user_id = ?', [user_id]);
  }

  static async findById(id) {
    return get('SELECT * FROM beneficiaries WHERE id = ?', [id]);
  }

  static async delete(id, user_id) {
    const ben = await this.findById(id);
    if (!ben || ben.user_id !== user_id) return false;
    await run('DELETE FROM beneficiaries WHERE id = ?', [id]);
    return true;
  }
}