/**
 * Idempotent local development seed for Café Aurora.
 *
 * Creates or updates minimal demo data without duplicating records on re-run.
 *
 * Demo credentials:
 *   Username: admin
 *   Password: Admin123*
 *
 * Notes:
 *   - Current schema has no admin email or display-name columns.
 *   - Current schema has no QR table, so no QR records are required.
 */

import bcrypt from "bcryptjs";
import { db, runSchema } from "../src/lib/db/client.ts";

type CategorySeed = {
  name: string;
  description: string;
  sort_order: number;
  products: ProductSeed[];
};

type ProductSeed = {
  name: string;
  description: string;
  price: number;
  sort_order: number;
  is_available?: number;
  is_visible?: number;
  image_url?: string;
};

const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "Admin123*";

const SETTINGS = {
  name: "Café Aurora Demo",
  description:
    "Menú demo para desarrollo local. Café, postres y desayunos para probar navegación y panel admin.",
  logo_url: "",
  address: "Av. Demo 123, Col. Centro, Ciudad de México",
  phone: "5512345678",
  whatsapp: "5512345678",
  schedule:
    "Lunes a Viernes: 7:00 AM - 7:00 PM\nSábado: 8:00 AM - 5:00 PM\nDomingo: 8:00 AM - 2:00 PM",
  primary_color: "#1a1a1a",
  secondary_color: "#faf8f5",
  accent_color: "#c8a96e",
};

const CATEGORIES: CategorySeed[] = [
  {
    name: "Bebidas",
    description: "Bebidas frías y calientes para cualquier hora del día.",
    sort_order: 1,
    products: [
      {
        name: "Chocolate Caliente",
        description: "Chocolate espeso con leche vaporizada.",
        price: 68,
        sort_order: 1,
      },
      {
        name: "Té Chai Latte",
        description: "Infusión especiada con leche cremosa.",
        price: 72,
        sort_order: 2,
      },
      {
        name: "Limonada Mineral",
        description: "Limonada fresca con agua mineral.",
        price: 55,
        sort_order: 3,
      },
    ],
  },
  {
    name: "Cafés",
    description: "Selección base para probar menú de café.",
    sort_order: 2,
    products: [
      {
        name: "Espresso",
        description: "Shot corto con sabor intenso.",
        price: 42,
        sort_order: 1,
      },
      {
        name: "Americano",
        description: "Espresso con agua caliente.",
        price: 46,
        sort_order: 2,
      },
      {
        name: "Capuchino",
        description: "Espresso con leche texturizada y espuma.",
        price: 64,
        sort_order: 3,
      },
      {
        name: "Latte Vainilla",
        description: "Latte suave con toque de vainilla.",
        price: 69,
        sort_order: 4,
      },
    ],
  },
  {
    name: "Postres",
    description: "Opciones dulces para pruebas de catálogo.",
    sort_order: 3,
    products: [
      {
        name: "Cheesecake Clásico",
        description: "Porción individual con base de galleta.",
        price: 78,
        sort_order: 1,
      },
      {
        name: "Brownie",
        description: "Brownie de chocolate con nuez.",
        price: 52,
        sort_order: 2,
      },
      {
        name: "Croissant de Almendra",
        description: "Hojaldre relleno con crema de almendra.",
        price: 58,
        sort_order: 3,
      },
    ],
  },
  {
    name: "Desayunos",
    description: "Platos base para validar flujo completo de productos.",
    sort_order: 4,
    products: [
      {
        name: "Toast de Aguacate",
        description: "Pan artesanal con aguacate, limón y semillas.",
        price: 96,
        sort_order: 1,
      },
      {
        name: "Huevos Divorciados",
        description: "Huevos estrellados con salsa roja y verde.",
        price: 110,
        sort_order: 2,
      },
      {
        name: "Hot Cakes",
        description: "Tres hot cakes con miel y fruta.",
        price: 92,
        sort_order: 3,
      },
      {
        name: "Sándwich de Huevo",
        description: "Pan brioche con huevo, queso y hojas verdes.",
        price: 88,
        sort_order: 4,
      },
    ],
  },
];

const DEMO_CATEGORY_NAMES = new Set(CATEGORIES.map((category) => category.name));

const DEMO_PRODUCTS_BY_CATEGORY = new Map(
  CATEGORIES.map((category) => [
    category.name,
    new Set(category.products.map((product) => product.name)),
  ])
);

function ensureSettings(): void {
  db.prepare(
    `UPDATE restaurant_settings
     SET name = @name,
         description = @description,
         logo_url = @logo_url,
         address = @address,
         phone = @phone,
         whatsapp = @whatsapp,
         schedule = @schedule,
         primary_color = @primary_color,
         secondary_color = @secondary_color,
         accent_color = @accent_color
     WHERE id = 1`
  ).run(SETTINGS);
}

