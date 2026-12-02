import type { Deal } from "../domain/options.js";

const escapeHtml = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function buildChannelText(userInfo: string, deal: Deal): string {
  const dealWord = deal === "buy" ? "Покупка" : "Продажа";
  return (
    `🔔 <b>От пользователя ${escapeHtml(userInfo)} поступила новая заявка!</b>\n` +
    `Тип: ${escapeHtml(dealWord)}`
  );
}
