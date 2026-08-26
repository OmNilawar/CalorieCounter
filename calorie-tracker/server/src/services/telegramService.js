import TelegramBot from 'node-telegram-bot-api';
import axios from 'axios';

import { analyzeImage } from './visionService.js';
import { calculateNutritionForItems } from './nutritionService.js';
import User from '../models/User.js';
import Meal from '../models/Meal.js';
import { commandResponse } from './telegramCommands.js';

const token = process.env.TELEGRAM_BOT_TOKEN;

let bot = null;
if (!token) {
  console.warn('TELEGRAM_BOT_TOKEN is not set — Telegram polling disabled');
} else {
  bot = new TelegramBot(token, { polling: true });
  console.log('🤖 Telegram bot started');

  bot.on('text', async (msg) => {
    const text = msg.text?.trim().toLowerCase();
    if (text === 'hi' || text === 'hello') {
      await bot.sendMessage(msg.chat.id, 'Hi!');
    } else if (text === 'thanks' || text === 'thank you') {
      await bot.sendMessage(msg.chat.id, "You're welcome!");
    } else if (text.startsWith('/')) {
      const response = await commandResponse(text.split(/\s+/)[0], msg.chat.id);
      if (response) await bot.sendMessage(msg.chat.id, response);
    }
  });

  bot.on('photo', async (msg) => {
    try {
      const chatId = msg.chat.id;
      const user = await User.findOne({ telegramId: chatId.toString() });

      if (!user) {
        await bot.sendMessage(
          chatId,
          'Please come through a valid user. This conversation will now stop.'
        );
        return;
      }

      console.log('📸 Food image received');
      console.log('Chat ID:', chatId);

      await bot.sendMessage(
        chatId,
        '🔍 Analyzing your food... Please wait.'
      );

      // Telegram gives multiple image sizes.
      // Last one is normally the largest.
      const photos = msg.photo;
      const largestPhoto = photos[photos.length - 1];

      // Get information about the Telegram file
      const file = await bot.getFile(largestPhoto.file_id);

      console.log('Telegram file:', file.file_path);

      // Download image from Telegram
      const imageUrl =
        `https://api.telegram.org/file/bot${token}/${file.file_path}`;

      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer'
      });

      const imageBuffer = Buffer.from(response.data);

      console.log(
        'Downloaded image:',
        imageBuffer.length,
        'bytes'
      );

      // ---------------------------
      // GEMINI
      // ---------------------------

      const analysis = await analyzeImage(imageBuffer);

      console.log('=== Vision Analysis ===');
      console.log(JSON.stringify(analysis, null, 2));

      // ---------------------------
      // NUTRITION
      // ---------------------------

      const { items, totals } =
        await calculateNutritionForItems(
          analysis.items || []
        );

      console.log('=== Nutrition ===');
      console.log(JSON.stringify(totals, null, 2));

      await new Meal({
        userId: user._id,
        telegramMessageId: msg.message_id?.toString(),
        imageUrl: `telegram://${file.file_path}`,
        mealName: analysis.mealName || 'Meal',
        mealType: 'other',
        items,
        totalCalories: Math.round(totals.calories),
        totalProtein: Math.round(totals.protein),
        totalCarbs: Math.round(totals.carbs),
        totalFat: Math.round(totals.fat),
        totalFiber: Math.round(totals.fiber * 10) / 10
      }).save();

      // ---------------------------
      // TELEGRAM RESPONSE
      // ---------------------------

      const message = `
🍽️ *${analysis.mealName}*

🔥 Calories: ${Math.round(totals.calories)} kcal
💪 Protein: ${Math.round(totals.protein)} g
🍚 Carbs: ${Math.round(totals.carbs)} g
🥑 Fat: ${Math.round(totals.fat)} g
🌾 Fiber: ${Math.round(totals.fiber)} g
`;

      await bot.sendMessage(chatId, message, {
        parse_mode: 'Markdown'
      });

    } catch (error) {
      console.error(
        '❌ Telegram food processing failed:',
        error.response?.data || error.message
      );

      await bot.sendMessage(
        msg.chat.id,
        "❌ Sorry, I couldn't analyze that food image. Please try again."
      );
    }
  });
}

// Helpers exported for webhook route usage
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_API = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}`;

export async function sendMessage(chatId, text, extra = {}) {
  try {
    await axios.post(`${TELEGRAM_API}/sendMessage`, {
      chat_id: chatId,
      text,
      parse_mode: 'Markdown',
      ...extra
    });
  } catch (err) {
    console.error('Failed to send Telegram message', err?.response?.data || err.message);
  }
}

export async function downloadFile(filePath) {
  // filePath is the file path returned by getFile
  const url = `https://api.telegram.org/file/bot${TELEGRAM_BOT_TOKEN}/${filePath}`;
  const res = await axios.get(url, { responseType: 'arraybuffer' });
  return res.data;
}
 
