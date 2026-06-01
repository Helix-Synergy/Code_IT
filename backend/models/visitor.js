const mongoose = require("mongoose");

const visitorStatsSchema = new mongoose.Schema({
  type: { type: String, default: "total", unique: true },
  count: { type: Number, default: 0 },
});

const activeSessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  lastSeen: { type: Date, default: Date.now, expires: 300 }, // Auto-delete after 5 minutes of inactivity
});

const VisitorStats = mongoose.model("VisitorStats", visitorStatsSchema);
const ActiveSession = mongoose.model("ActiveSession", activeSessionSchema);

module.exports = { VisitorStats, ActiveSession };
