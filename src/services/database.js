const { MongoClient } = require("mongodb");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
const DB_NAME = process.env.MONGODB_DB_NAME || "seashell_museum_bot";

let client = null;
let db = null;

/**
 * Connect to MongoDB
 */
async function connectDB() {
  if (db) return db; // Already connected

  try {
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db(DB_NAME);

    // Create indexes for performance
    await db.collection("bookings").createIndex({ phone: 1 });
    await db.collection("bookings").createIndex({ date: 1 });
    await db.collection("bookings").createIndex({ status: 1 });
    await db.collection("bookings").createIndex({ createdAt: -1 });
    await db.collection("user_states").createIndex(
      { lastInteraction: 1 },
      { expireAfterSeconds: 3600 } // Auto-delete stale states after 1 hour
    );
    await db.collection("conversation_history").createIndex(
      { updatedAt: 1 },
      { expireAfterSeconds: 7200 } // Auto-delete old history after 2 hours
    );

    console.log("✅ Connected to MongoDB:", DB_NAME);
    return db;
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    throw error;
  }
}

/**
 * Get the database instance
 */
function getDB() {
  if (!db) throw new Error("Database not connected. Call connectDB() first.");
  return db;
}

/**
 * Disconnect from MongoDB
 */
async function disconnectDB() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log("📴 Disconnected from MongoDB");
  }
}

module.exports = { connectDB, getDB, disconnectDB };
