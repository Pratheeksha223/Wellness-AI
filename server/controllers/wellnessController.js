
import Hydration from "../models/Hydration.js";
import Workout from "../models/Workout.js";
import Nutrition from "../models/Nutrition.js";
import Sleep from "../models/Sleep.js";

export const getDailyWellnessScore = async (req, res) => {
  try {
    const date =
      req.query.date || new Date().toISOString().slice(0, 10);

    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Please log in first."
      });
    }

    const [hydration, sleep, nutrition, workouts] =
      await Promise.all([
        Hydration.findOne({ userId, date }),
        Sleep.findOne({ userId, date }),
        Nutrition.findOne({ userId, date }),
        Workout.find({ userId, scheduledDate: date })
      ]);

    // Hydration: maximum 25 points
    const hydrationScore = Math.min(
      ((hydration?.glasses || 0) / 8) * 25,
      25
    );

    // Sleep: maximum 25 points
    const sleepScore = Math.min(
      ((sleep?.duration || 0) / 8) * 25,
      25
    );

    // Workout: 25 points if at least one workout is completed
    const completedWorkout = workouts.some(
      (workout) => workout.status === "completed"
    );

    const workoutScore = completedWorkout ? 25 : 0;

    // Nutrition: 25 points if at least one food entry exists
    const nutritionScore =
      nutrition?.foods?.length > 0 ? 25 : 0;

    const totalScore = Math.round(
      hydrationScore +
      sleepScore +
      workoutScore +
      nutritionScore
    );

    return res.status(200).json({
      date,
      score: totalScore,
      breakdown: {
        hydration: Math.round(hydrationScore),
        sleep: Math.round(sleepScore),
        workouts: workoutScore,
        nutrition: nutritionScore
      },
      message: "Daily activity score calculated successfully"
    });

  } catch (error) {
    console.error("Wellness score error:", error);

    return res.status(500).json({
      message: "Unable to calculate wellness score",
      error: error.message
    });
  }
};
