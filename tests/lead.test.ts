import { describe, expect, it } from "vitest";
import { createDialogTest } from "@bionicsv/grammy-dialogs/testing";
import { createLeadDialog } from "../src/dialogs/lead.dialog.js";
import type { LeadState } from "../src/domain/flow.js";

async function setup(ok = true) {
  const calls: LeadState[] = [];
  const t = await createDialogTest({
    dialogs: [
      createLeadDialog(async (s) => {
        calls.push({ ...s });
        return ok;
      }),
    ],
    rootDialogId: "lead",
  });
  await t.sendText("/start");
  return { t, calls };
}

describe("заявка на недвижимость", () => {
  it("покупка квартиры-новостройки доходит до конца", async () => {
    const { t, calls } = await setup();
    await t.click("buy");
    await t.click("flat_new");
    await t.click("studio");
    await t.click("30_50");
    await t.click("zarechensky");
    await t.click("5_7");
    await t.click("1m");
    await t.sendText("@ivanov");

    expect(t.frame()?.window).toBe("done");
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      deal: "buy",
      kind: "flat_new",
      category: "studio",
      area: "30_50",
      district: "zarechensky",
      budget: "5_7",
      urgency: "1m",
      contact: "@ivanov",
    });
  });

  it("продажа дачи с пропуском кадастра", async () => {
    const { t, calls } = await setup();
    await t.click("sell");
    await t.click("dacha");
    await t.click("70_100");
    await t.click("6_10");
    await t.click("2");
    await t.click("privokzalny");
    await t.click("gt2m");
    await t.click("skip");
    await t.sendText("+79000000000");

    expect(t.frame()?.window).toBe("done");
    expect(calls[0]).toMatchObject({
      deal: "sell",
      kind: "dacha",
      area: "70_100",
      land: "6_10",
      floors: "2",
      district: "privokzalny",
      urgency: "gt2m",
    });
    expect(calls[0].cadastral).toBeUndefined();
  });

  it("продажа участка с вводом кадастра", async () => {
    const { t, calls } = await setup();
    await t.click("sell");
    await t.click("land");
    await t.click("6_10");
    await t.click("central");
    await t.click("asap");
    await t.sendText("71:30:000000:123");
    await t.sendText("whatsapp +79000000000");

    expect(t.frame()?.window).toBe("done");
    expect(calls[0].cadastral).toBe("71:30:000000:123");
    expect(calls[0].budget).toBeUndefined();
  });

  it("тип «другое» идёт сразу к району", async () => {
    const { t } = await setup();
    await t.click("buy");
    await t.click("other");
    expect(t.frame()?.window).toBe("district");
  });

  it("дом спрашивает площадь, участок и этажность", async () => {
    const { t } = await setup();
    await t.click("buy");
    await t.click("house");
    expect(t.frame()?.window).toBe("area");
    await t.click("lt70");
    expect(t.frame()?.window).toBe("land");
    await t.click("lt6");
    expect(t.frame()?.window).toBe("floors");
    await t.click("1");
    expect(t.frame()?.window).toBe("district");
  });

  it("неактуальный вариант площади игнорируется", async () => {
    const { t } = await setup();
    await t.click("buy");
    await t.click("flat_new");
    await t.click("studio");
    await t.click("lt70"); // вариант для дома, не для квартиры

    expect(t.frame()?.window).toBe("area");
    expect(t.data().area).toBeUndefined();
  });

  it("при сбое записи пользователь остаётся на вводе контакта", async () => {
    const { t, calls } = await setup(false);
    await t.click("buy");
    await t.click("other");
    await t.click("central");
    await t.click("lt5");
    await t.click("asap");
    await t.sendText("@ivanov");

    expect(t.frame()?.window).toBe("contact");
    expect(t.data().error).toBeTruthy();
    expect(calls).toHaveLength(1);
  });

  it("повторные круги не плодят сообщений", async () => {
    const { t } = await setup();
    for (let i = 0; i < 3; i++) {
      await t.click("buy");
      await t.click("other");
      await t.click("central");
      await t.click("lt5");
      await t.click("asap");
      await t.sendText("@ivanov");
      await t.click("menu");
    }

    const sent = t.methods().filter((m) => m === "sendMessage").length;
    expect(sent).toBe(1);
    expect(t.frame()?.window).toBe("menu");
    expect(t.data().deal).toBeUndefined();
  });
});
