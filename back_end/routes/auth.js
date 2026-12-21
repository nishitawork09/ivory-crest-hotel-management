
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const verifyToken = require("../middleware/verifyToken");
const { sendPasswordResetOTP } = require("../utils/mailer");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "hotel_secret_key";

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// ================= SIGNUP =================

router.post("/signup", async (req, res) => {
  try {
    let { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    email = email.trim().toLowerCase();

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        msg: "Password must be strong",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({ msg: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 8);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
    });

    res.status(201).json({
      msg: "Signup successful",
      userId: newUser._id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Something went wrong" });
  }
});

// ================= LOGIN =================

router.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    email = email.trim().toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      msg: "Login successful",
      token,
      role: user.role,
      userId: user._id,
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Something went wrong" });
  }
});

// ================= FORGOT PASSWORD =================

router.post("/forgot-password", async (req, res) => {
  try {
    let { email } = req.body;

    if (!email) {
      return res.status(400).json({ msg: "Email is required" });
    }

    email = email.trim().toLowerCase();

    const user = await User.findOne({ email });

    // Same response whether email exists or not
    if (!user) {
      return res.status(200).json({
        msg: "If this email is registered, an OTP will be sent.",
      });
    }

    // Generate secure 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Store hashed OTP, not plain OTP
    user.resetOTP = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    // OTP expires after 5 minutes
    user.resetOTPExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await user.save();

    try {
      await sendPasswordResetOTP(email, otp);
    } catch (mailError) {
      user.resetOTP = null;
      user.resetOTPExpiry = null;
      await user.save();

      console.error("OTP email error:", mailError);

      return res.status(500).json({
        msg: "Unable to send OTP. Please try again later.",
      });
    }

    res.status(200).json({
      msg: "If this email is registered, an OTP will be sent.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Something went wrong" });
  }
});

// ================= VERIFY OTP =================

router.post("/verify-otp", async (req, res) => {
  try {
    let { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        msg: "Email and OTP are required",
      });
    }

    email = email.trim().toLowerCase();
    otp = String(otp).trim();

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ msg: "Invalid or expired OTP" });
    }

    const user = await User.findOne({ email });

    if (
      !user ||
      !user.resetOTP ||
      !user.resetOTPExpiry ||
      user.resetOTPExpiry.getTime() < Date.now()
    ) {
      return res.status(400).json({ msg: "Invalid or expired OTP" });
    }

    const submittedHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    const savedHash = user.resetOTP;

    const isValid =
      /^[a-f0-9]{64}$/.test(savedHash) &&
      crypto.timingSafeEqual(
        Buffer.from(savedHash, "hex"),
        Buffer.from(submittedHash, "hex")
      );

    if (!isValid) {
      return res.status(400).json({ msg: "Invalid or expired OTP" });
    }

    // Clear OTP so it cannot be reused
    user.resetOTP = null;
    user.resetOTPExpiry = null;

    await user.save();

    // Issue short-lived password reset token
    const resetToken = jwt.sign(
      {
        id: user._id,
        purpose: "password-reset",
      },
      JWT_SECRET,
      { expiresIn: "10m" }
    );

    res.status(200).json({
      msg: "OTP verified successfully",
      resetToken,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Something went wrong" });
  }
});

// ================= RESET PASSWORD =================

router.post("/reset-password", async (req, res) => {
  try {
    const { resetToken, newPassword, confirmPassword } = req.body;

    if (!resetToken || !newPassword || !confirmPassword) {
      return res.status(400).json({
        msg: "All fields are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        msg: "Passwords do not match",
      });
    }

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        msg: "Password must contain uppercase, lowercase, number and special character, with at least 8 characters.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(resetToken, JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        msg: "Reset session expired. Please verify OTP again.",
      });
    }

    if (decoded.purpose !== "password-reset") {
      return res.status(401).json({
        msg: "Invalid reset token",
      });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    user.password = await bcrypt.hash(newPassword, 8);

    await user.save();

    res.status(200).json({
      msg: "Password reset successful. Please login with your new password.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Something went wrong" });
  }
});

// ================= UPDATE PROFILE =================

router.put("/update-profile", verifyToken, async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Incorrect password",
      });
    }

    if (email !== user.email) {
      const exists = await User.findOne({ email });

      if (exists) {
        return res.status(400).json({
          message: "Email already in use",
        });
      }
    }

    user.name = name;
    user.email = email;

    await user.save();

    res.json({
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
