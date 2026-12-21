const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Wishlist = require("../models/Wishlist");
const Room = require("../models/Room");
const verifyToken = require("../middleware/verifyToken");

// GET /api/wishlist - current user's saved rooms
router.get("/", verifyToken, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user.id }).populate("roomIds");
    res.json(wishlist?.roomIds || []);
  } catch (error) {
    console.error("Wishlist fetch error:", error);
    res.status(500).json({ message: "Unable to load wishlist" });
  }
});

// POST /api/wishlist/:roomId - add a room
router.post("/:roomId", verifyToken, async (req, res) => {
  try {
    const { roomId } = req.params;
    if (!mongoose.isValidObjectId(roomId)) return res.status(400).json({ message: "Invalid room ID" });
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: "Room not found" });
    const wishlist = await Wishlist.findOneAndUpdate(
      { userId: req.user.id },
      { $addToSet: { roomIds: room._id } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).populate("roomIds");
    res.status(200).json({ message: "Room added to wishlist", rooms: wishlist.roomIds });
  } catch (error) {
    console.error("Wishlist add error:", error);
    res.status(500).json({ message: "Unable to update wishlist" });
  }
});

// DELETE /api/wishlist/:roomId - remove a room
router.delete("/:roomId", verifyToken, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.roomId)) return res.status(400).json({ message: "Invalid room ID" });
    const wishlist = await Wishlist.findOneAndUpdate(
      { userId: req.user.id },
      { $pull: { roomIds: req.params.roomId } },
      { new: true }
    ).populate("roomIds");
    res.json({ message: "Room removed from wishlist", rooms: wishlist?.roomIds || [] });
  } catch (error) {
    console.error("Wishlist remove error:", error);
    res.status(500).json({ message: "Unable to remove room" });
  }
});

module.exports = router;
