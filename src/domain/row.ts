import type { LeadState } from "./flow.js";
import {
  AREAS,
  BUDGETS,
  CATEGORIES,
  DISTRICTS,
  FLOORS,
  KINDS,
  LAND_AREAS,
  URGENCIES,
  labelIn,
} from "./options.js";

/** Порядок колонок совпадает с живой таблицей — менять нельзя. */
export function toRow(s: LeadState): string[] {
  const type = labelIn([KINDS], s.kind);
  const category = labelIn(
    [CATEGORIES.flat_new, CATEGORIES.flat_old],
    s.category,
  );
  const area = labelIn([AREAS.flat, AREAS.house, AREAS.dacha], s.area);
  const land = labelIn([LAND_AREAS], s.land);
  const floors = labelIn([FLOORS], s.floors);
  const district = labelIn([DISTRICTS], s.district);
  const budget = labelIn(
    [BUDGETS.cheap, BUDGETS.resale, BUDGETS.default],
    s.budget,
  );
  const urgency = labelIn([URGENCIES], s.urgency);
  const cadastral = s.cadastral ?? "";
  const contact = s.contact ?? "";

  return s.deal === "sell"
    ? [
        type,
        category,
        area,
        land,
        floors,
        district,
        urgency,
        cadastral,
        contact,
      ]
    : [type, category, area, land, budget, floors, district, urgency, contact];
}
