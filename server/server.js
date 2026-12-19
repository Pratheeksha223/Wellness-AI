
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import authMiddleware from "./middleware/authMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import hydrationRoutes from "./routes/hydrationRoutes.js";
import workoutRoutes from "./routes/workoutRoutes.js";
import nutritionRoutes from "./routes/nutritionRoutes.js";
import sleepRoutes from "./routes/sleepRoutes.js";
import wellnessRoutes from "./routes/wellnessRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";

const app = express();

// 1. Middleware MUST come before routes
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// 2. Public API health check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "WellnessAI API is running!",
    database:
      mongoose.connection.readyState === 1  ? "Connected"  : "Disconnected"
  });
});

// 3. Public authentication routes
app.use("/api/auth", authRoutes);
// 4. Protected routes
app.use("/api/hydration", authMiddleware, hydrationRoutes);
app.use("/api/workouts", authMiddleware, workoutRoutes);
app.use("/api/nutrition", authMiddleware, nutritionRoutes);
app.use("/api/sleep", authMiddleware, sleepRoutes);
app.use("/api/wellness", authMiddleware, wellnessRoutes);
app.use("/api/recommendations", authMiddleware, recommendationRoutes);

// 5. Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`WellnessAI server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
