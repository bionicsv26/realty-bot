import { describe, expect, it } from "vitest";
import { toRow } from "../src/domain/row.js";

describe("порядок колонок выгрузки", () => {
  it("покупка: бюджет на пятой позиции", () => {
    expect(
      toRow({
        deal: "buy",
        kind: "flat_new",
        category: "studio",
        area: "30_50",
        district: "zarechensky",
        budget: "5_7",
        urgency: "1m",
        contact: "@ivanov",
      }),
    ).toEqual([
      "Квартира (Новостройка)",
      "Студия",
      "30–50 м²",
      "",
      "5–7 млн ₽",
      "",
      "Зареченский",
      "В течение 1 месяца",
      "@ivanov",
    ]);
  });

  it("продажа: кадастр на восьмой позиции, бюджета нет", () => {
    expect(
      toRow({
        deal: "sell",
        kind: "dacha",
        area: "70_100",
        land: "6_10",
        floors: "2",
        district: "privokzalny",
        urgency: "gt2m",
        cadastral: "71:30:000000:123",
        contact: "+79000000000",
      }),
    ).toEqual([
      "Дача",
      "",
      "70–100 м²",
      "6–10 соток",
      "2 этажа",
      "Привокзальный",
      "Более 2 месяцев",
      "71:30:000000:123",
      "+79000000000",
    ]);
  });

  it("пустая заявка даёт девять пустых ячеек", () => {
    expect(toRow({})).toEqual(Array(9).fill(""));
  });
});
