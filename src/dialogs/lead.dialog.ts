import { InlineKeyboard } from "grammy";
import {
  createDialogKit,
  type WindowActionHandler,
} from "@bionicsv/grammy-dialogs";
import {
  AREAS,
  BUDGETS,
  CATEGORIES,
  DISTRICTS,
  FLOORS,
  KINDS,
  LAND_AREAS,
  URGENCIES,
  type Kind,
  type Option,
} from "../domain/options.js";
import {
  areaGroup,
  budgetGroup,
  nextStep,
  type LeadState,
  type Step,
} from "../domain/flow.js";
import { submitLead } from "../services/submit.js";
import z from "zod";

type Action = WindowActionHandler<LeadState, Step>;

const { dialog } = createDialogKit<LeadState, Step>();

// ─── Хелперы ────────────────────────────────────────────────────────────────
function kbOf(options: readonly Option[], perRow = 2): InlineKeyboard {
  const kb = new InlineKeyboard();
  options.forEach((o, i) => {
    kb.text(o.label, o.id);
    if ((i + 1) % perRow === 0) kb.row();
  });
  return kb;
}

function uniq(...groups: readonly (readonly Option[])[]): Option[] {
  const seen = new Map<string, Option>();
  for (const g of groups)
    for (const o of g) if (!seen.has(o.id)) seen.set(o.id, o);
  return [...seen.values()];
}

/**
 * Экшены окна должны быть объявлены статически, а набор вариантов зависит
 * от состояния. Регистрируем объединение и проверяем принадлежность в рантайме.
 */
function pick(
  all: readonly Option[],
  visible: (s: LeadState) => readonly Option[],
  apply: (s: LeadState, id: string) => void,
  from: Step,
): Record<string, Action> {
  const out: Record<string, Action> = {};
  for (const o of all) {
    out[o.id] = async (ctx, m) => {
      if (!visible(ctx.data).some((v) => v.id === o.id)) return m.show(ctx);
      apply(ctx.data, o.id);
      await m.goTo(ctx, nextStep(from, ctx.data));
    };
  }
  return out;
}

const ALL_CATEGORIES = uniq(CATEGORIES.flat_new, CATEGORIES.flat_old);
const ALL_AREAS = uniq(AREAS.flat, AREAS.house, AREAS.dacha);
const ALL_BUDGETS = uniq(BUDGETS.cheap, BUDGETS.resale, BUDGETS.default);

const categoriesOf = (s: LeadState) =>
  CATEGORIES[s.kind === "flat_old" ? "flat_old" : "flat_new"];
const areasOf = (s: LeadState) => AREAS[areaGroup(s.kind ?? "other") ?? "flat"];
const budgetsOf = (s: LeadState) => BUDGETS[budgetGroup(s.kind ?? "other")];
const always = (options: readonly Option[]) => () => options;

const WELCOME =
  "👋 Добро пожаловать в бот брокера Александра Александрова «Недвижимость Ставрополя 24/7»!\n" +
  "Готов помочь с недвижимостью Ставрополя.\n" +
  "Вы мечтаете — Я воплощаю! 💫";

