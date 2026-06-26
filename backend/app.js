import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './src/routes/auth.js';
import accountRoutes from './src/routes/accounts.js';
import transactionRoutes from './src/routes/transactions.js';
import transferRoutes from './src/routes/transfers.js';
import beneficiaryRoutes from './src/routes/beneficiaries.js';
import settingsRoutes from './src/routes/settings.js';

// Charger les variables d'environnement
dotenv.config();

const app = express();

// CORS configuré pour le frontend Vite
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'https://systeme-bancaire-frontend.onrender.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/comptes', accountRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/transferts', transferRoutes);
app.use('/api/beneficiaires', beneficiaryRoutes);
app.use('/api/parametres', settingsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', service: 'Banking API', version: '1.0.0' });
});

// Error handler global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erreur serveur interne' });
});

export default app;
