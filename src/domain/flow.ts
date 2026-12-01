import type { AreaGroup, BudgetGroup, Deal, Kind } from "./options.js";

export type Step =
  | "menu"
  | "kind"
  | "category"
  | "area"
  | "land"
  | "floors"
  | "district"
  | "budget"
  | "urgency"
  | "cadastral"
  | "contact"
  | "done";

export interface LeadState {
  deal?: Deal;
  kind?: Kind;
  category?: string;
  area?: string;
  land?: string;
  floors?: string;
  district?: string;
  budget?: string;
  urgency?: string;
  cadastral?: string;
  contact?: string;
}

export function areaGroup(kind: Kind): AreaGroup | null {
  switch (kind) {
    case "flat_new":
    case "flat_old":
      return "flat";
    case "house":
      return "house";
    case "dacha":
      return "dacha";
    default:
      return null;
  }
}

export function budgetGroup(kind: Kind): BudgetGroup {
  switch (kind) {
    case "dacha":
    case "land":
      return "cheap";
    case "flat_old":
      return "resale";
    default:
      return "default";
  }
}

/** Единственный источник правды о порядке шагов. */
export function nextStep(from: Step, s: LeadState): Step {
  const kind = s.kind ?? "other";
  const deal = s.deal ?? "buy";

  switch (from) {
    case "menu":
      return "kind";

    case "kind":
      if (kind === "flat_new" || kind === "flat_old") return "category";
      if (kind === "house" || kind === "dacha") return "area";
      if (kind === "land") return "land";
      return "district";

    case "category":
      return "area";

    case "area":
      return kind === "house" || kind === "dacha" ? "land" : "district";

    case "land":
      return kind === "land" ? "district" : "floors";

    case "floors":
      return "district";

    case "district":
      return deal === "buy" ? "budget" : "urgency";

    case "budget":
      return "urgency";

    case "urgency":
      return deal === "buy" ? "contact" : "cadastral";

    case "cadastral":
      return "contact";

    case "contact":
      return "done";

    case "done":
      return "done";
  }
}
