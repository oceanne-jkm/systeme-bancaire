import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { User } from '../models/User.js';
import bcrypt from 'bcryptjs';

const router = Router();

router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/profile', authenticate, async (req, res) => {
  try {
    const { full_name, email, phone } = req.body;
    const user = await User.update(req.user.id, { full_name, email, phone });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/preferences', authenticate, async (req, res) => {
  try {
    const { currency_preference, language, dark_mode, notifications, email_notifications, sms_notifications } = req.body;
    const updates = {};
    if (currency_preference) updates.currency_preference = currency_preference;
    if (language) updates.language = language;
    if (dark_mode !== undefined) updates.dark_mode = dark_mode ? 1 : 0;
    if (notifications !== undefined) updates.notifications = notifications ? 1 : 0;
    if (email_notifications !== undefined) updates.email_notifications = email_notifications ? 1 : 0;
    if (sms_notifications !== undefined) updates.sms_notifications = sms_notifications ? 1 : 0;
    
    const user = await User.update(req.user.id, updates);
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/password', authenticate, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    
    // Récupérer l'utilisateur avec le password_hash
    const user = await User.findByEmail(req.user.email);
    if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
    
    const valid = await User.verifyPassword(user, current_password);
    if (!valid) return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
    
    const hash = await bcrypt.hash(new_password, 10);
    await User.update(req.user.id, { password_hash: hash });
    res.json({ message: 'Mot de passe modifié' });
  } catch (err) {
    console.error('PASSWORD CHANGE ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

export default router;