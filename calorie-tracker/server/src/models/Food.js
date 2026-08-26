import mongoose from 'mongoose';

const FoodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  aliases: [{ type: String }],
  servingSizeGrams: { type: Number },
  caloriesPer100g: { type: Number },
  proteinPer100g: { type: Number },
  carbsPer100g: { type: Number },
  fatPer100g: { type: Number },
  category: { type: String },
  cuisine: { type: String }
});

const Food = mongoose.model('Food', FoodSchema);
export default Food;
