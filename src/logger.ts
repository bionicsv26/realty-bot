import pino from "pino";
import type { DialogLogger } from "@bionicsv/grammy-dialogs";
import { config } from "./config.js";

const base = pino(
  {
    level: config.LOG_LEVEL,
    // Контакты пользователей не должны уезжать в логи в открытом виде.
    redact: { paths: ["state.contact", "contact"], censor: "[redacted]" },
  },
  pino.transport({
    targets: [
      // stdout — для Docker и системы сбора логов
      { target: "pino/file", options: { destination: 1 } },
      // файл с ротацией по 10 МБ, храним 10 файлов
      {
        target: "pino-roll",
        options: {
          file: "logs/bot",
          extension: ".log",
          size: "10m",
          limit: { count: 10 },
          mkdir: true,
        },
      },
    ],
  }),
);

const wrap =
  (level: "debug" | "info" | "warn" | "error") =>
  (message: string, meta?: Record<string, unknown>): void =>
    base[level](meta ?? {}, message);

export const logger: DialogLogger = {
  debug: wrap("debug"),
  info: wrap("info"),
  warn: wrap("warn"),
  error: wrap("error"),
};

export const flushLogs = (): void => base.flush();
