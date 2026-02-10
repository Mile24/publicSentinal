import Report from "../models/Report.js";

export const createReport = async (req, res) => {
  try {
    const { description, lat, lng } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Media file required" });
    }

    const report = await Report.create({
      userId: req.user._id,
      mediaURL: `/uploads/${req.file.filename}`,
      description,
      location: {
        lat,
        lng
      }
    });

    res.status(201).json({
      message: "Report submitted successfully",
      report
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyReports = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reports = await Report.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments({ userId: req.user._id });

    res.status(200).json({
      page,
      totalPages: Math.ceil(total / limit),
      totalReports: total,
      reports
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
