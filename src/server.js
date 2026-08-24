require("dotenv").config();
const express = require("express");
const path = require("path");
const { connectDB } = require("./services/database");
const { handleMessage } = require("./handlers/messageHandler");
const { verifyWebhook } = require("./handlers/webhookVerifier");
const {
  getAllBookings,
  getBookingStats,
  getTodayBookings,
  updateBookingStatus,
} = require("./models/Booking");
const {
  getAnalyticsOverview,
  getDailyAnalytics,
  getRecentMessages,
  getHourlyDistribution,
} = require("./models/Analytics");

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON bodies
app.use(express.json());

// Serve admin dashboard static files
app.use("/admin", express.static(path.join(__dirname, "../public/admin")));

// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    status: "running",
    bot: "India Seashell Museum WhatsApp Bot",
    version: "1.2.0",
    database: "MongoDB",
    dashboard: `/admin/`,
  });
});

// ── Admin Dashboard ──────────────────────────────────────────────

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/admin/index.html"));
});

// ── Bookings API ─────────────────────────────────────────────────

// GET /api/bookings — list all bookings (with optional filters)
app.get("/api/bookings", async (req, res) => {
  try {
    const { status, date, fromDate, toDate } = req.query;
    const bookings = await getAllBookings({ status, date, fromDate, toDate });
    res.json({ count: bookings.length, bookings });
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

// GET /api/bookings/stats — booking statistics
app.get("/api/bookings/stats", async (req, res) => {
  try {
    const stats = await getBookingStats();
    res.json(stats);
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// GET /api/bookings/today — today's bookings
app.get("/api/bookings/today", async (req, res) => {
  try {
    const bookings = await getTodayBookings();
    res.json({ count: bookings.length, bookings });
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ error: "Failed to fetch today's bookings" });
  }
});

// PATCH /api/bookings/:id/status — update booking status
app.patch("/api/bookings/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["confirmed", "cancelled", "completed"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    await updateBookingStatus(id, status);
    res.json({ success: true, id, status });
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ error: "Failed to update booking" });
  }
});

// ── Analytics API ────────────────────────────────────────────────

// GET /api/analytics/overview — all-time overview
app.get("/api/analytics/overview", async (req, res) => {
  try {
    const overview = await getAnalyticsOverview();
    const bookingStats = await getBookingStats();
    res.json({ ...overview, bookings: bookingStats });
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

// GET /api/analytics/daily?days=14 — daily breakdown
app.get("/api/analytics/daily", async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 14;
    const daily = await getDailyAnalytics(days);
    res.json({ days, data: daily });
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ error: "Failed to fetch daily analytics" });
  }
});

// GET /api/analytics/recent?limit=50 — recent messages
app.get("/api/analytics/recent", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const messages = await getRecentMessages(limit);
    res.json({ count: messages.length, messages });
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ error: "Failed to fetch recent messages" });
  }
});

// GET /api/analytics/hourly — today's hourly distribution
app.get("/api/analytics/hourly", async (req, res) => {
  try {
    const hours = await getHourlyDistribution();
    res.json({ hours });
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ error: "Failed to fetch hourly data" });
  }
});

// ── WhatsApp Webhook ─────────────────────────────────────────────

// WhatsApp webhook verification (GET)
app.get("/webhook", verifyWebhook);

// WhatsApp webhook message handler (POST)
app.post("/webhook", async (req, res) => {
  try {
    const body = req.body;

    // Respond quickly to avoid timeout
    res.sendStatus(200);

    // Process messages asynchronously
    if (body.object === "whatsapp_business_account") {
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];

      if (changes?.field === "messages") {
        const messages = changes.value?.messages;
        if (messages) {
          for (const message of messages) {
            await handleMessage(message, changes.value.contacts);
          }
        }
      }
    }
  } catch (error) {
    console.error("Error processing webhook:", error);
    res.sendStatus(500);
  }
});

// ── Start Server ─────────────────────────────────────────────────

async function start() {
  try {
    // Connect to MongoDB first
    await connectDB();

    // Then start the HTTP server
    app.listen(PORT, () => {
      console.log(`🚀 India Seashell Museum WhatsApp Bot running on port ${PORT}`);
      console.log(`📱 Webhook URL: ${process.env.WEBHOOK_URL || `http://localhost:${PORT}/webhook`}`);
      console.log(`📊 Admin Dashboard: http://localhost:${PORT}/admin`);
      console.log(`📡 API: http://localhost:${PORT}/api/analytics/overview`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
}

start();
