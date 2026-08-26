import express from 'express';
import auth from '../middleware/auth.js';
import Meal from '../models/Meal.js';
import mongoose from 'mongoose';

const router = express.Router();

// GET /api/dashboard/today
router.get('/today', auth, async (req, res, next) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const meals = await Meal.find({ userId: req.user._id, createdAt: { $gte: start, $lte: end } }).sort({ createdAt: 1 });

    const totals = meals.reduce(
      (acc, m) => {
        acc.calories += m.totalCalories || 0;
        acc.protein += m.totalProtein || 0;
        acc.carbs += m.totalCarbs || 0;
        acc.fat += m.totalFat || 0;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    // summarize by mealType
    const byType = {};
    for (const m of meals) {
      const t = m.mealType || 'other';
      if (!byType[t]) byType[t] = { calories: 0, protein: 0, meals: [] };
      byType[t].calories += m.totalCalories || 0;
      byType[t].protein += m.totalProtein || 0;
      byType[t].meals.push({ id: m._id, totalCalories: m.totalCalories, totalProtein: m.totalProtein, createdAt: m.createdAt });
    }

    res.json({ totals, meals, byType });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/weekly
router.get('/weekly', auth, async (req, res, next) => {
  try {
    const now = new Date();
    const start = new Date();
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    // aggregate calories and protein per day
    const agg = await Meal.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user._id), createdAt: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          calories: { $sum: { $ifNull: ['$totalCalories', 0] } },
          protein: { $sum: { $ifNull: ['$totalProtein', 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // fill missing days
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(start.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const row = agg.find(a => a._id === key);
      days.push({ date: key, calories: row ? row.calories : 0, protein: row ? row.protein : 0 });
    }

    res.json({ days });
  } catch (err) {
    next(err);
  }
});

export default router;
