import Order from "../models/Order.js";
import MenuItem from "../models/MenuItem.js";
import Deal from "../models/Deal.js";
import { notifyNewOrder } from "../utils/pushNotify.js";

// Short notes a customer attached to a line (extra topping: which pizza it is for).
// Only plain text is kept, so nothing odd can be stored.
function cleanNotes(value) {
  if (!Array.isArray(value)) return undefined;
  const notes = value
    .filter((v) => typeof v === "string")
    .map((v) => v.replace(/[\r\n]+/g, " ").trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 4);
  return notes.length ? notes : undefined;
}

// Checks every line against the database (prices sent by the browser or the
// chat bot are ignored) and saves the order. Shared by the website checkout and
// the chat bot. Returns { order } on success or { status, message } on failure.
export async function placeOrder(data) {
  const { items, orderType, customerName, phone, address, branch, branchName, customerId, source, chatConversation } =
    data;

  if (!items || items.length === 0) {
    return { status: 400, message: "Your cart is empty." };
  }

  const verifiedItems = [];
  const problems = [];

  for (const line of items) {
    // Deal line: verified against the Deal collection
    if (line.dealId) {
      const deal = await Deal.findById(line.dealId);
      if (!deal) {
        problems.push("A deal in your cart no longer exists.");
        continue;
      }
      if (!deal.available) {
        problems.push(`${deal.name} is no longer available.`);
        continue;
      }
      verifiedItems.push({
        dealId: String(deal._id),
        name: deal.name,
        selectedOptions: line.selectedOptions || [],
        price: deal.discountPrice,
        quantity: Math.max(1, Number(line.quantity) || 1),
      });
      continue;
    }

    const menuItem = await MenuItem.findById(line.menuItemId);

    if (!menuItem) {
      problems.push("An item in your cart no longer exists on the menu.");
      continue;
    }
    if (!menuItem.available || menuItem.unavailableAt?.includes(branch)) {
      problems.push(`${menuItem.name} is no longer available at this branch.`);
      continue;
    }

    let realPrice;
    let sizeLabel;

    if (menuItem.variants && menuItem.variants.length > 0) {
      const variant =
        menuItem.variants.length === 1
          ? menuItem.variants[0]
          : menuItem.variants.find((v) => v.label === line.variantLabel);

      if (variant) {
        realPrice = variant.price;
        sizeLabel = variant.label || undefined;
      }
    }

    if (realPrice === undefined) {
      problems.push(`${menuItem.name} is no longer available in that option.`);
      continue;
    }

    let customizations;
    if (menuItem.customization) {
      const submitted = line.customizations || [];
      const validChoices = submitted.filter((c) =>
        menuItem.customization.choices.includes(c),
      );
      if (validChoices.length !== menuItem.customization.maxSelect) {
        problems.push(
          `${menuItem.name} needs exactly ${menuItem.customization.maxSelect} selections (${menuItem.customization.prompt}).`,
        );
        continue;
      }
      customizations = validChoices;
    }

    verifiedItems.push({
      menuItemId: String(menuItem._id),
      name: menuItem.name,
      size: sizeLabel,
      customizations,
      selectedOptions: cleanNotes(line.selectedOptions), // e.g. "For: Fajita Pizza (Medium)"
      price: realPrice,
      quantity: Math.max(1, Number(line.quantity) || 1),
    });
  }

  if (problems.length > 0) {
    return { status: 409, message: problems.join(" ") };
  }

  const totalPrice = verifiedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const saved = await Order.create({
    items: verifiedItems,
    customer: customerId,
    totalPrice,
    orderType,
    customerName,
    phone,
    address,
    branch,
    branchName,
    source: source || "web",
    chatConversation: chatConversation || undefined,
  });

  // Don't make the customer wait for notifications
  notifyNewOrder(saved.branch, saved.branchName).catch((err) => {
    console.error("Push notification failed:", err.message);
  });

  return { order: saved };
}

