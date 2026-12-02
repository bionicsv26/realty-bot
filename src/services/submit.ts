import type { Api } from "grammy";
import { config } from "../config.js";
import { logger } from "../logger.js";
import type { LeadState } from "../domain/flow.js";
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
} from "../domain/options.js";
import { appendLeadRow } from "./sheets.js";
import { buildChannelText } from "./notify.js";

/** Порядок колонок совпадает с живой таблицей — менять нельзя. */
function toRow(s: LeadState): string[] {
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

export async function submitLead(
  state: LeadState,
  userInfo: string,
  api: Api,
): Promise<boolean> {
  const sheetName = state.deal === "sell" ? "Продажа" : "Покупка";

  try {
    await appendLeadRow(sheetName, toRow(state));
  } catch (error) {
    logger.error("Failed to save lead", { error: String(error) });
    return false;
  }

  // Уведомление в канал не должно блокировать «спасибо», если заявка уже сохранена.
  try {
    await api.sendMessage(
      config.CHANNEL_ID,
      buildChannelText(userInfo, state.deal ?? "buy"),
      { parse_mode: "HTML" },
    );
  } catch (error) {
    logger.warn("Lead saved, but channel notification failed", {
      error: String(error),
    });
  }

  return true;
}
