// Replaces ALL menu items and deals in the database. Run with: npm run seed:menu
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import MenuItem from "../src/models/MenuItem.js";
import Deal from "../src/models/Deal.js";

// Helper: turns { small: 630, medium: 1220, large: 1690 } into
// [{label:"Small", price:630}, ...] — just makes the list below easier
// to read than writing variant arrays by hand for every pizza.
function sizes(obj) {
  return Object.entries(obj).map(([key, price]) => ({
    label: key[0].toUpperCase() + key.slice(1),
    price,
  }));
}
function simple(price) {
  return [{ label: "Regular", price }];
}

const menuItems = [
  // ---------- Pizza (Classic Flavours) ----------
  { name: "Crown Crust Pizza", category: "Pizza", description: "Yummy blend of grilled chicken, olives, onion, capsicum & special sauce (Classic Flavours)", variants: sizes({ medium: 1470, large: 2010 }) },
  { name: "Behari Kabab Pizza", category: "Pizza", description: "Combination of Pakistani and Italian food, special pizza with Behari kabab (Classic Flavours)", variants: sizes({ medium: 1470, large: 2010 }) },
  { name: "Four Season Pizza", category: "Pizza", description: "Customer's choice — any 4 flavors in 1 pizza (Classic Flavours)", variants: sizes({ medium: 1470, large: 2010 }) },

  // ---------- Pizza (Signature) ----------
  { name: "ONO Special Pizza", category: "Pizza", description: "Special white sauce, Mughlai chicken, tikka chicken, mozzarella cheese, onion, capsicum & green olives (Signature)", variants: sizes({ small: 650, medium: 1260, large: 1850 }) },
  { name: "Malai Boti Pizza", category: "Pizza", description: "Special creamy sauce, malai boti chicken & mozzarella cheese (Signature)", variants: sizes({ small: 650, medium: 1260, large: 1850 }) },
  { name: "Mexican Pizza", category: "Pizza", description: "Special sauce, Mughlai chicken, mozzarella cheese, onion, capsicum & green olives (Signature)", variants: sizes({ small: 650, medium: 1260, large: 1850 }) },

  // ---------- Pizza (Speciality) ----------
  { name: "Chicken Tikka Pizza", category: "Pizza", description: "Red pizza sauce, tikka chicken, mozzarella cheese, onion & black olives (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },
  { name: "Chicken Fajita Pizza", category: "Pizza", description: "Red pizza sauce, fajita chicken, mozzarella cheese, onion, capsicum, black olives & jalapeno (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },
  { name: "BBQ Pizza", category: "Pizza", description: "BBQ sauce, tikka chicken & mozzarella cheese (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },
  { name: "Chicken Mushroom Pizza", category: "Pizza", description: "Red pizza sauce, tikka chicken, mozzarella cheese & mushroom (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },
  { name: "Hot & Spicy Pizza", category: "Pizza", description: "Red pizza sauce, fajita chicken, mozzarella cheese, onion, capsicum, black olives, jalapeno & tomato (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },
  { name: "American Hot Pizza", category: "Pizza", description: "Red pizza sauce, tikka chicken, mozzarella cheese, jalapeno, onion & black olives (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },
  { name: "Pepperoni Pizza", category: "Pizza", description: "Red pizza sauce, lots of mozzarella cheese & pepperoni (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },
  { name: "Chicken Supreme Pizza", category: "Pizza", description: "Red pizza sauce, tikka chicken, mozzarella cheese, onion, capsicum, green olives, jalapeno & mushroom (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },
  { name: "Vegetable Pizza", category: "Pizza", description: "Red pizza sauce, mozzarella cheese, onion, capsicum, green olives, jalapeno & mushroom (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },
  { name: "Cheese Loved Pizza", category: "Pizza", description: "Extra cheese, white sauce (Speciality)", variants: sizes({ small: 630, medium: 1220, large: 1690 }) },

  // ---------- Stuffed Treat ----------
  { name: "Kabab Stuffer", category: "Stuffed Treat", description: "ONO's stuffed crust treat", variants: sizes({ medium: 1470, large: 1990 }) },
  { name: "Cheese Stuffer", category: "Stuffed Treat", description: "ONO's stuffed crust treat", variants: sizes({ medium: 1470, large: 1990 }) },

  // ---------- Pasta ----------
  { name: "Crunchy Pasta", category: "Pasta", description: "Oven-baked, crunchy and cheesy", variants: simple(910) },
  { name: "Creamy Pasta", category: "Pasta", description: "Oven-baked, creamy and cheesy", variants: simple(780) },
  { name: "ONO Special Pasta", category: "Pasta", description: "Oven-baked, ONO's signature blend", variants: simple(820) },

  // ---------- Rolls & Platters ----------
  { name: "Kabab Cheese Roll", category: "Rolls & Platters", description: "Oven-baked roll", variants: simple(950) },
  { name: "Chicken Cheesy Roll", category: "Rolls & Platters", description: "Oven-baked roll", variants: simple(950) },
  { name: "Special Platter", category: "Rolls & Platters", description: "ONO's special platter", variants: simple(1050) },
  { name: "Chicken Spin Roll", category: "Rolls & Platters", description: "4 pcs", variants: simple(630) },
  { name: "Behari Spin Roll", category: "Rolls & Platters", description: "4 pcs", variants: simple(630) },
  { name: "Malai Boti Spin Roll", category: "Rolls & Platters", description: "4 pcs", variants: simple(630) },

  // ---------- Sandwiches & Shawarma ----------
  { name: "Euro Sandwich", category: "Sandwiches & Shawarma", description: "", variants: simple(730) },
  { name: "Mexican Cheese Sandwich", category: "Sandwiches & Shawarma", description: "", variants: simple(730) },
  { name: "Chicken Shawarma", category: "Sandwiches & Shawarma", description: "", variants: [{ label: "Medium", price: 350 }, { label: "Large", price: 400 }] },
  { name: "Chicken Cheese Shawarma", category: "Sandwiches & Shawarma", description: "", variants: [{ label: "Medium", price: 400 }, { label: "Large", price: 450 }] },
  { name: "Chicken Paratha Roll", category: "Sandwiches & Shawarma", description: "", variants: simple(410) },
  { name: "Zinger Paratha Roll", category: "Sandwiches & Shawarma", description: "", variants: simple(440) },
  { name: "Zinger Shawarma", category: "Sandwiches & Shawarma", description: "", variants: simple(410) },

  // ---------- Wings ----------
  { name: "Chicken Grilled Wings", category: "Wings", description: "", variants: [{ label: "6 pcs", price: 380 }, { label: "12 pcs", price: 740 }] },
  { name: "Chicken BBQ Wings", category: "Wings", description: "", variants: [{ label: "6 pcs", price: 380 }, { label: "12 pcs", price: 740 }] },
  { name: "Chicken Hot Wings", category: "Wings", description: "", variants: [{ label: "6 pcs", price: 380 }, { label: "12 pcs", price: 740 }] },

  // ---------- Fries & Wraps ----------
  { name: "Crinkle Fries", category: "Fries & Wraps", description: "", variants: [{ label: "Small", price: 180 }, { label: "Large", price: 320 }] },
  { name: "Loaded Fries", category: "Fries & Wraps", description: "", variants: simple(680) },
  { name: "Chipotle Wrap", category: "Fries & Wraps", description: "", variants: simple(590) },
  { name: "Garlic Mayo Wrap", category: "Fries & Wraps", description: "", variants: simple(590) },

  // ---------- Burgers ----------
  { name: "Chicken Chapli Kabab Burger", category: "Burgers", description: "", variants: simple(360) },
  { name: "Hot Mirchi Burger", category: "Burgers", description: "", variants: simple(470) },
  { name: "Crispy Patty Burger", category: "Burgers", description: "", variants: simple(360) },
  { name: "Double Patty Burger", category: "Burgers", description: "", variants: simple(570) },
  { name: "Zinger Burger", category: "Burgers", description: "", variants: simple(470) },
  { name: "Cheese Zinger Burger", category: "Burgers", description: "", variants: simple(520) },

  // ---------- Beef Burgers ----------
  { name: "ONO Beef Special", category: "Beef Burgers", description: "", variants: simple(650) },
  { name: "ONO Beef Story", category: "Beef Burgers", description: "", variants: simple(780) },
  { name: "ONO Big Melted Beef Burger", category: "Beef Burgers", description: "", variants: simple(910) },

  // ---------- Shawarma Platters ----------
  { name: "Chicken Platter", category: "Shawarma Platters", description: "", variants: simple(990) },
  { name: "Chicken Cheese Platter", category: "Shawarma Platters", description: "", variants: simple(1040) },
  { name: "Chicken Olive Platter", category: "Shawarma Platters", description: "", variants: simple(1040) },
  { name: "Chicken Cheese & Olive Platter", category: "Shawarma Platters", description: "", variants: simple(1080) },

  // ---------- Desserts ----------
  { name: "Molten Lava Cake", category: "Desserts", description: "Your sweet bite", variants: simple(210) },
  { name: "Chocolate Brownie", category: "Desserts", description: "Your sweet bite", variants: simple(210) },

  // ---------- Beverages ----------
  { name: "Water Bottle", category: "Beverages", description: "", variants: [{ label: "Small", price: 60 }, { label: "Large", price: 120 }] },
  { name: "Soft Drink", category: "Beverages", description: "", variants: [
    { label: "Regular (345ml)", price: 90 },
    { label: "500ml", price: 130 },
    { label: "1 Ltr", price: 190 },
    { label: "1.5 Ltr", price: 230 },
  ] },
  { name: "Juice", category: "Beverages", description: "", variants: simple(70) },
  { name: "Soft Drink Can", category: "Beverages", description: "", variants: simple(140) },

  // ---------- Extras ----------
  // NOTE: the real menu prices this as Chicken/Cheese x Small/Medium/Large
  // (two dimensions at once) — our model only handles one dimension
  // cleanly, so this is simplified to size only, with the choice of
  // chicken/cheese left as a note. Worth a proper 2D "options" model
  // later if this ever matters a lot in practice.
  { name: "Extra Topping (Chicken or Cheese)", category: "Extras", description: "Choose chicken or cheese when ordering", variants: [{ label: "Small", price: 50 }, { label: "Medium", price: 160 }, { label: "Large", price: 270 }] },
  { name: "Extra Cheese", category: "Extras", description: "", variants: simple(50) },
  { name: "Mayo Dip", category: "Extras", description: "", variants: simple(50) },
].map((item) => ({ ...item, image: "", available: true, unavailableAt: [] }));

const deals = [
  { name: "Deal 1", includes: ["1 Crispy Patty Burger", "1 Regular Fries", "1 Regular Drink (345ml)"], discountPrice: 520 },
  { name: "Deal 2", includes: ["1 Zinger Burger", "1 Regular Fries", "1 Regular Drink (345ml)"], discountPrice: 630 },
  { name: "Deal 3", includes: ["3 Zinger Burgers"], discountPrice: 1170 },
  { name: "Deal 4", includes: ["4 Crispy Patty Burgers"], discountPrice: 1170 },
  { name: "Deal 5", includes: ["2 Medium Special Pizzas", "1 Cold Drink (1.5 Ltr)"], discountPrice: 2490 },
  { name: "Deal 6", includes: ["2 Crispy Patty Burgers", "2 Zinger Burgers", "1 Cold Drink (1.5 Ltr)"], discountPrice: 1530 },
  { name: "Deal 7", includes: ["2 Large Pizzas (Reg Flavor)", "1 Cold Drink (1.5 Ltr)"], discountPrice: 3280 },
  { name: "Deal 8", includes: ["1 Small Pizza (Reg)", "1 Pasta", "1 Regular Fries", "1 Cold Drink (1.5 Ltr)"], discountPrice: 1590 },
  { name: "Deal 9", includes: ["3 Large Pizzas (Reg Flavor)", "2 Cold Drinks (1.5 Ltr)"], discountPrice: 4970 },
  { name: "Deal 10", includes: ["3 Medium Pizzas (Reg Flavor)", "1 Cold Drink (1.5 Ltr)"], discountPrice: 3550 },
  { name: "Deal 11", includes: ["1 Medium Pizza (Reg)", "1 Small Fries", "2 Zinger Burgers", "1 Cold Drink (1.5 Ltr)"], discountPrice: 2390 },
  { name: "Deal 12", includes: ["1 Large Crown Crust Pizza", "1 Large Special Pizza", "1 Cold Drink (1.5 Ltr)"], discountPrice: 3810 },
  // NOTE: the physical menu doesn't show a "before discount" price for
  // any deal, so originalPrice is set equal to discountPrice for now
  // (no strikethrough will show). Edit these in the admin panel later
  // if you want to show a "you save Rs. X" style price.
].map((deal) => ({ ...deal, originalPrice: deal.discountPrice, available: true }));

async function seed() {
  await connectDB();
  console.log("Replacing menu items...");
  await MenuItem.deleteMany({});
  await MenuItem.insertMany(menuItems);
  console.log(`Added ${menuItems.length} real menu items.`);

  console.log("Seeding deals...");
  await Deal.deleteMany({});
  await Deal.insertMany(deals);
  console.log(`Added ${deals.length} deals.`);

  console.log("Done!");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
