
import Report from "../models/Report.js";

/* 1. GET ALL REPORTS (FILTER + PAGINATION) */
export const getAllReports = async (req, res) => {
  try {
    const {
      status,
      fromDate,
      toDate,
      page = 1,
      limit = 20
    } = req.query;

    const query = {};

    if (status) query.status = status;

    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate);
      if (toDate) query.createdAt.$lte = new Date(toDate);
    }

    const safeLimit = Math.min(Number(limit), 50);
    const skip = (page - 1) * safeLimit;

    const [reports, total] = await Promise.all([
      Report.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .select("-__v"),

      Report.countDocuments(query)
    ]);

    res.json({
      page: Number(page),
      totalPages: Math.ceil(total / safeLimit),
      totalReports: total,
      reports
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 2. GET SINGLE REPORT */
export const getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId)
      .populate("userId", "name email")
      .populate("reviewedBy", "name role");

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// export const getReportById = async (req, res) => {
//   try {
//     const report = await Report.findById(req.params.reportId)
//       .populate("userId", "name email trustScore")
//       .populate("reviewedBy", "name role");

//     if (!report) {
//       return res.status(404).json({ message: "Report not found" });
//     }

//     res.json(report);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };


/* 3. UPDATE REPORT STATUS */
export const updateReportStatus = async (req, res) => {
  try {
    const { status, comment } = req.body;

    if (!["accepted", "rejected", "more_info"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const report = await Report.findById(req.params.reportId);

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    report.status = status;
    report.authorityComment = comment;
    report.reviewedBy = req.user._id;
    report.reviewedAt = new Date();

    await report.save();

    res.json({
      message: "Report status updated",
      status: report.status
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* 4. REPORT HISTORY / AUDIT */
export const getReportHistory = async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId)
      .select("status authorityComment reviewedBy reviewedAt");

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.json({
      status: report.status,
      authorityComment: report.authorityComment,
      reviewedBy: report.reviewedBy,
      reviewedAt: report.reviewedAt
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



/* VIEW CITIZEN TRUST SCORE */
export const getUserTrustScore = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select("name email trustScore");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



const getPriorityLabel = (trustScore) => {
  if (trustScore >= 5) return "High";
  if (trustScore >= 2) return "Medium";
  return "Low";
};



/* GET PRIORITIZED REPORTS */

export const getPriorityReports = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      sort,
      includePriorityLabel
    } = req.query;

    const safeLimit = Math.min(Number(limit), 50);
    const skip = (Number(page) - 1) * safeLimit;

    /* FILTER */
    const matchStage = {};
    if (status) {
      matchStage.status = status;
    }

    /* SORT LOGIC */
    let sortStage;
    if (sort === "time") {
      sortStage = { createdAt: -1 };
    } else {
      // DEFAULT: trustScore DESC → createdAt DESC
      sortStage = {
        "user.trustScore": -1,
        createdAt: -1
      };
    }

    /* AGGREGATION */
    const pipeline = [
      { $match: matchStage },

      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },

      { $sort: sortStage },
      { $skip: skip },
      { $limit: safeLimit },

      {
        $project: {
          description: 1,
          status: 1,
          createdAt: 1,
          mediaURL: 1,
          location: 1,
          "user.name": 1,
          "user.trustScore": 1
        }
      }
    ];

    let reports = await Report.aggregate(pipeline);

    /* PRIORITY LABEL (OPTIONAL) */
    if (includePriorityLabel === "true") {
      reports = reports.map((report) => {
        let priority = "Low";

        if (report.user.trustScore >= 5) priority = "High";
        else if (report.user.trustScore >= 2) priority = "Medium";

        return {
          ...report,
          priority
        };
      });
    }

    res.json({
      page: Number(page),
      limit: safeLimit,
      reports
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};