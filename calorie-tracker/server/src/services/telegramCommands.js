import Meal from '../models/Meal.js';
import User from '../models/User.js';

const UNKNOWN_USER_MESSAGE = 'Please come through a valid user. This conversation will now stop.';

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { $gte: start, $lt: end };
}

function round(value) {
  return Math.round(value || 0);
}

function totalFor(meals, field) {
  return meals.reduce((total, meal) => total + (meal[field] || 0), 0);
}

function progressBar(value, goal, length = 14) {
  if (!goal) return '';
  const filled = Math.min(length, Math.round((value / goal) * length));
  return `${'█'.repeat(filled)}${'░'.repeat(length - filled)}`;
}

function goalLine(label, value, goal, unit = '') {
  const current = round(value);
  if (goal) return `${label}: ${current} / ${round(goal)}${unit}`;
  return `${label}: ${current}${unit}`;
}

function progressLine(value, goal, unit) {
  return goal ? `${round(value)} / ${round(goal)}${unit}` : `${round(value)}${unit}`;
}

export async function findTelegramUser(chatId) {
  return User.findOne({ telegramId: chatId.toString() });
}

export function unknownUserMessage() {
  return UNKNOWN_USER_MESSAGE;
}

export async function commandResponse(command, chatId) {
  const normalizedCommand = command.split('@')[0].toLowerCase();
  if (normalizedCommand === '/start') {
    return `👋 Welcome to Calorie Tracker!

📸 Send me a photo of your food and I'll analyze:
🔥 Calories
💪 Protein
🍚 Carbs
🥑 Fat
🌾 Fiber

I'll automatically add it to your daily nutrition.

Try sending a food photo now! 🍽️`;
  }

  if (normalizedCommand === '/help') {
    return `🤖 Calorie Tracker

📸 Send a food photo
→ Analyze food and calculate nutrition

Commands:

/today - Today's nutrition
/meals - Today's meals
/summary - Today's progress
/help - Show this help`;
  }

  if (!['/today', '/meals', '/summary'].includes(normalizedCommand)) {
    return null;
  }

  const user = await findTelegramUser(chatId);
  if (!user) return UNKNOWN_USER_MESSAGE;

  const meals = await Meal.find({
    userId: user._id,
    createdAt: todayRange()
  }).sort({ createdAt: 1 });

  const totals = {
    calories: totalFor(meals, 'totalCalories'),
    protein: totalFor(meals, 'totalProtein'),
    carbs: totalFor(meals, 'totalCarbs'),
    fat: totalFor(meals, 'totalFat'),
    fiber: totalFor(meals, 'totalFiber')
  };

  if (normalizedCommand === '/today') {
    return `📅 Today's Nutrition

${goalLine('🔥 Calories', totals.calories, user.calorieGoal, ' kcal')}
${goalLine('💪 Protein', totals.protein, user.proteinGoal, ' g')}
${goalLine('🍚 Carbs', totals.carbs, user.carbGoal, ' g')}
${goalLine('🥑 Fat', totals.fat, user.fatGoal, ' g')}
🌾 Fiber: ${round(totals.fiber)} g

🍽️ Meals: ${meals.length}`;
  }

  if (normalizedCommand === '/meals') {
    let response = "🍽️ Today's Meals\n\n";
    if (!meals.length) response += 'No meals recorded today.\n';

    for (const meal of meals) {
      const mealLabel = meal.mealType || 'other';
      const title = meal.mealName || meal.items?.map((item) => item.name).join(' + ') || 'Meal';
      response += `${mealHeading(mealLabel)}\n🍽️ ${title}\n🔥 ${round(meal.totalCalories)} kcal | 💪 ${round(meal.totalProtein)}g protein\n\n`;
    }

    response += `━━━━━━━━━━━━━━\n🔥 Total: ${round(totals.calories)} kcal\n💪 Protein: ${round(totals.protein)}g`;
    return response;
  }

  const calorieGoal = user.calorieGoal || 0;
  const proteinGoal = user.proteinGoal || 0;
  const carbGoal = user.carbGoal || 0;
  const fatGoal = user.fatGoal || 0;
  const remaining = (value, goal) => Math.max(0, round(goal - value));

  return `📊 Today's Progress

🔥 Calories
${progressLine(totals.calories, calorieGoal, ' kcal')}${calorieGoal ? `\n${progressBar(totals.calories, calorieGoal)}` : ''}

💪 Protein
${progressLine(totals.protein, proteinGoal, ' g')}${proteinGoal ? `\n${progressBar(totals.protein, proteinGoal)}` : ''}

🍚 Carbs
${progressLine(totals.carbs, carbGoal, ' g')}${carbGoal ? `\n${progressBar(totals.carbs, carbGoal)}` : ''}

🥑 Fat
${progressLine(totals.fat, fatGoal, ' g')}${fatGoal ? `\n${progressBar(totals.fat, fatGoal)}` : ''}

🎯 Remaining
Calories: ${calorieGoal ? `${remaining(totals.calories, calorieGoal)} kcal` : 'Goal not set'}
Protein: ${proteinGoal ? `${remaining(totals.protein, proteinGoal)} g` : 'Goal not set'}`;
}

function mealHeading(value) {
  const icons = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '🍎', other: '🍽️' };
  return `${icons[value] || icons.other} ${value.charAt(0).toUpperCase() + value.slice(1)}`;
}
