const express = require("express");
const rateLimit = require("express-rate-limit");
const { register, login, verifyOtp, me } = require("../controllers/auth.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Slow down brute-force attempts on login specifically
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.post("/verify-otp", verifyOtp);
router.get("/me", requireAuth, me);

module.exports = router;