// Public (signed-in customers).
export async function createOrder(req, res) {
  try {
    const { items, orderType, customerName, phone, address, branch, branchName } =
      req.body || {};
    const result = await placeOrder({
      items,
      orderType,
      customerName,
      phone,
      address,
      branch,
      branchName,
      customerId: req.customer._id,
    });
    if (result.order) return res.status(201).json(result.order);
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    res.status(400).json({ message: "Failed to create order", error: String(error) });
  }
}

// Owner sees all orders; branch staff see only their own.
export async function getOrders(req, res) {
  try {
    const query = req.role === "owner" ? {} : { branch: req.role };
    res.json(await Order.find(query).sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch orders", error: String(error) });
  }
}

// Public: the customer's confirmation page reads its order status
export async function getOrder(req, res) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch order", error: String(error) });
  }
}

export async function trackOrder(req, res) {
  try {
    const { code, phone } = req.body || {};

    if (!code || !phone) {
      return res
        .status(400)
        .json({ message: "Order number and phone are both required" });
    }

    // The short code is the last 6 characters of the order id; the phone
    // number must match too.
    const orders = await Order.find({ phone: String(phone).trim() });
    const match = orders.find(
      (o) => String(o._id).slice(-6).toUpperCase() === String(code).trim().toUpperCase(),
    );

    if (!match) {
      return res
        .status(404)
        .json({ message: "No matching order found — check the number and phone." });
    }

    res.json({ orderId: String(match._id) });
  } catch (error) {
    res.status(500).json({ message: "Lookup failed", error: String(error) });
  }
}

// Branch staff may only touch their own branch's orders
async function ownsOrder(req) {
  if (req.role === "owner") return true;
  const existing = await Order.findById(req.params.id);
  return Boolean(existing && existing.branch === req.role);
}

const STAGES = ["received", "preparing", "ready", "delivered"];

// Moves an order along. Only the status can be changed, and a cancelled order
// stays cancelled.
export async function updateOrder(req, res) {
  try {
    if (!(await ownsOrder(req))) {
      return res.status(403).json({ message: "Not authorized to update this order" });
    }
    const status = req.body?.status;
    if (!STAGES.includes(status)) {
      return res.status(400).json({ message: "That isn't a valid order status." });
    }
    const updated = await Order.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: "cancelled" } },
      { status },
      { returnDocument: "after" },
    );
    if (updated) return res.json(updated);

    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Order not found" });
    res.status(409).json({ message: "This order has been cancelled." });
  } catch (error) {
    res.status(400).json({ message: "Failed to update order", error: String(error) });
  }
}

// Owner: any order. Branch staff: their own branch's. Delivered orders are
// finished, so they can't be cancelled.
export async function cancelOrder(req, res) {
  try {
    if (!(await ownsOrder(req))) {
      return res.status(403).json({ message: "Not authorized to cancel this order" });
    }
    const given = req.body?.reason;
    const reason = typeof given === "string" ? given.trim().slice(0, 200) : "";
    // One step, so it can't collide with "Mark as Delivered" from another screen
    const cancelled = await Order.findOneAndUpdate(
      { _id: req.params.id, status: { $in: ["received", "preparing", "ready"] } },
      {
        status: "cancelled",
        cancelledAt: new Date(),
        cancelledBy: req.role,
        cancelReason: reason,
      },
      { returnDocument: "after" },
    );
    if (cancelled) return res.json(cancelled);

    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Order not found" });
    res.status(409).json({
      message:
        existing.status === "cancelled"
          ? "This order is already cancelled."
          : "This order was already delivered, so it can't be cancelled.",
    });
  } catch (error) {
    res.status(400).json({ message: "Failed to cancel order", error: String(error) });
  }
}

export async function deleteOrder(req, res) {
  try {
    if (!(await ownsOrder(req))) {
      return res.status(403).json({ message: "Not authorized to delete this order" });
    }
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Order not found" });
    res.json({ message: "Order deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete order", error: String(error) });
  }
}
