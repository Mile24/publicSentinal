import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { updateTrustScore } from "../controllers/trustController.js";

const router = express.Router();

/* AUTHORITY ONLY */
router.post(
  "/update",
  authMiddleware,
  roleMiddleware("admin", "authority"),
  updateTrustScore
);
router.post("/update", updateTrustScore);

export default router;
