import mongoose from 'mongoose';

const ItemSchema = new mongoose.Schema({
  name: String,
  quantity: Number,
  estimatedWeightGrams: Number,
  calories: Number,
  protein: Number,
  carbs: Number,
  fat: Number,
  fiber: Number,
  confidence: Number
});

const MealSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  telegramMessageId: String,
  imageUrl: String,
  mealName: String,
  mealType: { type: String, enum: ['breakfast', 'lunch', 'snack', 'dinner', 'other'], default: 'other' },
  items: [ItemSchema],
  totalCalories: Number,
  totalProtein: Number,
  totalCarbs: Number,
  totalFat: Number,
  totalFiber: Number,
  createdAt: { type: Date, default: Date.now }
});

const Meal = mongoose.model('Meal', MealSchema);
export default Meal;
