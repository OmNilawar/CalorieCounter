import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  telegramId: { type: String, default: null },
  age: Number,
  gender: String,
  heightCm: Number,
  weightKg: Number,
  activityLevel: String,
  calorieGoal: Number,
  proteinGoal: Number,
  carbGoal: Number,
  fatGoal: Number,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
export default User;
