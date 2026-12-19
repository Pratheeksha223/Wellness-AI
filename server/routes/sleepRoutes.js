
import express from "express";
import Sleep from "../models/Sleep.js";

const router = express.Router();

// ADD OR UPDATE SLEEP RECORD
router.post("/", async (req, res) => {
  try {
    const {
      date,
      bedtime,
      wakeupTime,
      duration,
      quality,
      notes
    } = req.body;

    if (
      !date ||
      !bedtime ||
      !wakeupTime ||
      duration === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required sleep details"
      });
    }

    if (!Number.isFinite(Number(duration)) || Number(duration) <= 0 || Number(duration) > 24) {
      return res.status(400).json({
        message: "Sleep duration must be greater than 0 and at most 24 hours"
      });
    }

    const record = await Sleep.findOneAndUpdate(
      {
        userId: req.userId,
        date
      },
      {
        $set: {
          bedtime,
          wakeupTime,
          duration: Number(duration),
          ...(quality !== undefined && { quality }),
          ...(notes !== undefined && { notes })
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.status(200).json({
      message: "Sleep record saved successfully",
      sleep: record
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// GET SLEEP HISTORY
router.get("/", async (req, res) => {
  try {
    const records = await Sleep.find({
      userId: req.userId
    }).sort({ date: -1 });

    res.json(records);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// GET ONE DAY'S SLEEP
router.get("/daily", async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        message: "Date is required"
      });
    }

    const record = await Sleep.findOne({
      userId: req.userId,
      date
    });

    res.json(record);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

export default router;
