import Badge from "../models/Badge.js";
import Report from "../models/Report.js";
import User from "../models/User.js";

/* 1️⃣ ASSIGN BADGE (INTERNAL) */
export const assignBadge = async (req, res) => {
  try {
    const { userId, badgeName } = req.body;

    const exists = await Badge.findOne({ userId, name: badgeName });
    if (exists) {
      return res.json({ message: "Badge already assigned" });
    }

    await Badge.create({ userId, name: badgeName });

    res.json({ message: "Badge assigned successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 2️⃣ GET LOGGED-IN USER BADGES */
export const getMyBadges = async (req, res) => {
  try {
    const badges = await Badge.find({ userId: req.user._id })
      .select("name createdAt");

    res.json(badges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 3️⃣ AUTHORITY – USER BADGES */
export const getUserBadges = async (req, res) => {
  try {
    const badges = await Badge.find({ userId: req.params.userId });
    res.json(badges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 4️⃣ LEADERBOARD (GLOBAL / CITY / FILTERED) */
export const getLeaderboard = async (req, res) => {
  try {
    const {
      city,
      page = 1,
      limit = 10,
      fromDate,
      toDate
    } = req.query;

    const safeLimit = Math.min(Number(limit), 50);
    const skip = (page - 1) * safeLimit;

    const match = { status: "accepted" };

    if (fromDate || toDate) {
      match.createdAt = {};
      if (fromDate) match.createdAt.$gte = new Date(fromDate);
      if (toDate) match.createdAt.$lte = new Date(toDate);
    }

    const pipeline = [
      { $match: match },
      {
        $group: {
          _id: "$userId",
          acceptedReports: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" }
    ];

    if (city) {
      pipeline.push({ $match: { "user.city": city } });
    }

    pipeline.push(
      { $sort: { acceptedReports: -1, "user.trustScore": -1 } },
      { $skip: skip },
      { $limit: safeLimit },
      {
        $project: {
          name: "$user.name",
          city: "$user.city",
          trustScore: "$user.trustScore",
          acceptedReports: 1
        }
      }
    );

    const leaderboard = await Report.aggregate(pipeline);

    res.json({
      page: Number(page),
      leaderboard
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 8️⃣ CITIZEN STATS */
export const getMyStats = async (req, res) => {
  try {
    const accepted = await Report.countDocuments({
      userId: req.user._id,
      status: "accepted"
    });

    res.json({
      acceptedReports: accepted
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 9️⃣ AUTHORITY – USER STATS */
export const getUserStats = async (req, res) => {
  try {
    const accepted = await Report.countDocuments({
      userId: req.params.userId,
      status: "accepted"
    });

    res.json({
      acceptedReports: accepted
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
