import { z } from "zod";

const emptyToUndefined = (v: unknown): unknown => (v === "" ? undefined : v);
const optionalString = z.preprocess(emptyToUndefined, z.string().optional());
const optionalUrl = z.preprocess(emptyToUndefined, z.url().optional());

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("production"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  LOG_FILE: optionalString,
  HTTPS_PROXY: optionalUrl,
  BOT_TOKEN: z.string().min(1, "BOT_TOKEN обязателен"),
  GOOGLE_SHEETS_CREDENTIALS: z.string().min(1),
  GOOGLE_SHEETS_ID: z.string().min(1),
  CHANNEL_ID: z.coerce.number().int(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("Некорректная конфигурация окружения:");
  for (const issue of parsed.error.issues) {
    console.error(`  ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const config = parsed.data;
