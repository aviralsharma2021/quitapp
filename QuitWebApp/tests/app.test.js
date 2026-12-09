const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

process.env.TZ = "Asia/Dubai";

function makeElement() {
  let html = "";
  const attributes = new Map();
  const listeners = new Map();
  const element = {
    __testElement: true,
    value: "",
    textContent: "",
    get innerHTML() { return html; },
    set innerHTML(value) { html = value; this.children = []; },
    children: [],
    options: [],
    get childElementCount() { return this.children.length; },
    hidden: false,
    files: [],
    dataset: {},
    style: { setProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener(type, listener) { listeners.set(type, listener); },
    dispatch(type, event) { return listeners.get(type)?.(event); },
    removeEventListener() {},
    appendChild(child) { this.children.push(child); return child; },
    remove() {},
    click() { return listeners.get("click")?.({ target: this, preventDefault() {} }); },
    focus() {},
    setAttribute(key, value) { attributes.set(key, String(value)); },
    getAttribute(key) { return attributes.get(key) ?? null; },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    getBoundingClientRect() { return { width: 360, height: 220, left: 0, top: 0 }; },
    getContext() { return null; }
  };
  return element;
}

function loadApp(sharedStorage) {
  let clockOffset = 0;
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [Date.now() + clockOffset])); }
    static now() { return Date.now() + clockOffset; }
  }
  const storage = sharedStorage || new Map();
  const windowListeners = new Map();
  const intervals = [];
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
    createElement(tag) { const node = makeElement(); node.tagName = tag.toUpperCase(); return node; }
  };
  const localStorage = {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); },
    removeItem(key) { storage.delete(key); }
  };
  const window = {
    addEventListener(type, handler) { windowListeners.set(type, handler); },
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
    HTMLElement: class { static [Symbol.hasInstance](value) { return Boolean(value?.__testElement); } },
    Blob,
    URL: { createObjectURL() { return "blob:test"; }, revokeObjectURL() {} },
    Date: TestDate,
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
    setInterval(callback) { intervals.push(callback); return intervals.length; },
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
      loadState,
      saveState,
      renderMilestones,
      renderCustomPatchList,
      renderQuickApplyCustomPatchList,
      renderActivePatchList,
      renderNRTLogList,
      saveCustomPatchProfile,
      saveProfileForm,
      saveWelcomeProfileForm,
      saveNRTUsageLog,
      editPatchLogTimes,
      openPatchTimeSheet,
      closePatchTimeSheet,
      openNRTHistorySheet,
      savePatchTimeEdit,
      getPatchShortcutConfigFromLog,
      renderQuickPatchActions,
      logCustomPatchEarlier,
      wireHomeActions,
      rescueIsRunning() { return rescueRunning; },
      setMilestoneView(filter) { showAllMilestones = true; activeFilter = filter; lastMilestoneSignature = ""; },
      openProfileSheet,
      closeProfileSheet,
      hydrateProfileForm,
      setOnboardingMode(mode) { onboardingMode = mode; },
      editPatch(id) { return startEditCustomPatchProfile(id); },
      showMoreHistory() { return showMoreNRTHistory(); },
      editSmoke(id, at, count) { return editSmokeEvent(id, at, count); },
      deleteSmoke(id) { return deleteSmokeEvent(id); },
      exportQuitBackup,
      importQuitBackup,
      readSavedState() { return JSON.parse(localStorage.getItem(STORAGE_KEY)); },
      receiveStorageChange() { window.dispatchStorageChange(); },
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
  window.dispatchStorageChange = () => windowListeners.get("storage")?.({ storageArea: localStorage, key: "quitQuestStateV1" });
  vm.runInContext(source, context, { filename: appPath });
  context.__testApi.advanceTime = ms => { clockOffset += ms; };
  context.__testApi.tick = () => intervals[0]();
  return context.__testApi;
}

