
import express from "express";
import Workout from "../models/Workout.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get logged-in user's workouts
router.get("/", authMiddleware, async (req, res) => {
  try {
    const workouts = await Workout.find({
      userId: req.userId
    }).sort({ createdAt: -1 });

    res.status(200).json({ workouts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a workout
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      duration,
      scheduledDate,
      exercises
    } = req.body;

    if (!title || !duration || Number(duration) <= 0) {
      return res.status(400).json({
        message: "A valid workout title and duration are required."
      });
    }

    const workout = await Workout.create({
      userId: req.userId,
      title,
      description: description || "",
      category: category || "General",
      duration: Number(duration),
      scheduledDate:
        scheduledDate || new Date().toISOString().slice(0, 10),
      exercises: Array.isArray(exercises) ? exercises : [],
      status: "planned"
    });

    res.status(201).json({ workout });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark a workout as completed
router.put("/:id/complete", authMiddleware, async (req, res) => {
  try {
    const workout = await Workout.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId
      },
      { $set: { status: "completed" } },
      { new: true, runValidators: true }
    );

    if (!workout) {
      return res.status(404).json({
        message: "Workout not found."
      });
    }

    res.status(200).json({ workout });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a workout
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!workout) {
      return res.status(404).json({
        message: "Workout not found."
      });
    }

    res.status(200).json({
      message: "Workout deleted successfully."
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
