import { Bot, session, type BotConfig } from "grammy";
import { HttpsProxyAgent } from "https-proxy-agent";
import { sequentialize } from "@grammyjs/runner";
import {
  DialogManager,
  type DialogContext,
  type DialogSession,
} from "@bionicsv/grammy-dialogs";
import { config } from "./config.js";
import { flushLogs, logger } from "./logger.js";
import { createLeadDialog } from "./dialogs/lead.dialog.js";
import type { LeadState, Step } from "./domain/flow.js";
import { submitLead } from "./services/submit.js";

type Ctx = DialogContext<LeadState>;

const clientConfig: BotConfig<Ctx> =
  config.NODE_ENV === "development" && config.HTTPS_PROXY
    ? {
        client: {
          baseFetchConfig: {
            agent: new HttpsProxyAgent(config.HTTPS_PROXY, { keepAlive: true }),
          },
        },
      }
    : {};

const bot = new Bot<Ctx>(config.BOT_TOKEN, clientConfig);

// Порядок важен: сначала сериализация апдейтов, потом сессия.
bot.use(sequentialize((ctx) => ctx.chat?.id.toString()));
bot.use(session({ initial: (): DialogSession => ({ stack: [] }) }));

const manager = new DialogManager<LeadState, Step>({
  rootDialogId: "lead",
  logger,
  negotiateLanguage: false,
  maxHistory: 20,
});
manager.registerDialog(createLeadDialog(submitLead));

bot.command("start", (ctx) => manager.restart(ctx, "lead"));

// Удаляем входящие текстовые сообщения в личке — как в оригинале.
bot.use(async (ctx, next) => {
  await next();
  if (ctx.chat?.type === "private" && ctx.message?.text) {
    await ctx.deleteMessage().catch(() => {});
  }
});

bot.use(manager.middleware());

bot.catch((err) => {
  logger.error("Unhandled bot error", { error: String(err.error) });
});

let stopping = false;

async function shutdown(signal: string): Promise<void> {
  if (stopping) return;
  stopping = true;
  logger.info("Shutting down", { signal });
  await bot.stop().catch(() => {});
  flushLogs();
  process.exit(0);
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

void bot
  .start({
    drop_pending_updates: true,
    onStart: (me) => logger.info("Polling started", { username: me.username }),
  })
  .catch((err) => {
    if (stopping) return; // штатная остановка, не ошибка
    logger.error("Polling failed", { error: String(err) });
    flushLogs();
    process.exit(1);
  });
