import type { DialogLogger } from "@bionicsv/grammy-dialogs";

const fmt = (
  level: string,
  message: string,
  meta?: Record<string, unknown>,
): string =>
  `${new Date().toISOString()} ${level} ${message}${meta ? " " + JSON.stringify(meta) : ""}`;

export const logger: DialogLogger = {
  debug: (m, meta) => console.debug(fmt("DEBUG", m, meta)),
  info: (m, meta) => console.info(fmt("INFO", m, meta)),
  warn: (m, meta) => console.warn(fmt("WARN", m, meta)),
  error: (m, meta) => console.error(fmt("ERROR", m, meta)),
};
