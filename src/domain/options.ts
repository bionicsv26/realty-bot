export type Deal = "buy" | "sell";
export type Kind =
  | "flat_new"
  | "flat_old"
  | "house"
  | "dacha"
  | "land"
  | "other";
export type AreaGroup = "flat" | "house" | "dacha";
export type BudgetGroup = "cheap" | "resale" | "default";

export interface Option {
  id: string;
  label: string;
}

/** Подписи уходят в Google Sheets — менять их нельзя, таблица живая. */
export const KINDS: readonly Option[] = [
  { id: "flat_new", label: "Квартира (Новостройка)" },
  { id: "flat_old", label: "Квартира (Вторичная)" },
  { id: "house", label: "Дом" },
  { id: "dacha", label: "Дача" },
  { id: "land", label: "Земельный участок" },
  { id: "other", label: "Другое" },
];

export const CATEGORIES: Record<"flat_new" | "flat_old", readonly Option[]> = {
  flat_new: [
    { id: "studio", label: "Студия" },
    { id: "1k", label: "1к (Е-2)" },
    { id: "2k", label: "2к (Е-3)" },
    { id: "3k", label: "3к (Е-4)" },
    { id: "other", label: "Другое" },
  ],
  flat_old: [
    { id: "1", label: "1-комнатная" },
    { id: "2", label: "2-комнатная" },
    { id: "3", label: "3-комнатная" },
    { id: "4", label: "4-комнатная" },
    { id: "5", label: "5-комнатная" },
    { id: "other", label: "Другое" },
  ],
};

export const AREAS: Record<AreaGroup, readonly Option[]> = {
  flat: [
    { id: "lt30", label: "до 30 м²" },
    { id: "30_50", label: "30–50 м²" },
    { id: "50_70", label: "50–70 м²" },
    { id: "70_100", label: "70–100 м²" },
    { id: "gt100", label: "100+ м²" },
  ],
  house: [
    { id: "lt70", label: "до 70 м²" },
    { id: "70_90", label: "70–90 м²" },
    { id: "90_120", label: "90–120 м²" },
    { id: "120_150", label: "120–150 м²" },
    { id: "gt150", label: "150+ м²" },
  ],
  dacha: [
    { id: "lt30", label: "до 30 м²" },
    { id: "30_50", label: "30–50 м²" },
    { id: "50_70", label: "50–70 м²" },
    { id: "70_100", label: "70–100 м²" },
    { id: "gt100", label: "100+ м²" },
  ],
};

export const LAND_AREAS: readonly Option[] = [
  { id: "lt6", label: "до 6 соток" },
  { id: "6_10", label: "6–10 соток" },
  { id: "10_15", label: "10–15 соток" },
  { id: "gt15", label: "15+ соток" },
];

export const FLOORS: readonly Option[] = [
  { id: "1", label: "1 этаж" },
  { id: "2", label: "2 этажа" },
];

export const DISTRICTS: readonly Option[] = [
  { id: "central", label: "Центральный" },
  { id: "proletarsky", label: "Пролетарский" },
  { id: "zarechensky", label: "Зареченский" },
  { id: "sovetsky", label: "Советский" },
  { id: "privokzalny", label: "Привокзальный" },
  { id: "other", label: "Другое" },
];

export const BUDGETS: Record<BudgetGroup, readonly Option[]> = {
  cheap: [
    { id: "lt1", label: "до 1 млн ₽" },
    { id: "1_3", label: "1–3 млн ₽" },
    { id: "3_5", label: "3–5 млн ₽" },
  ],
  resale: [
    { id: "lt3", label: "до 3 млн ₽" },
    { id: "3_5", label: "3–5 млн ₽" },
    { id: "5_7", label: "5–7 млн ₽" },
    { id: "7_10", label: "7–10 млн ₽" },
    { id: "gt10", label: "10+ млн ₽" },
  ],
  default: [
    { id: "lt5", label: "до 5 млн ₽" },
    { id: "5_7", label: "5–7 млн ₽" },
    { id: "7_10", label: "7–10 млн ₽" },
    { id: "gt10", label: "10+ млн ₽" },
  ],
};

export const URGENCIES: readonly Option[] = [
  { id: "asap", label: "Срочно" },
  { id: "1m", label: "В течение 1 месяца" },
  { id: "1_2m", label: "В течение 1–2 месяцев" },
  { id: "gt2m", label: "Более 2 месяцев" },
  { id: "other", label: "Другое" },
];

export function labelOf(
  options: readonly Option[],
  id: string | undefined,
): string {
  if (!id) return "";
  return options.find((o) => o.id === id)?.label ?? "";
}

export function uniq(...groups: readonly (readonly Option[])[]): Option[] {
  const seen = new Map<string, Option>();
  for (const g of groups)
    for (const o of g) if (!seen.has(o.id)) seen.set(o.id, o);
  return [...seen.values()];
}

export const ALL_CATEGORIES = uniq(CATEGORIES.flat_new, CATEGORIES.flat_old);
export const ALL_AREAS = uniq(AREAS.flat, AREAS.house, AREAS.dacha);
export const ALL_BUDGETS = uniq(BUDGETS.cheap, BUDGETS.resale, BUDGETS.default);

export function labelIn(
  groups: readonly (readonly Option[])[],
  id: string | undefined,
): string {
  if (!id) return "";
  for (const g of groups) {
    const hit = g.find((o) => o.id === id);
    if (hit) return hit.label;
  }
  return "";
}
