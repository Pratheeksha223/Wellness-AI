
import express from "express";
import {
  getDailyWellnessScore
} from "../controllers/wellnessController.js";

const router = express.Router();

router.get("/daily", getDailyWellnessScore);

export default router;
