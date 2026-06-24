import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const { Database } = sqlite3;

let db = null;

export async function getDb() {
  if (!db) {
    // Utiliser :memory: pour les tests, fichier pour le dev
    const dbPath = process.env.NODE_ENV === 'test' 
      ? ':memory:' 
      : path.join(process.cwd(), 'database', 'bank.db');
    
    if (dbPath !== ':memory:') {
      const dbDir = path.dirname(dbPath);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }
    }

    db = new Database(dbPath, (err) => {
      if (err) {
        console.error('❌ Erreur connexion DB:', err);
      } else {
        console.log('✅ Connecté à SQLite');
      }
    });
    
    await new Promise((resolve, reject) => {
      db.run('PRAGMA foreign_keys = ON', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Initialiser le schéma pour :memory:
    if (dbPath === ':memory:') {
      await initDb();
    }
  }
  return db;
}

export function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().then(database => {
      database.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
      });
    }).catch(reject);
  });
}

export function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().then(database => {
      database.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    }).catch(reject);
  });
}

export function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().then(database => {
      database.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    }).catch(reject);
  });
}

export function exec(sql) {
  return new Promise((resolve, reject) => {
    getDb().then(database => {
      database.exec(sql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    }).catch(reject);
  });
}

export async function initDb() {
  await exec(`
    PRAGMA foreign_keys = ON;
    
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password_hash TEXT NOT NULL,
      currency_preference TEXT DEFAULT 'XOF',
      language TEXT DEFAULT 'fr',
      dark_mode INTEGER DEFAULT 0,
      notifications INTEGER DEFAULT 1,
      email_notifications INTEGER DEFAULT 1,
      sms_notifications INTEGER DEFAULT 0,
      two_factor INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      account_number TEXT UNIQUE NOT NULL,
      account_type TEXT NOT NULL CHECK(account_type IN ('courant', 'epargne', 'professionnel', 'joint', 'devise')),
      currency TEXT DEFAULT 'XOF',
      balance REAL DEFAULT 0.0,
      status TEXT DEFAULT 'actif',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account_id INTEGER NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('depot', 'retrait', 'transfert', 'frais')),
      amount REAL NOT NULL,
      description TEXT,
      beneficiary_account_id INTEGER,
      status TEXT DEFAULT 'complete',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
      FOREIGN KEY (beneficiary_account_id) REFERENCES accounts(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS beneficiaries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      account_number TEXT NOT NULL,
      bank_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_accounts_user ON accounts(user_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_account ON transactions(account_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(account_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_beneficiaires_user ON beneficiaries(user_id);
  `);
  
  console.log('✅ Base de données initialisée');
  return db;
}