import { db } from "../db/client.ts";
import type {
  Category,
  CategoryWithProducts,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../../types/index.ts";

export function getAllCategories(): Category[] {
  return db
    .prepare(
      `SELECT id, name, description, sort_order,
              (is_visible = 1) AS is_visible,
              created_at, updated_at
       FROM categories
       ORDER BY sort_order ASC, name ASC`
    )
    .all() as Category[];
}

export function getVisibleCategories(): Category[] {
  return db
    .prepare(
      `SELECT id, name, description, sort_order,
              (is_visible = 1) AS is_visible,
              created_at, updated_at
       FROM categories
       WHERE is_visible = 1
       ORDER BY sort_order ASC, name ASC`
    )
    .all() as Category[];
}

export function getCategoryById(id: number): Category | null {
  return (
    (db
      .prepare(
        `SELECT id, name, description, sort_order,
                (is_visible = 1) AS is_visible,
                created_at, updated_at
         FROM categories
         WHERE id = ?`
      )
      .get(id) as Category | undefined) ?? null
  );
}

/**
 * Returns visible categories, each with its visible + available products.
 * Used to render the public menu page.
 */
export function getCategoriesWithProducts(): CategoryWithProducts[] {
  const categories = getVisibleCategories();

  const productStmt = db.prepare(
    `SELECT id, category_id, name, description, price, image_url,
            (is_available = 1) AS is_available,
            (is_visible = 1) AS is_visible,
            sort_order, created_at, updated_at
     FROM products
     WHERE category_id = ? AND is_visible = 1
     ORDER BY sort_order ASC, name ASC`
  );

  return categories.map((category) => ({
    ...category,
    products: productStmt.all(category.id) as CategoryWithProducts["products"],
  }));
}

export function createCategory(input: CreateCategoryInput): Category {
  const stmt = db.prepare(
    `INSERT INTO categories (name, description, sort_order, is_visible)
     VALUES (@name, @description, @sort_order, @is_visible)
     RETURNING id, name, description, sort_order,
               (is_visible = 1) AS is_visible,
               created_at, updated_at`
  );
  return stmt.get(input) as Category;
}

export function updateCategory(
  id: number,
  input: UpdateCategoryInput
): Category | null {
  const existing = getCategoryById(id);
  if (!existing) return null;

  const merged = { ...existing, ...input, id };

  db.prepare(
    `UPDATE categories
     SET name = @name,
         description = @description,
         sort_order = @sort_order,
         is_visible = @is_visible,
         updated_at = datetime('now')
     WHERE id = @id`
  ).run(merged);

  return getCategoryById(id);
}

export function deleteCategory(id: number): boolean {
  const result = db.prepare("DELETE FROM categories WHERE id = ?").run(id);
  return result.changes > 0;
}
