import express from 'express';
import Meal from '../models/Meal.js';

const router = express.Router();

// Return the most recent meal (public, for local testing only)
router.get('/latest-meal', async (req, res, next) => {
  try {
    const count = await Meal.countDocuments();
    console.log('DEBUG /api/debug/latest-meal - mealCount', count);
    const meal = await Meal.findOne().sort({ createdAt: -1 }).limit(1);
    if (!meal) return res.status(404).json({ message: 'no meals' });
    res.json(meal);
  } catch (err) { next(err); }
});

export default router;
