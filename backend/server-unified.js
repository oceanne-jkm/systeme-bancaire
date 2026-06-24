import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import app from './app.js';
import { initDb } from './src/config/database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await initDb();
    console.log('✅ Base de données initialisée');

    // En production, servir le build React
    if (process.env.NODE_ENV === 'production') {
      const frontendBuildPath = path.join(__dirname, '../frontend/dist');
      app.use(express.static(frontendBuildPath));
      
      // Toutes les routes non-API redirigent vers index.html
      app.get('*', (req, res) => {
        if (!req.path.startsWith('/api')) {
          res.sendFile(path.join(frontendBuildPath, 'index.html'));
        }
      });
    }

    app.listen(PORT, () => {
      console.log(`🚀 Serveur unifié démarré sur http://localhost:${PORT}`);
      console.log(`📊 API: http://localhost:${PORT}/api`);
      console.log(`🌐 Frontend: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Erreur démarrage:', err);
    process.exit(1);
  }
}

start();