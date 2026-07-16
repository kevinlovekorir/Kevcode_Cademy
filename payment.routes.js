const express = require("express");
const { stripeCheckout, stripeWebhook, mpesaStkPush, mpesaCallback } = require("../controllers/payment.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// IMPORTANT: the Stripe webhook must receive the raw body for signature
// verification, so express.raw() is applied per-route (not globally) in index.js
router.post("/stripe/checkout", requireAuth, stripeCheckout);
router.post("/stripe/webhook", stripeWebhook);

router.post("/mpesa/stk-push", requireAuth, mpesaStkPush);
router.post("/mpesa/callback", mpesaCallback); // called by Safaricom, not the client

module.exports = router;
