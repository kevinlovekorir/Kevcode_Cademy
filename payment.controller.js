const prisma = require("../config/db");
const { createCheckoutSession, constructWebhookEvent } = require("../services/stripe.service");
const { initiateStkPush } = require("../services/mpesa.service");

// -------- Stripe --------

async function stripeCheckout(req, res, next) {
  try {
    const { courseId } = req.body;
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return res.status(404).json({ error: "Course not found" });

    const session = await createCheckoutSession({ course, user: req.user });

    await prisma.payment.create({
      data: {
        userId: req.user.id,
        amount: course.price,
        currency: course.currency,
        provider: "STRIPE",
        providerRef: session.id,
        status: "PENDING",
        relatedCourseId: course.id,
      },
    });

    res.json({ checkoutUrl: session.url });
  } catch (err) {
    next(err);
  }
}

// Stripe requires the RAW request body for signature verification —
// this route must be mounted with express.raw(), see routes/payment.routes.js
async function stripeWebhook(req, res) {
  let event;
  try {
    event = constructWebhookEvent(req.body, req.headers["stripe-signature"]);
  } catch (err) {
    return res.status(400).send(`Webhook signature verification failed: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const { userId, courseId } = session.metadata;

    await prisma.payment.updateMany({
      where: { providerRef: session.id },
      data: { status: "SUCCEEDED" },
    });

    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: {},
      create: { userId, courseId },
    });
  }

  res.json({ received: true });
}

// -------- M-Pesa --------

async function mpesaStkPush(req, res, next) {
  try {
    const { courseId, phone } = req.body; // phone format: 2547XXXXXXXX
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return res.status(404).json({ error: "Course not found" });

    const result = await initiateStkPush({
      phone,
      amount: course.price,
      accountReference: course.slug,
      description: `KEVCODE_CADEMY - ${course.title}`,
    });

    await prisma.payment.create({
      data: {
        userId: req.user.id,
        amount: course.price,
        currency: "KES",
        provider: "MPESA",
        providerRef: result.CheckoutRequestID,
        status: "PENDING",
        relatedCourseId: course.id,
      },
    });

    res.json({ message: "STK push sent. Enter your M-Pesa PIN on your phone to complete payment.", checkoutRequestId: result.CheckoutRequestID });
  } catch (err) {
    next(err);
  }
}

// Safaricom calls this asynchronously once the customer confirms or cancels the prompt
async function mpesaCallback(req, res) {
  try {
    const callback = req.body?.Body?.stkCallback;
    if (!callback) return res.status(400).json({ error: "Malformed callback" });

    const payment = await prisma.payment.findFirst({ where: { providerRef: callback.CheckoutRequestID } });
    if (!payment) return res.status(200).json({ received: true }); // ack anyway, nothing to match

    if (callback.ResultCode === 0) {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: "SUCCEEDED" } });
      await prisma.enrollment.upsert({
        where: { userId_courseId: { userId: payment.userId, courseId: payment.relatedCourseId } },
        update: {},
        create: { userId: payment.userId, courseId: payment.relatedCourseId },
      });
    } else {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
    }

    res.status(200).json({ received: true });
  } catch (err) {
    console.error(err);
    res.status(200).json({ received: true }); // Safaricom retries on non-200, so ack regardless
  }
}

module.exports = { stripeCheckout, stripeWebhook, mpesaStkPush, mpesaCallback };
