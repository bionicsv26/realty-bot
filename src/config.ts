import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("production"),
  HTTPS_PROXY: z.url().optional(),
  BOT_TOKEN: z.string().min(1, "BOT_TOKEN обязателен"),
  GOOGLE_SHEETS_CREDENTIALS: z.string().min(1),
  GOOGLE_SHEETS_ID: z.string().min(1),
  CHANNEL_ID: z.coerce.number().int(),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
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
