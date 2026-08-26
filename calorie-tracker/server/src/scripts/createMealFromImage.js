import 'dotenv/config';
import connectDB from '../config/db.js';
import { analyzeImage } from '../services/visionService.js';
import { calculateNutritionForItems } from '../services/nutritionService.js';
import User from '../models/User.js';
import Meal from '../models/Meal.js';
import fs from 'fs';

(async () => {
  try {
    await connectDB();

    // ensure test user exists
    let user = await User.findOne({ email: 'test+bot@example.com' });
    if (!user) {
      user = new User({ email: 'test+bot@example.com', password: 'devpass', name: 'Test Bot', telegramId: 'test-123' });
      await user.save();
      console.log('Created test user', user._id.toString());
    }

    const imgPath = 'tmp_sample.jpg';
    if (!fs.existsSync(imgPath)) throw new Error('Sample image not found: ' + imgPath);
    const buf = fs.readFileSync(imgPath);

    const analysis = await analyzeImage(buf);
    console.log('Analysis:', analysis.mealName || '-', analysis.items?.length || 0, 'items');

    const { items, totals } = await calculateNutritionForItems(analysis.items || []);

    const meal = new Meal({
      userId: user._id,
      telegramMessageId: null,
      imageUrl: `local://tmp_sample.jpg`,
      mealName: analysis.mealName || 'Meal',
      mealType: 'other',
      items,
      totalCalories: Math.round(totals.calories),
      totalProtein: Math.round(totals.protein),
      totalCarbs: Math.round(totals.carbs),
      totalFat: Math.round(totals.fat)
    });
    await meal.save();
    console.log('Saved meal', meal._id.toString());
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    process.exit();
  }
})();
