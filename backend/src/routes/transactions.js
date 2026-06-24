import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { AccountService } from '../services/accountService.js';
import { Transaction } from '../models/Transaction.js';  // ← VÉRIFIEZ cet import
import { Account } from '../models/Account.js';

const router = Router();

// Dépôt
router.post('/:id/depot', authenticate, async (req, res) => {
  try {
    const { amount, description } = req.body;
    
    const account = await Account.findById(req.params.id);
    if (!account || account.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Compte non trouvé' });
    }

    const transaction = await AccountService.deposit(req.params.id, amount, description);
    res.json(transaction);
  } catch (err) {
    console.error('Erreur dépôt:', err);  // ← AJOUTEZ ce log
    res.status(400).json({ error: err.message });
  }
});

// Retrait
router.post('/:id/retrait', authenticate, async (req, res) => {
  try {
    const { amount, description } = req.body;
    
    const account = await Account.findById(req.params.id);
    if (!account || account.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Compte non trouvé' });
    }

    const transaction = await AccountService.withdraw(req.params.id, amount, description);
    res.json(transaction);
  } catch (err) {
    console.error('Erreur retrait:', err);  // ← AJOUTEZ ce log
    res.status(400).json({ error: err.message });
  }
});

// Historique - CORRIGÉ
router.get('/:id/historique', authenticate, async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account || account.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Compte non trouvé' });
    }

    const transactions = await Transaction.findByAccount(req.params.id);
    res.json(transactions);
  } catch (err) {
    console.error('Erreur historique:', err);  // ← AJOUTEZ ce log
    res.status(500).json({ error: err.message });
  }
});

export default router;