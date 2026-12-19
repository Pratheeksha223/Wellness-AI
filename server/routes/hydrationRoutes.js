
import express from "express";
import Hydration from "../models/Hydration.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get today's hydration record

router.get("/", authMiddleware, async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);

    let hydration = await Hydration.findOne({
      userId: req.userId,
      date
    });

    if (!hydration) {
      hydration = {
        userId: req.userId,
        date,
        glasses: 0
      };
    }

    res.status(200).json(hydration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Add one glass
router.post("/", async (req, res) => {
  try {
    const date = req.body.date || new Date().toISOString().slice(0, 10);

    let hydration = await Hydration.findOne({
      userId: req.userId,
      date
    });

    if (!hydration) {
      hydration = await Hydration.create({
        userId: req.userId,
        date,
        glasses: 1
      });
    } else if (hydration.glasses < 8) {
      hydration.glasses += 1;
      await hydration.save();
    }

    res.status(200).json({
      date,
      glasses: hydration.glasses
    });
  } catch (error) {
    console.error("Add hydration error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Reset today's hydration
router.put("/reset", async (req, res) => {
  try {
    const date = req.body.date || new Date().toISOString().slice(0, 10);

    const hydration = await Hydration.findOneAndUpdate(
      { userId: req.userId, date },
      { $set: { glasses: 0 } },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(200).json({
      date,
      glasses: hydration.glasses
    });
  } catch (error) {
    console.error("Reset hydration error:", error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
