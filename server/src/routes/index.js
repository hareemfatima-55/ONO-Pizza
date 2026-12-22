import { Router } from "express";
import { requireAdmin, requireCustomer, requireOwner } from "../middleware/auth.js";
import * as admin from "../controllers/adminController.js";
import * as customers from "../controllers/customerController.js";
import * as branches from "../controllers/branchController.js";
import * as deals from "../controllers/dealController.js";
import * as menu from "../controllers/menuController.js";
import * as orders from "../controllers/orderController.js";
import * as bot from "../controllers/botController.js";
import { reverseGeocode } from "../controllers/geocodeController.js";
import { subscribe } from "../controllers/pushController.js";
import { getReport } from "../controllers/reportController.js";

const router = Router();

// Admin auth
router.post("/admin/login", admin.login);
router.post("/admin/logout", admin.logout);
router.get("/admin/session", admin.session);

// Customer accounts
router.post("/customers/signup", customers.signup);
router.post("/customers/login", customers.login);
router.post("/customers/logout", customers.logout);
router.get("/customers/me", customers.me);

// Branches
router.get("/branches", branches.getBranches);
router.put("/branches/:id", requireOwner, branches.updateBranch);

// Menu
router.get("/menu", menu.getMenu);
router.post("/menu", requireOwner, menu.createMenuItem);
router.put("/menu/:id", requireAdmin, menu.updateMenuItem);
router.delete("/menu/:id", requireOwner, menu.deleteMenuItem);

// Deals
router.get("/deals", deals.getDeals);
router.post("/deals", requireOwner, deals.createDeal);
router.put("/deals/:id", requireOwner, deals.updateDeal);
router.delete("/deals/:id", requireOwner, deals.deleteDeal);

// Chat ordering bot (called by n8n, protected by BOT_API_KEY)
router.post("/bot/chat", bot.requireBotKey, bot.chat);

// Orders
router.post("/orders", requireCustomer, orders.createOrder);
router.get("/orders", requireAdmin, orders.getOrders);
router.post("/orders/track", orders.trackOrder);
router.get("/orders/:id", orders.getOrder);
router.put("/orders/:id", requireAdmin, orders.updateOrder);
router.post("/orders/:id/cancel", requireAdmin, orders.cancelOrder);
router.delete("/orders/:id", requireAdmin, orders.deleteOrder);

// Weekly and monthly reports
router.get("/reports", requireAdmin, getReport);

// Other
router.get("/geocode", reverseGeocode);
router.post("/push/subscribe", requireAdmin, subscribe);

export default router;
