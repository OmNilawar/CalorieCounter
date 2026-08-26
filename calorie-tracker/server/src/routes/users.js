import express from 'express';
import auth from '../middleware/auth.js';
import User from '../models/User.js';
import crypto from 'crypto';

const router = express.Router();

router.get('/profile', auth, async (req, res, next) => {
  try {
    res.json(req.user);
  } catch (err) { next(err); }
});

router.put('/profile', auth, async (req, res, next) => {
  try {
    const updates = req.body;
    const allowed = ['name', 'age', 'gender', 'heightCm', 'weightKg'];
    allowed.forEach(k => { if (k in updates) req.user[k] = updates[k]; });
    await req.user.save();
    res.json(req.user);
  } catch (err) { next(err); }
});

router.put('/goals', auth, async (req, res, next) => {
  try {
    const { calorieGoal, proteinGoal, carbGoal, fatGoal } = req.body;
    if (calorieGoal !== undefined) req.user.calorieGoal = calorieGoal;
    if (proteinGoal !== undefined) req.user.proteinGoal = proteinGoal;
    if (carbGoal !== undefined) req.user.carbGoal = carbGoal;
    if (fatGoal !== undefined) req.user.fatGoal = fatGoal;
    await req.user.save();
    res.json(req.user);
  } catch (err) { next(err); }
});

// Generate a temporary link code for Telegram linking
router.post('/link-code', auth, async (req, res, next) => {
  try {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    req.user.tempLinkCode = code;
    req.user.tempLinkExpires = Date.now() + 1000 * 60 * 15; // 15 minutes
    await req.user.save();
    res.json({ code });
  } catch (err) { next(err); }
});

export default router;
