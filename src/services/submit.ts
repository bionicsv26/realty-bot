import type { LeadState } from "../domain/flow.js";
import { logger } from "../logger.js";

/** Шаг 5 заменит это записью в Sheets и уведомлением в канал. */
export async function submitLead(
  state: LeadState,
  userInfo: string,
): Promise<void> {
  logger.info("Lead captured", { state: { ...state }, userInfo });
}
