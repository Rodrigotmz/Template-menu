import { db } from "../db/client.ts";
import type { RestaurantSettings, UpdateSettingsInput } from "../../types/index.ts";

/**
 * Returns the single restaurant settings row.
 * The schema guarantees this row always exists (id = 1 inserted on init).
 */
export function getSettings(): RestaurantSettings {
  return db
    .prepare("SELECT * FROM restaurant_settings WHERE id = 1")
    .get() as RestaurantSettings;
}

export function updateSettings(input: UpdateSettingsInput): RestaurantSettings {
  const current = getSettings();
  const merged = { ...current, ...input };

  db.prepare(
    `UPDATE restaurant_settings
     SET name            = @name,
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
  ).run(merged);

  return getSettings();
}
