import User from "../models/User.js";
import Report from "../models/Report.js";


/* INTERNAL TRUST UPDATE */
export const updateTrustScore = async (req, res) => {
  try {
    const { reportId } = req.body;

    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    const user = await User.findById(report.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (report.status === "accepted") {
      user.trustScore += 1;
    }

    if (report.status === "rejected") {
      user.trustScore = Math.max(0, user.trustScore - 1);
    }

    await user.save();

    res.json({
      message: "Trust score updated",
      trustScore: user.trustScore
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};