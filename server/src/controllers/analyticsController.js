import Report from "../models/Report.js";

/* 1️⃣ DASHBOARD SUMMARY */
export const getDashboardSummary = async (req, res) => {
  try {
    const { fromDate, toDate } = req.query;

    const match = {};
    if (fromDate || toDate) {
      match.createdAt = {};
      if (fromDate) match.createdAt.$gte = new Date(fromDate);
      if (toDate) match.createdAt.$lte = new Date(toDate);
    }

    const result = await Report.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    let summary = {
      total: 0,
      accepted: 0,
      rejected: 0,
      pending: 0
    };

    result.forEach(r => {
      summary.total += r.count;
      summary[r._id] = r.count;
    });

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 2️⃣ REPORTS BY CATEGORY */
export const getReportsByCategory = async (req, res) => {
  try {
    const data = await Report.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 3️⃣ TREND DATA (DAILY / WEEKLY) */
export const getTrends = async (req, res) => {
  try {
    const { range } = req.query;

    const groupBy =
      range === "weekly"
        ? {
            year: { $year: "$createdAt" },
            week: { $week: "$createdAt" }
          }
        : {
            date: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
            }
          };

    const data = await Report.aggregate([
      {
        $group: {
          _id: groupBy,
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.date": 1 } }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 4️⃣ HEATMAP DATA */
export const getHeatmapData = async (req, res) => {
  try {
    const data = await Report.aggregate([
      {
        $group: {
          _id: {
            lat: "$location.lat",
            lng: "$location.lng"
          },
          intensity: { $sum: 1 }
        }
      },
      {
        $project: {
          lat: "$_id.lat",
          lng: "$_id.lng",
          intensity: 1,
          _id: 0
        }
      }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
