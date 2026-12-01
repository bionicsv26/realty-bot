import { describe, expect, it } from "vitest";
import {
  budgetGroup,
  nextStep,
  type LeadState,
  type Step,
} from "../src/domain/flow.js";
import type { Deal, Kind } from "../src/domain/options.js";

function walk(kind: Kind, deal: Deal): Step[] {
  const s: LeadState = { kind, deal };
  const path: Step[] = ["kind"];
  let cur: Step = "kind";
  for (let i = 0; i < 20 && cur !== "done"; i++) {
    cur = nextStep(cur, s);
    path.push(cur);
  }
  return path;
}

describe("маршрут заявки", () => {
  it("квартира-новостройка, покупка", () => {
    expect(walk("flat_new", "buy")).toEqual([
      "kind",
      "category",
      "area",
      "district",
      "budget",
      "urgency",
      "contact",
      "done",
    ]);
  });

  it("квартира-вторичка, продажа", () => {
    expect(walk("flat_old", "sell")).toEqual([
      "kind",
      "category",
      "area",
      "district",
      "urgency",
      "cadastral",
      "contact",
      "done",
    ]);
  });

  it("дом, покупка", () => {
    expect(walk("house", "buy")).toEqual([
      "kind",
      "area",
      "land",
      "floors",
      "district",
      "budget",
      "urgency",
      "contact",
      "done",
    ]);
  });

  it("дача, продажа", () => {
    expect(walk("dacha", "sell")).toEqual([
      "kind",
      "area",
      "land",
      "floors",
      "district",
      "urgency",
      "cadastral",
      "contact",
      "done",
    ]);
  });

  it("земельный участок, покупка", () => {
    expect(walk("land", "buy")).toEqual([
      "kind",
      "land",
      "district",
      "budget",
      "urgency",
      "contact",
      "done",
    ]);
  });

  it("другое, продажа", () => {
    expect(walk("other", "sell")).toEqual([
      "kind",
      "district",
      "urgency",
      "cadastral",
      "contact",
      "done",
    ]);
  });

  it("бюджетные диапазоны зависят от типа", () => {
    expect(budgetGroup("dacha")).toBe("cheap");
    expect(budgetGroup("land")).toBe("cheap");
    expect(budgetGroup("flat_old")).toBe("resale");
    expect(budgetGroup("flat_new")).toBe("default");
    expect(budgetGroup("house")).toBe("default");
    expect(budgetGroup("other")).toBe("default");
  });
});
