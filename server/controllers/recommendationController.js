
import Hydration from "../models/Hydration.js";
import Workout from "../models/Workout.js";
import Nutrition from "../models/Nutrition.js";
import Sleep from "../models/Sleep.js";

export const getDailyRecommendations = async (req, res) => {
  try {
    const userId = req.userId;
    const date =
      req.query.date || new Date().toISOString().slice(0, 10);

    const [hydration, workouts, nutrition, sleep] = await Promise.all([
      Hydration.findOne({ userId, date }),
      Workout.find({ userId, scheduledDate: date }),
      Nutrition.findOne({ userId, date }),
      Sleep.findOne({ userId, date })
    ]);

    const glasses = hydration?.glasses || 0;
    const completedWorkouts = workouts.filter(
      (workout) => workout.status === "completed"
    ).length;
    const foodEntries = nutrition?.foods || [];
    const sleepDuration = sleep?.duration || 0;
    const sleepQuality = sleep?.quality || "Not recorded";

    const recommendations = [];

    // Hydration recommendations
    if (glasses === 0) {
      recommendations.push({
        category: "Hydration",
        icon: "💧",
        title: "Start your hydration tracking",
        message: "You have not logged any water today. Start recording your water intake.",
        priority: "High"
      });
    } else if (glasses < 8) {
      recommendations.push({
        category: "Hydration",
        icon: "💧",
        title: "Keep tracking your water",
        message: `You have logged ${glasses} of 8 glasses in your tracker. Continue recording your intake.`,
        priority: "Medium"
      });
    } else {
      recommendations.push({
        category: "Hydration",
        icon: "💧",
        title: "Hydration target recorded",
        message: "You have reached the 8-glass tracking target you configured.",
        priority: "Low"
      });
    }

    // Workout recommendations
    if (workouts.length === 0) {
      recommendations.push({
        category: "Fitness",
        icon: "🏃",
        title: "Plan some movement",
        message: "Add a suitable activity, such as walking, stretching or yoga, to your workout planner.",
        priority: "Medium"
      });
    } else if (completedWorkouts === 0) {
      recommendations.push({
        category: "Fitness",
        icon: "🏃",
        title: "Your workout is planned",
        message: "You have a workout in your plan. Mark it completed when you finish it.",
        priority: "Medium"
      });
    } else {
      recommendations.push({
        category: "Fitness",
        icon: "🏃",
        title: "Great activity tracking",
        message: `You have recorded ${completedWorkouts} completed workout(s) today. Keep building a consistent routine.`,
        priority: "Low"
      });
    }

    // Nutrition recommendations
    if (foodEntries.length === 0) {
      recommendations.push({
        category: "Nutrition",
        icon: "🥗",
        title: "Start your food journal",
        message: "Record your meals to build a clearer picture of your daily food habits.",
        priority: "Medium"
      });
    } else {
      recommendations.push({
        category: "Nutrition",
        icon: "🥗",
        title: "Food entries recorded",
        message: `You have logged ${foodEntries.length} food item(s). Keep recording meals consistently.`,
        priority: "Low"
      });
    }

    // Sleep recommendations
    if (!sleep) {
      recommendations.push({
        category: "Sleep",
        icon: "😴",
        title: "Record your sleep",
        message: "Add your bedtime, wake-up time and sleep quality to track your sleep routine.",
        priority: "Medium"
      });
    } else if (sleepDuration < 7) {
      recommendations.push({
        category: "Sleep",
        icon: "😴",
        title: "Review your sleep routine",
        message: `You recorded ${sleepDuration} hours of sleep. Consider whether a more consistent sleep schedule could help you.`,
        priority: "Medium"
      });
    } else {
      recommendations.push({
        category: "Sleep",
        icon: "😴",
        title: "Sleep record saved",
        message: `You recorded ${sleepDuration} hours of sleep with ${sleepQuality.toLowerCase()} quality.`,
        priority: "Low"
      });
    }

    res.status(200).json({
      date,
      recommendations,
      source: "Rule-based recommendation engine"
    });
  } catch (error) {
    console.error("Recommendation error:", error);
    res.status(500).json({
      message: "Unable to generate recommendations",
      error: error.message
    });
  }
};
