const { z } = require("zod");
const prisma = require("../config/db");
const { hashPassword, comparePassword, generateOtp } = require("../utils/password");
const { signToken } = require("../utils/jwt");

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

async function register(req, res, next) {
  try {
    const { name, email, password } = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: "An account with this email already exists" });

    const passwordHash = await hashPassword(password);
    const otpCode = generateOtp();

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        otpCode,
        otpExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    // TODO: send otpCode via an email provider (e.g. Resend, SES). Logged here for dev.
    console.log(`[dev] OTP for ${email}: ${otpCode}`);

    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, emailVerified: user.emailVerified },
      message: "Account created. Check your email for a verification code.",
    });
  } catch (err) {
    if (err.name === "ZodError") return res.status(400).json({ error: err.errors[0].message });
    next(err);
  }
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

async function login(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: "Invalid email or password" });

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid email or password" });

    const token = signToken(user);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, emailVerified: user.emailVerified },
    });
  } catch (err) {
    if (err.name === "ZodError") return res.status(400).json({ error: err.errors[0].message });
    next(err);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.emailVerified) return res.json({ message: "Already verified" });
    if (!user.otpCode || user.otpCode !== otp) return res.status(400).json({ error: "Invalid code" });
    if (user.otpExpiresAt && user.otpExpiresAt < new Date()) return res.status(400).json({ error: "Code expired" });

    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true, otpCode: null, otpExpiresAt: null },
    });

    res.json({ message: "Email verified" });
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  const { id, name, email, role, emailVerified, createdAt } = req.user;
  res.json({ user: { id, name, email, role, emailVerified, createdAt } });
}

module.exports = { register, login, verifyOtp, me };