test("saved smoking timestamps survive reload and recover from event history", () => {
  const api = loadApp();
  const quitDate = new Date(Date.now() - 48 * 3600000).toISOString();
  const older = new Date(Date.now() - 2 * 3600000).toISOString();
  const newer = new Date(Date.now() - 3600000).toISOString();
  for (const [lastSmokeAt, events, expected] of [
    [newer, [], newer],
    ["", [{ id: "smoke", timestamp: newer, count: 1 }], newer],
    [older, [{ id: "smoke", timestamp: newer, count: 1 }], newer],
    ["", [], ""]
  ]) {
    api.setState({ quitDate, slips: 1, lastSmokeAt, smokeEvents: events });
    api.saveState();
    assert.equal(api.loadState().lastSmokeAt, expected);
    assert.equal(api.readSavedState().quitDate, quitDate);
  }
});

test("unchanged milestone ticks preserve completed expansion and node identity", () => {
  const api = loadApp();
  api.setState({ quitDate: new Date(Date.now() - 3620000).toISOString(), profileCompleted: true });
  api.renderMilestones();
  const list = api.getElement("milestoneList");
  const before = [...list.children];
  const completed = before.find(node => node.tagName === "DETAILS");
  assert.ok(completed);
  completed.open = true;
  api.advanceTime(1000);
  api.renderMilestones();
  assert.equal(list.children.length, before.length);
  list.children.forEach((node, index) => assert.equal(node, before[index]));
  assert.equal(completed.open, true);
});

function fill(api, values) {
  for (const [id, value] of Object.entries(values)) api.setElementValue(id, String(value));
}

test("invalid patch and profile numbers cannot mutate saved progress", () => {
  const api = loadApp();
  const quitDate = new Date(Date.now() - 86400000).toISOString();
  api.setState({ quitDate, profileCompleted: true, dailyConsumption: 10, costPerPack: 20, packSize: 20 });
  const before = api.getState();
  fill(api, { customPatchNameInput: "Test patch", customPatchHoursInput: "", customPatchMgInput: "", customPatchBoxUnitsInput: "", customPatchBoxCostInput: "" });
  assert.equal(api.saveCustomPatchProfile(), null);
  assert.deepEqual(api.getState(), before);
  for (const field of ["dailyInput", "costInput", "packSizeInput"]) {
    for (const invalid of ["", "-1", "999", "not-a-number"]) {
      api.hydrateProfileForm();
      api.setElementValue(field, invalid);
      api.saveProfileForm();
      assert.deepEqual(api.getState(), before, `${field} ${invalid} must be rejected`);
    }
  }
  const validPatch = { customPatchNameInput: "Test patch", customPatchHoursInput: "24", customPatchMgInput: "21", customPatchBoxUnitsInput: "7", customPatchBoxCostInput: "20" };
  for (const field of ["customPatchHoursInput", "customPatchMgInput", "customPatchBoxUnitsInput", "customPatchBoxCostInput"]) {
    for (const invalid of ["", "-1", "1000", "not-a-number"]) {
      fill(api, validPatch);
      api.setElementValue(field, invalid);
      assert.equal(api.saveCustomPatchProfile(), null, `${field} ${invalid}`);
      assert.deepEqual(api.getState(), before);
    }
  }
});

test("onboarding and NRT reject out-of-range numbers and invalid times", () => {
  const api = loadApp();
  api.setOnboardingMode("quit_now");
  fill(api, { welcomeDailyInput: "999", welcomeCostInput: "20", welcomePackSizeInput: "20" });
  const before = api.getState();
  api.saveWelcomeProfileForm();
  assert.deepEqual(api.getState(), before);
  for (const quantity of ["", "0", "-2", "1.5", "51", "NaN"]) {
    api.openNRTLogSheet();
    fill(api, { nrtHistoryTypeSelect: "gum", nrtHistoryQuantityInput: quantity });
    assert.equal(api.saveNRTUsageLog(), null);
    assert.deepEqual(api.getState(), before);
  }
  fill(api, { nrtHistoryQuantityInput: "1", nrtHistoryDateTimeInput: "invalid" });
  assert.equal(api.saveNRTUsageLog(), null);
  assert.deepEqual(api.getState(), before);
});

test("Profile cancellation discards unsaved edits", () => {
  const api = loadApp();
  api.setState({ quitDate: new Date(Date.now() - 86400000).toISOString(), dailyConsumption: 10, costPerPack: 20, packSize: 20 });
  api.openProfileSheet();
  api.setElementValue("dailyInput", "99");
  api.closeProfileSheet();
  api.openProfileSheet();
  assert.equal(api.getElement("dailyInput").value, "10");
  assert.equal(api.getState().dailyConsumption, 10);
});

