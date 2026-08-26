import Food from '../models/Food.js';

function normalizeName(s) {
  return (s || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
}

export async function calculateNutritionForItems(items) {
  // items: [{ name, quantity, estimatedWeightGrams, confidence, nutrition? }]
  const results = [];
  let totals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };

  for (const item of items) {
    const norm = normalizeName(item.name);

    // First try exact name or alias matches (case-insensitive)
    const food = await Food.findOne({
      $or: [
        { name: new RegExp(`^${norm}$`, 'i') },
        { aliases: { $in: [ new RegExp(norm, 'i') ] } }
      ]
    });

    if (!food) {
      // try partial match
      const candidates = await Food.find({
        $or: [
          { name: new RegExp(norm, 'i') },
          { aliases: { $in: [ new RegExp(norm, 'i') ] } }
        ]
      }).limit(5);

      if (candidates.length === 1) {
        // accept single candidate
        Object.assign(item, { _matchedFoodId: candidates[0]._id });
      }
    }

    const matchedFood = food || (item._matchedFoodId ? await Food.findById(item._matchedFoodId) : null);

    if (matchedFood) {
      const factor = (item.estimatedWeightGrams || matchedFood.servingSizeGrams || 100) / 100;
      const calories = (matchedFood.caloriesPer100g || 0) * factor;
      const protein = (matchedFood.proteinPer100g || 0) * factor;
      const carbs = (matchedFood.carbsPer100g || 0) * factor;
      const fat = (matchedFood.fatPer100g || 0) * factor;
      const fiber = (matchedFood.fiberPer100g || 0) * factor;

      totals.calories += calories;
      totals.protein += protein;
      totals.carbs += carbs;
      totals.fat += fat;
      totals.fiber += fiber;

      results.push({
        ...item,
        name: matchedFood.name,
        calories: Math.round(calories),
        protein: Math.round(protein * 10) / 10,
        carbs: Math.round(carbs * 10) / 10,
        fat: Math.round(fat * 10) / 10,
        fiber: Math.round(fiber * 10) / 10,
        confidence: item.confidence || 0.5,
        status: 'ok'
      });
      continue;
    }

    // No matched food in DB — use Gemini-provided nutrition when available
    if (item.nutrition && typeof item.nutrition === 'object') {
      const cal = Number(item.nutrition.calories) || 0;
      const prot = Number(item.nutrition.proteinGrams) || 0;
      const carbs = Number(item.nutrition.carbsGrams) || 0;
      const fat = Number(item.nutrition.fatGrams) || 0;
      const fiber = Number(item.nutrition.fiberGrams) || 0;

      totals.calories += cal;
      totals.protein += prot;
      totals.carbs += carbs;
      totals.fat += fat;
      totals.fiber += fiber;

      results.push({
        ...item,
        calories: Math.round(cal),
        protein: Math.round(prot * 10) / 10,
        carbs: Math.round(carbs * 10) / 10,
        fat: Math.round(fat * 10) / 10,
        fiber: Math.round(fiber * 10) / 10,
        confidence: item.confidence || 0.5,
        status: 'needs_review'
      });
      continue;
    }

    // No DB match and no Gemini nutrition — return needs_review but avoid silently zeroing out everything
    results.push({ ...item, calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, status: 'needs_review' });
  }

  // Round totals appropriately
  totals.calories = Math.round(totals.calories);
  totals.protein = Math.round(totals.protein * 10) / 10;
  totals.carbs = Math.round(totals.carbs * 10) / 10;
  totals.fat = Math.round(totals.fat * 10) / 10;
  totals.fiber = Math.round(totals.fiber * 10) / 10;

  return { items: results, totals };
}
