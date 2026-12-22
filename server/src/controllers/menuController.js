import MenuItem from "../models/MenuItem.js";

// Public. The admin pages add ?sort=category.
export async function getMenu(req, res) {
  try {
    const query = MenuItem.find();
    if (req.query.sort === "category") query.sort({ category: 1, name: 1 });
    res.json(await query);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch menu items", error: String(error) });
  }
}

export async function createMenuItem(req, res) {
  try {
    const saved = await MenuItem.create(req.body);
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: "Failed to create menu item", error: String(error) });
  }
}

// The owner can change anything. A branch login can ONLY toggle its own
// slug in "unavailableAt".
export async function updateMenuItem(req, res) {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (req.role !== "owner") {
      const keys = Object.keys(body);
      if (keys.length !== 1 || keys[0] !== "unavailableAt") {
        return res.status(403).json({ message: "Branch logins can only update availability" });
      }

      const existing = await MenuItem.findById(id);
      if (!existing) return res.status(404).json({ message: "Menu item not found" });

      const before = new Set(existing.unavailableAt || []);
      const after = new Set(body.unavailableAt || []);
      const changed = new Set(
        [...before, ...after].filter((slug) => !before.has(slug) || !after.has(slug))
      );

      if (changed.size > 1 || (changed.size === 1 && !changed.has(req.role))) {
        return res
          .status(403)
          .json({ message: "You can only update availability for your own branch" });
      }
    }

    const updated = await MenuItem.findByIdAndUpdate(id, body, { returnDocument: "after" });
    if (!updated) return res.status(404).json({ message: "Menu item not found" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: "Failed to update menu item", error: String(error) });
  }
}

export async function deleteMenuItem(req, res) {
  try {
    const deleted = await MenuItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Menu item not found" });
    res.json({ message: "Menu item deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete menu item", error: String(error) });
  }
}
