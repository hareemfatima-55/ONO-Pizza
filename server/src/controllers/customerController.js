import crypto from "node:crypto";
import { promisify } from "node:util";
import Customer from "../models/Customer.js";
import { CUSTOMER_COOKIE, findCustomer } from "../middleware/auth.js";

const scrypt = promisify(crypto.scrypt);

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

// Passwords are stored only as a salted scrypt hash
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
}

async function passwordMatches(password, stored) {
  const [salt, hash] = stored.split(":");
  const candidate = await scrypt(password, salt, 64);
  return crypto.timingSafeEqual(candidate, Buffer.from(hash, "hex"));
}

// Accepts 0300-1234567, +92 300 1234567 ... and returns 03001234567
function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("0092")) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith("92") && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  }
  return /^03\d{9}$/.test(digits) ? digits : null;
}

// A new password must be at least 8 characters, with a letter, a number and a
// symbol. The sign-up form shows the same rules (client/src/lib/password.js).
function passwordProblem(password) {
  const strong =
    password.length >= 8 &&
    /\p{L}/u.test(password) &&
    /\d/.test(password) &&
    /[^\p{L}\d\s]/u.test(password);
  return strong
    ? null
    : "Your password needs at least 8 characters, with a letter, a number and a symbol (like ! or @).";
}

// Slows down password guessing: 10 wrong tries per number per 15 minutes
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map(); // phone -> { count, resetAt }

function recentFailures(phone) {
  const entry = failures.get(phone);
  if (entry && entry.resetAt < Date.now()) failures.delete(phone);
  return failures.get(phone);
}

const publicProfile = (customer) => ({
  _id: customer._id,
  name: customer.name,
  phone: customer.phone,
});

function startSession(res, customer, status = 200) {
  res.cookie(CUSTOMER_COOKIE, `customer:${customer._id}`, {
    ...cookieOptions(),
    signed: true,
    maxAge: 1000 * 60 * 60 * 24 * 30, // stay signed in for 30 days
  });
  res.status(status).json(publicProfile(customer));
}

export async function signup(req, res) {
  const name = String(req.body?.name || "").trim();
  const phone = normalizePhone(req.body?.phone);
  const password = String(req.body?.password || "");
  const reject = (message, status = 400) => res.status(status).json({ message });
  const taken = "This number already has an account. Please log in instead.";

  if (name.length < 2 || name.length > 60) return reject("Please enter your name.");
  if (!phone) return reject("Enter a mobile number like 0300-1234567.");
  if (password.length > 100) return reject("That password is too long.");
  const weak = passwordProblem(password);
  if (weak) return reject(weak);

  try {
    if (await Customer.findOne({ phone })) return reject(taken, 409);
    const customer = await Customer.create({
      name,
      phone,
      passwordHash: await hashPassword(password),
    });
    startSession(res, customer, 201);
  } catch (error) {
    if (error.code === 11000) return reject(taken, 409); // signed up twice at once
    console.error("Signup failed:", error.message);
    reject("Could not create your account. Please try again.", 500);
  }
}

export async function login(req, res) {
  const phone = normalizePhone(req.body?.phone);
  const password = String(req.body?.password || "");
  const wrong = () =>
    res.status(401).json({ message: "Incorrect mobile number or password." });

  if (!phone || !password || password.length > 100) return wrong();

  if (recentFailures(phone)?.count >= MAX_FAILURES) {
    return res
      .status(429)
      .json({ message: "Too many attempts. Please try again in 15 minutes." });
  }

  try {
    const customer = await Customer.findOne({ phone });
    if (!customer || !(await passwordMatches(password, customer.passwordHash))) {
      const entry = recentFailures(phone) || {
        count: 0,
        resetAt: Date.now() + WINDOW_MS,
      };
      failures.set(phone, { ...entry, count: entry.count + 1 });
      return wrong();
    }
    failures.delete(phone);
    startSession(res, customer);
  } catch (error) {
    console.error("Login failed:", error.message);
    res.status(500).json({ message: "Could not log you in. Please try again." });
  }
}

export function logout(req, res) {
  res.clearCookie(CUSTOMER_COOKIE, cookieOptions());
  res.json({ success: true });
}

// Who is signed in? "Nobody" is a normal answer (null), not an error.
export async function me(req, res) {
  const customer = await findCustomer(req);
  res.json(customer ? publicProfile(customer) : null);
}
