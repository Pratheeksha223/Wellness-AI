
import Workout from "../models/Workout.js";

// Add a new workout
export const createWorkout = async (req, res) => {
  try {
    const { title, description, category, duration, scheduledDate } = req.body;

    if (!title || !duration) {
      return res.status(400).json({
        message: "Workout title and duration are required."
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
      status: "planned"
    });

    return res.status(201).json({
      message: "Workout added successfully.",
      workout
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to add workout.",
      error: error.message
    });
  }
};

// Get all workouts for the logged-in user
export const getWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.find({
      userId: req.userId
    }).sort({ createdAt: -1 });

    return res.status(200).json({ workouts });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch workouts.",
      error: error.message
    });
  }
};

// Mark a workout as completed
export const completeWorkout = async (req, res) => {
  try {
    const workout = await Workout.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId
      },
      { status: "completed" },
      { new: true, runValidators: true }
    );

    if (!workout) {
      return res.status(404).json({
        message: "Workout not found."
      });
    }

    return res.status(200).json({
      message: "Workout marked as completed.",
      workout
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update workout.",
      error: error.message
    });
  }
};

// Delete a workout
export const deleteWorkout = async (req, res) => {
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

    return res.status(200).json({
      message: "Workout deleted successfully."
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to delete workout.",
      error: error.message
    });
  }
};