function ensureAdmin(): void {
  const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 12);
  const existing = db
    .prepare("SELECT id FROM admin WHERE username = ?")
    .get(DEMO_USERNAME) as { id: number } | undefined;

  if (existing) {
    db.prepare(
      `UPDATE admin
       SET password_hash = ?
       WHERE id = ?`
    ).run(passwordHash, existing.id);
    return;
  }

  db.prepare(
    `INSERT INTO admin (username, password_hash)
     VALUES (?, ?)`
  ).run(DEMO_USERNAME, passwordHash);
}

function dedupeCategoryIdsByName(name: string): number | null {
  const rows = db
    .prepare(
      `SELECT id
       FROM categories
       WHERE name = ?
       ORDER BY id ASC`
    )
    .all(name) as { id: number }[];

  if (rows.length === 0) return null;

  const [keep, ...dupes] = rows;
  for (const row of dupes) {
    db.prepare("DELETE FROM categories WHERE id = ?").run(row.id);
  }

  return keep.id;
}

function ensureCategory(category: CategorySeed): number {
  const existingId = dedupeCategoryIdsByName(category.name);

  if (existingId !== null) {
    db.prepare(
      `UPDATE categories
       SET description = ?,
           sort_order = ?,
           is_visible = 1,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(category.description, category.sort_order, existingId);

    return existingId;
  }

  const row = db
    .prepare(
      `INSERT INTO categories (name, description, sort_order, is_visible)
       VALUES (?, ?, ?, 1)
       RETURNING id`
    )
    .get(category.name, category.description, category.sort_order) as { id: number };

  return row.id;
}

function removeLegacyCategories(): void {
  const legacyRows = db
    .prepare(`SELECT id, name FROM categories ORDER BY id ASC`)
    .all() as { id: number; name: string }[];

  for (const row of legacyRows) {
    if (DEMO_CATEGORY_NAMES.has(row.name)) continue;
    db.prepare("DELETE FROM categories WHERE id = ?").run(row.id);
  }
}

function dedupeProductIds(categoryId: number, name: string): number | null {
  const rows = db
    .prepare(
      `SELECT id
       FROM products
       WHERE category_id = ? AND name = ?
       ORDER BY id ASC`
    )
    .all(categoryId, name) as { id: number }[];

  if (rows.length === 0) return null;

  const [keep, ...dupes] = rows;
  for (const row of dupes) {
    db.prepare("DELETE FROM products WHERE id = ?").run(row.id);
  }

  return keep.id;
}

function ensureProduct(categoryId: number, product: ProductSeed): void {
  const existingId = dedupeProductIds(categoryId, product.name);
  const values = {
    category_id: categoryId,
    name: product.name,
    description: product.description,
    price: product.price,
    image_url: product.image_url ?? "",
    is_available: product.is_available ?? 1,
    is_visible: product.is_visible ?? 1,
    sort_order: product.sort_order,
  };

  if (existingId !== null) {
    db.prepare(
      `UPDATE products
       SET description = @description,
           price = @price,
           image_url = @image_url,
           is_available = @is_available,
           is_visible = @is_visible,
           sort_order = @sort_order,
           updated_at = datetime('now')
       WHERE id = @id`
    ).run({ ...values, id: existingId });
    return;
  }

  db.prepare(
    `INSERT INTO products
       (category_id, name, description, price, image_url, is_available, is_visible, sort_order)
     VALUES
       (@category_id, @name, @description, @price, @image_url, @is_available, @is_visible, @sort_order)`
  ).run(values);
}

function removeUnexpectedProductsFromDemoCategory(
  categoryId: number,
  categoryName: string
): void {
  const allowedNames = DEMO_PRODUCTS_BY_CATEGORY.get(categoryName);
  if (!allowedNames) return;

  const rows = db
    .prepare(
      `SELECT id, name
       FROM products
       WHERE category_id = ?`
    )
    .all(categoryId) as { id: number; name: string }[];

  for (const row of rows) {
    if (allowedNames.has(row.name)) continue;
    db.prepare("DELETE FROM products WHERE id = ?").run(row.id);
  }
}

const seed = db.transaction(() => {
  runSchema();
  ensureSettings();
  ensureAdmin();
  removeLegacyCategories();

  for (const category of CATEGORIES) {
    const categoryId = ensureCategory(category);
    for (const product of category.products) {
      ensureProduct(categoryId, product);
    }
    removeUnexpectedProductsFromDemoCategory(categoryId, category.name);
  }
});

seed();

const categoryCount = db
  .prepare("SELECT COUNT(*) as count FROM categories WHERE is_visible = 1")
  .get() as { count: number };

const productCount = db
  .prepare("SELECT COUNT(*) as count FROM products WHERE is_visible = 1")
  .get() as { count: number };

console.log("Seeded local demo data.");
console.log("─────────────────────────────────");
console.log(`Username : ${DEMO_USERNAME}`);
console.log(`Password : ${DEMO_PASSWORD}`);
console.log("─────────────────────────────────");
console.log(`Visible categories : ${categoryCount.count}`);
console.log(`Visible products   : ${productCount.count}`);
