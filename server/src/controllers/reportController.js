import Order from "../models/Order.js";
import MenuItem from "../models/MenuItem.js";
import Deal from "../models/Deal.js";
import Branch from "../models/Branch.js";
import { buildReport, parseDate, periodRange } from "../utils/report.js";

// GET /api/reports?period=week|month&date=YYYY-MM-DD&branch=all|<slug>
// The owner can look at every branch or any one of them; branch staff only
// ever see their own.
export async function getReport(req, res) {
  try {
    const { period = "week", date } = req.query;
    if (!["week", "month"].includes(period)) {
      return res.status(400).json({ message: "Choose a weekly or monthly report." });
    }
    const day = date === undefined ? null : parseDate(String(date));
    if (date !== undefined && day === null) {
      return res.status(400).json({ message: "That date isn't valid." });
    }

    const isOwner = req.role === "owner";
    const branch = String(req.query.branch || (isOwner ? "all" : req.role));
    if (!isOwner && branch !== req.role) {
      return res.status(403).json({ message: "You can only view your own branch." });
    }

    const range = periodRange(period, day);
    const filter = { createdAt: { $gte: range.from, $lt: range.to } };
    if (branch !== "all") filter.branch = branch;

    const [orders, menuItems, deals, branches] = await Promise.all([
      Order.find(filter)
        .select("items totalPrice orderType status branch branchName createdAt")
        .lean(),
      MenuItem.find().select("name category").lean(),
      Deal.find().select("name").lean(),
      Branch.find().select("name slug").lean(),
    ]);

    res.json(buildReport({ range, orders, menuItems, deals, branches, branch }));
  } catch (error) {
    console.error("Report failed:", error.message);
    res.status(500).json({ message: "Couldn't build the report. Please try again." });
  }
}
