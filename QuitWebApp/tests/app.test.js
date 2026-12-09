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
    querySelector() { return null; },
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
      getPatchWearEndMs,
      getPatchWearHoursForDay,
      getRawNicotineForLogOnDay,
      getNRTLogTotalsForDay,
      getSmokingNicotineMgForDay,
      getCurrentNicotineEquivalentMg,
      getActualNicotineByDayMap,
      getNicotineReductionPct,
      getNicotineMilestones,
      updateDailyNicotineHistory,
      validateBackupPayload,
      exportQuitBackup,
      importQuitBackup,
      readSavedState() { return JSON.parse(localStorage.getItem(STORAGE_KEY)); },
      setReload(fn) { window.location.reload = fn; },
      setConfirm(fn) { window.confirm = fn; },
      captureExport(fn) { URL.createObjectURL = (blob) => { fn(blob); return "blob:test"; }; },
      reviewSlipLogEntry,
      confirmSlipLogEntry,
      undoLastSlip,
      openNRTLogSheet,
      queueMissedMilestones,
      deferMilestones,
      switchTab,
      getElement(id) { return document.getElementById(id); },
      setQuery(fn) { document.querySelector = fn; },
      setAnimationFrame(fn) { window.requestAnimationFrame = fn; },
      drawChart(dpr) { window.devicePixelRatio = dpr; lastNicotineTrendSignature = ""; renderNicotineTrendChart(); },
      modalState() { return { active: activeDialogSheet, queue: milestoneQueue.length, queueMode }; },
      setElementValue(id, value) { document.getElementById(id).value = value; },
      setState(next) { state = { ...JSON.parse(JSON.stringify(DEFAULT_STATE)), ...next }; },
      getState() { return JSON.parse(JSON.stringify(state)); }
    };
  `;
  vm.runInContext(source, context, { filename: appPath });
  return context.__testApi;
}

test("chart pixel backing stays bounded across repeated high-DPR renders", () => {
  const api = loadApp();
  const now = new Date().toISOString();
  api.setState({ quitDate: now, nrtLogs: [{ id: "gum", product: "gum", timestamp: now, quantity: 1, nicotineMg: 2, cost: 0 }] });
  api.updateDailyNicotineHistory();
  const canvas = api.getElement("nicotineTrendChart");
  const ctx = new Proxy({}, { get(target, prop) { return target[prop] || (() => {}); } });
  canvas.getContext = () => ctx;
  canvas.parentElement = { clientWidth: 390 };
  canvas.getAttribute = () => String(canvas.height || 220);
  for (let i = 0; i < 12; i += 1) {
    api.drawChart(3);
    assert.equal(canvas.height, 660);
    assert.equal(canvas.style.height, "220px");
    assert.ok(canvas.width <= 4320);
  }
  api.setState({});
  api.drawChart(3);
  assert.equal(api.getElement("nicotineChartWrap").hidden, true);
  assert.equal(api.getElement("nicotineEmptyState").hidden, false);
});

test("new NRT entries discard prior historical timestamps and removal", () => {
  const api = loadApp();
  api.setElementValue("nrtHistoryDateTimeInput", "2020-01-01T08:00");
  api.setElementValue("nrtPatchEndDateTimeInput", "2020-01-01T20:00");
  api.setElementValue("nrtHistoryQuantityInput", "5");
  api.openNRTLogSheet();
  assert.ok(Math.abs(new Date(api.getElement("nrtHistoryDateTimeInput").value).getTime() - Date.now()) < 60000);
  assert.equal(api.getElement("nrtPatchEndDateTimeInput").value, "");
  assert.equal(api.getElement("nrtHistoryQuantityInput").value, "1");
});

test("ready milestones do not open a dialog or change achievement state", () => {
  const api = loadApp();
  api.setState({ quitDate: "2020-01-01T08:00:00Z", profileCompleted: true });
  const before = api.getState();
  api.queueMissedMilestones();
  assert.equal(api.modalState().active, null);
  assert.equal(api.modalState().queue, 0);
  api.deferMilestones();
  assert.deepEqual(api.getState(), before);
});

test("tab navigation restores independent scroll positions", () => {
  const api = loadApp();
  const scroller = { scrollTop: 600 };
  let current = "homeTab";
  api.setQuery(selector => selector === ".phone-shell" ? scroller : selector === ".tab-pane.active" ? { id: current } : null);
  api.setAnimationFrame(fn => fn());
  api.switchTab("cravingTab");
  assert.equal(scroller.scrollTop, 0);
  current = "cravingTab";
  scroller.scrollTop = 120;
  api.switchTab("homeTab");
  assert.equal(scroller.scrollTop, 600);
  current = "homeTab";
  api.switchTab("cravingTab");
  assert.equal(scroller.scrollTop, 120);
});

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

test("prorates a 24-hour patch when it is removed before bed", () => {
  const api = loadApp();
  const patch = {
    id: "patch-evening",
    timestamp: "2026-12-09T04:00:00.000Z",
    removedAt: "2026-12-09T18:00:00.000Z",
    product: "patch24",
    patchHours: 24,
    nicotineMg: 21,
    cost: 0
  };
  api.setState({ nrtLogs: [patch] });
  assert.equal(api.getPatchWearHoursForDay(patch, "2026-12-09"), 14);
  assert.equal(api.getRawNicotineForLogOnDay(patch, "2026-12-09"), 12.25);
  assert.equal(api.getNRTLogTotalsForDay("2026-12-09").nicotine, 12.25);
  assert.equal(api.getCurrentNicotineEquivalentMg("2026-12-09"), 9.1875);
  api.updateDailyNicotineHistory();
  assert.equal(api.getActualNicotineByDayMap()["2026-12-09"], 9.1875);
});

test("splits patch delivery across local calendar days", () => {
  const api = loadApp();
  const patch = {
    id: "patch-overnight",
    timestamp: "2026-12-09T16:00:00.000Z",
    removedAt: "2026-12-10T02:00:00.000Z",
    product: "patch24",
    patchHours: 24,
    nicotineMg: 21,
    cost: 0
  };
  api.setState({ nrtLogs: [patch] });
  assert.equal(api.getPatchWearHoursForDay(patch, "2026-12-09"), 4);
  assert.equal(api.getPatchWearHoursForDay(patch, "2026-12-10"), 6);
  assert.equal(api.getRawNicotineForLogOnDay(patch, "2026-12-09"), 3.5);
  assert.equal(api.getRawNicotineForLogOnDay(patch, "2026-12-10"), 5.25);
});

test("adds retrospective smoking count to that day's nicotine estimate", () => {
  const api = loadApp();
  api.setState({
    productType: "cigarettes",
    cigaretteStrength: "medium",
    smokeLogByDay: { "2026-12-08": 2 },
    nrtLogs: []
  });
  assert.equal(api.getSmokingNicotineMgForDay("2026-12-08"), 2.2);
  assert.equal(api.getCurrentNicotineEquivalentMg("2026-12-08"), 2.2);
  api.updateDailyNicotineHistory();
  assert.equal(api.getState().dailyNicotineHistory["2026-12-08"], 2.2);
});

test("reviews a smoking entry before committing and can undo the full change", () => {
  const api = loadApp();
  const quitDate = new Date(Date.now() - 6 * 3600000).toISOString();
  const smokedAt = new Date(Date.now() - 30 * 60000);
  const localValue = [
    smokedAt.getFullYear(),
    String(smokedAt.getMonth() + 1).padStart(2, "0"),
    String(smokedAt.getDate()).padStart(2, "0")
  ].join("-") + `T${String(smokedAt.getHours()).padStart(2, "0")}:${String(smokedAt.getMinutes()).padStart(2, "0")}`;
  api.setState({ quitDate, profileCompleted: true, activeXP: 20, streakShields: 1 });
  api.setElementValue("slipDateTimeInput", localValue);
  api.setElementValue("slipCountInput", "2");

  const reviewed = api.reviewSlipLogEntry();
  assert.equal(reviewed.count, 2);
  assert.equal(api.getState().smokeEvents.length, 0);

  api.confirmSlipLogEntry();
  assert.equal(api.getState().smokeEvents.length, 1);
  assert.equal(api.getState().smokeLogByDay[localDayKeyForTest(smokedAt)], 2);
  assert.equal(api.getState().streakShields, 0);

  assert.equal(api.undoLastSlip(), true);
  assert.equal(api.getState().smokeEvents.length, 0);
  assert.equal(api.getState().streakShields, 1);
  assert.equal(api.getState().activeXP, 20);
});

function localDayKeyForTest(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

test("backup validation restores known fields and rejects inconsistent dates", () => {
  const api = loadApp();
  const quitDate = "2026-12-08T05:15:00.000Z";
  const lastSmokeAt = "2026-12-08T21:00:00.000Z";
  const restored = api.validateBackupPayload({
    format: "quitquest-backup",
    version: 1,
    state: {
      profileCompleted: true,
      quitDate,
      lastSmokeAt,
      slips: 1,
      smokeEvents: [{ timestamp: lastSmokeAt, count: 2 }],
      unknown: "drop me"
    }
  }, new Date("2026-12-09T12:00:00.000Z").getTime());
  assert.equal(restored.lastSmokeAt, lastSmokeAt);
  assert.equal(restored.smokeEvents[0].count, 2);
  assert.equal(Object.hasOwn(restored, "unknown"), false);

  assert.throws(() => api.validateBackupPayload({
    format: "quitquest-backup",
    version: 1,
    state: { profileCompleted: true, quitDate, lastSmokeAt: "2026-12-08T04:00:00.000Z" }
  }), /before the original quit date/);

  assert.throws(() => api.validateBackupPayload({
    format: "quitquest-backup",
    version: 1,
    state: { profileCompleted: true, quitDate, smokeEvents: [{ timestamp: "2026-12-10T04:00:00.000Z", count: 1 }] }
  }, new Date("2026-12-09T12:00:00.000Z").getTime()), /Invalid smoking event date/);
});

test("exported JSON restores through the actual file import flow; cancel and malformed files preserve saved progress", async () => {
  const api = loadApp();
  const quitDate = new Date(Date.now() - 86400000).toISOString();
  api.setState({ quitDate, profileCompleted: true, activeXP: 35, customPatchProfiles: [], nrtLogs: [], smokeEvents: [] });
  let exported;
  api.captureExport(blob => { exported = blob; });
  api.exportQuitBackup();
  assert.ok(exported instanceof Blob);
  const original = JSON.parse(await exported.text());
  assert.equal(original.state.activeXP, 35);
  let reloads = 0;
  api.setReload(() => { reloads += 1; });
  const input = { value: "backup.json", files: [exported] };
  await api.importQuitBackup({ target: input });
  assert.deepEqual(api.readSavedState(), original.state);
  assert.equal(reloads, 1);
  assert.equal(input.value, "");
  const saved = api.readSavedState();
  api.setConfirm(() => false);
  await api.importQuitBackup({ target: { value: "backup.json", files: [exported] } });
  assert.deepEqual(api.readSavedState(), saved);
  assert.equal(reloads, 1);
  api.setConfirm(() => true);
  await api.importQuitBackup({ target: { value: "bad.json", files: [new Blob(["{broken JSON"])] } });
  assert.deepEqual(api.readSavedState(), saved);
  assert.equal(reloads, 1);
});

test("the interface exposes hardened mobile smoking, patch, and backup controls", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  for (const id of [
    "lastSmokeTimer", "lastSmokeAtInput", "backupExport", "backupImport", "backupFileInput",
    "appStatus", "appStatusAction", "slipSheet", "slipDateTimeInput", "slipCountInput", "saveSlipLog",
    "slipReview", "confirmSlipLog", "startSlipRescue", "storageHealth", "lastBackupStatus",
    "nrtPatchEndDateTimeInput", "nrtPatchEndUseNowBtn", "activePatchList", "supportTools"
  ]) {
    assert.match(html, new RegExp(`id=["']${id}["']`));
  }
  assert.match(html, /Estimated Nicotine Reduction/);
  assert.match(html, /role="dialog" aria-modal="true"/);
  assert.match(html, /app\.js\?v=20261209-iphone-ux-v5/);
  assert.match(html, /styles\.css\?v=20261209-iphone-ux-v5/);
  assert.match(css, /\.welcome-gate\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(css, /\.welcome-form-card\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(css, /@media \(pointer: coarse\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});
