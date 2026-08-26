import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import connectDB from '../config/db.js';
import { analyzeImage } from '../services/visionService.js';
import { calculateNutritionForItems } from '../services/nutritionService.js';

(async () => {
  try {
    await connectDB();
    // Allow passing a test image path via TEST_IMAGE env var or first CLI arg
    const imgPath = process.env.TEST_IMAGE || process.argv[2];
    let buf;
    if (imgPath) {
      const resolved = path.resolve(imgPath);
      buf = fs.readFileSync(resolved);
    } else {
      buf = Buffer.from('placeholder');
    }
    const analysis = await analyzeImage(buf);
    console.log('=== Vision Analysis ===');
    console.log(JSON.stringify(analysis, null, 2));

    const { items, totals } = await calculateNutritionForItems(analysis.items || []);
    console.log('=== Nutrition Items ===');
    console.log(JSON.stringify(items, null, 2));
    console.log('=== Totals ===');
    console.log(JSON.stringify(totals, null, 2));
  } catch (err) {
    console.error('Test failed', err);
    process.exitCode = 1;
  } finally {
    process.exit();
  }
})();
