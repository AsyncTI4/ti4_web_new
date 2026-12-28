import assert from "node:assert/strict";
import { resolve } from "node:path";
import { test } from "node:test";
import { createServer } from "vite";

Object.defineProperty(globalThis, "navigator", {
  value: { language: "ru-RU" },
  configurable: true,
});
globalThis.localStorage = { getItem: () => null };
globalThis.document = { documentElement: { lang: "en" } };

async function setup(t, failDownload = false) {
  const server = await createServer({
    configFile: false,
    logLevel: "silent",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias: { "@": resolve("src") } },
    plugins: [
      {
        name: "simulate-download-error",
        enforce: "pre",
        load(id) {
          if (failDownload && id.endsWith("/i18n/russian.ts")) {
            throw new Error("offline");
          }
        },
      },
    ],
  });
  t.after(() => server.close());
  const load = (path) => server.ssrLoadModule("/src/" + path + ".ts");
  return { load, language: await load("i18n/language") };
}

test("automatic follows the browser for legacy games and honors explicit game languages", async (t) => {
  const { language } = await setup(t);
  language.setGameLanguage("legacy", undefined);
  language.setGameLanguage("english", "en");
  assert.equal(
    language.requestedLanguage(language.useLanguageStore.getState(), "legacy"),
    "ru",
  );
  assert.equal(
    language.requestedLanguage(language.useLanguageStore.getState(), "english"),
    "en",
  );
});

test("a superseded download cannot change English messages, cards or tile art", async (t) => {
  const { load, language } = await setup(t);
  const { getLocale } = await load("i18n/translate");
  const { actionCards } = await load("entities/data/actionCards");
  const { getTileImage } = await load("entities/lookup/tileImages");
  const original = structuredClone(actionCards);
  const pending = language.settleLanguage("ru");
  await language.settleLanguage("en");
  await pending;
  assert.equal(getLocale(), undefined);
  assert.deepEqual(actionCards, original);
  assert.doesNotMatch(getTileImage("112_Mecatol.png"), /tiles\/ru/);
});

test("worded token pictures follow the language and others keep their path", async (t) => {
  const { load, language } = await setup(t);
  const { getTranslatedImagePath } = await load(
    "entities/lookup/translatedImages",
  );
  const speaker = "/tokens/token_speaker.png";
  await language.settleLanguage("ru");
  assert.equal(getTranslatedImagePath(speaker), "/tokens/ru/token_speaker.png");
  assert.equal(
    getTranslatedImagePath("/general/Expeditions.png"),
    "/general/ru/Expeditions.png",
  );
  assert.equal(
    getTranslatedImagePath("/tokens/token_frontier.png"),
    "/tokens/token_frontier.png",
  );
  await language.settleLanguage("en");
  assert.equal(getTranslatedImagePath(speaker), speaker);
});

test("the Styx point is named after the planet's legendary ability", async (t) => {
  const { load, language } = await setup(t);
  const { translateServerTexts } = await load("i18n/serverTexts");
  const styx = { key: "A Song Like Marrow", name: "A Song Like Marrow", revealed: true };
  const objectives = {
    stage1Objectives: [],
    stage2Objectives: [],
    customObjectives: [styx],
    allObjectives: [styx],
  };
  const shown = () =>
    translateServerTexts({ objectives }).objectives.customObjectives[0].name;
  await language.settleLanguage("ru");
  assert.equal(shown(), "Песнь О Сути Всего");
  await language.settleLanguage("en");
  assert.equal(shown(), "A Song Like Marrow");
});

test("Russian copies match their original and English round trips exactly", async (t) => {
  const { load, language } = await setup(t);
  const { actionCards } = await load("entities/data/actionCards");
  const { abilities } = await load("entities/data/abilities");
  const { describeScoreEntry } = await load("i18n/serverTexts");
  const original = structuredClone({ actionCards, abilities });
  const name = (alias) => actionCards.find((card) => card.alias === alias).name;
  const english = name("assassin");
  const score = {
    type: "CUSTODIAN",
    state: "SCORED",
    description: "Custodians Point",
  };
  await language.settleLanguage("ru");
  assert.notEqual(name("assassin"), english);
  for (const alias of ["assassin2", "assassin3", "assassin4"]) {
    assert.equal(name(alias), name("assassin"));
  }
  assert.notEqual(describeScoreEntry(score), score.description);
  await language.settleLanguage("en");
  assert.equal(describeScoreEntry(score), score.description);
  assert.deepEqual({ actionCards, abilities }, original);
});

test("flavor text is Russian or hidden on translated cards and restored in English", async (t) => {
  const { load, language } = await setup(t);
  const { actionCards } = await load("entities/data/actionCards");
  const { relics } = await load("entities/data/relics");
  const { explorations } = await load("entities/data/explorations");
  const { leaders } = await load("entities/data/leaders");
  const { planets } = await load("entities/data/planets");
  const original = structuredClone({ actionCards, relics, leaders, planets });
  const ocean = () => planets.find(({ id }) => id === "ocean4");
  const relic = (alias) => relics.find((item) => item.alias === alias);
  await language.settleLanguage("ru");
  assert.match(relic("shard").flavourText, /[а-я]{3}/);
  assert.equal(ocean().name, "Минерализованная вода");
  assert.match(ocean().flavourText, /[а-я]{3}/);
  for (const card of [...actionCards, ...relics, ...explorations, ...leaders]) {
    const flavor = card.flavorText ?? card.flavourText;
    if (!flavor || !/[а-я]{3}/.test(card.text ?? card.abilityText)) continue;
    assert.match(flavor, /[А-Яа-я]{3}/, card.alias ?? card.id);
  }
  await language.settleLanguage("en");
  assert.deepEqual({ actionCards, relics, leaders, planets }, original);
});

test("failed Russian download leaves a usable English board", async (t) => {
  const { language } = await setup(t, true);
  t.mock.method(console, "error", () => {});
  language.setGameLanguage("game", "ru");
  await language.settleLanguage("ru");
  const state = language.useLanguageStore.getState();
  assert.equal(state.settled, "en");
  assert.equal(state.failed, "ru");
  assert.equal(language.isGameLanguageSettled(state, "game"), true);
  assert.equal(document.documentElement.lang, "en");
});

test("dashboard drafts survive language switches only for the editing user", async (t) => {
  const { load, language } = await setup(t);
  const { createSettingsDraft, changesForUser } = await load(
    "domains/dashboard/settingsDraft",
  );
  const draft = createSettingsDraft();
  const changes = { personalPingInterval: 24 };
  draft.setState({ userId: "one", changes });
  await language.settleLanguage("ru");
  assert.deepEqual(changesForUser(draft.getState(), "one"), changes);
  assert.deepEqual(changesForUser(draft.getState(), "two"), {});
  assert.deepEqual(changesForUser(createSettingsDraft().getState(), "one"), {});
});

test("Fracture positions follow the language and other positions stay", async (t) => {
  const { load, language } = await setup(t);
  const { getPositionLabel } = await load("i18n/positionLabel");
  assert.equal(getPositionLabel("frac4"), "frac4");
  await language.settleLanguage("ru");
  assert.equal(getPositionLabel("frac12"), "разлом12");
  assert.equal(getPositionLabel("305"), "305");
});
