import { readFileSync } from "node:fs";
import { JWT } from "google-auth-library";
import { config } from "../config.js";
import { logger } from "../logger.js";

const credentials = JSON.parse(
  readFileSync(config.GOOGLE_SHEETS_CREDENTIALS, "utf8"),
) as { client_email: string; private_key: string };

const jwt = new JWT({
  email: credentials.client_email,
  key: credentials.private_key,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

export async function getAccessToken(): Promise<string> {
  const { token } = await jwt.getAccessToken();
  if (!token) throw new Error("Не удалось получить access token Google Sheets");
  return token;
}

export async function appendLeadRow(
  sheetName: string,
  row: string[],
): Promise<void> {
  const token = await getAccessToken();

  const range = encodeURIComponent(`${sheetName}!A1`);
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${config.GOOGLE_SHEETS_ID}` +
    `/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ values: [row] }),
  });

  if (!res.ok) {
    throw new Error(
      `Sheets append failed (${res.status}): ${await res.text()}`,
    );
  }

  logger.info("Lead saved to sheet", { sheetName, cols: row.length });
}
