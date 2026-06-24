import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { Account } from '../models/Account.js';
import { AccountService } from '../services/accountService.js';

const router = Router();

// Lister mes comptes
router.get('/', authenticate, async (req, res) => {
  try {
    const accounts = await Account.findByUser(req.user.id);
    res.json(accounts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Créer un compte
router.post('/', authenticate, async (req, res) => {
  try {
    const { account_type, currency } = req.body;
    const account = await AccountService.createAccount(req.user.id, account_type, currency || 'XOF');
    res.status(201).json(account);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Détails d'un compte
router.get('/:id', authenticate, async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account || account.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Compte non trouvé' });
    }
    res.json(account);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Supprimer un compte
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const success = await Account.delete(req.params.id, req.user.id);
    if (!success) return res.status(400).json({ error: 'Suppression impossible' });
    res.json({ message: 'Compte supprimé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;