test("patch labels and imported identifiers render as inert text", () => {
  const api = loadApp();
  const label = '<b>marker</b><img src=x onerror="marker">';
  const id = 'patch" onclick="marker';
  const now = new Date().toISOString();
  api.setState({
    customPatchProfiles: [{ id, label, hours: 24, mgPerUnit: 21, unitsPerBox: 7, boxCost: 10 }],
    selectedCustomPatchId: id,
    nrtLogs: [{ id, product: "patchCustom", timestamp: now, quantity: 1, nicotineMg: 21, cost: 1, patchHours: 24, patchLabel: label }]
  });
  api.renderCustomPatchList();
  api.renderQuickApplyCustomPatchList();
  api.renderActivePatchList();
  api.renderNRTLogList();
  function markup(node) { return node.innerHTML + node.children.map(markup).join(""); }
  for (const elementId of ["customPatchList", "quickApplyCustomPatchList", "activePatchList", "nrtLogList"]) {
    const html = markup(api.getElement(elementId));
    assert.doesNotMatch(html, /<b>marker|<img src=x| onclick="marker/);
    assert.ok(html.includes("&lt;b&gt;marker") || html.includes("marker"), elementId);
  }
});

test("NRT history can reveal entries beyond twelve days", () => {
  const api = loadApp();
  const logs = Array.from({ length: 15 }, (_, i) => ({ id: `log-${i}`, product: "gum", timestamp: new Date(Date.now() - i * 86400000).toISOString(), quantity: 1, nicotineMg: 2, cost: 0 }));
  api.setState({ nrtLogs: logs });
  api.renderNRTLogList();
  assert.equal(api.getElement("nrtLogList").children.length, 12);
  api.showMoreHistory();
  assert.equal(api.getElement("nrtLogList").children.length, 15);
});

test("editing a patch profile preserves logged wear and dose snapshots", () => {
  const api = loadApp();
  const profile = { id: "custom", label: "Patch", hours: 24, mgPerUnit: 21, unitsPerBox: 7, boxCost: 14 };
  const log = { id: "used", product: "patchCustom", timestamp: new Date().toISOString(), quantity: 1, nicotineMg: 21, patchHours: 24, patchLabel: "Patch", patchProfileId: "custom", cost: 2 };
  api.setState({ customPatchProfiles: [profile], nrtLogs: [log] });
  api.editPatch("custom");
  fill(api, { customPatchNameInput: "Edited patch", customPatchHoursInput: "16", customPatchMgInput: "14", customPatchBoxUnitsInput: "7", customPatchBoxCostInput: "21" });
  api.saveCustomPatchProfile();
  assert.equal(api.getState().customPatchProfiles.length, 1);
  assert.equal(api.getState().customPatchProfiles[0].mgPerUnit, 14);
  assert.deepEqual(api.getState().nrtLogs, [log]);
});

test("durable smoking correction recomputes daily counts and latest smoking time", () => {
  const api = loadApp();
  const quitDate = new Date(Date.now() - 72 * 3600000).toISOString();
  const first = new Date(Date.now() - 30 * 3600000);
  const second = new Date(Date.now() - 3600000);
  const firstKey = localDayKeyForTest(first), secondKey = localDayKeyForTest(second);
  api.setState({ quitDate, lastSmokeAt: second.toISOString(), slips: 2, smokeEvents: [{ id: "first", timestamp: first.toISOString(), count: 1 }, { id: "second", timestamp: second.toISOString(), count: 2 }], smokeLogByDay: { [firstKey]: 1, [secondKey]: 2 } });
  api.editSmoke("second", second.toISOString(), 3);
  assert.equal(api.getState().smokeLogByDay[secondKey], 3);
  api.deleteSmoke("second");
  assert.equal(api.getState().lastSmokeAt, first.toISOString());
  assert.equal(api.getState().smokeLogByDay[secondKey] || 0, 0);
  assert.equal(api.getSmokingNicotineMgForDay(secondKey), 0);
  api.deleteSmoke("first");
  assert.equal(api.getState().lastSmokeAt, "");
  assert.equal(api.getState().slips, 0);
  assert.equal(api.getState().quitDate, quitDate);
});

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

test("short nicotine charts fit an iPhone and redraws preserve the chosen history position", () => {
  const api = loadApp();
  const canvas = api.getElement("nicotineTrendChart");
  canvas.getContext = () => new Proxy({}, { get(target, prop) { return target[prop] || (() => {}); } });
  canvas.parentElement = { clientWidth: 345, scrollLeft: 0 };
  const now = new Date().toISOString();
  const recent = new Date(Date.now() - 2 * 86400000).toISOString();
  api.setState({ quitDate: recent, nrtLogs: [{ id: "recent", product: "gum", timestamp: recent, quantity: 1, nicotineMg: 2 }] });
  api.updateDailyNicotineHistory();
  api.drawChart(3);
  assert.equal(canvas.style.width, "345px", "three days must not create horizontal overflow");
  assert.equal(canvas.parentElement.scrollLeft, 0, "keep the y-axis visible");

  const earlier = new Date(Date.now() - 60 * 86400000).toISOString();
  api.setState({ quitDate: earlier, nrtLogs: [{ id: "earlier", product: "gum", timestamp: earlier, quantity: 1, nicotineMg: 2 }, { id: "now", product: "gum", timestamp: now, quantity: 1, nicotineMg: 2 }] });
  api.updateDailyNicotineHistory();
  api.drawChart(3);
  canvas.parentElement.scrollLeft = 125;
  api.advanceTime(1000);
  api.drawChart(3);
  assert.equal(canvas.parentElement.scrollLeft, 125, "a timer redraw must not jump back to today");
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
  assert.equal(api.getState().streakShields, 1, "honest logging must not consume support");

  assert.equal(api.getElement("undoSlipRecovery").hidden, false);
  api.getElement("undoSlipRecovery").click();
  assert.equal(api.getState().smokeEvents.length, 0);
  assert.equal(api.getState().streakShields, 1);
  assert.equal(api.getState().activeXP, 20);
});

test("a stale tab timer cannot overwrite a new slip and synced tabs preserve both user actions", () => {
  const storage = new Map();
  const first = loadApp(storage);
  first.setState({ quitDate: new Date(Date.now() - 48 * 3600000).toISOString(), profileCompleted: true });
  first.saveState();
  const second = loadApp(storage);
  first.receiveStorageChange();

  first.setElementValue("slipDateTimeInput", new Date(Date.now() - 3600000).toISOString());
  first.setElementValue("slipCountInput", "1");
  first.reviewSlipLogEntry();
  const firstSlip = first.confirmSlipLogEntry();
  const savedAfterSlip = JSON.stringify(first.readSavedState());
  assert.equal(first.readSavedState().smokeEvents[0].id, firstSlip.id);
  assert.match(first.getElement("smokingHistoryList").innerHTML, /1 cigarette or session</);

  // Deliberately delay the browser storage event: the stale timer must still be read-only.
  second.tick();
  second.tick();
  assert.equal(JSON.stringify(second.readSavedState()), savedAfterSlip);
  second.receiveStorageChange();
  assert.equal(second.getState().smokeEvents[0].id, firstSlip.id);
  assert.equal(second.getState().lastSmokeAt, firstSlip.timestamp);

  second.setElementValue("slipDateTimeInput", new Date(Date.now() - 1800000).toISOString());
  second.setElementValue("slipCountInput", "2");
  second.reviewSlipLogEntry();
  const secondSlip = second.confirmSlipLogEntry();
  assert.deepEqual(second.readSavedState().smokeEvents.map((event) => event.id), [firstSlip.id, secondSlip.id]);
  first.receiveStorageChange();
  assert.equal(first.getState().smokeEvents.length, 2);
  assert.equal(first.getState().lastSmokeAt, secondSlip.timestamp);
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

test("editing an existing patch recalculates local days without changing its dose snapshot", () => {
  const api = loadApp();
  const log = { id: "wear", product: "patchCustom", timestamp: "2026-12-07T20:00:00+04:00", removedAt: "", patchHours: 24, nicotineMg: 21, cost: 5, quantity: 1, patchProfileId: "p", patchLabel: "Original 21 mg" };
  api.setState({ nrtLogs: [log] });
  assert.equal(api.editPatchLogTimes("wear", "2026-12-07T20:00:00+04:00", "2026-12-08T08:00:00+04:00"), true);
  let saved = api.getState().nrtLogs[0];
  assert.equal(api.getRawNicotineForLogOnDay(saved, "2026-12-07"), 3.5);
  assert.equal(api.getRawNicotineForLogOnDay(saved, "2026-12-08"), 7);
  assert.equal(saved.nicotineMg, 21);
  assert.equal(saved.patchHours, 24);
  assert.equal(saved.cost, 5);
  assert.equal(saved.patchLabel, "Original 21 mg");
  assert.equal(api.editPatchLogTimes("wear", "2026-12-06T08:00:00+04:00", "2026-12-06T20:00:00+04:00"), true);
  saved = api.getState().nrtLogs[0];
  assert.equal(api.getRawNicotineForLogOnDay(saved, "2026-12-06"), 10.5);
  assert.equal(api.getRawNicotineForLogOnDay(saved, "2026-12-07"), 0);
  assert.equal(api.getState().dailyNicotineHistory["2026-12-07"], undefined);
  assert.equal(api.getState().dailyNicotineHistory["2026-12-08"], undefined);
});

test("invalid patch corrections preserve state and cancelling returns to history", () => {
  const api = loadApp();
  const now = new Date();
  const start = new Date(now.getTime() - 3600000).toISOString();
  api.setState({ nrtLogs: [{ id: "wear", product: "patch24", timestamp: start, removedAt: "", patchHours: 24, nicotineMg: 21, cost: 5, quantity: 1 }] });
  const before = api.getState();
  for (const [from, to] of [["", ""], ["invalid", ""], [new Date(now.getTime() + 3600000).toISOString(), ""], [start, "invalid"], [start, new Date(now.getTime() + 3600000).toISOString()], [start, new Date(now.getTime() - 7200000).toISOString()]]) {
    assert.equal(api.editPatchLogTimes("wear", from, to), false);
    assert.deepEqual(api.getState(), before);
  }
  api.openNRTHistorySheet();
  api.openPatchTimeSheet("wear");
  assert.equal(api.modalState().active, api.getElement("patchTimeSheet"));
  assert.equal(api.getElement("nrtHistorySheet").getAttribute("aria-hidden"), "true");
  api.setElementValue("patchStartEditInput", "");
  api.closePatchTimeSheet();
  assert.equal(api.modalState().active, api.getElement("nrtHistorySheet"));
  assert.deepEqual(api.getState(), before);
});

test("overlapping patch corrections require confirmation and retain the draft when declined", () => {
  const api = loadApp();
  api.setState({ nrtLogs: [
    { id: "a", product: "patch24", timestamp: "2026-12-07T08:00:00+04:00", removedAt: "2026-12-07T12:00:00+04:00", patchHours: 24, nicotineMg: 21, cost: 5, quantity: 1 },
    { id: "b", product: "patch24", timestamp: "2026-12-07T14:00:00+04:00", removedAt: "2026-12-07T18:00:00+04:00", patchHours: 24, nicotineMg: 21, cost: 5, quantity: 1 }
  ] });
  api.openPatchTimeSheet("a");
  api.setElementValue("patchEndEditInput", "2026-12-07T16:00");
  const before = api.getState();
  let asked = false;
  api.setConfirm(() => { asked = true; return false; });
  assert.equal(api.savePatchTimeEdit(), false);
  assert.equal(asked, true);
  assert.deepEqual(api.getState(), before);
  assert.equal(api.getElement("patchEndEditInput").value, "2026-12-07T16:00");
  api.setConfirm(() => true);
  assert.equal(api.savePatchTimeEdit(), true);
  assert.equal(api.getState().nrtLogs[0].removedAt, "2026-12-07T12:00:00.000Z");
});

test("recent patch actions use current strength while history keeps the original label", () => {
  const api = loadApp();
  const profile = { id: "p", label: "Week two", hours: 24, mgPerUnit: 14, unitsPerBox: 7, boxCost: 35 };
  const log = { id: "wear", product: "patchCustom", timestamp: "2026-12-07T08:00:00+04:00", patchProfileId: "p", patchHours: 24, nicotineMg: 21, patchLabel: "Week two (24h, 21.0 mg)", quantity: 1 };
  api.setState({ customPatchProfiles: [profile], selectedCustomPatchId: "p", nrtLogs: [log] });
  api.renderQuickPatchActions();
  assert.match(api.getElement("quickLogPatch24").innerHTML, /Put on patch<br>Week two \(14\.0 mg/);
  assert.doesNotMatch(api.getElement("quickLogPatch24").innerHTML, /21\.0/);
  assert.equal(api.getState().nrtLogs[0].patchLabel, log.patchLabel);
  assert.equal(api.logCustomPatchEarlier("p"), true);
  assert.equal(api.getElement("nrtHistoryTypeSelect").value, "custom:p");
  assert.equal(api.getElement("nrtPatchEndDateTimeInput").value, "");
  assert.equal(api.modalState().active, api.getElement("nrtLogSheet"));
  api.setState({ nrtLogs: [log], customPatchProfiles: [] });
  assert.equal(api.getPatchShortcutConfigFromLog(log), null);
});

test("empty milestone filters explain the state and can reset to all", () => {
  const api = loadApp();
  api.setMilestoneView("nicotine");
  api.renderMilestones();
  const list = api.getElement("milestoneList");
  const empty = list.children[0];
  assert.match(empty.children[0].textContent, /No nicotine milestones/);
  assert.equal(empty.children[1].textContent, "Show all milestones");
  empty.children[1].click();
  assert.ok(list.children.length > 1);
});

test("Home actions start rescue and open nicotine tools directly", () => {
  const api = loadApp();
  api.setAnimationFrame((fn) => fn());
  api.wireHomeActions();
  api.getElement("homeNRTBtn").click();
  assert.equal(api.getElement("supportTools").open, true);
  api.getElement("protectRunBtn").click();
  assert.equal(api.rescueIsRunning(), true);
  api.getElement("homeSmokingBtn").click();
  assert.equal(api.modalState().active, api.getElement("slipSheet"));
  assert.equal(api.getElement("closeSlip").textContent, "Cancel");
});

test("patch history edit buttons are not captured by swipe gestures and nested clicks open the editor", () => {
  const api = loadApp();
  api.setState({ nrtLogs: [{ id: "wear", product: "patch24", timestamp: "2026-12-07T08:00:00+04:00", removedAt: "2026-12-07T20:00:00+04:00", patchHours: 24, nicotineMg: 21, quantity: 1 }] });
  const list = api.getElement("nrtLogList");
  const button = makeElement();
  button.dataset.editPatchTimes = "wear";
  const child = makeElement();
  let surfaceLookups = 0;
  child.closest = (selector) => {
    if (selector === ".log-entry-surface") { surfaceLookups++; throw new Error("An interactive target must not start a swipe"); }
    return button;
  };
  list.contains = (node) => node === button;
  list.dispatch("pointerdown", { target: child, pointerId: 1, clientX: 100, clientY: 100 });
  assert.equal(surfaceLookups, 0);
  let prevented = false;
  list.dispatch("click", { target: child, preventDefault() { prevented = true; }, stopPropagation() {} });
  assert.equal(prevented, true);
  assert.equal(api.modalState().active, api.getElement("patchTimeSheet"));
  assert.equal(api.getElement("patchStartEditInput").value, "2026-12-07T08:00");
  assert.equal(api.getElement("patchEndEditInput").value, "2026-12-07T20:00");
});

test("same-minute removal via Now keeps seconds and saves through the actual buttons", () => {
  const api = loadApp();
  const targetNow = new Date("2026-12-09T16:00:35+04:00").getTime();
  api.advanceTime(targetNow - Date.now());
  api.setState({ nrtLogs: [{ id: "wear", product: "patch24", timestamp: "2026-12-09T12:00:20.000Z", removedAt: "", patchHours: 24, nicotineMg: 21, quantity: 1 }] });
  api.openPatchTimeSheet("wear");
  api.getElement("patchEndNow").click();
  assert.equal(api.getElement("patchEndEditInput").value, "2026-12-09T16:00");
  assert.doesNotMatch(api.getElement("patchWearPreview").textContent, /Removal must/);
  api.getElement("savePatchTimes").click();
  const saved = api.getState().nrtLogs[0];
  assert.equal(saved.timestamp, "2026-12-09T12:00:20.000Z");
  assert.ok(new Date(saved.removedAt).getTime() >= targetNow - 100);
  assert.ok(new Date(saved.removedAt).getTime() < targetNow + 1000);
  assert.equal(api.modalState().active, null);
});

test("manual matching-minute removal is zero wear and invalid preview does not repeat the error", () => {
  const api = loadApp();
  api.setState({ nrtLogs: [{ id: "wear", product: "patch24", timestamp: "2026-12-07T04:00:20.000Z", removedAt: "", patchHours: 24, nicotineMg: 21, quantity: 1 }] });
  api.openPatchTimeSheet("wear");
  api.setElementValue("patchEndEditInput", "2026-12-07T07:59");
  api.getElement("patchEndEditInput").dispatch("input", {});
  assert.equal(api.getElement("patchWearPreview").textContent, "");
  assert.equal(api.savePatchTimeEdit(), false);
  assert.match(api.getElement("patchTimeFeedback").textContent, /Removal must/);
  api.setElementValue("patchEndEditInput", "2026-12-07T08:00");
  api.getElement("patchEndEditInput").dispatch("input", {});
  assert.equal(api.getElement("patchTimeFeedback").textContent, "");
  assert.equal(api.savePatchTimeEdit(), true);
  const saved = api.getState().nrtLogs[0];
  assert.equal(saved.removedAt, saved.timestamp);
  assert.equal(api.getRawNicotineForLogOnDay(saved, "2026-12-07"), 0);
});

test("repeated applications of one profile do not duplicate recent patch shortcuts", () => {
  const api = loadApp();
  api.setState({ customPatchProfiles: [{ id: "p", label: "Week two", hours: 24, mgPerUnit: 14, unitsPerBox: 7, boxCost: 35 }], nrtLogs: [
    { id: "a", product: "patchCustom", patchProfileId: "p", timestamp: "2026-12-07T08:00:00+04:00", patchHours: 24, nicotineMg: 14 },
    { id: "b", product: "patchCustom", patchProfileId: "p", timestamp: "2026-12-08T08:00:00+04:00", patchHours: 24, nicotineMg: 14 }
  ] });
  api.renderQuickPatchActions();
  const latest = JSON.parse(api.getElement("quickLogPatch24").dataset.patchShortcut);
  const previous = JSON.parse(api.getElement("quickLogPatch16").dataset.patchShortcut);
  assert.equal(latest.profileId, "p");
  assert.equal(previous.type, "builtIn");
  assert.equal(previous.badge, "Quick");
});

test("the interface exposes hardened mobile smoking, patch, and backup controls", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  for (const id of [
    "lastSmokeTimer", "lastSmokeAtInput", "backupExport", "backupImport", "backupFileInput",
    "appStatus", "appStatusAction", "slipSheet", "slipDateTimeInput", "slipCountInput", "saveSlipLog",
    "slipReview", "confirmSlipLog", "startSlipRescue", "storageHealth", "lastBackupStatus",
    "nrtPatchEndDateTimeInput", "nrtPatchEndUseNowBtn", "activePatchList", "supportTools",
    "undoSlipRecovery", "smokingHistoryList", "loadMoreNRTHistory", "cancelCustomPatchEdit", "nicotineDataBody",
    "patchTimeSheet", "patchStartEditInput", "patchEndEditInput", "savePatchTimes", "homeNRTBtn", "homeSmokingBtn"
  ]) {
    assert.match(html, new RegExp(`id=["']${id}["']`));
  }
  assert.match(html, /Estimated nicotine reduction/i);
  assert.match(html, /role="dialog" aria-modal="true"/);
  const scriptVersion = html.match(/app\.js\?v=([^"']+)/)?.[1];
  const styleVersion = html.match(/styles\.css\?v=([^"']+)/)?.[1];
  assert.ok(scriptVersion, "script must declare a release cache version");
  assert.equal(styleVersion, scriptVersion, "styles and scripts must ship together");
  assert.match(css, /\.welcome-gate\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(css, /\.welcome-form-card\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(css, /@media \(pointer: coarse\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});
