const { VisitorStats, ActiveSession } = require("../models/visitor");

// Track a visit and update active session
exports.trackVisit = async (req, res) => {
  try {
    const { sessionId } = req.body;

    // 1. Check if this is a new session
    let isNewSession = false;
    if (sessionId) {
      const existingSession = await ActiveSession.findOne({ sessionId });
      if (!existingSession) {
        isNewSession = true;
      }

      // 2. Update/Create Active Session
      await ActiveSession.findOneAndUpdate(
        { sessionId },
        { lastSeen: new Date() },
        { upsert: true, new: true }
      );
    } else {
      // If no sessionId provided, we treat it as a hit but don't track online status
      isNewSession = true;
    }

    // 3. Increment Total Hits only for new sessions
    if (isNewSession) {
      await VisitorStats.findOneAndUpdate(
        { type: "total" },
        { $inc: { count: 1 } },
        { upsert: true, new: true }
      );
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Track visit error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get visitor stats
exports.getStats = async (req, res) => {
  try {
    const stats = await VisitorStats.findOne({ type: "total" });
    const activeCount = await ActiveSession.countDocuments();

    res.status(200).json({
      success: true,
      totalVisitors: stats ? stats.count : 0,
      onlineNow: activeCount,
    });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
