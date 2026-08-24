const { getDB } = require("../services/database");

const COLLECTION = "bookings";

/**
 * Booking statuses:
 * - "pending"    → Just created, awaiting confirmation
 * - "confirmed"  → Customer confirmed
 * - "cancelled"  → Customer cancelled
 * - "completed"  → Visit happened
 */

/**
 * Create a new booking
 */
async function createBooking(bookingData) {
  const db = getDB();
  const doc = {
    phone: bookingData.phone,
    name: bookingData.name,
    date: bookingData.date,
    visitors: parseInt(bookingData.visitors) || 1,
    type: bookingData.type,
    lang: bookingData.lang || "en",
    status: "confirmed", // Booking is confirmed at creation
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await db.collection(COLLECTION).insertOne(doc);
  console.log(`📦 Booking saved: ${result.insertedId}`);
  return { ...doc, _id: result.insertedId };
}

/**
 * Find a booking by ID
 */
async function getBookingById(id) {
  const db = getDB();
  const { ObjectId } = require("mongodb");
  return await db.collection(COLLECTION).findOne({ _id: new ObjectId(id) });
}

/**
 * Find all bookings for a phone number
 */
async function getBookingsByPhone(phone) {
  const db = getDB();
  return await db
    .collection(COLLECTION)
    .find({ phone })
    .sort({ createdAt: -1 })
    .toArray();
}

/**
 * Find all bookings (for admin use)
 */
async function getAllBookings(filters = {}) {
  const db = getDB();
  const query = {};
  if (filters.status) query.status = filters.status;
  if (filters.date) query.date = filters.date;
  if (filters.fromDate) {
    query.createdAt = query.createdAt || {};
    query.createdAt.$gte = new Date(filters.fromDate);
  }
  if (filters.toDate) {
    query.createdAt = query.createdAt || {};
    query.createdAt.$lte = new Date(filters.toDate);
  }
  return await db
    .collection(COLLECTION)
    .find(query)
    .sort({ createdAt: -1 })
    .toArray();
}

/**
 * Update booking status
 */
async function updateBookingStatus(id, status) {
  const db = getDB();
  const { ObjectId } = require("mongodb");
  return await db
    .collection(COLLECTION)
    .updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } }
    );
}

/**
 * Get booking stats
 */
async function getBookingStats() {
  const db = getDB();
  const pipeline = [
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
        totalVisitors: { $sum: "$visitors" },
      },
    },
  ];
  const results = await db.collection(COLLECTION).aggregate(pipeline).toArray();

  const stats = { total: 0, confirmed: 0, cancelled: 0, completed: 0, totalVisitors: 0 };
  for (const r of results) {
    stats[r._id] = r.count;
    stats.total += r.count;
    stats.totalVisitors += r.totalVisitors || 0;
  }
  return stats;
}

/**
 * Get today's bookings
 */
async function getTodayBookings() {
  const db = getDB();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return await db
    .collection(COLLECTION)
    .find({
      createdAt: { $gte: today, $lt: tomorrow },
    })
    .sort({ createdAt: -1 })
    .toArray();
}

module.exports = {
  createBooking,
  getBookingById,
  getBookingsByPhone,
  getAllBookings,
  updateBookingStatus,
  getBookingStats,
  getTodayBookings,
};
