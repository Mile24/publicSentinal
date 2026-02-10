import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  assignBadge,
  getMyBadges,
  getUserBadges,
  getLeaderboard,
  getMyStats,
  getUserStats
} from "../controllers/rewardController.js";

const router = express.Router();

/* BADGES */
router.post(
  "/badges/assign",
  authMiddleware,
  roleMiddleware("admin", "authority"),
  assignBadge
);

router.get(
  "/me/badges",
  authMiddleware,
  roleMiddleware("citizen"),
  getMyBadges
);

router.get(
  "/users/:userId/badges",
  authMiddleware,
  roleMiddleware("admin", "authority"),
  getUserBadges
);

/* LEADERBOARD */
router.get("/leaderboard", authMiddleware, getLeaderboard);

/* STATS */
router.get(
  "/me/stats",
  authMiddleware,
  roleMiddleware("citizen"),
  getMyStats
);

router.get(
  "/users/:userId/stats",
  authMiddleware,
  roleMiddleware("admin", "authority"),
  getUserStats
);

export default router;
