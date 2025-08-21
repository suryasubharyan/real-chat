import express from "express";
import User from "../models/User.js";

const router = express.Router();

// GET /api/users/search?q=<query>
router.get("/search", async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);

  try {
    const users = await User.find({
      $or: [
        { email: { $regex: q, $options: "i" } },
        { phone: { $regex: q, $options: "i" } }
      ]
    }).limit(20).select("_id username email phone");
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json([]);
  }
});

export default router;
