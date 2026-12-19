
import mongoose from "mongoose";

const sleepSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    date: {
      type: String,
      required: true
    },

    bedtime: {
      type: String,
      required: true
    },

    wakeupTime: {
      type: String,
      required: true
    },

    duration: {
      type: Number,
      required: true,
      min: 0
    },

    quality: {
      type: String,
      enum: ["Poor", "Fair", "Good", "Excellent"],
      default: "Good"
    },

    notes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

sleepSchema.index(
  { userId: 1, date: 1 },
  { unique: true }
);

const Sleep = mongoose.model("Sleep", sleepSchema);

export default Sleep;
