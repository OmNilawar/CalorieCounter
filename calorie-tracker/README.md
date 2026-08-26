# Calorie Tracker — V1 MVP

This repository contains a V1 MVP for an AI-powered calorie & protein tracker where users send a photo to a Telegram bot and view analyzed meals on a React dashboard.

Summary
- Telegram bot receives images
- Backend calls a vision-capable AI to identify foods and estimate portions
- Backend calculates nutrition using an internal MongoDB food database
- Meals are stored in MongoDB and surfaced in a React + Vite dashboard

Folder structure

```
calorie-tracker/
├── client/                # Vite React frontend (Tailwind, Recharts)
├── server/                # Express backend (routes, models, services)
├── .env.example
├── README.md
└── .gitignore
```

Quickstart

1. Install backend dependencies, seed DB, and start backend:

```powershell
cd server
npm install
npm run seed   # populate initial Food collection
npm run dev
```

2. Install frontend dependencies and start frontend:

```powershell
cd client
npm install
npm run dev
```

Open the frontend at the address printed by Vite (default http://localhost:5173) and the backend at http://localhost:5000.

Environment variables

Copy `.env.example` to `.env` in the `server/` folder and fill values:

- `PORT` - server port (default 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `TELEGRAM_BOT_TOKEN` - Telegram bot token
- `TELEGRAM_WEBHOOK_URL` - Public URL for the Telegram webhook (set when configuring webhook)
- `AI_API_KEY` - API key for the vision AI service
- `AI_API_URL` - URL endpoint for the vision AI service (optional; if unset, a mocked response is used)
- `AI_MODEL` - optional model identifier passed to the AI service
- `CLIENT_URL` - frontend URL (used for production links)

Client-side environment (optional): create a `.env` or set environment variables for Vite.
- `VITE_API_URL` - base API URL for frontend (defaults to http://localhost:5000/api)

MongoDB setup

- Local: install MongoDB and set `MONGODB_URI=mongodb://127.0.0.1:27017/calorie-tracker`.
- Atlas: create a cluster and set `MONGODB_URI` accordingly.
- Run `npm run seed` in `server/` to populate initial `Food` documents.

Telegram bot setup

1. Create a bot via BotFather in Telegram. Save the token and put it in `TELEGRAM_BOT_TOKEN`.
2. Host your backend with a public HTTPS URL (ngrok is fine for local dev):

```powershell
ngrok http 5000
# take the https://... URL and set TELEGRAM_WEBHOOK_URL to https://your-url/api/telegram/webhook
```

3. Register the webhook:

```bash
curl "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook?url=https://your-public-host/api/telegram/webhook"
```

4. Link accounts: from the dashboard you can generate a short `Link Code` (expires in 15 minutes). Send `/link CODE` to the bot from your Telegram account to bind `telegramId` → your web user.

AI (vision) integration

- The backend calls `AI_API_URL` with a multipart `file` field; the response must be structured JSON describing the meal:

Expected AI response schema (example):

```json
{
	"mealName": "Lunch",
	"items": [
		{ "name": "Chapati", "quantity": 3, "estimatedWeightGrams": 120, "confidence": 0.91 },
		{ "name": "Dal", "quantity": 1, "estimatedWeightGrams": 180, "confidence": 0.87 }
	],
	"overallConfidence": 0.89
}
```

- The server will validate the JSON. If you don't configure `AI_API_URL` / `AI_API_KEY`, the server uses a mocked response for development.
- Do NOT return free-form text — the AI endpoint must return structured JSON only.

API endpoints

Authentication
- `POST /api/auth/register` — register: { name, email, password }
- `POST /api/auth/login` — login: { email, password } -> { token }
- `GET  /api/auth/me` — returns current user (requires Authorization header `Bearer <token>`)

Users
- `GET  /api/users/profile` — profile (protected)
- `PUT  /api/users/profile` — update profile (protected)
- `PUT  /api/users/goals` — set goals (protected)
- `POST /api/users/link-code` — generate a short link code for Telegram linking (protected)

Meals
- `GET /api/meals` — list user's meals (protected)
- `GET /api/meals/:id` — meal detail (protected)
- `DELETE /api/meals/:id` — delete meal (protected)

Dashboard
- `GET /api/dashboard/today` — today's totals and meals (protected)
- `GET /api/dashboard/weekly` — weekly calories/protein (protected)

Telegram
- `POST /api/telegram/webhook` — Telegram webhook endpoint (set as your bot webhook). The webhook handles `/link CODE` messages and photo messages. Photos are downloaded, analyzed, and saved if the Telegram user is linked to an account.
- `POST /api/telegram/link` — link via API (used internally)

Seeding the food database

Run the seed script to insert initial Indian food items into the `Food` collection:

```powershell
cd server
npm run seed
```

Development notes & security

- Passwords are hashed with `bcrypt` and authentication uses JWT. Keep `JWT_SECRET` safe.
- The AI API key and Telegram bot token must remain secret — do not expose them to the frontend.
- The server includes a simple rate limiter to avoid abuse.
- Nutrition values are computed from the server-side `Food` collection (do not rely entirely on the AI for calories).
- Unmatched AI items are marked `needs_review` and not assigned random nutrition values.

Production considerations

- Use HTTPS and a proper domain for Telegram webhooks.
- Run behind a process manager (PM2) or containerize the app for production.
- Configure persistent storage for uploaded images (S3 or similar) if you plan to keep images long-term.

Where to look in the code

- Backend entry: `server/src/server.js`
- Models: `server/src/models/` (User, Meal, Food)
- Vision integration: `server/src/services/visionService.js`
- Nutrition calc: `server/src/services/nutritionService.js`
- Telegram: `server/src/routes/telegram.js` and `server/src/services/telegramService.js`
- Frontend entry: `client/src/main.jsx`
- Frontend pages: `client/src/pages/` (Dashboard, Meals, Profile, Login, Register)

If you want, I can:
- Add Dockerfiles and docker-compose for easy local setup
- Integrate a real vision API (I can add OpenAI example code) and show exact prompts
- Add end-to-end tests or Postman collection for APIs

Enjoy — tell me which next step you want me to work on (Docker, AI integration, or README polish).