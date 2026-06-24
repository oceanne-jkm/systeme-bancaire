import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { Beneficiary } from '../models/Beneficiary.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const beneficiaries = await Beneficiary.findByUser(req.user.id);
    res.json(beneficiaries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { name, account_number, bank_name } = req.body;
    const beneficiary = await Beneficiary.create({
      user_id: req.user.id,
      name,
      account_number,
      bank_name
    });
    res.status(201).json(beneficiary);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const success = await Beneficiary.delete(req.params.id, req.user.id);
    if (!success) return res.status(404).json({ error: 'Bénéficiaire non trouvé' });
    res.json({ message: 'Bénéficiaire supprimé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;