
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  getAllReports,
  getReportById,
  updateReportStatus,getUserTrustScore,
  getReportHistory,getPriorityReports
  
} from "../controllers/authorityController.js";

const router = express.Router();

/* AUTHORITY ONLY */
router.use(authMiddleware, roleMiddleware("admin", "authority"));

router.get("/reports", getAllReports);
router.get("/reports/:reportId", getReportById);
router.put("/reports/:reportId/status", updateReportStatus);
router.get("/reports/:reportId/history", getReportHistory);
router.get("/users/:userId/trust-score", getUserTrustScore);


/* PRIORITY REPORT LIST */
router.get("/reports/priority", getPriorityReports);

export default router;
