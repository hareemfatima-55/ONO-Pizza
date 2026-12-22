// Replaces ALL branches in the database. Run with: npm run seed:branches
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import Branch from "../src/models/Branch.js";

// NOTE: lat/lng below are approximate — good enough to test the
// "nearest branch" feature, but worth correcting to the exact
// coordinates later. Easiest way: open Google Maps, right-click the
// exact branch location, and the coordinates appear at the top of
// the menu that pops up.
const branches = [
  {
    name: "ONO Pizza — Bahria Town, Lahore",
    slug: "lahore",
    address: "Bahria Town, Lahore",
    phone: "0315-2777717",
    lat: 31.368,
    lng: 74.177,
  },
  {
    name: "ONO Pizza — Gujrat",
    slug: "gujrat",
    address: "Staff Gala Pull, Sargodha Road, Gujrat",
    phone: "0311-2777716",
    lat: 32.5738,
    lng: 74.0789,
  },
  {
    name: "ONO Pizza — Kunjah",
    slug: "kunjah",
    address: "Sheikh Wala Chowk near Meezan Bank,Kunjah",
    phone: "0340-8222234",
    lat: 32.7297,
    lng: 73.9433,
  },
];

async function seed() {
  await connectDB();
  console.log("Adding branches...");
  await Branch.deleteMany({});
  await Branch.insertMany(branches);
  console.log("Done! Added", branches.length, "branches.");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