// ─── Диалог ─────────────────────────────────────────────────────────────────
export function createLeadDialog() {
  return dialog({
    id: "lead",
    initialData: (): LeadState => ({}),
    windows: [
      {
        id: "menu",
        disableBackButton: true,
        render: () => ({
          text: WELCOME,
          keyboard: new InlineKeyboard()
            .text("🏠 Хочу купить", "buy")
            .text("🏠 Хочу продать", "sell")
            .row()
            .url("Информация", "https://taplink.cc/alexandrovrealty"),
        }),
        actions: {
          buy: async (ctx, m) => {
            ctx.data.deal = "buy";
            await m.goTo(ctx, nextStep("menu", ctx.data));
          },
          sell: async (ctx, m) => {
            ctx.data.deal = "sell";
            await m.goTo(ctx, nextStep("menu", ctx.data));
          },
        },
      },

      {
        id: "kind",
        render: (ctx) => ({
          text: `Выберите тип недвижимости который хотите ${ctx.data.deal === "sell" ? "продать" : "купить"}:`,
          keyboard: kbOf(KINDS),
        }),
        actions: pick(
          KINDS,
          always(KINDS),
          (s, id) => {
            s.kind = id as Kind;
          },
          "kind",
        ),
      },

      {
        id: "category",
        render: (ctx) => ({
          text: "Выберите:",
          keyboard: kbOf(categoriesOf(ctx.data)),
        }),
        actions: pick(
          ALL_CATEGORIES,
          categoriesOf,
          (s, id) => {
            s.category = id;
          },
          "category",
        ),
      },

      {
        id: "area",
        render: (ctx) => ({
          text: "Выберите площадь недвижимости:",
          keyboard: kbOf(areasOf(ctx.data)),
        }),
        actions: pick(
          ALL_AREAS,
          areasOf,
          (s, id) => {
            s.area = id;
          },
          "area",
        ),
      },

      {
        id: "land",
        render: () => ({
          text: "Выберите площадь земельного участка:",
          keyboard: kbOf(LAND_AREAS),
        }),
        actions: pick(
          LAND_AREAS,
          always(LAND_AREAS),
          (s, id) => {
            s.land = id;
          },
          "land",
        ),
      },

      {
        id: "floors",
        render: () => ({
          text: "Выберите количество этажей:",
          keyboard: kbOf(FLOORS),
        }),
        actions: pick(
          FLOORS,
          always(FLOORS),
          (s, id) => {
            s.floors = id;
          },
          "floors",
        ),
      },

      {
        id: "district",
        render: () => ({
          text: "Выберите район в Туле:",
          keyboard: kbOf(DISTRICTS, 1),
        }),
        actions: pick(
          DISTRICTS,
          always(DISTRICTS),
          (s, id) => {
            s.district = id;
          },
          "district",
        ),
      },

      {
        id: "budget",
        render: (ctx) => ({
          text: "Ваш планируемый бюджет:",
          keyboard: kbOf(budgetsOf(ctx.data), 1),
        }),
        actions: pick(
          ALL_BUDGETS,
          budgetsOf,
          (s, id) => {
            s.budget = id;
          },
          "budget",
        ),
      },

      {
        id: "urgency",
        render: () => ({
          text: "Какие желаемые сроки совершения сделки:",
          keyboard: kbOf(URGENCIES, 1),
        }),
        actions: pick(
          URGENCIES,
          always(URGENCIES),
          (s, id) => {
            s.urgency = id;
          },
          "urgency",
        ),
      },

      {
        id: "cadastral",
        render: () => ({
          text:
            "Для ускорения предварительной проверки недвижимости введите кадастровый номер " +
            "или нажмите «Пропустить».",
          keyboard: new InlineKeyboard().text("⏭️ Пропустить", "skip"),
        }),
        inputSchema: z.string().trim().min(1).max(64),
        onInput: async (ctx, m, _t, value) => {
          ctx.data.cadastral = value;
          await m.goTo(ctx, nextStep("cadastral", ctx.data));
        },
        actions: {
          skip: async (ctx, m) => {
            await m.goTo(ctx, nextStep("cadastral", ctx.data));
          },
        },
      },

      {
        id: "contact",
        render: () => ({
          text:
            "Пожалуйста, введите контакты для связи:\n" +
            "Номер телефона, Telegram username, WhatsApp, ВКонтакте или ссылку на бот.",
        }),
        inputSchema: z.string().trim().min(3).max(200),
        onInput: async (ctx, m, _t, value) => {
          ctx.data.contact = value;

          const u = ctx.from;
          const fullName = [u?.first_name, u?.last_name]
            .filter(Boolean)
            .join(" ");
          const userInfo = u?.username
            ? `${fullName} (@${u.username})`.trim()
            : fullName || String(u?.id ?? "");

          await submitLead(ctx.data, userInfo);
          await m.goTo(ctx, nextStep("contact", ctx.data));
        },
      },

      {
        id: "done",
        disableBackButton: true,
        render: () => ({
          text:
            "Спасибо за обращение! Я свяжусь с Вами в ближайшее время.\n\n" +
            "Вернуться в главное меню?",
          keyboard: new InlineKeyboard().text("Да", "menu"),
        }),
        actions: {
          menu: (ctx, m) => m.restart(ctx, "lead"),
        },
      },
    ],
  });
}
