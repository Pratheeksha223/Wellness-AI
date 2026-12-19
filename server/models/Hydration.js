
import mongoose from "mongoose";

const hydrationSchema = new mongoose.Schema(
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
    glasses: {
      type: Number,
      default: 0,
      min: 0,
      max: 8
    }
  },
  { timestamps: true }
);

// Each user gets one hydration record per date.
hydrationSchema.index(
  { userId: 1, date: 1 },
  { unique: true }
);

const Hydration = mongoose.model("Hydration", hydrationSchema);

export default Hydration;
