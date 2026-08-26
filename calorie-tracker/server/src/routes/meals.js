import express from 'express';
import auth from '../middleware/auth.js';
import Meal from '../models/Meal.js';

const router = express.Router();

// Upload image as base64 (or pass imageUrl) — analyze, calculate nutrition, save
router.post('/upload', auth, async (req, res, next) => {
  try {
    const { imageBase64, imageUrl } = req.body || {};
    let imageBuffer = null;
    if (imageBase64) {
      // accept data URLs too
      const comma = imageBase64.indexOf(',');
      const b64 = comma !== -1 ? imageBase64.slice(comma + 1) : imageBase64;
      imageBuffer = Buffer.from(b64, 'base64');
    }
    // If imageUrl provided, try to download via axios
    if (!imageBuffer && imageUrl) {
      const axios = (await import('axios')).default;
      const resp = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      imageBuffer = Buffer.from(resp.data);
    }

    if (!imageBuffer) return res.status(400).json({ message: 'imageBase64 or imageUrl required' });

    const { analyzeImage } = await import('../services/visionService.js');
    const { calculateNutritionForItems } = await import('../services/nutritionService.js');

    const analysis = await analyzeImage(imageBuffer);
    const { items, totals } = await calculateNutritionForItems(analysis.items || []);

    const Meal = (await import('../models/Meal.js')).default;
    const meal = new Meal({
      userId: req.user._id,
      telegramMessageId: null,
      imageUrl: imageUrl || 'data:image/jpeg;base64:uploaded',
      mealName: analysis.mealName || 'Meal',
      mealType: 'other',
      items,
      totalCalories: Math.round(totals.calories),
      totalProtein: Math.round(totals.protein),
      totalCarbs: Math.round(totals.carbs),
      totalFat: Math.round(totals.fat)
    });
    await meal.save();
    res.json(meal);
  } catch (err) { next(err); }
});

// List meals for authenticated user
router.get('/', auth, async (req, res, next) => {
  try {
    const meals = await Meal.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(meals);
  } catch (err) {
    next(err);
  }
});

// Get meal by id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ message: 'Not found' });
    if (meal.userId.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    res.json(meal);
  } catch (err) {
    next(err);
  }
});

// Delete meal
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ message: 'Not found' });
    if (meal.userId.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    await meal.deleteOne();
    res.json({ message: 'deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
