import { prefetch } from "../../lib/api";

// Each admin page's code, and the data it asks for first
export const loaders = {
  login: () => import("./AdminLogin"),
  layout: () => import("./AdminLayout"),
  ownerOnly: () => import("../../components/OwnerOnly"),
  menu: () => import("./MenuAdmin"),
  availability: () => import("./Availability"),
  branches: () => import("./BranchHours"),
  deals: () => import("./Deals"),
  orders: () => import("./Orders"),
  reports: () => import("./Reports"),
};

const pages = {
  "/admin/login": ["login", []],
  "/admin": ["menu", ["/api/menu?sort=category", "/api/branches"], true],
  "/admin/deals": ["deals", ["/api/deals"], true],
  "/admin/branches": ["branches", ["/api/branches"], true],
  "/admin/availability": ["availability", ["/api/menu?sort=category", "/api/branches"]],
  "/admin/orders": ["orders", ["/api/orders"]],
  "/admin/reports": ["reports", []],
};

// Opening an admin page directly: fetch its code and data all at once,
// instead of one after the other
export function preloadAdmin(pathname) {
  const page = pages[pathname.replace(/\/+$/, "") || "/"];
  if (!page) return;
  const [name, urls, ownerOnly] = page;
  loaders[name]();
  if (name === "login") return;
  prefetch("/api/admin/session");
  urls.forEach(prefetch);
  loaders.layout();
  if (ownerOnly) loaders.ownerOnly();
}
