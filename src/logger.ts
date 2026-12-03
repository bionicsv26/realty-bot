import pino from "pino";
import type { DialogLogger } from "@bionicsv/grammy-dialogs";
import { config } from "./config.js";

const targets: pino.TransportTargetOptions[] = [
  { target: "pino/file", options: { destination: 1 } },
];

if (config.LOG_FILE) {
  targets.push({
    target: "pino-roll",
    options: {
      file: config.LOG_FILE,
      extension: ".log",
      size: "10m",
      limit: { count: 10 },
      mkdir: true,
    },
  });
}

const base = pino(
  {
    level: config.LOG_LEVEL,
    redact: { paths: ["state.contact", "contact"], censor: "[redacted]" },
  },
  pino.transport({ targets }),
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
