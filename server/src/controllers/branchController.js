import Branch from "../models/Branch.js";

export async function getBranches(req, res) {
  try {
    res.json(await Branch.find());
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch branches", error: String(error) });
  }
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/; // "HH:mm", 24-hour

// Only these four fields can be changed from the admin panel. Anything else in the request
// (name, slug, map position) is ignored, so a branch cannot be renamed or moved by mistake.
// Returns { changes } with cleaned values, or { error } with a message the owner can read.
export function cleanBranchChanges(body) {
  const input = body && typeof body === "object" ? body : {};
  const changes = {};

  if (input.address !== undefined) {
    if (typeof input.address !== "string") return { error: "The address must be text." };
    const address = String(input.address).replace(/\s+/g, " ").trim();
    if (address.length < 5 || address.length > 200) {
      return { error: "The address must be between 5 and 200 characters." };
    }
    if (/[<>\u0000-\u001f]/.test(address)) {
      return { error: "The address cannot contain < or > characters." };
    }
    changes.address = address;
  }

  if (input.phone !== undefined) {
    if (typeof input.phone !== "string") return { error: "The phone number must be text." };
    const phone = String(input.phone).replace(/\s+/g, " ").trim();
    const digits = phone.replace(/\D/g, "");
    if (!/^[\d +()-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      return { error: "Enter a valid phone number, for example 0300 1234567." };
    }
    changes.phone = phone;
  }

  for (const key of ["openTime", "closeTime"]) {
    if (input[key] !== undefined) {
      if (typeof input[key] !== "string" || !TIME.test(input[key])) {
        return { error: "Times must look like 16:00." };
      }
      changes[key] = input[key];
    }
  }

  if (Object.keys(changes).length === 0) {
    return { error: "Nothing to save: send an address, phone, opening time or closing time." };
  }
  return { changes };
}

export async function updateBranch(req, res) {
  const { changes, error } = cleanBranchChanges(req.body);
  if (error) return res.status(400).json({ message: error });
  try {
    const updated = await Branch.findByIdAndUpdate(
      req.params.id,
      { $set: changes },
      { returnDocument: "after" },
    );
    if (!updated) return res.status(404).json({ message: "Branch not found" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: "Failed to update branch", error: String(error) });
  }
}
