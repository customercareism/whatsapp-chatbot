/**
 * User state manager — persisted in MongoDB.
 * Tracks conversation state per phone number (for booking flows, etc.)
 * Also stores conversation history for AI context.
 */

const { getDB } = require("./database");

const STATES_COLLECTION = "user_states";
const HISTORY_COLLECTION = "conversation_history";

/**
 * Get or create user state
 */
async function getUserState(phoneNumber) {
  const db = getDB();
  let state = await db.collection(STATES_COLLECTION).findOne({ phone: phoneNumber });

  if (!state) {
    state = {
      phone: phoneNumber,
      flow: null,
      step: 0,
      data: {},
      lang: "en",
      lastInteraction: new Date(),
    };
    await db.collection(STATES_COLLECTION).insertOne(state);
  }

  return state;
}

/**
 * Update user state
 */
async function updateUserState(phoneNumber, updates) {
  const db = getDB();
  const update = { $set: { ...updates, lastInteraction: new Date() } };

  await db
    .collection(STATES_COLLECTION)
    .updateOne({ phone: phoneNumber }, update, { upsert: true });
}

/**
 * Clear user state (after flow completes)
 */
async function clearUserState(phoneNumber) {
  const db = getDB();
  await db.collection(STATES_COLLECTION).deleteOne({ phone: phoneNumber });
}

/**
 * Add message to conversation history
 */
async function addToHistory(phoneNumber, role, content) {
  const db = getDB();

  await db.collection(HISTORY_COLLECTION).insertOne({
    phone: phoneNumber,
    role,
    content,
    createdAt: new Date(),
  });

  // Keep only last 20 messages per phone — delete older ones
  const count = await db
    .collection(HISTORY_COLLECTION)
    .countDocuments({ phone: phoneNumber });

  if (count > 20) {
    const excess = count - 20;
    const oldest = await db
      .collection(HISTORY_COLLECTION)
      .find({ phone: phoneNumber })
      .sort({ createdAt: 1 })
      .limit(excess)
      .toArray();

    if (oldest.length > 0) {
      const ids = oldest.map((doc) => doc._id);
      await db.collection(HISTORY_COLLECTION).deleteMany({
        _id: { $in: ids },
      });
    }
  }
}

/**
 * Get conversation history
 */
async function getHistory(phoneNumber) {
  const db = getDB();
  const messages = await db
    .collection(HISTORY_COLLECTION)
    .find({ phone: phoneNumber })
    .sort({ createdAt: 1 })
    .toArray();

  // Return in the format OpenAI expects (drop _id and phone fields)
  return messages.map(({ role, content }) => ({ role, content }));
}

module.exports = {
  getUserState,
  updateUserState,
  clearUserState,
  addToHistory,
  getHistory,
};
