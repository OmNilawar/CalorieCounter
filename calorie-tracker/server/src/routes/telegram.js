import express from 'express';
import axios from 'axios';
import { sendMessage, downloadFile } from '../services/telegramService.js';
import { analyzeImage } from '../services/visionService.js';
import { calculateNutritionForItems } from '../services/nutritionService.js';
import User from '../models/User.js';
import Meal from '../models/Meal.js';
import { commandResponse } from '../services/telegramCommands.js';

const router = express.Router();

// Telegram webhook
router.post('/webhook', async (req, res, next) => {
  try {
    const body = req.body;
    if (!body.message) return res.sendStatus(200);

    const message = body.message;
    const chatId = message.chat.id;
    const telegramUserId = message.from?.id?.toString();

      // handle /link command sent by user in Telegram: /link CODE
      if (message.text && message.text.startsWith('/link')) {
        const parts = message.text.split(' ');
        const code = parts[1]?.trim();
        if (!code) {
          await sendMessage(chatId, 'Please send: /link YOUR_CODE');
          return res.sendStatus(200);
        }
        const user = await User.findOne({ tempLinkCode: code });
        if (!user) {
          await sendMessage(chatId, 'Link code invalid or expired. Generate a new code from your dashboard.');
          return res.sendStatus(200);
        }
        if (user.tempLinkExpires && user.tempLinkExpires < Date.now()) {
          await sendMessage(chatId, 'Link code expired. Generate a new code from your dashboard.');
          return res.sendStatus(200);
        }
        user.telegramId = telegramUserId;
        user.tempLinkCode = undefined;
        user.tempLinkExpires = undefined;
        await user.save();
        await sendMessage(chatId, '✅ Your Telegram account is now linked to your dashboard account.');
        return res.sendStatus(200);
      }

      if (message.text?.trim().startsWith('/')) {
        const response = await commandResponse(message.text.trim().split(/\s+/)[0], chatId);
        if (response) await sendMessage(chatId, response);
        return res.sendStatus(200);
      }

      const commandText = message.text?.trim().toLowerCase();
      if (commandText === 'hi' || commandText === 'hello') {
        await sendMessage(chatId, 'Hi!');
        return res.sendStatus(200);
      }
      if (commandText === 'thanks' || commandText === 'thank you') {
        await sendMessage(chatId, "You're welcome!");
        return res.sendStatus(200);
      }

      // find highest-resolution photo
      const photos = message.photo || [];
      if (!photos.length) {
        // not a photo and not a link command — ignore
        return res.sendStatus(200);
      }

      const user = await User.findOne({ telegramId: telegramUserId });
      if (!user) {
        await sendMessage(chatId, 'Please come through a valid user. This conversation will now stop.');
        return res.sendStatus(200);
      }

    const fileId = photos[photos.length - 1].file_id;

    // get file path
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const getFileRes = await axios.get(`https://api.telegram.org/bot${botToken}/getFile?file_id=${fileId}`);
    const filePath = getFileRes.data.result.file_path;
    const imageBuffer = await downloadFile(filePath);

    // analyze via vision service
    const analysis = await analyzeImage(imageBuffer);

    // calculate nutrition
    const { items, totals } = await calculateNutritionForItems(analysis.items);

    const meal = new Meal({
        userId: user._id,
        telegramMessageId: message.message_id,
        imageUrl: `telegram://${filePath}`,
        mealName: analysis.mealName || 'Meal',
        mealType: 'other',
        items,
        totalCalories: Math.round(totals.calories),
        totalProtein: Math.round(totals.protein),
        totalCarbs: Math.round(totals.carbs),
        totalFat: Math.round(totals.fat),
        totalFiber: Math.round(totals.fiber * 10) / 10
    });
    await meal.save();

    // craft reply
    if (!analysis || !analysis.items || !analysis.items.length) {
      await sendMessage(chatId, `❌ I couldn't confidently analyze this meal.\n\nPlease try:\n• A clearer image\n• Taking the photo from above\n• Including the entire plate`);
      return res.sendStatus(200);
    }

    let text = '🍛 Meal Analyzed\n\n';
    for (const it of items) {
      text += `• ${it.name} × ${it.quantity || 1}\n${it.calories || '—'} kcal | ${it.protein || '—'}g protein\n\n`;
    }
    text += '━━━━━━━━━━━━━━\n\n';
    text += `🔥 Calories: ${Math.round(totals.calories)} kcal\n`;
    text += `💪 Protein: ${Math.round(totals.protein)}g\n`;

    await sendMessage(chatId, text);
    res.sendStatus(200);
  } catch (err) {
    next(err);
  }
});

// Link account via POST (used by dashboard or webhook handler)
router.post('/link', async (req, res, next) => {
  try {
    const { telegramId, code } = req.body;
    if (!telegramId || !code) return res.status(400).json({ message: 'telegramId and code required' });
    const user = await User.findOne({ tempLinkCode: code });
    if (!user) return res.status(404).json({ message: 'Link code invalid' });
    if (user.tempLinkExpires && user.tempLinkExpires < Date.now()) return res.status(400).json({ message: 'Link code expired' });
    user.telegramId = telegramId;
    user.tempLinkCode = undefined;
    user.tempLinkExpires = undefined;
    await user.save();
    res.json({ message: 'linked' });
  } catch (err) { next(err); }
});

export default router;
