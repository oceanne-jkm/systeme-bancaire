import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { initDb } from './src/config/database.js';

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await initDb();
    console.log('✅ Base de données initialisée');
    
    app.listen(PORT, () => {
      console.log(`🚀 Serveur backend démarré sur http://localhost:${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('❌ Erreur démarrage:', err);
    process.exit(1);
  }
}

start();