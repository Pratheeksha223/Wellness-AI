
import express from "express";
import { getDailyRecommendations } from "../controllers/recommendationController.js";

const router = express.Router();

// Get personalized daily recommendations
router.get("/daily", getDailyRecommendations);

export default router;
