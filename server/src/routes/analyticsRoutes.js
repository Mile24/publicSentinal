import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  getDashboardSummary,
  getReportsByCategory,
  getTrends,
  getHeatmapData
} from "../controllers/analyticsController.js";

const router = express.Router();

/* AUTHORITY / ADMIN ONLY */
router.use(authMiddleware, roleMiddleware("authority", "admin"));

router.get("/summary", getDashboardSummary);
router.get("/reports-by-category", getReportsByCategory);
router.get("/trends", getTrends);
router.get("/heatmap", getHeatmapData);

export default router;
