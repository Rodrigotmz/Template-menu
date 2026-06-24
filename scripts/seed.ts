/**
 * Seed script — populates the database with Café Aurora demo data.
 *
 * Clears existing data before seeding, so it is safe to re-run.
 * Run after db:init.
 *
 * Usage:
 *   npm run db:seed
 *
 * Demo credentials:
 *   Username: admin
 *   Password: aurora2024
 */

import "dotenv/config";
import bcrypt from "bcryptjs";
import { runSchema } from "../src/lib/db/client.ts";
import { db } from "../src/lib/db/client.ts";

// Ensure schema exists before seeding
runSchema();

console.log("Seeding database with Café Aurora demo data...");

// ─── Clear existing data ────────────────────────────────────────────────────

db.exec(`
  DELETE FROM products;
  DELETE FROM categories;
  DELETE FROM admin;
  UPDATE restaurant_settings SET
    name            = '',
    description     = '',
    logo_url        = '',
    address         = '',
    phone           = '',
    whatsapp        = '',
    schedule        = '',
    primary_color   = '#1a1a1a',
    secondary_color = '#f5f5f5',
    accent_color    = '#c8a96e'
  WHERE id = 1;
`);

// ─── Restaurant Settings ────────────────────────────────────────────────────

db.prepare(
  `UPDATE restaurant_settings SET
    name            = @name,
    description     = @description,
    logo_url        = @logo_url,
    address         = @address,
    phone           = @phone,
    whatsapp        = @whatsapp,
    schedule        = @schedule,
    primary_color   = @primary_color,
    secondary_color = @secondary_color,
    accent_color    = @accent_color
  WHERE id = 1`
).run({
  name: "Café Aurora",
  description:
    "A neighborhood café where mornings begin well. Specialty coffee, fresh-baked pastries, and seasonal plates made with local ingredients.",
  logo_url: "",
  address: "14 Elm Street, Midtown — Ground Floor",
  phone: "+1 (555) 234-5678",
  whatsapp: "+15552345678",
  schedule:
    "Monday to Friday: 7:00 AM – 7:00 PM\nSaturday: 8:00 AM – 6:00 PM\nSunday: 9:00 AM – 3:00 PM",
  primary_color: "#1a1a1a",
  secondary_color: "#faf8f5",
  accent_color: "#c8a96e",
});

// ─── Admin Account ──────────────────────────────────────────────────────────

const passwordHash = bcrypt.hashSync("aurora2024", 12);

db.prepare(
  "INSERT INTO admin (username, password_hash) VALUES (?, ?)"
).run("admin", passwordHash);

console.log("Admin account created — username: admin / password: aurora2024");

// ─── Categories ─────────────────────────────────────────────────────────────

const insertCategory = db.prepare(
  `INSERT INTO categories (name, description, sort_order, is_visible)
   VALUES (@name, @description, @sort_order, @is_visible)
   RETURNING id`
);

const catCoffee = (
  insertCategory.get({
    name: "Coffee",
    description: "Specialty espresso drinks and filter coffee",
    sort_order: 1,
    is_visible: 1,
  }) as { id: number }
).id;

const catTea = (
  insertCategory.get({
    name: "Tea & Infusions",
    description: "Loose-leaf teas and seasonal herbal blends",
    sort_order: 2,
    is_visible: 1,
  }) as { id: number }
).id;

const catPastries = (
  insertCategory.get({
    name: "Pastries",
    description: "Baked fresh every morning in-house",
    sort_order: 3,
    is_visible: 1,
  }) as { id: number }
).id;

const catBreakfast = (
  insertCategory.get({
    name: "Breakfast",
    description: "Savory plates served until noon",
    sort_order: 4,
    is_visible: 1,
  }) as { id: number }
).id;

const catLunch = (
  insertCategory.get({
    name: "Lunch",
    description: "Light plates and sandwiches served from 11:00 AM",
    sort_order: 5,
    is_visible: 1,
  }) as { id: number }
).id;

const catJuices = (
  insertCategory.get({
    name: "Cold Drinks",
    description: "Fresh juices, smoothies, and iced beverages",
    sort_order: 6,
    is_visible: 1,
  }) as { id: number }
).id;

console.log("Categories created.");

// ─── Products ────────────────────────────────────────────────────────────────

const insertProduct = db.prepare(
  `INSERT INTO products
     (category_id, name, description, price, image_url,
      is_available, is_visible, sort_order)
   VALUES
     (@category_id, @name, @description, @price, @image_url,
      @is_available, @is_visible, @sort_order)`
);

