import { beforeAll } from 'vitest';
import dotenv from 'dotenv';
import { initDb, getDb } from '../config/database.js';

// Forcer l'environnement test
process.env.NODE_ENV = 'test';

dotenv.config({ path: '.env' });

beforeAll(async () => {
  try {
    // Réinitialiser la connexion DB pour forcer une nouvelle base en mémoire
    const { getDb } = await import('../config/database.js');
    await getDb();
    console.log('✅ DB initialisée pour les tests');
  } catch (err) {
    console.error('❌ Erreur DB init:', err);
    throw err;
  }
});