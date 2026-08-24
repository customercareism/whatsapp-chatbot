const { getDB } = require("../services/database");

const MESSAGES_COLLECTION = "chat_messages";
const DAILY_COLLECTION = "daily_analytics";

/**
 * Log a chat message event for analytics.
 */
async function logMessage(data) {
  const db = getDB();
  await db.collection(MESSAGES_COLLECTION).insertOne({
    phone: data.phone,
    direction: data.direction, // "user" or "bot"
    intent: data.intent || null, // matched intent or "ai_fallback"
    language: data.lang || "en",
    text: data.text?.substring(0, 200) || "", // truncate for storage
    createdAt: new Date(),
  });
}

/**
 * Update daily analytics counters.
 * Called once per incoming user message.
 */
async function trackDailyEvent(data) {
  const db = getDB();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dateStr = today.toISOString().split("T")[0]; // "2026-08-24"

  const update = {
    $inc: {
      totalMessages: 1,
      [`intents.${data.intent || "ai_fallback"}`]: 1,
      [`languages.${data.lang || "en"}`]: 1,
    },
    $setOnInsert: { date: dateStr, createdAt: today },
    $max: { lastMessageAt: new Date() },
  };

  // Track unique users
  if (data.phone) {
    update.$addToSet = { uniquePhones: data.phone };
  }

  await db
    .collection(DAILY_COLLECTION)
    .updateOne({ date: dateStr }, update, { upsert: true });
}

/**
 * Get analytics overview (all time).
 */
async function getAnalyticsOverview() {
  const db = getDB();

  // Total messages
  const totalMessages = await db
    .collection(MESSAGES_COLLECTION)
    .countDocuments();

  // Unique users
  const uniqueUsers = await db
    .collection(MESSAGES_COLLECTION)
    .distinct("phone");

  // Messages by intent
  const intentPipeline = [
    { $match: { direction: "user" } },
    { $group: { _id: "$intent", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ];
  const intentResults = await db
    .collection(MESSAGES_COLLECTION)
    .aggregate(intentPipeline)
    .toArray();
  const intents = {};
  for (const r of intentResults) {
    intents[r._id || "unknown"] = r.count;
  }

  // Messages by language
  const langPipeline = [
    { $match: { direction: "user" } },
    { $group: { _id: "$language", count: { $sum: 1 } } },
  ];
  const langResults = await db
    .collection(MESSAGES_COLLECTION)
    .aggregate(langPipeline)
    .toArray();
  const languages = {};
  for (const r of langResults) {
    languages[r._id] = r.count;
  }

  return {
    totalMessages,
    uniqueUsers: uniqueUsers.length,
    intents,
    languages,
  };
}

/**
 * Get daily analytics for the last N days.
 */
async function getDailyAnalytics(days = 14) {
  const db = getDB();
  const since = new Date();
  since.setDate(since.getDate() - days);

  const results = await db
    .collection(DAILY_COLLECTION)
    .find({ createdAt: { $gte: since } })
    .sort({ date: 1 })
    .toArray();

  // Fill in missing days with zeros
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const found = results.find((r) => r.date === dateStr);
    data.push({
      date: dateStr,
      totalMessages: found?.totalMessages || 0,
      uniqueUsers: found?.uniquePhones?.length || 0,
      intents: found?.intents || {},
      languages: found?.languages || {},
    });
  }

  return data;
}

/**
 * Get recent messages (for activity feed).
 */
async function getRecentMessages(limit = 50) {
  const db = getDB();
  return await db
    .collection(MESSAGES_COLLECTION)
    .find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
}

/**
 * Get hourly distribution for today.
 */
async function getHourlyDistribution() {
  const db = getDB();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const pipeline = [
    { $match: { createdAt: { $gte: today }, direction: "user" } },
    {
      $group: {
        _id: { $hour: "$createdAt" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ];

  const results = await db
    .collection(MESSAGES_COLLECTION)
    .aggregate(pipeline)
    .toArray();

  // Fill 24 hours
  const hours = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    count: 0,
  }));
  for (const r of results) {
    hours[r._id].count = r.count;
  }
  return hours;
}

module.exports = {
  logMessage,
  trackDailyEvent,
  getAnalyticsOverview,
  getDailyAnalytics,
  getRecentMessages,
  getHourlyDistribution,
};
