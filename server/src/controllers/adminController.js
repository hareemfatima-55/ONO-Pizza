import { SESSION_COOKIE, adminCredentials, getRole } from "../middleware/auth.js";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

export function login(req, res) {
  const { password } = req.body || {};

  const match = Object.entries(adminCredentials()).find(
    ([, expected]) => expected && password === expected
  );

  if (!match) {
    return res.status(401).json({ message: "Incorrect password" });
  }

  const role = match[0];
  res.cookie(SESSION_COOKIE, role, {
    ...cookieOptions(),
    signed: true,
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days (Express uses milliseconds)
  });
  res.json({ success: true, role });
}

export function logout(req, res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions());
  res.json({ success: true });
}

// Lets the React app ask "am I logged in, and as who?"
export function session(req, res) {
  const role = getRole(req);
  if (!role) return res.status(401).json({ message: "Not authorized" });
  res.json({ role });
}
