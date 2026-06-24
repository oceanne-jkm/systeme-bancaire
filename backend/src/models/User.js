import bcrypt from 'bcryptjs';
import { run, get } from '../config/database.js';

export class User {
  static async create({ username, full_name, email, phone, password }) {
    const hash = await bcrypt.hash(password, 10);
    const result = await run(
      `INSERT INTO users (username, full_name, email, phone, password_hash) 
       VALUES (?, ?, ?, ?, ?)`,
      [username, full_name, email, phone || null, hash]
    );
    return result.lastID;
  }

  static async findByEmail(email) {
    return get('SELECT * FROM users WHERE email = ?', [email]);
  }

  static async findById(id) {
    return get(
      'SELECT id, username, full_name, email, phone, currency_preference, language, dark_mode, notifications, created_at FROM users WHERE id = ?', 
      [id]
    );
  }

  static async update(id, updates) {
    const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = Object.values(updates);
    await run(`UPDATE users SET ${fields} WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  static async verifyPassword(user, password) {
    return bcrypt.compare(password, user.password_hash);
  }
}