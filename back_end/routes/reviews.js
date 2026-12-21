
const express = require("express");
const router = express.Router();

const Review = require("../models/Review");
const Booking = require("../models/Booking");
const verifyToken = require("../middleware/verifyToken");

// POST /api/reviews - Submit review
router.post("/", verifyToken, async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating || !comment?.trim()) {
      return res.status(400).json({
        message: "Booking, rating and comment are required",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5",
      });
    }

    if (comment.trim().length > 1000) {
      return res.status(400).json({
        message: "Review cannot exceed 1000 characters",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      userId: req.user.id,
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    if (booking.status !== "Checked-Out") {
      return res.status(400).json({
        message: "You can review only after checkout",
      });
    }

    const existingReview = await Review.findOne({ bookingId });

    if (existingReview) {
      return res.status(409).json({
        message: "You have already reviewed this booking",
      });
    }

    const review = await Review.create({
      userId: req.user.id,
      bookingId,
      roomId: booking.roomId,
      rating: numericRating,
      comment: comment.trim(),
    });

    res.status(201).json({
      message: "Review submitted successfully",
      review,
    });
  } catch (err) {
    console.error("Review submission error:", err);

    if (err.code === 11000) {
      return res.status(409).json({
        message: "You have already reviewed this booking",
      });
    }

    res.status(500).json({
      message: "Unable to submit review",
    });
  }
});

// GET /api/reviews/my - Get customer's reviews
router.get("/my", verifyToken, async (req, res) => {
  try {
    const reviews = await Review.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    console.error("Fetch my reviews error:", err);

    res.status(500).json({
      message: "Unable to fetch your reviews",
    });
  }
});

// GET /api/reviews/room/:roomId - Get room reviews
router.get("/room/:roomId", async (req, res) => {
  try {
    const reviews = await Review.find({
      roomId: req.params.roomId,
    })
      .populate("userId", "name")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    console.error("Fetch room reviews error:", err);

    res.status(500).json({
      message: "Unable to fetch reviews",
    });
  }
});

module.exports = router;
