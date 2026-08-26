# Calorie Tracker

A personal calorie tracker with a React dashboard, MongoDB nutrition catalog, Gemini image analysis, and Telegram bot integration. Send a food photo from the dashboard or Telegram, review the detected meal, and track daily nutrition against personal goals.

## Project Structure

```text
calorie-tracker/
├── client/                # React + Vite + Tailwind frontend
├── server/                # Express + MongoDB backend
├── .env.example           # Server environment variable template
├── .gitignore
└── README.md
```

## Local Development

### Backend

```powershell
cd server
npm ci
npm run seed
npm run dev
```

The backend starts on `http://localhost:6001` when `PORT=6001` is set, or on the port supplied by the environment.

### Frontend

```powershell
cd client
npm ci
npm run dev
```

The Vite frontend normally starts on `http://localhost:5173`.

## Environment Variables

Create `server/.env` from `.env.example`. Never commit `.env` files or secret values.

### Server

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port. Render supplies this automatically. |
| `MONGODB_URI` | MongoDB or MongoDB Atlas connection string. |
| `JWT_SECRET` | Secret used to sign login tokens. |
| `TELEGRAM_BOT_TOKEN` | BotFather token used by Telegram polling and API calls. |
| `TELEGRAM_WEBHOOK_URL` | Optional webhook URL; polling is the normal deployment mode. |
| `AI_PROVIDER` | Set to `gemini` for Gemini image analysis. |
| `AI_API_KEY` | Gemini API key. |
| `AI_API_URL` | Gemini `generateContent` endpoint. |
| `AI_MODEL` | Gemini model name. |
| `CLIENT_URL` | Optional frontend URL for production configuration. |

### Client

Set `VITE_API_URL` in `client/.env` for local development or in the frontend hosting provider:

```dotenv
VITE_API_URL=http://localhost:6001/api
```

For the deployed backend:

```dotenv
VITE_API_URL=https://caloriecounter-oh79.onrender.com/api
```

## Food Analysis

`server/src/services/visionService.js` converts incoming images to JPEG, limits them to 1600px, encodes them as base64, and sends Gemini a `generateContent` request using `contents[].parts[]` with an `inlineData` image part and a text prompt.

Gemini must return JSON in this shape:

```json
{
	"mealName": "Misal",
	"items": [
		{
			"name": "Misal Pav",
			"quantity": 1,
			"estimatedWeightGrams": 300,
			"nutrition": {
				"calories": 600,
				"proteinGrams": 20,
				"carbsGrams": 75,
				"fatGrams": 22,
				"fiberGrams": 10
			},
			"confidence": 0.9
		}
	],
	"overallConfidence": 0.9
}
```

Nutrition calculation prefers matching `Food` records and their per-100g values. When no food match exists, it falls back to Gemini's per-item estimate and marks the item `needs_review`.

## Telegram Bot

The backend starts Telegram polling when `TELEGRAM_BOT_TOKEN` is available. Only one backend instance should run polling for this bot.

Supported commands:

```text
/start    Welcome message
/today    Today's nutrition totals
/meals    Today's saved meals
/summary  Today's progress against goals
/help     Command help
/link CODE Link Telegram to a dashboard account
```

The bot also responds to `Hi` and `Thanks`. Direct photos are analyzed only when the Telegram chat ID is linked to a user in MongoDB. Unlinked users receive a rejection message and no image is downloaded or analyzed.

To link an account, log in to the dashboard, generate a Telegram link code from Profile, and send `/link CODE` to the bot. Codes expire after 15 minutes.

The project also includes `POST /api/telegram/webhook` for webhook deployments. Do not use webhook delivery and polling at the same time. For the current Render setup, polling is recommended and no webhook needs to be registered.

## API Endpoints

### Authentication

- `POST /api/auth/register` - create an account
- `POST /api/auth/login` - return a JWT
- `GET /api/auth/me` - return the current user

### Users

- `GET /api/users/profile`
- `PUT /api/users/profile`
- `PUT /api/users/goals`
- `POST /api/users/link-code`

### Meals and Dashboard

- `POST /api/meals/upload` - analyze and save a base64 or URL image
- `GET /api/meals`
- `GET /api/meals/:id`
- `DELETE /api/meals/:id`
- `GET /api/dashboard/today`
- `GET /api/dashboard/weekly`

All user and meal endpoints require `Authorization: Bearer <token>` unless noted otherwise. The backend health check is `GET /health`.

## Seeding MongoDB

From the `server` directory:

```powershell
npm run seed
```

The seed script deletes all existing `Food` documents and inserts the built-in Indian food catalog. Run it against the intended database only.

## Render Deployment

Deploy the backend and frontend separately.

### Backend Web Service

```text
Root Directory: server
Runtime: Node
Build Command: npm ci
Start Command: npm start
Health Check Path: /health
```

Add the server variables listed above in Render. Do not use Docker unless a Dockerfile is added. Do not set `PORT` manually. Keep the service to one instance while using Telegram polling.

### Frontend Static Site

```text
Root Directory: client
Build Command: npm ci && npm run build
Publish Directory: dist
```

Set:

```text
VITE_API_URL=https://caloriecounter-oh79.onrender.com/api
```

Add a rewrite so React Router routes work after refresh:

```text
Source: /*
Destination: /index.html
Action: Rewrite
```

Render's free web service may sleep after inactivity, which can delay Telegram polling. A continuously running paid service is more reliable for a bot.

## Security

- Rotate any secret that has been exposed in logs, screenshots, or chat.
- Keep `MONGODB_URI`, `JWT_SECRET`, `TELEGRAM_BOT_TOKEN`, and `AI_API_KEY` only in environment variables.
- Do not put server secrets in `client/.env` or any `VITE_*` variable.
- The repository ignores environment files, dependencies, build output, logs, uploads, and temporary test images.

## Useful Files

- Backend entry: `server/src/server.js`
- Gemini integration: `server/src/services/visionService.js`
- Nutrition calculation: `server/src/services/nutritionService.js`
- Telegram polling: `server/src/services/telegramService.js`
- Telegram commands: `server/src/services/telegramCommands.js`
- Telegram webhook: `server/src/routes/telegram.js`
- Meal model: `server/src/models/Meal.js`
- Frontend shell: `client/src/App.jsx`
- Frontend styling: `client/src/index.css`