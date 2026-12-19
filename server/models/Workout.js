
import mongoose from "mongoose";

const workoutSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    category: {
      type: String,
      enum: ["General", "Cardio", "Strength", "Yoga", "Flexibility"],
      default: "General"
    },
    exercises: [
      {
        name: String,
        sets: Number,
        reps: Number,
        duration: Number
      }
    ],
    duration: {
      type: Number,
      required: true,
      min: 1
    },
    scheduledDate: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ["planned", "completed"],
      default: "planned"
    }
  },
  { timestamps: true }
);

workoutSchema.index({ userId: 1, scheduledDate: 1 });

const Workout = mongoose.model("Workout", workoutSchema);

export default Workout;
