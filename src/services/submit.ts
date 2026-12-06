import type { Api } from "grammy";
import { config } from "../config.js";
import { logger } from "../logger.js";
import type { LeadState } from "../domain/flow.js";
import { toRow } from "../domain/row.js";
import { appendLeadRow } from "./sheets.js";
import { buildChannelText } from "./notify.js";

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
