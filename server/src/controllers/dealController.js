import Deal from "../models/Deal.js";

export async function getDeals(req, res) {
  try {
    res.json(await Deal.find());
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch deals", error: String(error) });
  }
}

export async function createDeal(req, res) {
  try {
    const saved = await Deal.create(req.body);
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: "Failed to create deal", error: String(error) });
  }
}

export async function updateDeal(req, res) {
  try {
    const updated = await Deal.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
    });
    if (!updated) return res.status(404).json({ message: "Deal not found" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: "Failed to update deal", error: String(error) });
  }
}

export async function deleteDeal(req, res) {
  try {
    const deleted = await Deal.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Deal not found" });
    res.json({ message: "Deal deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete deal", error: String(error) });
  }
}
