 
import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import authorityRoutes from "./routes/authorityRoutes.js";
import trustRoutes from "./routes/trustRoutes.js";
import rewardRoutes from "./routes/rewardRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend running successfully 🚀");
});
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/authority", authorityRoutes);
app.use("/api/trust", trustRoutes);


app.use("/api/analytics", analyticsRoutes);
app.use("/api/rewards", rewardRoutes);
export default app;
