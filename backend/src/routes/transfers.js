import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { AccountService } from '../services/accountService.js';
import { Beneficiary } from '../models/Beneficiary.js';
import { Account } from '../models/Account.js';

const router = Router();

// Transfert entre comptes (interne)
router.post('/internal', authenticate, async (req, res) => {
  try {
    const { from_account_id, to_account_id, amount, description } = req.body;
    const transaction = await AccountService.transfer(from_account_id, to_account_id, amount, description);
    res.json(transaction);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Transfert vers bénéficiaire (externe)
router.post('/external', authenticate, async (req, res) => {
  try {
    const { from_account_id, beneficiary_id, amount, description } = req.body;
    
    // Vérifier le compte source
    const account = await Account.findById(from_account_id);
    if (!account || account.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Compte non trouvé' });
    }

    // Vérifier le bénéficiaire
    const beneficiary = await Beneficiary.findById(beneficiary_id);
    if (!beneficiary || beneficiary.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Bénéficiaire non trouvé' });
    }

    // Vérifier solde suffisant
    if (account.balance < amount) {
      return res.status(400).json({ error: 'Solde insuffisant' });
    }

    // Débiter le compte source
    await Account.updateBalance(from_account_id, -amount);

    // Créer la transaction (type 'transfert' vers externe)
    const { Transaction } = await import('../models/Transaction.js');
    const transaction = await Transaction.create({
      account_id: from_account_id,
      type: 'transfert',
      amount,
      description: description || `Virement vers ${beneficiary.name}`,
      beneficiary_account_id: null // Pas de compte interne
    });

    res.json({
      ...transaction,
      beneficiary: {
        name: beneficiary.name,
        account_number: beneficiary.account_number,
        bank_name: beneficiary.bank_name
      }
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;