import { afterAll, describe, expect, it } from "vitest";

const required = [
  "BOT_TOKEN",
  "GOOGLE_SHEETS_CREDENTIALS",
  "GOOGLE_SHEETS_ID",
  "CHANNEL_ID",
];
const hasEnv = required.every((k) => Boolean(process.env[k]));

interface AddSheetResponse {
  replies: { addSheet: { properties: { sheetId: number } } }[];
}

interface ValuesResponse {
  values?: string[][];
}

describe.skipIf(!hasEnv)("Google Sheets (интеграция)", () => {
  const title = `_it_${Date.now()}`;
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${process.env.GOOGLE_SHEETS_ID}`;
  let sheets: typeof import("../../src/services/sheets.js");
  let sheetId: number | undefined;

  it("дописывает строку и читает её обратно", async () => {
    // Динамический импорт: при skip модуль не грузится и config не требует env.
    sheets = await import("../../src/services/sheets.js");
    const token = await sheets.getAccessToken();
    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const created = await fetch(`${base}:batchUpdate`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        requests: [{ addSheet: { properties: { title } } }],
      }),
    });
    expect(created.status).toBe(200);

    const createdBody = (await created.json()) as AddSheetResponse;
    sheetId = createdBody.replies[0].addSheet.properties.sheetId;

    const row = ["Квартира (Новостройка)", "Студия", "30–50 м²"];
    await sheets.appendLeadRow(title, row);

    const read = await fetch(
      `${base}/values/${encodeURIComponent(title)}!A1:C1`,
      { headers },
    );
    const readBody = (await read.json()) as ValuesResponse;
    expect(readBody.values).toEqual([row]);
  }, 30_000);

  afterAll(async () => {
    if (!sheets || sheetId === undefined) return;
    const token = await sheets.getAccessToken();
    await fetch(`${base}:batchUpdate`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ requests: [{ deleteSheet: { sheetId } }] }),
    });
  });
});
