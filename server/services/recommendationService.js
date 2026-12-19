
const generateRecommendations = ({
  hydration,
  sleep,
  workouts,
  nutrition
}) => {
  const recommendations = [];

  // Hydration recommendation
  const glasses = hydration?.glasses || 0;

  if (glasses < 4) {
    recommendations.push({
      category: "Hydration",
      title: "Improve your hydration habits",
      message: "Try drinking water regularly throughout your day.",
      priority: "High"
    });
  } else if (glasses < 8) {
    recommendations.push({
      category: "Hydration",
      title: "Keep up your hydration",
      message: "Continue tracking your water intake throughout the day.",
      priority: "Medium"
    });
  } else {
    recommendations.push({
      category: "Hydration",
      title: "Great tracking progress!",
      message: "You have reached your daily water tracking target.",
      priority: "Low"
    });
  }

  // Sleep recommendation
  const sleepHours = sleep?.duration || 0;

  if (sleepHours > 0 && sleepHours < 7) {
    recommendations.push({
      category: "Sleep",
      title: "Pay attention to your sleep",
      message: "Consider a consistent bedtime and allow enough time for rest.",
      priority: "High"
    });
  } else if (sleepHours === 0) {
    recommendations.push({
      category: "Sleep",
      title: "Track your sleep",
      message: "Record your sleep duration to understand your sleep habits.",
      priority: "Medium"
    });
  } else {
    recommendations.push({
      category: "Sleep",
      title: "Keep tracking your sleep",
      message: "Continue maintaining a consistent sleep routine.",
      priority: "Low"
    });
  }

  // Workout recommendation
  const completed = workouts.filter(
    (workout) => workout.status === "completed"
  ).length;

  if (completed === 0) {
    recommendations.push({
      category: "Fitness",
      title: "Add some movement",
      message: "Consider a walk or a suitable light workout today.",
      priority: "Medium"
    });
  } else {
    recommendations.push({
      category: "Fitness",
      title: "Well done!",
      message: "You have completed a planned workout. Keep tracking your activity.",
      priority: "Low"
    });
  }

  // Nutrition recommendation
  const foodCount = nutrition?.foods?.length || 0;

  if (foodCount === 0) {
    recommendations.push({
      category: "Nutrition",
      title: "Start tracking your meals",
      message: "Record your meals to better understand your eating habits.",
      priority: "Medium"
    });
  } else {
    recommendations.push({
      category: "Nutrition",
      title: "Keep a food diary",
      message: "Continue recording your meals and their nutritional details.",
      priority: "Low"
    });
  }

  return recommendations;
};

export default generateRecommendations;
