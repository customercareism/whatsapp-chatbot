# 🦪 India Seashell Museum — WhatsApp Business Chatbot

An AI-powered WhatsApp chatbot for India Seashell Museum, Mahabalipuram. Handles visitor inquiries, bookings, and provides intelligent responses 24/7 in **English and Tamil (தமிழ்)**.

## ✨ Features

- **Auto-reply & FAQ** — Instant answers to common questions (timings, tickets, location, exhibits)
- **Lead Capture & Booking** — Step-by-step guided booking flow, saved to MongoDB
- **AI Assistant** — OpenAI-powered intelligent responses for any question about the museum or seashells
- **Tamil Language Support** — Auto-detects Tamil input and replies in தமிழ்
- **Interactive Menus** — WhatsApp buttons and list messages for easy navigation
- **MongoDB Persistence** — Bookings, user states, and conversation history stored in the database
- **REST API** — Query bookings and stats via HTTP endpoints

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+ installed
- [MongoDB](https://www.mongodb.com/) running locally or a MongoDB Atlas cluster
- A [Meta Business](https://business.facebook.com/) account
- A [WhatsApp Business API](https://developers.facebook.com/docs/whatsapp) phone number
- An [OpenAI API key](https://platform.openai.com/api-keys) (for AI features)

### Step 1: Install Dependencies

```bash
cd whatsapp-chatbot
npm install
```

### Step 2: Set Up MongoDB

**Option A — Local MongoDB:**

```bash
# Install and start MongoDB (macOS)
brew install mongodb-community
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows — download from mongodb.com and install
```

**Option B — MongoDB Atlas (cloud, free tier):**

1. Create an account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free M0 cluster
3. Create a database user
4. Whitelist your IP (or allow all IPs for development)
5. Get your connection string: `mongodb+srv://user:pass@cluster.mongodb.net`

### Step 3: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=seashell_museum_bot

# WhatsApp Cloud API
WHATSAPP_ACCESS_TOKEN=your_token
PHONE_NUMBER_ID=your_phone_number_id
VERIFY_TOKEN=my_museum_bot_2026

# OpenAI
OPENAI_API_KEY=sk-...
```

### Step 4: Start the Bot

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

You should see:
```
✅ Connected to MongoDB: seashell_museum_bot
🚀 India Seashell Museum WhatsApp Bot running on port 3000
📊 Bookings API: http://localhost:3000/api/bookings
```

---

## 🔧 WhatsApp Business API Setup

### 1. Create a Meta App

1. Go to [developers.facebook.com](https://developers.facebook.com)
2. Click **"Create App"** → Select **"Business"** type
3. Name it (e.g., "Seashell Museum Bot") and create

### 2. Add WhatsApp Product

1. In your app dashboard, click **"Add Product"**
2. Find **WhatsApp** and click **"Set Up"**
3. You'll get a **Phone Number ID** and can generate an **Access Token**

### 3. Get Your Credentials

| Credential | Where to Find |
|---|---|
| `PHONE_NUMBER_ID` | WhatsApp > Getting Started > Phone Number ID |
| `WHATSAPP_ACCESS_TOKEN` | WhatsApp > Getting Started > Temporary Access Token → Generate |
| `VERIFY_TOKEN` | You create this yourself (any string, e.g., `my_museum_bot_2026`) |

### 4. Set Up Webhook

1. Go to WhatsApp > Configuration > Webhook
2. Enter your webhook URL: `https://your-domain.com/webhook`
3. Enter your Verify Token (same as in `.env`)
4. Subscribe to **"messages"** field
5. Click **"Verify and Save"**

### 5. Get a Permanent Token

The temporary token expires in 24 hours. For production:

1. Go to [System Users](https://business.facebook.com/settings/system-users) in Business Manager
2. Create a System User with Admin role
3. Generate a token with `whatsapp_business_messaging` permission
4. Assign your WhatsApp phone number to this user

---

## 📱 How the Bot Works

### Conversation Flow

```
User sends "Hi" / "வணக்கம்"
   ↓
Language auto-detected (English / Tamil)
   ↓
Bot sends welcome message + buttons in detected language
   ↓
User taps a button or types a question
   ↓
Bot matches intent → sends relevant FAQ response
   ↓
For unrecognized messages → AI assistant responds in same language
   ↓
For "book" / "முகப்பு" → Step-by-step booking flow → saved to MongoDB
```

### Supported Intents (English & Tamil)

| Intent | English Keywords | Tamil Keywords | Response |
|---|---|---|---|
| Greetings | hi, hello, start | வணக்கம், நலம் | Welcome + menu |
| Timings | hours, timing, open | நேரம், சமயம் | Museum hours |
| Tickets | ticket, price, cost | டிக்கெட், விலை | Pricing info |
| Location | where, address, direction | எங்கு, இடம், முகவரி | Location + map |
| Exhibits | exhibit, collection, see | காண்பது, காட்சி | What to see |
| Activities | workshop, craft, tour | செயல், பட்டறை | Activities list |
| Booking | book, visit, reserve | முகப்பு, புக் | Booking flow |
| Pearl | pearl, pearls | முத்து | Pearl exhibition |
| Gift | gift, shop, souvenir | பொருள், கடை | Gift shop info |
| Contact | phone, call, email | தொடர்பு, போன் | Contact details |
| *Anything else* | (no match) | (no match) | AI-powered response |

---

## 📊 Admin Dashboard

Access the web dashboard at **http://localhost:3000/admin**

### Dashboard Features

- **Overview Cards** — Total messages, unique users, bookings, expected visitors
- **Messages Chart** — Daily message volume over the last 14 days
- **Intent Distribution** — Doughnut chart showing which topics users ask about most
- **Language Split** — Pie chart of English vs Tamil usage
- **Hourly Activity** — Line chart showing today's traffic by hour
- **Bookings Table** — Full list with status filters, date search, and action buttons (complete/cancel)
- **Recent Messages** — Live feed of incoming and outgoing messages with intent labels
- **Auto-refresh** — Dashboard updates every 30 seconds

---

## 📡 REST API

All endpoints return JSON. Use these to build a dashboard or monitor bookings.

### Bookings

#### `GET /api/bookings`

List all bookings. Supports query filters:

```
GET /api/bookings
GET /api/bookings?status=confirmed
GET /api/bookings?date=25/08/2026
GET /api/bookings?fromDate=2026-08-01&toDate=2026-08-31
```

Response:
```json
{
  "count": 12,
  "bookings": [
    {
      "_id": "...",
      "phone": "919876543210",
      "name": "Ravi",
      "date": "25/08/2026",
      "visitors": 5,
      "type": "Individual / Family",
      "status": "confirmed",
      "lang": "ta",
      "createdAt": "2026-08-24T10:30:00.000Z"
    }
  ]
}
```

#### `GET /api/bookings/stats`

Get booking statistics:

```json
{
  "total": 45,
  "confirmed": 40,
  "cancelled": 3,
  "completed": 2,
  "totalVisitors": 187
}
```

#### `PATCH /api/bookings/:id/status`

Update a booking's status:

```json
{ "status": "completed" }
```

### Analytics

#### `GET /api/analytics/overview`

All-time stats: total messages, unique users, intent breakdown, language split, and booking stats.

#### `GET /api/analytics/daily?days=14`

Daily message volume for the last N days.

#### `GET /api/analytics/hourly`

Today's message distribution by hour (0–23).

#### `GET /api/analytics/recent?limit=50`

Recent messages with direction, intent, language, and timestamp.

---

## 🗂️ Project Structure

```
whatsapp-chatbot/
├── public/
│   └── admin/
│       └── index.html             # Admin dashboard (charts + tables)
├── src/
│   ├── server.js                  # Express server + API + webhook
│   ├── handlers/
│   │   ├── webhookVerifier.js     # Webhook verification
│   │   ├── messageHandler.js      # Main message router (EN + TA)
│   │   └── bookingHandler.js      # Booking flow → MongoDB
│   ├── models/
│   │   ├── Booking.js             # Booking CRUD operations
│   │   └── Analytics.js           # Chat analytics + daily stats
│   ├── services/
│   │   ├── database.js            # MongoDB connection + indexes
│   │   ├── whatsappApi.js         # WhatsApp Cloud API client
│   │   ├── aiService.js           # OpenAI integration (EN + TA)
│   │   ├── languageDetector.js    # Tamil auto-detection
│   │   └── userState.js           # Conversation state (MongoDB)
│   └── data/
│       ├── faq.js                 # English FAQ & responses
│       └── faqTa.js               # Tamil FAQ & responses
├── .env.example                   # Environment template
├── .gitignore
├── package.json
└── README.md
```

### MongoDB Collections

| Collection | Purpose | TTL |
|---|---|---|
| `bookings` | Confirmed bookings | None (permanent) |
| `chat_messages` | Individual messages for analytics | None (permanent) |
| `daily_analytics` | Daily aggregated stats | None (permanent) |
| `user_states` | Active conversation flows | 1 hour auto-expire |
| `conversation_history` | Chat history for AI context | 2 hours auto-expire |

Indexes are created automatically on first startup for fast queries.

---

## 🎨 Customizing

### Edit Museum Info

Edit `src/data/faq.js` (English) and `src/data/faqTa.js` (Tamil) to update:
- Museum hours, prices, location
- FAQ responses and keywords
- Contact information

### Add New Intents

1. Add keywords to `faqKeywords` (EN) and `faqKeywordsTa` (TA)
2. Add response text to `responses` (EN) and `responsesTa` (TA)
3. Add a case in `matchIntent()` in `src/handlers/messageHandler.js`

### Change AI Behavior

Edit `SYSTEM_PROMPT_EN` / `SYSTEM_PROMPT_TA` in `src/services/aiService.js`.

---

## 🌐 Deploy to Production

### Option 1: Railway (Recommended)

```bash
npm install -g @railway/cli
railway login
railway init
# Add MongoDB add-on or use Atlas
railway up
```

### Option 2: Render

1. Push to GitHub
2. Create a new Web Service on [render.com](https://render.com)
3. Set environment variables (including `MONGODB_URI`)
4. Deploy

### Option 3: Any VPS

```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start src/server.js --name seashell-bot
pm2 save
pm2 startup
```

### Get a Public URL (for Webhook)

For local development, use [ngrok](https://ngrok.com):
```bash
ngrok http 3000
```
Then use the ngrok URL (e.g., `https://abc123.ngrok.io/webhook`) in Meta's webhook config.

---

## 📝 License

Built with ❤️ for India Seashell Museum