const seedProducts = db.transaction(() => {
  // Coffee
  insertProduct.run({
    category_id: catCoffee,
    name: "Espresso",
    description: "Single-origin shot pulled at 9 bars. Clean, bright, and precise.",
    price: 3.0,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 1,
  });
  insertProduct.run({
    category_id: catCoffee,
    name: "Cortado",
    description: "Equal parts espresso and warm milk. No foam, no frills.",
    price: 3.75,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 2,
  });
  insertProduct.run({
    category_id: catCoffee,
    name: "Flat White",
    description: "Double ristretto with microfoam steamed whole milk.",
    price: 4.25,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 3,
  });
  insertProduct.run({
    category_id: catCoffee,
    name: "Cappuccino",
    description: "Espresso with equal parts steamed milk and dry foam.",
    price: 4.0,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 4,
  });
  insertProduct.run({
    category_id: catCoffee,
    name: "Latte",
    description: "Double espresso with six ounces of silky steamed milk.",
    price: 4.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 5,
  });
  insertProduct.run({
    category_id: catCoffee,
    name: "Filter Coffee",
    description: "Single-origin batch brew. Changes weekly. Ask your barista.",
    price: 3.25,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 6,
  });
  insertProduct.run({
    category_id: catCoffee,
    name: "Cold Brew",
    description: "Steeped 18 hours. Served over ice, unsweetened.",
    price: 4.75,
    image_url: "",
    is_available: 0, // unavailable today as demo
    is_visible: 1,
    sort_order: 7,
  });

  // Tea
  insertProduct.run({
    category_id: catTea,
    name: "Earl Grey",
    description: "Bergamot-forward black tea. Served with lemon on the side.",
    price: 3.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 1,
  });
  insertProduct.run({
    category_id: catTea,
    name: "Sencha",
    description: "Japanese green tea, brewed at 75°C to preserve sweetness.",
    price: 3.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 2,
  });
  insertProduct.run({
    category_id: catTea,
    name: "Chamomile & Honey",
    description: "Dried chamomile flowers with a touch of raw local honey.",
    price: 3.75,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 3,
  });
  insertProduct.run({
    category_id: catTea,
    name: "Chai Latte",
    description: "House-spiced masala blend steamed with oat milk.",
    price: 4.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 4,
  });

  // Pastries
  insertProduct.run({
    category_id: catPastries,
    name: "Butter Croissant",
    description: "Laminated with cultured French butter. Baked fresh at 6 AM.",
    price: 3.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 1,
  });
  insertProduct.run({
    category_id: catPastries,
    name: "Almond Croissant",
    description: "Day-old croissant, soaked in rum syrup, filled with frangipane.",
    price: 4.25,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 2,
  });
  insertProduct.run({
    category_id: catPastries,
    name: "Cardamom Roll",
    description: "Brioche dough, cardamom sugar filling, orange glaze.",
    price: 4.0,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 3,
  });
  insertProduct.run({
    category_id: catPastries,
    name: "Banana Bread",
    description: "Whole loaf sliced to order. Walnuts, brown butter, no raisins.",
    price: 3.75,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 4,
  });
  insertProduct.run({
    category_id: catPastries,
    name: "Seasonal Muffin",
    description: "Changes weekly. Ask at the counter for today's selection.",
    price: 3.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 5,
  });

  // Breakfast
  insertProduct.run({
    category_id: catBreakfast,
    name: "Avocado Toast",
    description:
      "Sourdough, smashed avocado, poached egg, chili flakes, lemon oil.",
    price: 10.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 1,
  });
  insertProduct.run({
    category_id: catBreakfast,
    name: "Granola Bowl",
    description:
      "House granola, Greek yogurt, seasonal fruit, honey drizzle.",
    price: 8.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 2,
  });
  insertProduct.run({
    category_id: catBreakfast,
    name: "Egg & Cheese Sandwich",
    description:
      "Scrambled eggs, aged cheddar, whole-grain mustard on a toasted brioche bun.",
    price: 9.0,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 3,
  });
  insertProduct.run({
    category_id: catBreakfast,
    name: "Smoked Salmon Plate",
    description:
      "Cold-smoked salmon, cream cheese, capers, dill, rye crispbread.",
    price: 13.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 4,
  });

  // Lunch
  insertProduct.run({
    category_id: catLunch,
    name: "Roasted Vegetable Sandwich",
    description:
      "Zucchini, peppers, eggplant, goat cheese, basil pesto on ciabatta.",
    price: 11.0,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 1,
  });
  insertProduct.run({
    category_id: catLunch,
    name: "Chicken & Pesto Panino",
    description:
      "Grilled chicken breast, sun-dried tomato pesto, mozzarella, arugula.",
    price: 12.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 2,
  });
  insertProduct.run({
    category_id: catLunch,
    name: "Green Salad",
    description:
      "Mixed greens, cucumber, radish, toasted seeds, lemon vinaigrette.",
    price: 9.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 3,
  });
  insertProduct.run({
    category_id: catLunch,
    name: "Soup of the Day",
    description: "Changes daily. Served with a slice of sourdough.",
    price: 8.0,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 4,
  });

  // Cold Drinks
  insertProduct.run({
    category_id: catJuices,
    name: "Fresh Orange Juice",
    description: "Pressed to order. No added sugar.",
    price: 4.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 1,
  });
  insertProduct.run({
    category_id: catJuices,
    name: "Green Smoothie",
    description: "Spinach, apple, cucumber, ginger, lemon.",
    price: 6.5,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 2,
  });
  insertProduct.run({
    category_id: catJuices,
    name: "Iced Latte",
    description: "Double espresso over ice with cold whole milk.",
    price: 5.0,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 3,
  });
  insertProduct.run({
    category_id: catJuices,
    name: "Still Water",
    description: "500 ml glass bottle.",
    price: 2.0,
    image_url: "",
    is_available: 1,
    is_visible: 1,
    sort_order: 4,
  });
});

seedProducts();

console.log("Products created.");
console.log("");
console.log("Seed complete.");
console.log("─────────────────────────────────");
console.log("Demo credentials");
console.log("  Username : admin");
console.log("  Password : aurora2024");
console.log("─────────────────────────────────");
