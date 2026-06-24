import { db } from "../db/client.ts";
import type {
  Product,
  ProductWithCategory,
  CreateProductInput,
  UpdateProductInput,
} from "../../types/index.ts";

const PRODUCT_COLUMNS = `
  p.id, p.category_id, p.name, p.description, p.price, p.image_url,
  (p.is_available = 1) AS is_available,
  (p.is_visible = 1) AS is_visible,
  p.sort_order, p.created_at, p.updated_at
`;

const PRODUCT_WITH_CATEGORY_COLUMNS = `
  ${PRODUCT_COLUMNS},
  c.name AS category_name
`;

export function getAllProducts(): ProductWithCategory[] {
  return db
    .prepare(
      `SELECT ${PRODUCT_WITH_CATEGORY_COLUMNS}
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY c.sort_order ASC, p.sort_order ASC, p.name ASC`
    )
    .all() as ProductWithCategory[];
}

export function getProductById(id: number): Product | null {
  return (
    (db
      .prepare(
        `SELECT ${PRODUCT_COLUMNS}
         FROM products p
         WHERE p.id = ?`
      )
      .get(id) as Product | undefined) ?? null
  );
}

export function getProductsByCategory(categoryId: number): Product[] {
  return db
    .prepare(
      `SELECT ${PRODUCT_COLUMNS}
       FROM products p
       WHERE p.category_id = ?
       ORDER BY p.sort_order ASC, p.name ASC`
    )
    .all(categoryId) as Product[];
}

export function createProduct(input: CreateProductInput): Product {
  const stmt = db.prepare(
    `INSERT INTO products
       (category_id, name, description, price, image_url,
        is_available, is_visible, sort_order)
     VALUES
       (@category_id, @name, @description, @price, @image_url,
        @is_available, @is_visible, @sort_order)
     RETURNING id, category_id, name, description, price, image_url,
               (is_available = 1) AS is_available,
               (is_visible = 1) AS is_visible,
               sort_order, created_at, updated_at`
  );
  return stmt.get(input) as Product;
}

export function updateProduct(
  id: number,
  input: UpdateProductInput
): Product | null {
  const existing = getProductById(id);
  if (!existing) return null;

  const merged = { ...existing, ...input, id };

  db.prepare(
    `UPDATE products
     SET category_id  = @category_id,
         name         = @name,
         description  = @description,
         price        = @price,
         image_url    = @image_url,
         is_available = @is_available,
         is_visible   = @is_visible,
         sort_order   = @sort_order,
         updated_at   = datetime('now')
     WHERE id = @id`
  ).run(merged);

  return getProductById(id);
}

export function deleteProduct(id: number): boolean {
  const result = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return result.changes > 0;
}
