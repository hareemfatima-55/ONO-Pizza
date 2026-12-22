import Customer from "../models/Customer.js";

// The login cookie holds only the role ("owner" or a branch slug) and is
// signed with ADMIN_SESSION_SECRET, so it can't be edited or forged and
// the secret itself never reaches the browser.
export const SESSION_COOKIE = "admin_session";
export const CUSTOMER_COOKIE = "customer_session";

// To add a branch: one new env variable and one new line here.
export const adminCredentials = () => ({
  owner: process.env.ADMIN_PASSWORD,
  lahore: process.env.BRANCH_LAHORE_PASSWORD,
  gujrat: process.env.BRANCH_GUJRAT_PASSWORD,
  kunjah: process.env.BRANCH_KUNJAH_PASSWORD,
});

// Only real admin roles count. Customer cookies are signed with the same
// secret, so "any signed value" would not be a safe test.
export function getRole(req) {
  const role = req.signedCookies?.[SESSION_COOKIE];
  return role && Object.hasOwn(adminCredentials(), role) ? role : null;
}

// Any logged-in admin (owner or branch staff)
export function requireAdmin(req, res, next) {
  const role = getRole(req);
  if (!role) return res.status(401).json({ message: "Not authorized" });
  req.role = role;
  next();
}

// Owner only
export function requireOwner(req, res, next) {
  if (getRole(req) !== "owner") {
    return res.status(401).json({ message: "Not authorized" });
  }
  req.role = "owner";
  next();
}

// The signed-in customer, or null. The cookie value is "customer:<database id>".
export async function findCustomer(req) {
  const value = req.signedCookies?.[CUSTOMER_COOKIE];
  const id = value ? value.match(/^customer:([a-f0-9]{24})$/i)?.[1] : null;
  return id ? await Customer.findById(id) : null;
}

export async function requireCustomer(req, res, next) {
  try {
    const customer = await findCustomer(req);
    if (!customer) {
      return res.status(401).json({ message: "Please sign in to continue." });
    }
    req.customer = customer;
    next();
  } catch (error) {
    next(error);
  }
}
