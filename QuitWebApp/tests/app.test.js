const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

process.env.TZ = "Asia/Dubai";

function makeElement() {
  const element = {
    value: "",
    textContent: "",
    innerHTML: "",
    hidden: false,
    files: [],
    dataset: {},
    style: { setProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener() {},
    removeEventListener() {},
    appendChild() {},
    remove() {},
    click() {},
    focus() {},
    setAttribute() {},
    getAttribute() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    getBoundingClientRect() { return { width: 360, height: 220, left: 0, top: 0 }; },
    getContext() { return null; }
  };
  return element;
}

function loadApp() {
  const storage = new Map();
  const elements = new Map();
  const body = makeElement();
  const document = {
    body,
    addEventListener() {},
    removeEventListener() {},
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeElement());
      return elements.get(id);
    },
    querySelectorAll() { return []; },
    createElement() { return makeElement(); }
  };
  const localStorage = {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); },
    removeItem(key) { storage.delete(key); }
  };
  const window = {
    addEventListener() {},
    alert() {},
    confirm() { return true; },
    location: { reload() {} },
    devicePixelRatio: 1
  };
  const context = vm.createContext({
    console,
    document,
    window,
    localStorage,
    Blob,
    URL: { createObjectURL() { return "blob:test"; }, revokeObjectURL() {} },
    Date,
    Intl,
    Math,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    setTimeout() { return 0; },
    clearTimeout() {},
    setInterval() { return 0; },
    clearInterval() {}
  });
  const appPath = path.join(__dirname, "..", "app.js");
  const source = fs.readFileSync(appPath, "utf8") + `
    globalThis.__testApi = {
      localDayKey,
      isDayKey,
      getSmokeFreeStartMs,
      getSmokeFreeElapsedMs,
      getNicotineReductionPct,
      getNicotineMilestones,
      updateDailyNicotineHistory,
      validateBackupPayload,
      setState(next) { state = { ...JSON.parse(JSON.stringify(DEFAULT_STATE)), ...next }; },
      getState() { return JSON.parse(JSON.stringify(state)); }
    };
  `;
  vm.runInContext(source, context, { filename: appPath });
  return context.__testApi;
}

test("uses the local calendar day at the Dubai midnight boundary", () => {
  const api = loadApp();
  assert.equal(api.localDayKey(new Date("2026-12-08T21:30:00.000Z")), "2026-12-09");
  assert.equal(api.isDayKey("2026-02-28"), true);
  assert.equal(api.isDayKey("2026-02-31"), false);
});

test("keeps the original quit date while timing the streak from the last cigarette", () => {
  const api = loadApp();
  const now = Date.now();
  const quitDate = new Date(now - 5 * 3600000).toISOString();
  const lastSmokeAt = new Date(now - 2 * 3600000).toISOString();
  api.setState({ quitDate, lastSmokeAt, slips: 1 });
  assert.equal(api.getSmokeFreeStartMs(), new Date(lastSmokeAt).getTime());
  assert.ok(Math.abs(api.getSmokeFreeElapsedMs() - 2 * 3600000) < 2000);

  api.setState({ quitDate, lastSmokeAt: "", slips: 1 });
  assert.equal(Number.isNaN(api.getSmokeFreeStartMs()), true);
});

test("does not claim a nicotine reduction without a current local-day NRT log", () => {
  const api = loadApp();
  api.setState({ productType: "cigarettes", dailyConsumption: 20, cigaretteStrength: "medium", nrtLogs: [] });
  assert.equal(api.getNicotineReductionPct(), null);
  assert.equal(api.getNicotineMilestones().length, 0);

  api.setState({
    productType: "cigarettes",
    dailyConsumption: 20,
    cigaretteStrength: "medium",
    nrtLogs: [{ timestamp: new Date().toISOString(), product: "gum", nicotineMg: 10, cost: 0 }]
  });
  assert.ok(Math.abs(api.getNicotineReductionPct() - 70.4545) < 0.01);
  assert.equal(api.getNicotineMilestones().at(-1).reductionPct, 90);
});

test("nicotine history contains logged estimates only", () => {
  const api = loadApp();
  api.setState({ dailyNicotineHistory: { "2026-12-08": 0 }, nrtLogs: [] });
  api.updateDailyNicotineHistory();
  assert.deepEqual(api.getState().dailyNicotineHistory, {});
});

test("backup validation restores known fields and rejects inconsistent dates", () => {
  const api = loadApp();
  const quitDate = "2026-12-08T05:15:00.000Z";
  const lastSmokeAt = "2026-12-08T21:00:00.000Z";
  const restored = api.validateBackupPayload({
    format: "quitquest-backup",
    version: 1,
    state: { profileCompleted: true, quitDate, lastSmokeAt, slips: 1, unknown: "drop me" }
  }, new Date("2026-12-09T12:00:00.000Z").getTime());
  assert.equal(restored.lastSmokeAt, lastSmokeAt);
  assert.equal(Object.hasOwn(restored, "unknown"), false);

  assert.throws(() => api.validateBackupPayload({
    format: "quitquest-backup",
    version: 1,
    state: { profileCompleted: true, quitDate, lastSmokeAt: "2026-12-08T04:00:00.000Z" }
  }), /before the original quit date/);
});

test("the interface exposes streak, profile datetime, and backup controls", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  for (const id of ["lastSmokeTimer", "lastSmokeAtInput", "backupExport", "backupImport", "backupFileInput"]) {
    assert.match(html, new RegExp(`id=["']${id}["']`));
  }
  assert.match(html, /Estimated Nicotine Reduction/);
  assert.match(html, /app\.js\?v=20261209-quit-tracking-v2/);
  assert.match(css, /\.welcome-gate\[hidden\]\s*\{\s*display:\s*none;/);
});
