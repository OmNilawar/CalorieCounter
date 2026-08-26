import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Food from '../models/Food.js';

dotenv.config();

const seedFoods = [
  { name: 'Chapati', aliases: ['Roti'], servingSizeGrams: 40, caloriesPer100g: 250, proteinPer100g: 8, carbsPer100g: 50, fatPer100g: 3, cuisine: 'Indian' },
  { name: 'Roti', aliases: ['Chapati'], servingSizeGrams: 40, caloriesPer100g: 250, proteinPer100g: 8, carbsPer100g: 50, fatPer100g: 3, cuisine: 'Indian' },
  { name: 'Bhakri', aliases: [], servingSizeGrams: 50, caloriesPer100g: 250, proteinPer100g: 7, carbsPer100g: 52, fatPer100g: 2.5, cuisine: 'Indian' },
  { name: 'Cooked Rice', aliases: ['Rice'], servingSizeGrams: 150, caloriesPer100g: 130, proteinPer100g: 2.7, carbsPer100g: 28, fatPer100g: 0.3, cuisine: 'Indian' },
  { name: 'Dal', aliases: ['Lentils', 'Dal Tadka'], servingSizeGrams: 200, caloriesPer100g: 116, proteinPer100g: 9, carbsPer100g: 20, fatPer100g: 1, cuisine: 'Indian' },
  { name: 'Dal tadka', aliases: ['Dal Tadka'], servingSizeGrams: 200, caloriesPer100g: 140, proteinPer100g: 9.5, carbsPer100g: 22, fatPer100g: 4, cuisine: 'Indian' },
  { name: 'Toor dal', aliases: ['Arhar dal'], servingSizeGrams: 200, caloriesPer100g: 120, proteinPer100g: 8.5, carbsPer100g: 21, fatPer100g: 1.5, cuisine: 'Indian' },
  { name: 'Moong dal', aliases: [], servingSizeGrams: 200, caloriesPer100g: 105, proteinPer100g: 7, carbsPer100g: 19, fatPer100g: 0.5, cuisine: 'Indian' },
  { name: 'Masoor dal', aliases: [], servingSizeGrams: 200, caloriesPer100g: 116, proteinPer100g: 9, carbsPer100g: 20, fatPer100g: 1, cuisine: 'Indian' },
  { name: 'Rajma', aliases: [], servingSizeGrams: 200, caloriesPer100g: 127, proteinPer100g: 8.7, carbsPer100g: 22.8, fatPer100g: 0.5, cuisine: 'Indian' },
  { name: 'Chole', aliases: ['Chana Masala'], servingSizeGrams: 200, caloriesPer100g: 164, proteinPer100g: 9, carbsPer100g: 27, fatPer100g: 2.6, cuisine: 'Indian' },
  { name: 'Potato sabzi', aliases: ['Aloo sabzi'], servingSizeGrams: 150, caloriesPer100g: 77, proteinPer100g: 2, carbsPer100g: 17, fatPer100g: 0.1, cuisine: 'Indian' },
  { name: 'Mixed vegetable sabzi', aliases: [], servingSizeGrams: 150, caloriesPer100g: 80, proteinPer100g: 2.5, carbsPer100g: 15, fatPer100g: 2, cuisine: 'Indian' },
  { name: 'Paneer', aliases: [], servingSizeGrams: 100, caloriesPer100g: 265, proteinPer100g: 18, carbsPer100g: 1.2, fatPer100g: 20, cuisine: 'Indian' },
  { name: 'Paneer bhurji', aliases: [], servingSizeGrams: 150, caloriesPer100g: 230, proteinPer100g: 16, carbsPer100g: 4, fatPer100g: 16, cuisine: 'Indian' },
  { name: 'Curd', aliases: ['Yogurt'], servingSizeGrams: 100, caloriesPer100g: 61, proteinPer100g: 3.5, carbsPer100g: 4.7, fatPer100g: 3.3, cuisine: 'Indian' },
  { name: 'Milk', aliases: [], servingSizeGrams: 250, caloriesPer100g: 60, proteinPer100g: 3.4, carbsPer100g: 5, fatPer100g: 3.3, cuisine: 'General' },
  { name: 'Poha', aliases: [], servingSizeGrams: 200, caloriesPer100g: 130, proteinPer100g: 3, carbsPer100g: 28, fatPer100g: 1, cuisine: 'Indian' },
  { name: 'Upma', aliases: [], servingSizeGrams: 200, caloriesPer100g: 150, proteinPer100g: 4, carbsPer100g: 30, fatPer100g: 3, cuisine: 'Indian' },
  { name: 'Idli', aliases: [], servingSizeGrams: 39, caloriesPer100g: 127, proteinPer100g: 2, carbsPer100g: 28, fatPer100g: 0.6, cuisine: 'Indian' },
  { name: 'Dosa', aliases: [], servingSizeGrams: 100, caloriesPer100g: 168, proteinPer100g: 4, carbsPer100g: 31, fatPer100g: 3, cuisine: 'Indian' },
  { name: 'Sambar', aliases: [], servingSizeGrams: 200, caloriesPer100g: 80, proteinPer100g: 4, carbsPer100g: 12, fatPer100g: 2, cuisine: 'Indian' },
  { name: 'Vada Pav', aliases: [], servingSizeGrams: 150, caloriesPer100g: 260, proteinPer100g: 6, carbsPer100g: 28, fatPer100g: 14, cuisine: 'Indian' },
  { name: 'Misal Pav', aliases: [], servingSizeGrams: 300, caloriesPer100g: 200, proteinPer100g: 8, carbsPer100g: 30, fatPer100g: 6, cuisine: 'Indian' },
  { name: 'Sabudana Khichdi', aliases: [], servingSizeGrams: 200, caloriesPer100g: 350, proteinPer100g: 1.5, carbsPer100g: 85, fatPer100g: 0.2, cuisine: 'Indian' },
  { name: 'Biryani', aliases: [], servingSizeGrams: 250, caloriesPer100g: 190, proteinPer100g: 6, carbsPer100g: 24, fatPer100g: 7, cuisine: 'Indian' },
  { name: 'Pulao', aliases: [], servingSizeGrams: 200, caloriesPer100g: 180, proteinPer100g: 5, carbsPer100g: 28, fatPer100g: 6, cuisine: 'Indian' },
  { name: 'Banana', aliases: [], servingSizeGrams: 118, caloriesPer100g: 89, proteinPer100g: 1.1, carbsPer100g: 23, fatPer100g: 0.3, cuisine: 'General' },
  { name: 'Apple', aliases: [], servingSizeGrams: 182, caloriesPer100g: 52, proteinPer100g: 0.3, carbsPer100g: 14, fatPer100g: 0.2, cuisine: 'General' },
  { name: 'Orange', aliases: [], servingSizeGrams: 131, caloriesPer100g: 47, proteinPer100g: 0.9, carbsPer100g: 12, fatPer100g: 0.1, cuisine: 'General' },
  { name: 'Egg', aliases: ['Eggs'], servingSizeGrams: 50, caloriesPer100g: 155, proteinPer100g: 13, carbsPer100g: 1.1, fatPer100g: 11, cuisine: 'General' },
  { name: 'Chicken', aliases: ['Chicken Breast'], servingSizeGrams: 100, caloriesPer100g: 165, proteinPer100g: 31, carbsPer100g: 0, fatPer100g: 3.6, cuisine: 'General' },
  { name: 'Fish', aliases: [], servingSizeGrams: 100, caloriesPer100g: 206, proteinPer100g: 22, carbsPer100g: 0, fatPer100g: 12, cuisine: 'General' }
];

async function seed() {
  await connectDB();
  await Food.deleteMany({});
  await Food.insertMany(seedFoods);
  console.log('Seed complete');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
