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
