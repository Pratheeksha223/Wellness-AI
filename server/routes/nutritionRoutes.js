
import express from "express";
import Nutrition from "../models/Nutrition.js";

const router = express.Router();

// GET DAILY NUTRITION
router.get("/", async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        message: "Date is required"
      });
    }

    let record = await Nutrition.findOne({
      userId: req.userId,
      date
    });

    if (!record) {
      record = await Nutrition.create({
        userId: req.userId,
        date,
        foods: []
      });
    }

    res.json(record);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// ADD FOOD
router.post("/", async (req, res) => {
  try {
    const {
      date,
      foodName,
      mealType,
      calories,
      protein,
      carbohydrates,
      fats
    } = req.body;

    if (!date || !foodName || !mealType) {
      return res.status(400).json({
        message: "Date, food name and meal type are required"
      });
    }

    let record = await Nutrition.findOne({
      userId: req.userId,
      date
    });

    if (!record) {
      record = await Nutrition.create({
        userId: req.userId,
        date,
        foods: []
      });
    }

    record.foods.push({
      foodName,
      mealType,
      calories,
      protein,
      carbohydrates,
      fats
    });

    await record.save();

    res.status(201).json({
      message: "Food added successfully",
      nutrition: record
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// DELETE FOOD ENTRY
router.delete("/:foodId", async (req, res) => {
  try {
    const record = await Nutrition.findOne({
      userId: req.userId,
      date: req.query.date
    });

    if (!record) {
      return res.status(404).json({
        message: "Nutrition record not found"
      });
    }

    const food = record.foods.id(req.params.foodId);

    if (!food) {
      return res.status(404).json({
        message: "Food entry not found"
      });
    }

    food.deleteOne();

    await record.save();

    res.json({
      message: "Food removed successfully",
      nutrition: record
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// CALCULATE DAILY TOTALS
router.get("/summary", async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        message: "Date is required"
      });
    }

    const record = await Nutrition.findOne({
      userId: req.userId,
      date
    });

    const foods = record?.foods || [];

    const totals = foods.reduce(
      (total, food) => {
        total.calories += food.calories;
        total.protein += food.protein;
        total.carbohydrates += food.carbohydrates;
        total.fats += food.fats;

        return total;
      },
      {
        calories: 0,
        protein: 0,
        carbohydrates: 0,
        fats: 0
      }
    );

    res.json({
      date,
      totalFoods: foods.length,
      totals
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

export default router;
