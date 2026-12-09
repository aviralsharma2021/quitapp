const STORAGE_KEY = "quitQuestStateV1";

const DEFAULT_STATE = {
  quitDate: "",
  lastSmokeAt: "",
  streakStartAt: "",
  profileCompleted: false,
  productType: "cigarettes",
  currency: "USD",
  dailyConsumption: 0,
  costPerPack: 0,
  packSize: 20,
  cigaretteStrength: "medium",
  nrtMode: "log",
  nrtSelectedProduct: "gum",
  nrtConfigs: {
    gum: { mgPerUnit: 2, unitsPerPack: 20, packCost: 0 },
    lozenge: { mgPerUnit: 2, unitsPerPack: 20, packCost: 0 },
    spray: { mgPerUnit: 1, unitsPerPack: 100, packCost: 0 },
    patch24: { mgPerUnit: 21, unitsPerPack: 7, packCost: 0 },
    patch16: { mgPerUnit: 15, unitsPerPack: 7, packCost: 0 }
  },
  customPatchProfiles: [],
  selectedCustomPatchId: "",
  nrtLogs: [],
  nicotinePlan: {
    startDate: "",
    phases: [
      { mgPerDay: 0, days: 0 },
      { mgPerDay: 0, days: 0 },
      { mgPerDay: 0, days: 0 },
      { mgPerDay: 0, days: 0 }
    ]
  },
  activeXP: 0,
  cravingsResisted: 0,
  streakShields: 1,
  shieldFragments: 0,
  slips: 0,
  selectedTrigger: "",
  lastChestDate: "",
  titleTokens: 0,
  dailyRecords: {},
  smokeLogByDay: {},
  smokeEvents: [],
  dailyActionLog: {},
  lastWeeklyReviewDate: getTodayKey(),
  dailyNicotineHistory: {},
  milestoneStatus: {},
  milestoneClaimedAt: {},
  milestoneClaimedXP: {},
  lastBackupAt: "",
  legacyNRTMigrationDone: false
};

const QUEST_BANK = [
  { id: "breath", title: "Mindful Moment", subtitle: "2-minute breathing reset", xp: 25 },
  { id: "logger", title: "Know your cravings", subtitle: "Name a trigger and celebrate a win", xp: 40 },
  { id: "money", title: "Money Counter", subtitle: "Check savings and reward goal", xp: 20 },
  { id: "health", title: "Health Check", subtitle: "Read your next health card", xp: 30 },
  { id: "future", title: "Letter Writer", subtitle: "Write 3 lines to future self", xp: 45 },
  { id: "water", title: "Hydration Hero", subtitle: "8 glasses today", xp: 35 },
  { id: "walk", title: "Movement Master", subtitle: "10-minute walk", xp: 45 },
  { id: "gratitude", title: "Gratitude Practice", subtitle: "3 things you are proud of", xp: 30 }
];

const HEALTH_MILESTONES = [
  { id: "h20m", type: "health", hours: 20 / 60, title: "Heart Whisperer", desc: "Heart rate starts dropping toward normal.", xp: 50 },
  { id: "h8h", type: "health", hours: 8, title: "Oxygen Rising", desc: "Carbon monoxide starts dropping.", xp: 90 },
  { id: "h24h", type: "health", hours: 24, title: "Smoke-Free Day", desc: "A full day without smoking. Nicotine replacement can still deliver nicotine.", xp: 120 },
  { id: "h48h", type: "health", hours: 48, title: "Taste Awakening", desc: "Taste and smell keep recovering.", xp: 150 },
  { id: "h72h", type: "health", hours: 72, title: "Peak Survivor", desc: "You pushed through the toughest withdrawal zone.", xp: 200 },
  { id: "h168h", type: "health", hours: 168, title: "Week One Rewire", desc: "The first week is a key relapse-risk window. You cleared it.", xp: 240 },
  { id: "h336h", type: "health", hours: 336, title: "Week Two Wind", desc: "Breathing comfort usually starts improving.", xp: 300 },
  { id: "h720h", type: "health", hours: 720, title: "Month One Reset", desc: "Lung recovery signs build over the first month.", xp: 500 },
  { id: "h2160h", type: "health", hours: 2160, title: "Month Three Heart Guard", desc: "Cardiovascular and lung gains continue.", xp: 900 },
  { id: "h4380h", type: "health", hours: 4380, title: "Half-Year Breath Master", desc: "Sustained respiratory and circulation gains.", xp: 1300 },
  { id: "h8760h", type: "health", hours: 8760, title: "Year One Phoenix", desc: "Heart disease risk keeps dropping meaningfully.", xp: 2200 }
];

const SYMPTOM_BODY_MILESTONES = [
  {
    id: "sb-24h-gut-shift",
    type: "symptom",
    hours: 24,
    title: "Gut Shift Window",
    desc: "Some people notice constipation after quitting; nicotine withdrawal can reduce gut motility.",
    xp: 80,
    evidence: "moderate"
  },
  {
    id: "sb-336h-gut-easing",
    type: "symptom",
    hours: 336,
    title: "Gut Rhythm Recovery",
    desc: "Constipation often peaks around week 2 in cohort data, then trends toward recovery.",
    xp: 140,
    evidence: "moderate"
  },
  {
    id: "sb-672h-skin-rebound",
    type: "symptom",
    hours: 672,
    title: "Skin Oxygen Rebound",
    desc: "Clinical follow-up studies report measurable skin color and microcirculation gains after cessation.",
    xp: 220,
    evidence: "moderate"
  },
  {
    id: "sb-2016h-complexion",
    type: "symptom",
    hours: 2016,
    title: "Complexion Stabilizing",
    desc: "Pimple/acne response is mixed across studies. Some get short flares; long-term skin aging risk trends improve.",
    xp: 320,
    evidence: "mixed"
  }
];

const PRE_QUIT_MILESTONE_TEMPLATE = [
  {
    id: "prep-lock-date",
    type: "prep",
    prepOrder: 1,
    hoursUntilQuitMax: 24 * 3650,
    title: "Quit Date Locked",
    desc: "Set your quit date and make a clear commitment statement.",
    xp: 35
  },
  {
    id: "prep-support-circle",
    type: "prep",
    prepOrder: 2,
    hoursUntilQuitMax: 24 * 14,
    title: "Support Circle",
    desc: "Tell at least one person your quit date and ask for support.",
    xp: 45
  },
  {
    id: "prep-trigger-map",
    type: "prep",
    prepOrder: 3,
    hoursUntilQuitMax: 24 * 10,
    title: "Trigger Map",
    desc: "List your top triggers and pair each with one coping action.",
    xp: 55
  },
  {
    id: "prep-environment-sweep",
    type: "prep",
    prepOrder: 4,
    hoursUntilQuitMax: 24 * 7,
    title: "Environment Sweep",
    desc: "Remove cigarettes/vapes from home, car, and work areas.",
    xp: 70
  },
  {
    id: "prep-throw-ashtray",
    type: "prep",
    prepOrder: 5,
    hoursUntilQuitMax: 24 * 5,
    title: "Throw Ashtray Ritual",
    desc: "Throw away ashtrays, lighters, and backup stash triggers.",
    xp: 80
  },
  {
    id: "prep-nrt-ready",
    type: "prep",
    prepOrder: 6,
    hoursUntilQuitMax: 24 * 3,
    title: "NRT Ready",
    desc: "Configure your NRT products so support is ready on demand.",
    xp: 90
  },
  {
    id: "prep-craving-plan",
    type: "prep",
    prepOrder: 7,
    hoursUntilQuitMax: 24 * 2,
    title: "Craving Plan",
    desc: "Practice one rescue cycle and choose your first-line action.",
    xp: 105
  },
  {
    id: "prep-night-before",
    type: "prep",
    prepOrder: 8,
    hoursUntilQuitMax: 24,
    title: "Night-Before Reset",
    desc: "Prepare tomorrow morning routine without nicotine cues.",
    xp: 125
  },
  {
    id: "prep-launch-hour",
    type: "prep",
    prepOrder: 9,
    hoursUntilQuitMax: 1,
    title: "Launch Hour",
    desc: "Quit window is here. Start your run and protect the first 24 hours.",
    xp: 160
  }
];

const ABSTINENCE_NICOTINE_MILESTONES = [
  { id: "n12h", type: "nicotine", hours: 12, title: "Nicotine Gap", desc: "12h clean from nicotine use.", xp: 70 },
  { id: "n18h", type: "nicotine", hours: 18, title: "Urge Splitter", desc: "18h clean. Urges come in waves, not forever.", xp: 80 },
  { id: "n24h", type: "nicotine", hours: 24, title: "Day One Lock", desc: "First full day nicotine-free.", xp: 100 },
  { id: "n36h", type: "nicotine", hours: 36, title: "Storm Rider", desc: "36h clean. Keep surfing urges.", xp: 115 },
  { id: "n48h", type: "nicotine", hours: 48, title: "Two-Day Anchor", desc: "2 full days of nicotine freedom.", xp: 130 },
  { id: "n72h", type: "nicotine", hours: 72, title: "Three-Day Crown", desc: "Many withdrawal symptoms peak around this window.", xp: 170 },
  { id: "n96h", type: "nicotine", hours: 96, title: "Craving Decoder", desc: "4 days clean. Pattern awareness grows.", xp: 185 },
  { id: "n120h", type: "nicotine", hours: 120, title: "Five-Day Flow", desc: "5 days clean. Momentum is real.", xp: 210 },
  { id: "n168h", type: "nicotine", hours: 168, title: "Week One Keeper", desc: "1 week nicotine-free.", xp: 260 }
];

const NRT_PRODUCTS = ["gum", "lozenge", "spray", "patch24", "patch16", "patchCustom"];
const NRT_PLAN_PHASE_COUNT = 4;
const NICOTINE_TREND_MAX_DAYS = 120;
const NICOTINE_TREND_DEFAULT_PAST_DAYS = 30;
const NRT_LOG_SWIPE_DELETE_WIDTH = 92;
const NRT_PRODUCT_META = {
  gum: { label: "Gum", defaultMg: 2, defaultPackUnits: 20, defaultPackCost: 0 },
  lozenge: { label: "Lozenge", defaultMg: 2, defaultPackUnits: 20, defaultPackCost: 0 },
  spray: { label: "Spray", defaultMg: 1, defaultPackUnits: 100, defaultPackCost: 0 },
  patch24: { label: "Patch 24h", defaultMg: 21, defaultPackUnits: 7, defaultPackCost: 0 },
  patch16: { label: "Patch 16h", defaultMg: 15, defaultPackUnits: 7, defaultPackCost: 0 },
  patchCustom: { label: "Custom Patch", defaultMg: 14, defaultPackUnits: 7, defaultPackCost: 0 }
};

const LEGACY_NRT_MAPPINGS = [
  { product: "gum", countKey: "gumCount", mgKey: "gumMg", unitsKey: "gumPackUnits", costKey: "gumPackCost" },
  { product: "lozenge", countKey: "lozengeCount", mgKey: "lozengeMg", unitsKey: "lozengePackUnits", costKey: "lozengePackCost" },
  { product: "spray", countKey: "sprayCount", mgKey: "sprayMg", unitsKey: "sprayPackUnits", costKey: "sprayPackCost" },
  { product: "patch24", countKey: "patch24Count", mgKey: "patch24Mg", unitsKey: "patch24PackUnits", costKey: "patch24PackCost" },
  { product: "patch16", countKey: "patch16Count", mgKey: "patch16Mg", unitsKey: "patch16PackUnits", costKey: "patch16PackCost" }
];

const NRT_EFFECTIVE_FACTOR = {
  gum: 0.65,
  lozenge: 0.65,
  spray: 0.9,
  patch24: 0.75,
  patch16: 0.75,
  patchCustom: 0.75
};

const CIGARETTE_STRENGTH_NICOTINE_MG = {
  mild: 0.8,
  medium: 1.1,
  strong: 1.4
};

const TRIGGER_COACH_MAP = {
  Stress: {
    badge: "Stress",
    title: "Calm the body before you negotiate with the craving.",
    copy: "Stress urges feel urgent because your nervous system is activated. Lower the activation first and the craving usually loses volume.",
    steps: [
      "Run one 90-second rescue cycle before deciding anything.",
      "Exhale longer than you inhale for five breaths.",
      "If NRT is part of your plan, use the smallest effective support instead of white-knuckling."
    ]
  },
  Boredom: {
    badge: "Boredom",
    title: "Change the scene fast and give your hands a job.",
    copy: "Boredom cravings are usually cue cravings. They fade quicker when you switch context instead of debating with them.",
    steps: [
      "Stand up and move to a different room or outside edge.",
      "Do one tiny task with your hands for two minutes.",
      "Open your next reward or quest after the urge drops."
    ]
  },
  "After meal": {
    badge: "After Meal",
    title: "Break the old finish-the-meal script immediately.",
    copy: "This urge is often about routine, not need. A fast replacement ritual protects the chain better than willpower alone.",
    steps: [
      "Brush teeth, chew gum, or switch to cold water or tea.",
      "Walk for three minutes before sitting back down.",
      "Tell yourself: meal finished, craving dismissed, run protected."
    ]
  },
  Coffee: {
    badge: "Coffee",
    title: "Keep the coffee, change the ritual around it.",
    copy: "You do not need to give the urge your whole morning. Small changes in posture, hand use, or location can weaken the pairing.",
    steps: [
      "Drink from a different spot or with your non-dominant hand.",
      "Pair the first sips with slow breathing instead of nicotine.",
      "Stay with the discomfort for one minute and let it peak down."
    ]
  },
  "Work break": {
    badge: "Work Break",
    title: "Protect the break so it becomes recovery, not relapse.",
    copy: "Breaks are supposed to lower pressure. Use them to reset your brain and keep the quit intact.",
    steps: [
      "Avoid the usual smoking zone for this break.",
      "Walk, stretch, or message someone instead of standing still.",
      "Come back with one small win to carry into the rest of your day."
    ]
  },
  Social: {
    badge: "Social",
    title: "Decide before the moment decides for you.",
    copy: "Social cravings hit fast. A pre-made script protects your quit better than trying to improvise under pressure.",
    steps: [
      "Use a short line like: not smoking, just riding this out.",
      "Keep a drink, gum, or patch plan ready before the interaction.",
      "Leave the cue zone for two minutes if the urge spikes."
    ]
  }
};

let startupStorageIssue = "";
let storageAvailable = true;
let lastStorageErrorAt = 0;
let state = loadState();
let activeFilter = "all";
let showAllMilestones = false;
let lastMilestoneSignature = "";
let nrtHistoryVisibleDays = 12;
let editingCustomPatchId = "";
let editingSmokeEventId = "";
let editingPatchLogId = "";
let patchTimeReturnToHistory = false;
let patchRemovalNowISO = "";
let lastSmokingHistorySignature = "";
const tabScrollPositions = new Map();
let dialogBackground = [];
let rescueInterval = null;
let rescueRemaining = 90;
let rescueRunning = false;
let milestoneQueue = [];
let queueMode = false;
let activeMilestone = null;
let levelUpContinuation = null;
let levelUpSequence = [];
let levelUpSequenceIndex = 0;
let lastNicotineTrendSignature = "";
let lastNRTLogListSignature = "";
let activeNRTLogSwipe = null;
let onboardingMode = "";
let pendingSlipEntry = null;
let lastSlipUndoSnapshot = null;
let slipUndoTimer = null;
let slipCommitInProgress = false;
let statusActionHandler = null;
let statusDismissTimer = null;
let activeDialogSheet = null;
let activeDialogDismissible = true;
let activeDialogReturnFocus = null;
let pendingDialogReturnFocus = null;

const el = {
  appStatus: document.getElementById("appStatus"),
  appStatusText: document.getElementById("appStatusText"),
  appStatusAction: document.getElementById("appStatusAction"),
  welcomeGate: document.getElementById("welcomeGate"),
  welcomeModePill: document.getElementById("welcomeModePill"),
  welcomeFormCard: document.getElementById("welcomeFormCard"),
  welcomeFormTitle: document.getElementById("welcomeFormTitle"),
  welcomeFormModeLabel: document.getElementById("welcomeFormModeLabel"),
  welcomeFormCopy: document.getElementById("welcomeFormCopy"),
  welcomeQuitDateWrap: document.getElementById("welcomeQuitDateWrap"),
  welcomeQuitDateInput: document.getElementById("welcomeQuitDateInput"),
  welcomeProductTypeInput: document.getElementById("welcomeProductTypeInput"),
  welcomeCurrencyInput: document.getElementById("welcomeCurrencyInput"),
  welcomeDailyInput: document.getElementById("welcomeDailyInput"),
  welcomeCostInput: document.getElementById("welcomeCostInput"),
  welcomePackSizeInput: document.getElementById("welcomePackSizeInput"),
  welcomeCigaretteStrengthInput: document.getElementById("welcomeCigaretteStrengthInput"),
  welcomeBaselineEstimateText: document.getElementById("welcomeBaselineEstimateText"),
  welcomeStartBtn: document.getElementById("welcomeStartBtn"),
  welcomeFeedback: document.getElementById("welcomeFeedback"),
  levelRing: document.getElementById("levelRing"),
  levelValue: document.getElementById("levelValue"),
  timeClean: document.getElementById("timeClean"),
  lastSmokeTimer: document.getElementById("lastSmokeTimer"),
  xpText: document.getElementById("xpText"),
  trustScore: document.getElementById("trustScore"),
  heroMood: document.getElementById("heroMood"),
  protectPill: document.getElementById("protectPill"),
  protectTitle: document.getElementById("protectTitle"),
  protectCopy: document.getElementById("protectCopy"),
  protectLossText: document.getElementById("protectLossText"),
  guardMeter: document.getElementById("guardMeter"),
  protectRunBtn: document.getElementById("protectRunBtn"),
  viewRewardsBtn: document.getElementById("viewRewardsBtn"),
  moneySaved: document.getElementById("moneySaved"),
  nrtSpent: document.getElementById("nrtSpent"),
  netSavings: document.getElementById("netSavings"),
  nicotineToday: document.getElementById("nicotineToday"),
  nicotineReduction: document.getElementById("nicotineReduction"),
  cigsAvoided: document.getElementById("cigsAvoided"),
  cravingsResisted: document.getElementById("cravingsResisted"),
  shieldCount: document.getElementById("shieldCount"),
  nextUnlockEta: document.getElementById("nextUnlockEta"),
  nextUnlockTitle: document.getElementById("nextUnlockTitle"),
  nextUnlockDesc: document.getElementById("nextUnlockDesc"),
  questList: document.getElementById("questList"),
  questCount: document.getElementById("questCount"),
  milestoneList: document.getElementById("milestoneList"),
  rescueRing: document.getElementById("rescueRing"),
  rescueTime: document.getElementById("rescueTime"),
  rescueFeedback: document.getElementById("rescueFeedback"),
  selectedTrigger: document.getElementById("selectedTrigger"),
  triggerCoachPill: document.getElementById("triggerCoachPill"),
  triggerCoachTitle: document.getElementById("triggerCoachTitle"),
  triggerCoachCopy: document.getElementById("triggerCoachCopy"),
  triggerCoachSteps: document.getElementById("triggerCoachSteps"),
  profileSheet: document.getElementById("profileSheet"),
  nrtSheet: document.getElementById("nrtSheet"),
  nrtLogSheet: document.getElementById("nrtLogSheet"),
  nrtHistorySheet: document.getElementById("nrtHistorySheet"),
  slipSheet: document.getElementById("slipSheet"),
  closeSlip: document.getElementById("closeSlip"),
  closeSlipBackdrop: document.getElementById("closeSlipBackdrop"),
  slipDateTimeInput: document.getElementById("slipDateTimeInput"),
  slipUseNowBtn: document.getElementById("slipUseNowBtn"),
  slipCountInput: document.getElementById("slipCountInput"),
  saveSlipLog: document.getElementById("saveSlipLog"),
  slipEntryFields: document.getElementById("slipEntryFields"),
  slipReview: document.getElementById("slipReview"),
  slipReviewWhen: document.getElementById("slipReviewWhen"),
  slipReviewCount: document.getElementById("slipReviewCount"),
  editSlipLog: document.getElementById("editSlipLog"),
  confirmSlipLog: document.getElementById("confirmSlipLog"),
  slipRecovery: document.getElementById("slipRecovery"),
  startSlipRescue: document.getElementById("startSlipRescue"),
  slipFeedback: document.getElementById("slipFeedback"),
  quitDateInput: document.getElementById("quitDateInput"),
  lastSmokeAtInput: document.getElementById("lastSmokeAtInput"),
  backupExport: document.getElementById("backupExport"),
  backupImport: document.getElementById("backupImport"),
  backupFileInput: document.getElementById("backupFileInput"),
  storageHealth: document.getElementById("storageHealth"),
  lastBackupStatus: document.getElementById("lastBackupStatus"),
  productTypeInput: document.getElementById("productTypeInput"),
  currencyInput: document.getElementById("currencyInput"),
  dailyInput: document.getElementById("dailyInput"),
  costInput: document.getElementById("costInput"),
  packSizeInput: document.getElementById("packSizeInput"),
  cigaretteStrengthInput: document.getElementById("cigaretteStrengthInput"),
  baselineEstimateText: document.getElementById("baselineEstimateText"),
  profileFeedback: document.getElementById("profileFeedback"),
  resetProgress: document.getElementById("resetProgress"),
  customPatchNameInput: document.getElementById("customPatchNameInput"),
  nrtLogDateTimeLabel: document.getElementById("nrtLogDateTimeLabel"),
  nrtHistoryDateTimeInput: document.getElementById("nrtHistoryDateTimeInput"),
  nrtHistoryUseNowBtn: document.getElementById("nrtHistoryUseNowBtn"),
  nrtPatchEndWrap: document.getElementById("nrtPatchEndWrap"),
  nrtPatchEndDateTimeInput: document.getElementById("nrtPatchEndDateTimeInput"),
  nrtPatchEndUseNowBtn: document.getElementById("nrtPatchEndUseNowBtn"),
  nrtHistoryTypeSelect: document.getElementById("nrtHistoryTypeSelect"),
  nrtHistoryQuantityInput: document.getElementById("nrtHistoryQuantityInput"),
  nrtHistoryLogBtn: document.getElementById("nrtHistoryLogBtn"),
  undoLastNRTLog: document.getElementById("undoLastNRTLog"),
  quickLogPatch24: document.getElementById("quickLogPatch24"),
  quickLogPatch16: document.getElementById("quickLogPatch16"),
  quickPatchInfo: document.getElementById("quickPatchInfo"),
  activePatchList: document.getElementById("activePatchList"),
  quickApplyCustomPatchList: document.getElementById("quickApplyCustomPatchList"),
  customPatchHoursInput: document.getElementById("customPatchHoursInput"),
  customPatchMgInput: document.getElementById("customPatchMgInput"),
  customPatchBoxUnitsInput: document.getElementById("customPatchBoxUnitsInput"),
  customPatchBoxCostInput: document.getElementById("customPatchBoxCostInput"),
  saveCustomPatch: document.getElementById("saveCustomPatch"),
  customPatchList: document.getElementById("customPatchList"),
  nrtConfigNote: document.getElementById("nrtConfigNote"),
  nrtLogList: document.getElementById("nrtLogList"),
  nrtQuickSummary: document.getElementById("nrtQuickSummary"),
  supportTools: document.getElementById("supportTools"),
  planStartDateInput: document.getElementById("planStartDateInput"),
  planPhase1Mg: document.getElementById("planPhase1Mg"),
  planPhase1Days: document.getElementById("planPhase1Days"),
  planPhase2Mg: document.getElementById("planPhase2Mg"),
  planPhase2Days: document.getElementById("planPhase2Days"),
  planPhase3Mg: document.getElementById("planPhase3Mg"),
  planPhase3Days: document.getElementById("planPhase3Days"),
  planPhase4Mg: document.getElementById("planPhase4Mg"),
  planPhase4Days: document.getElementById("planPhase4Days"),
  saveNicotinePlan: document.getElementById("saveNicotinePlan"),
  applyExamplePlan: document.getElementById("applyExamplePlan"),
  nicotineTrendChart: document.getElementById("nicotineTrendChart"),
  nicotineTrendSummary: document.getElementById("nicotineTrendSummary"),
  milestoneModal: document.getElementById("milestoneModal"),
  milestoneModalTitle: document.getElementById("milestoneModalTitle"),
  milestoneModalDesc: document.getElementById("milestoneModalDesc"),
  milestoneModalMeta: document.getElementById("milestoneModalMeta"),
  milestoneUnlockBtn: document.getElementById("milestoneUnlockBtn"),
  milestoneUnlockAllBtn: document.getElementById("milestoneUnlockAllBtn"),
  milestoneSkipBtn: document.getElementById("milestoneSkipBtn"),
  milestoneSkipAllBtn: document.getElementById("milestoneSkipAllBtn"),
  levelUpModal: document.getElementById("levelUpModal"),
  levelUpTitle: document.getElementById("levelUpTitle"),
  levelUpMilestone: document.getElementById("levelUpMilestone"),
  levelUpText: document.getElementById("levelUpText"),
  levelUpProgressText: document.getElementById("levelUpProgressText"),
  levelUpProgressFill: document.getElementById("levelUpProgressFill"),
  levelUpContinueBtn: document.getElementById("levelUpContinueBtn"),
  levelUpSkipBtn: document.getElementById("levelUpSkipBtn")
};

wireTabs();
wireWelcomeGate();
wireHomeActions();
wireProfileSheet();
wireNRTSheet();
wireCravingActions();
wireQuestActions();
wireFilters();
wireNRTConfigActions();
wireMilestoneActions();
wireGlobalStatus();
wireDialogAccessibility();
setupVisualViewport();
wireSupportTools();

hydrateProfileForm();
hydrateWelcomeForm();
hydrateNRTControls();
hydrateNicotinePlanForm();
renderStorageHealth();
const startupWeeklySummaries = hasConfiguredProfile() ? runWeeklySmokingReviewIfDue() : [];
if (hasConfiguredProfile()) {
  seedDailyQuests();
  renderAll();
  queueMissedMilestones();
} else {
  renderWelcomeGate();
}
if (startupWeeklySummaries.length) {
  window.alert(startupWeeklySummaries.join("\n"));
  showFeedback(startupWeeklySummaries[startupWeeklySummaries.length - 1]);
}
if (startupStorageIssue) {
  showFeedback(startupStorageIssue, { persistent: true });
}
window.addEventListener("resize", () => {
  if (!hasConfiguredProfile()) return;
  renderNicotineTrendChart();
});
window.addEventListener("storage", (event) => {
  if (event.storageArea !== localStorage || (event.key !== STORAGE_KEY && event.key !== null)) return;
  // Read the latest value, since several updates may have arrived while this tab was asleep.
  // Keep open form drafts intact; only the underlying saved progress changes.
  state = loadState();
  clearSlipUndo();
  renderAll();
});

setInterval(() => {
  if (!hasConfiguredProfile()) return;
  renderAll();
  queueMissedMilestones();
}, 1000);

function loadState() {
  const defaultState = JSON.parse(JSON.stringify(DEFAULT_STATE));
  let raw = "";
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    const merged = { ...defaultState, ...parsed };
    merged.nrtConfigs = normalizeNRTConfigs(parsed);
    merged.customPatchProfiles = normalizeCustomPatchProfiles(parsed?.customPatchProfiles);
    merged.selectedCustomPatchId = normalizeSelectedCustomPatchId(parsed?.selectedCustomPatchId, merged.customPatchProfiles);
    merged.nrtLogs = normalizeNRTLogs(parsed?.nrtLogs);
    merged.nicotinePlan = normalizeNicotinePlan(parsed?.nicotinePlan);
    merged.cigaretteStrength = normalizeCigaretteStrength(parsed?.cigaretteStrength);
    merged.smokeLogByDay = normalizeSmokeLogByDay(parsed?.smokeLogByDay);
    merged.smokeEvents = normalizeSmokeEvents(parsed?.smokeEvents);
    merged.dailyActionLog = normalizeDailyActionLog(parsed?.dailyActionLog);
    merged.lastWeeklyReviewDate = isDayKey(parsed?.lastWeeklyReviewDate) ? parsed.lastWeeklyReviewDate : getTodayKey();
    const savedLastSmokeMs = new Date(parsed?.lastSmokeAt || "").getTime();
    const latestSmokeEventMs = merged.smokeEvents.reduce((latest, event) => {
      const eventMs = new Date(event.timestamp).getTime();
      if (!Number.isFinite(eventMs)) return latest;
      return Number.isFinite(latest) ? Math.max(latest, eventMs) : eventMs;
    }, NaN);
    const lastSmokeMs = Math.max(...[savedLastSmokeMs, latestSmokeEventMs].filter(Number.isFinite));
    merged.lastSmokeAt = Number.isFinite(lastSmokeMs) ? new Date(lastSmokeMs).toISOString() : "";
    merged.milestoneClaimedAt = normalizeMilestoneClaimedAt(parsed?.milestoneClaimedAt);
    merged.milestoneClaimedXP = normalizeMilestoneClaimedXP(parsed?.milestoneClaimedXP);
    merged.nrtMode = merged.nrtMode === "config" ? "config" : "log";
    merged.nrtSelectedProduct = NRT_PRODUCTS.includes(merged.nrtSelectedProduct) ? merged.nrtSelectedProduct : "gum";
    merged.legacyNRTMigrationDone = Boolean(parsed?.legacyNRTMigrationDone);
    const parsedQuitMs = new Date(parsed?.quitDate || "").getTime();
    merged.profileCompleted = typeof parsed?.profileCompleted === "boolean"
      ? parsed.profileCompleted
      : Number.isFinite(parsedQuitMs);
    migrateLegacyNRTCountsToLogs(parsed, merged);
    stripLegacyNRTFields(merged);
    return merged;
  } catch (error) {
    storageAvailable = false;
    startupStorageIssue = raw
      ? "Your saved progress could not be read. The original browser data was left untouched; restore a recent backup before saving new changes."
      : "Safari could not access browser storage. Progress may not persist until storage access is available.";
    return defaultState;
  }
}

function saveState(options = {}) {
  const reportError = options.reportError !== false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageAvailable = true;
    renderStorageHealth();
    return true;
  } catch (error) {
    storageAvailable = false;
    renderStorageHealth();
    const now = Date.now();
    if (reportError && now - lastStorageErrorAt > 30000) {
      lastStorageErrorAt = now;
      showFeedback("Progress could not be saved in this browser. Keep this tab open and export a backup before closing it.", { persistent: true });
    }
    return false;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function validateNumberField(input, label, min, max, integer = false, feedback = null) {
  const raw = String(input?.value ?? "").trim();
  const value = Number(raw);
  if (!raw || !Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
    const message = `Enter ${label} from ${min} to ${max}${integer ? " as a whole number" : ""}.`;
    showLocalFeedback(feedback, message);
    showFeedback(message);
    input?.setAttribute("aria-invalid", "true");
    input?.focus();
    return null;
  }
  input?.removeAttribute?.("aria-invalid");
  return value;
}

function renderStorageHealth() {
  if (el.storageHealth) {
    el.storageHealth.textContent = storageAvailable
      ? "Saved privately in this browser"
      : "Browser storage unavailable — export a backup now";
    el.storageHealth.dataset.state = storageAvailable ? "ok" : "error";
  }
  if (el.lastBackupStatus) {
    const backupMs = new Date(state?.lastBackupAt || "").getTime();
    el.lastBackupStatus.textContent = Number.isFinite(backupMs)
      ? `Last backup: ${new Date(backupMs).toLocaleString()}`
      : "No backup exported yet";
  }
}

function normalizeNRTConfigs(parsed) {
  const incoming = parsed?.nrtConfigs || {};
  const legacyKeys = {
    gum: { mg: "gumMg", units: "gumPackUnits", cost: "gumPackCost" },
    lozenge: { mg: "lozengeMg", units: "lozengePackUnits", cost: "lozengePackCost" },
    spray: { mg: "sprayMg", units: "sprayPackUnits", cost: "sprayPackCost" },
    patch24: { mg: "patch24Mg", units: "patch24PackUnits", cost: "patch24PackCost" },
    patch16: { mg: "patch16Mg", units: "patch16PackUnits", cost: "patch16PackCost" }
  };

  const num = (value, fallback, min = 0) => {
    const candidate = Number(value);
    if (Number.isFinite(candidate)) return Math.max(min, candidate);
    const fallbackCandidate = Number(fallback);
    if (Number.isFinite(fallbackCandidate)) return Math.max(min, fallbackCandidate);
    return min;
  };

  const configs = {};
  NRT_PRODUCTS.forEach((product) => {
    const meta = NRT_PRODUCT_META[product];
    const raw = incoming[product] || {};
    const legacy = legacyKeys[product];
    const legacyMg = legacy ? parsed?.[legacy.mg] : undefined;
    const legacyUnits = legacy ? parsed?.[legacy.units] : undefined;
    const legacyCost = legacy ? parsed?.[legacy.cost] : undefined;
    configs[product] = {
      mgPerUnit: num(raw.mgPerUnit, legacyMg ?? meta.defaultMg, 0.1),
      unitsPerPack: Math.max(1, Math.round(num(raw.unitsPerPack, legacyUnits ?? meta.defaultPackUnits, 1))),
      packCost: num(raw.packCost, legacyCost ?? meta.defaultPackCost, 0)
    };
  });

  return configs;
}

function normalizeCustomPatchProfiles(rawProfiles) {
  if (!Array.isArray(rawProfiles)) return [];

  return rawProfiles
    .map((profile, idx) => {
      const hours = Math.max(1, Math.round(Number(profile?.hours || 0)));
      const mgPerUnit = Math.max(0.1, Number(profile?.mgPerUnit || 0));
      const unitsPerBox = Math.max(1, Math.round(Number(profile?.unitsPerBox || 0)));
      const boxCost = Math.max(0, Number(profile?.boxCost || 0));
      if (!Number.isFinite(hours) || !Number.isFinite(mgPerUnit) || !Number.isFinite(unitsPerBox) || !Number.isFinite(boxCost)) return null;

      const id = profile?.id ? String(profile.id) : `patch-custom-${idx}`;
      const label = profile?.label ? String(profile.label) : `${hours}h • ${mgPerUnit}mg`;
      return { id, label, hours, mgPerUnit, unitsPerBox, boxCost };
    })
    .filter(Boolean);
}

function normalizeSelectedCustomPatchId(rawId, profiles) {
  const id = rawId ? String(rawId) : "";
  if (!id) return profiles[0]?.id || "";
  return profiles.some((p) => p.id === id) ? id : (profiles[0]?.id || "");
}

function normalizeNRTLogs(rawLogs) {
  if (!Array.isArray(rawLogs)) return [];

  return rawLogs
    .map((log, idx) => {
      const product = String(log?.product || "");
      if (!NRT_PRODUCTS.includes(product)) return null;
      const timestamp = new Date(log?.timestamp);
      if (!Number.isFinite(timestamp.getTime())) return null;

      let quantity = Math.max(1, Math.round(Number(log?.quantity || 1)));
      let nicotineMg = Math.max(0, Number(log?.nicotineMg || 0));
      let cost = Math.max(0, Number(log?.cost || 0));

      // Old builds could accidentally persist multi-patch logs (e.g., x20).
      // Patch usage is one-at-a-time, so normalize to 1 unit while keeping per-unit values.
      if (isPatchProduct(product) && quantity > 1) {
        const perUnitNicotine = nicotineMg > 0 ? nicotineMg / quantity : Number(NRT_PRODUCT_META[product]?.defaultMg || 0);
        const perUnitCost = cost > 0 ? cost / quantity : 0;
        quantity = 1;
        nicotineMg = Number(Math.max(0, perUnitNicotine).toFixed(2));
        cost = Number(Math.max(0, perUnitCost).toFixed(2));
      }

      const id = log?.id ? String(log.id) : `log-${timestamp.getTime()}-${idx}`;
      const patchProfileId = log?.patchProfileId ? String(log.patchProfileId) : "";
      const patchHours = Math.max(0, Math.round(Number(log?.patchHours || 0)));
      const patchLabel = log?.patchLabel ? String(log.patchLabel) : "";
      const removedCandidate = new Date(log?.removedAt || "");
      const removedAt = isPatchProduct(product)
        && Number.isFinite(removedCandidate.getTime())
        && removedCandidate.getTime() >= timestamp.getTime()
        ? removedCandidate.toISOString()
        : "";

      return {
        id,
        timestamp: timestamp.toISOString(),
        product,
        quantity,
        nicotineMg,
        cost,
        patchProfileId,
        patchHours,
        patchLabel,
        removedAt
      };
    })
    .filter(Boolean);
}

function normalizeSmokeEvents(rawEvents) {
  if (!Array.isArray(rawEvents)) return [];
  return rawEvents
    .map((event, idx) => {
      const timestamp = new Date(event?.timestamp || "");
      if (!Number.isFinite(timestamp.getTime())) return null;
      const count = Math.max(1, Math.min(200, Math.round(Number(event?.count || 1))));
      return {
        id: event?.id ? String(event.id) : `smoke-${timestamp.getTime()}-${idx}`,
        timestamp: timestamp.toISOString(),
        count
      };
    })
    .filter(Boolean);
}

function normalizeNicotinePlan(rawPlan) {
  const today = getTodayKey();
  const startDate = isDayKey(rawPlan?.startDate) ? rawPlan.startDate : today;
  const rawPhases = Array.isArray(rawPlan?.phases) ? rawPlan.phases : [];
  const phases = [];

  for (let i = 0; i < NRT_PLAN_PHASE_COUNT; i += 1) {
    const phase = rawPhases[i] || {};
    const mgPerDay = Math.max(0, Number(phase.mgPerDay || 0));
    const days = Math.max(0, Math.round(Number(phase.days || 0)));
    phases.push({ mgPerDay, days });
  }

  return { startDate, phases };
}

function normalizeDailyActionLog(rawDailyActionLog) {
  if (!rawDailyActionLog || typeof rawDailyActionLog !== "object") return {};

  const normalized = {};
  Object.entries(rawDailyActionLog).forEach(([dayKey, value]) => {
    if (!isDayKey(dayKey) || !value || typeof value !== "object") return;
    normalized[dayKey] = {
      rescuesCompleted: Math.max(0, Math.round(Number(value.rescuesCompleted || 0))),
      resistedLogs: Math.max(0, Math.round(Number(value.resistedLogs || 0)))
    };
  });
  return normalized;
}

function normalizeCigaretteStrength(value) {
  const key = String(value || "").toLowerCase();
  if (key === "mild" || key === "medium" || key === "strong") return key;
  return "medium";
}

function normalizeSmokeLogByDay(rawLog) {
  if (!rawLog || typeof rawLog !== "object") return {};
  const clean = {};
  Object.entries(rawLog).forEach(([dayKey, value]) => {
    if (!isDayKey(dayKey)) return;
    const count = Math.max(0, Math.round(Number(value) || 0));
    if (count > 0) clean[dayKey] = count;
  });
  return clean;
}

function normalizeMilestoneClaimedAt(rawValue) {
  if (!rawValue || typeof rawValue !== "object") return {};
  const clean = {};
  Object.entries(rawValue).forEach(([id, timestamp]) => {
    const date = new Date(timestamp);
    if (!Number.isFinite(date.getTime())) return;
    clean[id] = date.toISOString();
  });
  return clean;
}

function normalizeMilestoneClaimedXP(rawValue) {
  if (!rawValue || typeof rawValue !== "object") return {};
  const clean = {};
  Object.entries(rawValue).forEach(([id, xp]) => {
    clean[id] = Math.max(0, Number(xp) || 0);
  });
  return clean;
}

function stripLegacyNRTFields(target) {
  if (!target || typeof target !== "object") return;
  LEGACY_NRT_MAPPINGS.forEach((mapping) => {
    delete target[mapping.countKey];
    delete target[mapping.mgKey];
    delete target[mapping.unitsKey];
    delete target[mapping.costKey];
  });
}

function migrateLegacyNRTCountsToLogs(parsed, merged) {
  if (!parsed) return;
  if (merged.legacyNRTMigrationDone === true || parsed?.legacyNRTMigrationDone === true) return;
  if (merged.nrtLogs.length > 0) {
    merged.legacyNRTMigrationDone = true;
    return;
  }

  const nowISO = new Date().toISOString();
  LEGACY_NRT_MAPPINGS.forEach((mapping, idx) => {
    const quantity = Math.max(0, Number(parsed[mapping.countKey] || 0));
    if (quantity <= 0) return;

    const config = merged.nrtConfigs[mapping.product];
    const mgPerUnit = Math.max(0.1, Number(parsed[mapping.mgKey] || config.mgPerUnit || 0.1));
    const unitsPerPack = Math.max(1, Math.round(Number(parsed[mapping.unitsKey] || config.unitsPerPack || 1)));
    const packCost = Math.max(0, Number(parsed[mapping.costKey] || config.packCost || 0));

    merged.nrtConfigs[mapping.product] = { mgPerUnit, unitsPerPack, packCost };

    const unitCost = packCost / unitsPerPack;
    merged.nrtLogs.push({
      id: `migrated-${mapping.product}-${Date.now()}-${idx}`,
      timestamp: nowISO,
      product: mapping.product,
      quantity,
      nicotineMg: Number((quantity * mgPerUnit).toFixed(2)),
      cost: Number((quantity * unitCost).toFixed(2))
    });
  });

  merged.legacyNRTMigrationDone = true;
}

function getNow() {
  return Date.now();
}

function hasConfiguredProfile() {
  const quitMs = new Date(state.quitDate || "").getTime();
  return Boolean(state.profileCompleted) && Number.isFinite(quitMs);
}

function getQuitDateMs() {
  return new Date(state.quitDate || "").getTime();
}

function isPlanningMode() {
  const quitMs = getQuitDateMs();
  return Number.isFinite(quitMs) && quitMs > getNow();
}

function getHoursUntilQuit() {
  const quitMs = getQuitDateMs();
  if (!Number.isFinite(quitMs)) return 0;
  const remainingMs = quitMs - getNow();
  return Math.max(0, remainingMs / (1000 * 60 * 60));
}

function getElapsedMs() {
  const quitMs = getQuitDateMs();
  if (!Number.isFinite(quitMs)) return 0;
  const diff = getNow() - quitMs;
  return Math.max(0, diff);
}

function getElapsedHours() {
  return getElapsedMs() / (1000 * 60 * 60);
}

function getElapsedDays() {
  return getElapsedHours() / 24;
}

// A slip changes the uninterrupted abstinence clock, not the original quit date.
// Older data may include slips without their exact times. Do not guess those.
function getSmokeFreeStartMs() {
  const quitMs = getQuitDateMs();
  if (!Number.isFinite(quitMs)) return NaN;
  const lastMs = new Date(state.lastSmokeAt || "").getTime();
  if (Number.isFinite(lastMs)) return Math.max(quitMs, lastMs);
  return Number(state.slips || 0) > 0 ? NaN : quitMs;
}
function getSmokeFreeElapsedMs() {
  const start = getSmokeFreeStartMs();
  return Number.isFinite(start) ? Math.max(0, getNow() - start) : 0;
}
function getSmokeFreeElapsedHours() { return getSmokeFreeElapsedMs() / 3600000; }

function getCigsAvoided() {
  const expected = getElapsedDays() * Number(state.dailyConsumption || 0);
  const smoked = Object.values(state.smokeLogByDay || {}).reduce((sum,n) => sum + Math.max(0, Number(n) || 0), 0);
  return Math.max(0, expected - smoked);
}

function getMoneySaved() {
  const perUnit = Number(state.costPerPack || 0) / Math.max(1, Number(state.packSize || 1));
  return getCigsAvoided() * perUnit;
}

function getNRTConfig(product) {
  const key = NRT_PRODUCTS.includes(product) ? product : "gum";
  if (!state.nrtConfigs[key]) {
    const meta = NRT_PRODUCT_META[key];
    state.nrtConfigs[key] = {
      mgPerUnit: meta.defaultMg,
      unitsPerPack: meta.defaultPackUnits,
      packCost: meta.defaultPackCost
    };
  }
  return state.nrtConfigs[key];
}

function getCustomPatchProfiles() {
  if (!Array.isArray(state.customPatchProfiles)) state.customPatchProfiles = [];
  state.customPatchProfiles = normalizeCustomPatchProfiles(state.customPatchProfiles);
  return state.customPatchProfiles;
}

function getCustomPatchProfileById(profileId) {
  const id = String(profileId || "");
  if (!id) return null;
  return getCustomPatchProfiles().find((profile) => profile.id === id) || null;
}

function getCustomPatchUnitCost(profile) {
  if (!profile) return 0;
  return Math.max(0, Number(profile.boxCost || 0)) / Math.max(1, Number(profile.unitsPerBox || 1));
}

function getCustomPatchLabel(profile) {
  if (!profile) return "Custom Patch";
  const name = String(profile.label || "Custom Patch").trim();
  return `${name} (${profile.hours}h, ${Number(profile.mgPerUnit).toFixed(1)} mg)`;
}

function getLogDayKey(log) {
  if (!log?.timestamp) return "";
  const timestamp = new Date(log.timestamp);
  return Number.isFinite(timestamp.getTime()) ? localDayKey(timestamp) : "";
}

function getLocalDayBounds(dayKey) {
  if (!isDayKey(dayKey)) return null;
  const [year, month, day] = dayKey.split("-").map(Number);
  const start = new Date(year, month - 1, day, 0, 0, 0, 0);
  const end = new Date(year, month - 1, day + 1, 0, 0, 0, 0);
  return { startMs: start.getTime(), endMs: end.getTime() };
}

function getPatchNominalHours(log) {
  const configured = Math.max(0, Number(log?.patchHours || 0));
  if (configured > 0) return configured;
  if (log?.product === "patch16") return 16;
  return 24;
}

function getPatchWearEndMs(log, nowMs = getNow()) {
  const startMs = new Date(log?.timestamp || "").getTime();
  if (!Number.isFinite(startMs)) return NaN;
  const nominalEndMs = startMs + getPatchNominalHours(log) * 3600000;
  const removedMs = new Date(log?.removedAt || "").getTime();
  const observedEndMs = Number.isFinite(removedMs) ? Math.max(startMs, removedMs) : Math.max(startMs, nowMs);
  return Math.min(nominalEndMs, observedEndMs);
}

function getPatchWearHoursForDay(log, dayKey, nowMs = getNow()) {
  if (!isPatchLog(log)) return 0;
  const bounds = getLocalDayBounds(dayKey);
  const startMs = new Date(log?.timestamp || "").getTime();
  const endMs = getPatchWearEndMs(log, nowMs);
  if (!bounds || !Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return 0;
  const overlapMs = Math.max(0, Math.min(endMs, bounds.endMs) - Math.max(startMs, bounds.startMs));
  return overlapMs / 3600000;
}

function getRawNicotineForLogOnDay(log, dayKey, nowMs = getNow()) {
  const raw = Math.max(0, Number(log?.nicotineMg || 0));
  if (!isPatchLog(log)) return getLogDayKey(log) === dayKey ? raw : 0;
  const nominalHours = Math.max(1, getPatchNominalHours(log));
  return raw * Math.min(1, getPatchWearHoursForDay(log, dayKey, nowMs) / nominalHours);
}

function getEffectiveNicotineForLogOnDay(log, dayKey, nowMs = getNow()) {
  const product = NRT_PRODUCTS.includes(log?.product) ? log.product : "gum";
  const factor = Number(NRT_EFFECTIVE_FACTOR[product] || 1);
  return getRawNicotineForLogOnDay(log, dayKey, nowMs) * factor;
}

function getSmokingNicotineMgPerUnit() {
  const strength = normalizeCigaretteStrength(state.cigaretteStrength);
  const cigaretteMg = Number(CIGARETTE_STRENGTH_NICOTINE_MG[strength] || CIGARETTE_STRENGTH_NICOTINE_MG.medium);
  if (state.productType === "vape") return 1;
  if (state.productType === "both") return (cigaretteMg + 1) / 2;
  return cigaretteMg;
}

function getSmokingNicotineMgForDay(dayKey = getTodayKey()) {
  const count = Math.max(0, Number(state.smokeLogByDay?.[dayKey] || 0));
  return count * getSmokingNicotineMgPerUnit();
}

function getNRTLogTotalsForDay(dayKey = getTodayKey()) {
  let nicotine = 0;
  let cost = 0;

  (state.nrtLogs || []).forEach((log) => {
    nicotine += getRawNicotineForLogOnDay(log, dayKey);
    if (getLogDayKey(log) === dayKey) cost += Math.max(0, Number(log.cost || 0));
  });

  return { nicotine, cost };
}

function getEffectiveNicotineForLog(log) {
  const raw = Math.max(0, Number(log?.nicotineMg || 0));
  const product = NRT_PRODUCTS.includes(log?.product) ? log.product : "gum";
  const factor = Number(NRT_EFFECTIVE_FACTOR[product] || 1);
  return raw * factor;
}

function getNRTEffectiveNicotineForDay(dayKey = getTodayKey()) {
  let nicotineEquivalent = 0;
  (state.nrtLogs || []).forEach((log) => {
    nicotineEquivalent += getEffectiveNicotineForLogOnDay(log, dayKey);
  });
  return Math.max(0, nicotineEquivalent);
}

function getNRTDailyCost(dayKey = getTodayKey()) {
  return getNRTLogTotalsForDay(dayKey).cost;
}

function getNRTSpent() {
  return (state.nrtLogs || []).reduce((sum, log) => sum + Math.max(0, Number(log.cost || 0)), 0);
}

function estimateBaselineNicotineMg() {
  const usage = Number(state.dailyConsumption || 0);
  const strength = normalizeCigaretteStrength(state.cigaretteStrength);
  const mgPerCig = Number(CIGARETTE_STRENGTH_NICOTINE_MG[strength] || CIGARETTE_STRENGTH_NICOTINE_MG.medium);

  if (state.productType === "cigarettes") return Math.max(0, usage * mgPerCig);
  if (state.productType === "vape") return Math.max(0, usage * 1.0);
  return Math.max(0, usage * ((mgPerCig + 1.0) / 2));
}

function getBaselineNicotineMg() {
  return Math.max(0, estimateBaselineNicotineMg());
}

function getCurrentNicotineMg(dayKey = getTodayKey()) {
  return Math.max(0, getNRTLogTotalsForDay(dayKey).nicotine);
}

function getCurrentNicotineEquivalentMg(dayKey = getTodayKey()) {
  return Math.max(0, getNRTEffectiveNicotineForDay(dayKey) + getSmokingNicotineMgForDay(dayKey));
}

function hasNicotineLogForDay(dayKey = getTodayKey()) {
  return (state.nrtLogs || []).some((log) => {
    if (!isPatchLog(log)) return getLogDayKey(log) === dayKey;
    return getLogDayKey(log) === dayKey || getPatchWearHoursForDay(log, dayKey) > 0;
  });
}

function getNicotineReductionPct(dayKey = getTodayKey()) {
  // Missing NRT records are unknown, not evidence that nicotine has cleared.
  if (!hasNicotineLogForDay(dayKey)) return null;
  const baseline = getBaselineNicotineMg();
  if (baseline <= 0) return 0;
  const current = getCurrentNicotineEquivalentMg(dayKey);
  return Math.max(0, Math.min(100, ((baseline - current) / baseline) * 100));
}

function updateDailyNicotineHistory() {
  const dayKeys = new Set(Object.keys(state.smokeLogByDay || {}).filter(isDayKey));
  (state.nrtLogs || []).forEach((log) => {
    const startDay = getLogDayKey(log);
    if (!startDay) return;
    dayKeys.add(startDay);
    if (!isPatchLog(log)) return;
    const endMs = getPatchWearEndMs(log);
    const endDay = Number.isFinite(endMs) ? localDayKey(new Date(endMs)) : startDay;
    let day = startDay;
    for (let idx = 0; idx < 5 && day <= endDay; idx += 1) {
      dayKeys.add(day);
      day = addDaysToDayKey(day, 1);
    }
  });
  const totals = {};
  dayKeys.forEach((dayKey) => {
    if (hasNicotineLogForDay(dayKey) || getSmokingNicotineMgForDay(dayKey) > 0) {
      totals[dayKey] = getCurrentNicotineEquivalentMg(dayKey);
    }
  });
  state.dailyNicotineHistory = totals;
}

function getRecentNicotineTrendMgPerDay() {
  const entries = Object.entries(state.dailyNicotineHistory || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7);

  if (entries.length < 2) return 0;
  const first = Number(entries[0][1]) || 0;
  const last = Number(entries[entries.length - 1][1]) || 0;
  const days = Math.max(1, entries.length - 1);
  return (first - last) / days;
}

function getTotalXP() {
  return Number(state.activeXP || 0);
}

function getLevelData(totalXP) {
  let level = 1;
  let base = 0;
  let cost = 62;

  while (level < 100) {
    cost = Math.round(55 + level * 7);
    if (totalXP >= base + cost) {
      base += cost;
      level += 1;
    } else {
      break;
    }
  }

  const progress = Math.max(0, Math.min(1, (totalXP - base) / cost));
  const xpToNext = Math.max(0, cost - (totalXP - base));

  return { level, progress, xpToNext };
}

function getTrustScore() {
  const journeyDays = Math.max(0, (getNow() - getQuitDateMs()) / 86400000);
  const score = 45 + Math.min(35, journeyDays * 1.1) + Math.min(20, state.cravingsResisted * 0.38);
  return Math.max(0, Math.min(100, Math.round(score)));
}

function getStreakDays() {
  return Math.floor(getSmokeFreeElapsedMs() / 86400000);
}

function formatMoney(n) {
  const currency = state.currency || "USD";
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${currency} ${Number(n).toFixed(2)}`;
  }
}

function formatDuration(ms) {
  const s = Math.floor(ms / 1000);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;

  if (days > 0) return `${days}d ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

function formatShortHoursWindow(hoursValue) {
  const hours = Math.max(0, Number(hoursValue) || 0);
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))}m`;
  if (hours < 24) return `${Math.round(hours)}h`;
  const days = hours / 24;
  if (Math.abs(days - Math.round(days)) < 0.01) return `${Math.round(days)}d`;
  return `${days.toFixed(1)}d`;
}

function pad(v) {
  return String(v).padStart(2, "0");
}

function localDayKey(value) {
  const d = new Date(value);
  if (!Number.isFinite(d.getTime())) return "";
  const two = n => String(n).padStart(2, "0");
  return [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())].join("-");
}

function getTodayKey() {
  return localDayKey(new Date());
}

function isDayKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return Number.isFinite(date.getTime())
    && date.getUTCFullYear() === y
    && date.getUTCMonth() === m - 1
    && date.getUTCDate() === d;
}

function parseDayKey(dayKey) {
  if (!isDayKey(dayKey)) return null;
  const [y, m, d] = dayKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function addDaysToDayKey(dayKey, days) {
  const date = parseDayKey(dayKey);
  if (!date) return getTodayKey();
  date.setUTCDate(date.getUTCDate() + Number(days || 0));
  return date.toISOString().slice(0, 10);
}

function dayDiff(fromDayKey, toDayKey) {
  const from = parseDayKey(fromDayKey);
  const to = parseDayKey(toDayKey);
  if (!from || !to) return 0;
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((to.getTime() - from.getTime()) / msPerDay);
}

function seededPickThree(items, seedText) {
  let seed = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    seed = (seed * 31 + seedText.charCodeAt(i)) % 2147483647;
  }

  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.slice(0, 3);
}

function seedDailyQuests() {
  const day = getTodayKey();
  if (state.dailyRecords[day]) return;

  const picks = seededPickThree(QUEST_BANK, day);
  state.dailyRecords[day] = {
    ids: picks.map((q) => q.id),
    completed: {}
  };
  saveState();
}

function getTodayQuests() {
  const day = getTodayKey();
  const record = state.dailyRecords[day];
  if (!record) return [];

  return record.ids.map((id) => QUEST_BANK.find((q) => q.id === id)).filter(Boolean);
}

function getQuestCompletedCount() {
  const day = getTodayKey();
  const record = state.dailyRecords[day];
  if (!record) return 0;
  return Object.keys(record.completed).length;
}

function getDailyActionRecord(dayKey = getTodayKey()) {
  return state.dailyActionLog?.[dayKey] || { rescuesCompleted: 0, resistedLogs: 0 };
}

function noteDailyAction(type, amount = 1) {
  const dayKey = getTodayKey();
  const current = getDailyActionRecord(dayKey);
  state.dailyActionLog[dayKey] = {
    rescuesCompleted: Math.max(0, Number(current.rescuesCompleted || 0)),
    resistedLogs: Math.max(0, Number(current.resistedLogs || 0))
  };
  state.dailyActionLog[dayKey][type] = Math.max(0, Number(state.dailyActionLog[dayKey][type] || 0) + Number(amount || 1));
}

function completeQuest(id) {
  const day = getTodayKey();
  const record = state.dailyRecords[day];
  if (!record || record.completed[id]) return;

  record.completed[id] = true;
  const quest = QUEST_BANK.find((q) => q.id === id);
  if (quest) {
    state.activeXP += quest.xp;
    maybeOpenMysteryChest(0.2);
    showFeedback(`Quest complete: ${quest.title} (+${quest.xp} XP)`);
  }

  saveState();
  renderAll();
}

function getMomentumMilestones() {
  const items = [];
  for (let d = 1; d <= 14; d += 1) {
    items.push({
      id: `m-d-${d}`,
      type: "momentum",
      hours: d * 24,
      title: `Day ${d} Momentum`,
      desc: "You stacked another day. Keep the chain alive.",
      xp: 55 + d * 6
    });
  }

  for (let d = 16; d <= 30; d += 2) {
    items.push({
      id: `m-d-${d}`,
      type: "momentum",
      hours: d * 24,
      title: `Day ${d} Expansion`,
      desc: "Post-week-one zone: consistency is the game.",
      xp: 120 + d * 3
    });
  }

  for (let d = 33; d <= 60; d += 3) {
    items.push({
      id: `m-d-${d}`,
      type: "momentum",
      hours: d * 24,
      title: `Day ${d} Identity Build`,
      desc: "Your non-smoker identity is getting stronger.",
      xp: 170 + d * 3
    });
  }

  return items;
}

function getMoneyMilestones() {
  const marks = [5, 10, 15, 20, 30, 40, 50, 75, 100, 150, 200, 300, 500, 750, 1000];
  return marks.map((amount) => ({
    id: `money-${amount}`,
    type: "money",
    amount,
    title: `${formatMoney(amount)} Saved`,
    desc: "Redirect this to a reward you actually care about.",
    xp: Math.round(30 + amount * 0.6)
  }));
}

function getResilienceMilestones() {
  const marks = [3, 5, 8, 12, 20, 30, 45, 60, 80, 100, 140, 180];
  return marks.map((count) => ({
    id: `res-${count}`,
    type: "resilience",
    count,
    title: `${count} Cravings Resisted`,
    desc: "Every resisted urge rewires your default response.",
    xp: Math.round(40 + count * 4)
  }));
}

function getMilestoneStatus(id) {
  return state.milestoneStatus?.[id] || "";
}

function setMilestoneStatus(id, status) {
  state.milestoneStatus[id] = status;
}

function isMilestoneClaimed(id) {
  return getMilestoneStatus(id) === "claimed";
}

function isMilestoneSkipped(id) {
  return getMilestoneStatus(id) === "skipped";
}

function getMilestoneUnlockXP(milestone) {
  if (!milestone) return 0;
  return Number(milestone.xp || 0);
}

function getMilestoneClaimedXP(id) {
  const saved = Number(state.milestoneClaimedXP?.[id]);
  if (Number.isFinite(saved) && saved >= 0) return saved;
  const milestone = getAllMilestones().find((m) => m.id === id);
  return milestone ? Number(milestone.xp || 0) : 0;
}

function clearMilestoneClaimMeta(id) {
  if (state.milestoneClaimedAt?.[id] != null) delete state.milestoneClaimedAt[id];
  if (state.milestoneClaimedXP?.[id] != null) delete state.milestoneClaimedXP[id];
}

function revertLatestClaimedMilestone() {
  const claimedIds = Object.entries(state.milestoneStatus || {})
    .filter(([, status]) => status === "claimed")
    .map(([id]) => id);
  if (!claimedIds.length) return null;

  const ranked = claimedIds.map((id) => {
    const milestone = getAllMilestones().find((m) => m.id === id);
    const claimedAt = new Date(state.milestoneClaimedAt?.[id] || "");
    const claimedAtMs = Number.isFinite(claimedAt.getTime()) ? claimedAt.getTime() : 0;
    const fallbackSort = milestone ? getMilestoneSortValue(milestone) : 0;
    return { id, milestone, claimedAtMs, fallbackSort };
  });

  ranked.sort((a, b) => {
    if (b.claimedAtMs !== a.claimedAtMs) return b.claimedAtMs - a.claimedAtMs;
    return b.fallbackSort - a.fallbackSort;
  });

  const target = ranked[0];
  if (!target?.milestone) return null;

  const reclaimXP = Math.max(0, getMilestoneClaimedXP(target.id));
  state.activeXP = Math.max(0, Number(state.activeXP || 0) - reclaimXP);
  setMilestoneStatus(target.id, "");
  clearMilestoneClaimMeta(target.id);

  return { milestone: target.milestone, removedXP: reclaimXP };
}

function getNicotineMilestones() {
  if (!hasNicotineLogForDay()) return [];
  const current = getCurrentNicotineEquivalentMg();
  const baseline = Math.max(1, getBaselineNicotineMg());

  // No current product logs cannot establish complete nicotine abstinence.
  if (current <= 0.05) return [];

  const reductionTargets = [10, 20, 30, 40, 50, 60, 70, 80, 90];
  return reductionTargets.map((pct, idx) => {
    const targetMg = Number((baseline * (1 - pct / 100)).toFixed(1));
    return {
      id: `ntaper-${pct}`,
      type: "nicotine",
      reductionPct: pct,
      targetNicotineMg: targetMg,
      title: `Estimated ${pct}% Nicotine Reduction`,
      desc: `Based on the nicotine replacement you added, taper the daily estimate to ${targetMg} mg or lower.`,
      xp: 90 + idx * 35
    };
  });
}

function getPrepMilestones() {
  if (!isPlanningMode()) return [];
  return PRE_QUIT_MILESTONE_TEMPLATE.map((item) => ({ ...item }));
}

function getAllMilestones() {
  return [
    ...getPrepMilestones(),
    ...HEALTH_MILESTONES,
    ...SYMPTOM_BODY_MILESTONES,
    ...getNicotineMilestones(),
    ...getMomentumMilestones(),
    ...getMoneyMilestones(),
    ...getResilienceMilestones()
  ];
}

function isMilestoneUnlocked(m) {
  const hours = m.type === "health" ? getSmokeFreeElapsedHours() : getElapsedHours();
  const money = getMoneySaved();
  const resisted = state.cravingsResisted;
  const currentNicotine = getCurrentNicotineEquivalentMg();
  const hoursUntilQuit = getHoursUntilQuit();

  if (typeof m.hoursUntilQuitMax === "number") {
    if (!isPlanningMode()) return false;
    return hoursUntilQuit <= m.hoursUntilQuitMax;
  }
  if (typeof m.hours === "number") return hours >= m.hours;
  if (typeof m.targetNicotineMg === "number") return currentNicotine <= m.targetNicotineMg;
  if (typeof m.amount === "number") return money >= m.amount;
  if (typeof m.count === "number") return resisted >= m.count;
  return false;
}

function milestoneEtaLabel(m) {
  const hours = m.type === "health" ? getSmokeFreeElapsedHours() : getElapsedHours();
  const money = getMoneySaved();
  const currentNicotine = getCurrentNicotineEquivalentMg();
  const hoursUntilQuit = getHoursUntilQuit();

  if (typeof m.hoursUntilQuitMax === "number") {
    if (!isPlanningMode()) return "Planning mode";
    const rem = hoursUntilQuit - m.hoursUntilQuitMax;
    if (rem <= 0) return "Ready";
    if (rem < 1) return `in ${Math.ceil(rem * 60)}m`;
    if (rem < 24) return `in ${Math.ceil(rem)}h`;
    return `in ${Math.ceil(rem / 24)}d`;
  }

  if (typeof m.hours === "number") {
    let rem = m.hours - hours;
    if (isPlanningMode()) rem += hoursUntilQuit;
    if (rem <= 0) return "Unlocked";
    if (rem < 1) return `${Math.ceil(rem * 60)}m`;
    if (rem < 24) return `${Math.ceil(rem)}h`;
    return `${Math.ceil(rem / 24)}d`;
  }

  if (typeof m.amount === "number") {
    const remMoney = m.amount - money;
    if (remMoney <= 0) return "Unlocked";
    const hourlyRate = Math.max(0.05, (state.dailyConsumption * (state.costPerPack / Math.max(1, state.packSize))) / 24);
    let remHours = remMoney / hourlyRate;
    if (isPlanningMode()) remHours += hoursUntilQuit;
    if (remHours < 24) return `${Math.ceil(remHours)}h`;
    return `${Math.ceil(remHours / 24)}d`;
  }

  if (typeof m.targetNicotineMg === "number") {
    const diff = currentNicotine - m.targetNicotineMg;
    if (diff <= 0) return "Unlocked";
    const trend = getRecentNicotineTrendMgPerDay();
    if (trend > 0.01) {
      const days = diff / trend;
      return days < 1 ? `${Math.ceil(days * 24)}h` : `${Math.ceil(days)}d`;
    }
    return `-${diff.toFixed(1)} mg/day`;
  }

  if (typeof m.count === "number") {
    const rem = m.count - state.cravingsResisted;
    if (rem <= 0) return "Unlocked";
    return `~${rem} wins`;
  }

  return "Soon";
}

function getNextMilestone() {
  const allMilestones = getAllMilestones();
  const ready = allMilestones
    .filter((m) => isMilestoneUnlocked(m) && !isMilestoneClaimed(m.id) && !isMilestoneSkipped(m.id))
    .sort((a, b) => getMilestoneSortValue(a) - getMilestoneSortValue(b));

  if (ready.length) return ready[0];

  const all = allMilestones.filter((m) => !isMilestoneUnlocked(m));
  if (!all.length) return null;

  const hours = getElapsedHours();
  const money = getMoneySaved();
  const currentNicotine = getCurrentNicotineEquivalentMg();
  const nicotineTrend = Math.max(0.01, getRecentNicotineTrendMgPerDay());
  const hoursUntilQuit = getHoursUntilQuit();

  const scored = all.map((m) => {
    let score = 999999;
    if (typeof m.hoursUntilQuitMax === "number") {
      score = Math.max(0, hoursUntilQuit - m.hoursUntilQuitMax);
    }
    if (typeof m.hours === "number") {
      score = Math.max(0, m.hours - hours);
      if (isPlanningMode()) score += hoursUntilQuit;
    }
    if (typeof m.amount === "number") {
      const hourlyRate = Math.max(0.05, (state.dailyConsumption * (state.costPerPack / Math.max(1, state.packSize))) / 24);
      score = Math.max(0, (m.amount - money) / hourlyRate);
      if (isPlanningMode()) score += hoursUntilQuit;
    }
    if (typeof m.targetNicotineMg === "number") {
      score = Math.max(0, (currentNicotine - m.targetNicotineMg) / nicotineTrend) * 24;
    }
    if (typeof m.count === "number") score = Math.max(0, (m.count - state.cravingsResisted) * 10);
    return { ...m, _score: score };
  });

  scored.sort((a, b) => a._score - b._score);
  return scored[0];
}

function awardXP(amount, reason) {
  state.activeXP += amount;
  showFeedback(`${reason} (+${amount} XP)`);
  saveState();
  renderAll();
}

function maybeOpenMysteryChest(probability = 0.35) {
  const today = getTodayKey();
  if (state.lastChestDate === today) return;
  if (Math.random() > probability) return;

  state.lastChestDate = today;
  const roll = Math.random();

  if (roll < 0.6) {
    const xp = 20 + Math.floor(Math.random() * 21);
    state.activeXP += xp;
    showFeedback(`Mystery drop: +${xp} XP`);
  } else if (roll < 0.85) {
    state.shieldFragments += 1;
    if (state.shieldFragments >= 3) {
      state.shieldFragments -= 3;
      state.streakShields += 1;
      showFeedback("Mystery drop: full shield forged");
    } else {
      showFeedback(`Mystery drop: shield fragment ${state.shieldFragments}/3`);
    }
  } else if (roll < 0.95) {
    state.streakShields += 1;
    showFeedback("Mystery drop: full streak shield");
  } else {
    state.titleTokens += 1;
    showFeedback("Mystery drop: rare title token");
  }
}

function logResistedCraving() {
  state.cravingsResisted += 1;
  noteDailyAction("resistedLogs");
  const bonus = 20 + Math.min(30, state.cravingsResisted % 6 === 0 ? 20 : 10);
  awardXP(bonus, "Craving resisted");
  maybeOpenMysteryChest(0.35);
  saveState();
}

function recordSmokeAt(timestampISO, count = 1) {
  const timestamp = new Date(timestampISO);
  const day = Number.isFinite(timestamp.getTime()) ? localDayKey(timestamp) : getTodayKey();
  const safeCount = Math.max(1, Math.round(Number(count) || 1));
  state.smokeLogByDay[day] = Math.max(0, Number(state.smokeLogByDay[day] || 0)) + safeCount;
}

function getWeeklySmokeWindow(reviewAnchorDay) {
  const windowStart = addDaysToDayKey(reviewAnchorDay, 1);
  const windowEnd = addDaysToDayKey(reviewAnchorDay, 7);
  let smokedDays = 0;
  let smokedCount = 0;

  for (let i = 1; i <= 7; i += 1) {
    const dayKey = addDaysToDayKey(reviewAnchorDay, i);
    const dayCount = Math.max(0, Number(state.smokeLogByDay?.[dayKey] || 0));
    if (dayCount >= 1) smokedDays += 1;
    smokedCount += dayCount;
  }

  return { windowStart, windowEnd, smokedDays, smokedCount };
}

function applyWeeklySmokingReview(window) {
  return `Weekly review (${window.windowStart} to ${window.windowEnd}): ${window.smokedCount} smoking sessions across ${window.smokedDays} days. Keep using the support that helps you.`;
}

function runWeeklySmokingReviewIfDue() {
  if (!hasConfiguredProfile()) return [];
  if (!isDayKey(state.lastWeeklyReviewDate)) {
    state.lastWeeklyReviewDate = getTodayKey();
    saveState();
    return [];
  }

  const summaries = [];
  let anchor = state.lastWeeklyReviewDate;
  const today = getTodayKey();

  while (dayDiff(anchor, today) >= 7) {
    const window = getWeeklySmokeWindow(anchor);
    summaries.push(applyWeeklySmokingReview(window));
    anchor = addDaysToDayKey(anchor, 7);
    state.lastWeeklyReviewDate = anchor;
  }

  if (summaries.length) {
    saveState();
  }
  return summaries;
}

function setSlipDateTimeToNow() {
  if (el.slipDateTimeInput) el.slipDateTimeInput.value = toDatetimeLocal(new Date().toISOString());
}

function openSlipSheet() {
  if (!el.slipSheet) return;
  editingSmokeEventId = "";
  if (el.closeSlip) el.closeSlip.textContent = "Cancel";
  const title = document.getElementById("slipSheetTitle");
  if (title) title.textContent = "I smoked";
  if (el.confirmSlipLog) el.confirmSlipLog.textContent = "Add to my day";
  setSlipDateTimeToNow();
  if (el.slipCountInput) el.slipCountInput.value = "1";
  pendingSlipEntry = null;
  if (el.slipEntryFields) el.slipEntryFields.hidden = false;
  if (el.slipReview) el.slipReview.hidden = true;
  if (el.slipRecovery) el.slipRecovery.hidden = true;
  showLocalFeedback(el.slipFeedback, "");
  openAccessibleSheet(el.slipSheet, { initialFocus: el.slipDateTimeInput });
}

function closeSlipSheet() {
  if (!el.slipSheet) return;
  pendingSlipEntry = null;
  if (el.slipEntryFields) el.slipEntryFields.hidden = false;
  if (el.slipReview) el.slipReview.hidden = true;
  if (el.slipRecovery) el.slipRecovery.hidden = true;
  closeAccessibleSheet(el.slipSheet);
}

function readSlipLogEntry() {
  const timestamp = new Date(el.slipDateTimeInput?.value || "");
  const count = Number(el.slipCountInput?.value || 0);
  const quitMs = getQuitDateMs();
  if (!Number.isFinite(timestamp.getTime()) || timestamp.getTime() > Date.now()) {
    const message = "Choose when you smoked. The time must be now or earlier.";
    showLocalFeedback(el.slipFeedback, message);
    showFeedback(message);
    el.slipDateTimeInput?.focus();
    return null;
  }
  if (Number.isFinite(quitMs) && timestamp.getTime() < quitMs) {
    const message = "Choose a time after your original quit date. Your original quit journey will stay preserved.";
    showLocalFeedback(el.slipFeedback, message);
    showFeedback(message);
    el.slipDateTimeInput?.focus();
    return null;
  }
  if (!Number.isInteger(count) || count < 1 || count > 200) {
    const message = "Enter how many you smoked, from 1 to 200.";
    showLocalFeedback(el.slipFeedback, message);
    showFeedback(message);
    el.slipCountInput?.focus();
    return null;
  }
  return { timestamp, timestampISO: timestamp.toISOString(), count };
}

function reviewSlipLogEntry() {
  const entry = readSlipLogEntry();
  if (!entry) return null;
  pendingSlipEntry = entry;
  showLocalFeedback(el.slipFeedback, "");
  if (el.slipReviewWhen) el.slipReviewWhen.textContent = entry.timestamp.toLocaleString();
  if (el.slipReviewCount) {
    el.slipReviewCount.textContent = `${entry.count} ${entry.count === 1 ? "cigarette or session" : "cigarettes or sessions"}`;
  }
  if (el.slipEntryFields) el.slipEntryFields.hidden = true;
  if (el.slipRecovery) el.slipRecovery.hidden = true;
  if (el.slipReview) el.slipReview.hidden = false;
  el.confirmSlipLog?.focus();
  return entry;
}

function editSlipLogEntry() {
  pendingSlipEntry = null;
  if (el.slipReview) el.slipReview.hidden = true;
  if (el.slipEntryFields) el.slipEntryFields.hidden = false;
  el.slipDateTimeInput?.focus();
}

function confirmSlipLogEntry() {
  if (slipCommitInProgress) return null;
  const entry = pendingSlipEntry || readSlipLogEntry();
  if (!entry) return null;
  if (editingSmokeEventId) {
    const id = editingSmokeEventId;
    const result = editSmokeEvent(id, entry.timestampISO, entry.count);
    if (result) { editingSmokeEventId = ""; closeSlipSheet(); }
    return result;
  }
  slipCommitInProgress = true;
  if (el.confirmSlipLog) el.confirmSlipLog.disabled = true;
  const beforeState = JSON.parse(JSON.stringify(state));

  if (!Array.isArray(state.smokeEvents)) state.smokeEvents = [];
  state.smokeEvents.push({
    id: `smoke-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    timestamp: entry.timestampISO,
    count: entry.count
  });
  if (state.smokeEvents.length > 500) state.smokeEvents = state.smokeEvents.slice(-500);
  state.slips += 1;
  const previousLastMs = new Date(state.lastSmokeAt || "").getTime();
  const latestMs = Number.isFinite(previousLastMs) ? Math.max(previousLastMs, entry.timestamp.getTime()) : entry.timestamp.getTime();
  state.lastSmokeAt = new Date(latestMs).toISOString();
  recordSmokeAt(entry.timestampISO, entry.count);
  updateDailyNicotineHistory();

  const consequence = "Your original quit date and earned progress are preserved.";

  const weeklySummaries = runWeeklySmokingReviewIfDue();
  const saved = saveState();
  renderAll();
  const committed = state.smokeEvents[state.smokeEvents.length - 1];
  if (saved) {
    lastSlipUndoSnapshot = { eventId: committed.id, previousLastSmokeAt: beforeState.lastSmokeAt, expiresAt: Date.now() + 15000 };
    const undo = document.getElementById("undoSlipRecovery");
    if (undo) undo.hidden = false;
    if (slipUndoTimer) clearTimeout(slipUndoTimer);
    slipUndoTimer = setTimeout(clearSlipUndo, 15000);
  }

  pendingSlipEntry = null;
  if (el.slipEntryFields) el.slipEntryFields.hidden = true;
  if (el.slipReview) el.slipReview.hidden = true;
  if (el.slipRecovery) el.slipRecovery.hidden = false;
  if (el.closeSlip) el.closeSlip.textContent = "Close";
  if (el.confirmSlipLog) el.confirmSlipLog.disabled = false;
  slipCommitInProgress = false;

  const summary = `Your day is up to date. ${consequence} Focus on the next 10 minutes, not the whole journey.`;
  showFeedback(summary, saved ? { actionLabel: "Undo", action: undoLastSlip, duration: 15000 } : { persistent: true });
  if (weeklySummaries.length) {
    // Weekly adjustments are preserved in state, but the immediate recovery moment stays focused and compassionate.
  }
  el.startSlipRescue?.focus();
  return committed;
}

function clearSlipUndo() {
  lastSlipUndoSnapshot = null;
  if (slipUndoTimer) clearTimeout(slipUndoTimer);
  slipUndoTimer = null;
  const undo = document.getElementById("undoSlipRecovery");
  if (undo) undo.hidden = true;
  if (statusActionHandler === undoLastSlip) clearStatusAction();
}

function undoLastSlip() {
  if (!lastSlipUndoSnapshot || Date.now() > lastSlipUndoSnapshot.expiresAt) {
    clearSlipUndo();
    showFeedback("You can change the time or amount, or delete this from Smoking history at any time.");
    return false;
  }
  const snapshot = lastSlipUndoSnapshot;
  const saved = deleteSmokeEvent(snapshot.eventId, { previousLastSmokeAt: snapshot.previousLastSmokeAt, silent: true });
  clearSlipUndo();
  closeSlipSheet();
  renderAll();
  showFeedback(saved ? "Undone. Your previous streak and progress are restored." : "Your previous progress is back on screen, but Safari could not save the change.", { persistent: !saved });
  return saved;
}

function startRescueAfterSlip() {
  closeSlipSheet();
  switchTab("cravingTab");
  startRescue();
}

function wireTabs() {
  wireRecoveryActions();
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchTab(btn.dataset.tab);
    });
  });
}

function updateSmokeEventTotals(previous, replacement, previousLastSmokeAt) {
  const oldDay = localDayKey(new Date(previous.timestamp));
  state.smokeLogByDay[oldDay] = Math.max(0, Number(state.smokeLogByDay[oldDay] || 0) - previous.count);
  if (replacement) recordSmokeAt(replacement.timestamp, replacement.count);
  if (!replacement) state.slips = Math.max(0, Number(state.slips || 0) - 1);
  if (state.lastSmokeAt === previous.timestamp) {
    const candidates = state.smokeEvents.map((item) => new Date(item.timestamp).getTime());
    if (previousLastSmokeAt) candidates.push(new Date(previousLastSmokeAt).getTime());
    const latest = Math.max(...candidates.filter(Number.isFinite));
    state.lastSmokeAt = Number.isFinite(latest) ? new Date(latest).toISOString() : "";
  } else if (replacement && new Date(replacement.timestamp) > new Date(state.lastSmokeAt || 0)) state.lastSmokeAt = replacement.timestamp;
  updateDailyNicotineHistory();
  lastSmokingHistorySignature = "";
  saveState();
  renderAll();
}

function editSmokeEvent(id, timestampISO, count) {
  const event = state.smokeEvents.find((item) => item.id === id);
  const date = new Date(timestampISO);
  if (!event || !Number.isFinite(date.getTime()) || date.getTime() > Date.now() || date.getTime() < getQuitDateMs() || !Number.isInteger(count) || count < 1 || count > 200) return false;
  const previous = { ...event };
  event.timestamp = date.toISOString();
  event.count = count;
  updateSmokeEventTotals(previous, event);
  showFeedback("Changes saved. Your daily totals and smoke-free streak are up to date.");
  return event;
}

function deleteSmokeEvent(id, options = {}) {
  const event = state.smokeEvents.find((item) => item.id === id);
  if (!event) return false;
  state.smokeEvents = state.smokeEvents.filter((item) => item.id !== id);
  updateSmokeEventTotals(event, null, options.previousLastSmokeAt);
  if (!options.silent) showFeedback("Deleted from smoking history. Your daily totals and smoke-free streak are up to date.");
  return true;
}

function renderSmokingHistory() {
  const list = document.getElementById("smokingHistoryList");
  if (!list) return;
  const events = [...state.smokeEvents].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const signature = JSON.stringify(events);
  if (signature === lastSmokingHistorySignature) return;
  lastSmokingHistorySignature = signature;
  list.innerHTML = events.length ? events.map((event) => `<article class="smoking-history-entry"><p>${escapeHTML(new Date(event.timestamp).toLocaleString())} • ${event.count} ${event.count === 1 ? "cigarette or session" : "cigarettes or sessions"}</p><div class="history-entry-actions"><button class="secondary-btn" data-edit-smoke-id="${escapeHTML(event.id)}">Edit</button><button class="secondary-btn" data-delete-smoke-id="${escapeHTML(event.id)}">Delete from history</button></div></article>`).join("") : '<p class="subtle">Nothing in your smoking history. If you have a slip, you can change its time or amount here later.</p>';
}

function wireRecoveryActions() {
  document.getElementById("undoSlipRecovery")?.addEventListener("click", undoLastSlip);
  document.getElementById("smokingHistoryList")?.addEventListener("click", (event) => {
    const target = event.target.closest?.("button");
    const editId = target?.dataset.editSmokeId;
    const deleteId = target?.dataset.deleteSmokeId;
    if (editId) {
      const item = state.smokeEvents.find((entry) => entry.id === editId);
      if (!item) return;
      openSlipSheet();
      editingSmokeEventId = editId;
      const title = document.getElementById("slipSheetTitle");
      if (title) title.textContent = "Change smoking details";
      if (el.confirmSlipLog) el.confirmSlipLog.textContent = "Save changes";
      el.slipDateTimeInput.value = toDatetimeLocal(item.timestamp);
      el.slipCountInput.value = String(item.count);
    } else if (deleteId && window.confirm("Delete this from smoking history? Its count and nicotine estimate will be removed from that day.")) deleteSmokeEvent(deleteId);
  });
  document.getElementById("loadMoreNRTHistory")?.addEventListener("click", showMoreNRTHistory);
  document.getElementById("cancelCustomPatchEdit")?.addEventListener("click", cancelCustomPatchEdit);
  el.customPatchList?.addEventListener("click", (event) => {
    const id = event.target.closest?.("[data-patch-edit]")?.dataset.patchEdit;
    if (id) startEditCustomPatchProfile(id);
  });
}

function startEditCustomPatchProfile(id) {
  const profile = getCustomPatchProfileById(id);
  if (!profile) return false;
  editingCustomPatchId = profile.id;
  el.customPatchNameInput.value = profile.label;
  el.customPatchHoursInput.value = String(profile.hours);
  el.customPatchMgInput.value = String(profile.mgPerUnit);
  el.customPatchBoxUnitsInput.value = String(profile.unitsPerBox);
  el.customPatchBoxCostInput.value = String(profile.boxCost);
  const button = document.getElementById("saveCustomPatch");
  if (button) button.textContent = "Save changes";
  const cancel = document.getElementById("cancelCustomPatchEdit");
  if (cancel) cancel.hidden = false;
  el.customPatchNameInput.focus();
  return true;
}

function cancelCustomPatchEdit() {
  editingCustomPatchId = "";
  const button = document.getElementById("saveCustomPatch");
  if (button) button.textContent = "Save patch";
  const cancel = document.getElementById("cancelCustomPatchEdit");
  if (cancel) cancel.hidden = true;
}

function showMoreNRTHistory() {
  nrtHistoryVisibleDays += 12;
  lastNRTLogListSignature = "";
  renderNRTLogList();
}

function wireWelcomeGate() {
  document.querySelectorAll("[data-onboarding-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      onboardingMode = String(btn.dataset.onboardingMode || "");
      document.querySelectorAll("[data-onboarding-mode]").forEach((choice) => {
        choice.setAttribute("aria-pressed", String(choice === btn));
      });
      showLocalFeedback(el.welcomeFeedback, "");
      renderWelcomeGate();
    });
  });

  if (el.welcomeStartBtn) el.welcomeStartBtn.addEventListener("click", saveWelcomeProfileForm);
  if (el.welcomeDailyInput) el.welcomeDailyInput.addEventListener("input", renderWelcomeBaselineEstimatePreview);
  if (el.welcomeProductTypeInput) el.welcomeProductTypeInput.addEventListener("change", renderWelcomeBaselineEstimatePreview);
  if (el.welcomeCigaretteStrengthInput) el.welcomeCigaretteStrengthInput.addEventListener("change", renderWelcomeBaselineEstimatePreview);
}

function wireProfileSheet() {
  if (el.backupExport) el.backupExport.addEventListener("click", exportQuitBackup);
  if (el.backupImport && el.backupFileInput) el.backupImport.addEventListener("click", () => el.backupFileInput.click());
  if (el.backupFileInput) el.backupFileInput.addEventListener("change", importQuitBackup);
  document.getElementById("openProfile").addEventListener("click", openProfileSheet);
  document.getElementById("closeProfile").addEventListener("click", closeProfileSheet);
  document.getElementById("closeProfileBackdrop").addEventListener("click", closeProfileSheet);
  document.getElementById("saveProfile").addEventListener("click", saveProfileForm);
  if (el.resetProgress) el.resetProgress.addEventListener("click", resetProgressFlow);
  if (el.dailyInput) el.dailyInput.addEventListener("input", renderBaselineEstimatePreview);
  if (el.productTypeInput) el.productTypeInput.addEventListener("change", renderBaselineEstimatePreview);
  if (el.cigaretteStrengthInput) el.cigaretteStrengthInput.addEventListener("change", renderBaselineEstimatePreview);
}

function exportQuitBackup() {
  try {
    const exportedAt = new Date().toISOString();
    state.lastBackupAt = exportedAt;
    const payload = { format: "quitquest-backup", version: 1, exportedAt, state: { ...state } };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `quitquest-backup-${getTodayKey()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    const saved = saveState();
    renderStorageHealth();
    showFeedback(saved
      ? "Backup downloaded. Keep the JSON file somewhere private."
      : "Backup downloaded, but Safari could not update the last-backup status.");
  } catch (error) {
    showFeedback("Backup could not be created. Try again before clearing Safari data.", { persistent: true });
  }
}

function isPlainRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function validateBackupPayload(payload, nowMs = Date.now()) {
  if (payload?.format !== "quitquest-backup" || payload.version !== 1 || !isPlainRecord(payload.state)) {
    throw new Error("Invalid QuitQuest backup format.");
  }

  const incoming = payload.state;
  if (incoming.quitDate && typeof incoming.quitDate !== "string") throw new Error("Invalid quit date.");
  if (incoming.lastSmokeAt && typeof incoming.lastSmokeAt !== "string") throw new Error("Invalid last cigarette date.");
  const quitMs = incoming.quitDate ? new Date(incoming.quitDate).getTime() : NaN;
  const lastSmokeMs = incoming.lastSmokeAt ? new Date(incoming.lastSmokeAt).getTime() : NaN;

  if (incoming.quitDate && !Number.isFinite(quitMs)) throw new Error("Invalid quit date.");
  if (incoming.profileCompleted && !Number.isFinite(quitMs)) throw new Error("Invalid quit date.");
  if (incoming.lastSmokeAt && !Number.isFinite(lastSmokeMs)) throw new Error("Invalid last cigarette date.");
  if (Number.isFinite(lastSmokeMs) && lastSmokeMs > nowMs) throw new Error("Last cigarette date cannot be in the future.");
  if (Number.isFinite(lastSmokeMs) && Number.isFinite(quitMs) && lastSmokeMs < quitMs) {
    throw new Error("Last cigarette date cannot be before the original quit date.");
  }

  const arrayKeys = ["customPatchProfiles", "nrtLogs", "smokeEvents"];
  arrayKeys.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(incoming, key) && !Array.isArray(incoming[key])) {
      throw new Error(`Invalid ${key} data.`);
    }
  });

  if (Array.isArray(incoming.smokeEvents)) {
    incoming.smokeEvents.forEach((event) => {
      const eventMs = new Date(event?.timestamp || "").getTime();
      const count = Number(event?.count);
      if (!Number.isFinite(eventMs) || eventMs > nowMs) throw new Error("Invalid smoking event date.");
      if (Number.isFinite(quitMs) && eventMs < quitMs) throw new Error("Smoking event cannot be before the original quit date.");
      if (!Number.isFinite(count) || count < 1 || count > 200) throw new Error("Invalid smoking event count.");
    });
  }

  const recordKeys = [
    "nrtConfigs", "nicotinePlan", "dailyRecords", "smokeLogByDay", "dailyActionLog",
    "dailyNicotineHistory", "milestoneStatus", "milestoneClaimedAt", "milestoneClaimedXP"
  ];
  recordKeys.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(incoming, key) && !isPlainRecord(incoming[key])) {
      throw new Error(`Invalid ${key} data.`);
    }
  });

  if (isPlainRecord(incoming.dailyRecords)) {
    Object.values(incoming.dailyRecords).forEach((record) => {
      if (!isPlainRecord(record) || !Array.isArray(record.ids) || !isPlainRecord(record.completed)) {
        throw new Error("Invalid daily quest data.");
      }
    });
  }

  const restored = {};
  Object.keys(DEFAULT_STATE).forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(incoming, key)) restored[key] = incoming[key];
  });
  return restored;
}

async function importQuitBackup(event) {
  const input = event.target;
  const file = input?.files?.[0];
  if (!file) return;
  try {
    if (file.size > 2 * 1024 * 1024) throw new Error("Backup is too large.");
    const payload = JSON.parse(await file.text());
    const restored = validateBackupPayload(payload);
    if (!window.confirm("Import and replace your progress on this device? Export the current progress first if you want to keep a copy.")) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
    } catch (storageError) {
      throw new Error("Safari could not save the restored backup. Check available storage and try again.");
    }
    window.location.reload();
  } catch (error) {
    showFeedback(`Import failed: ${error.message}`);
  } finally {
    if (input) input.value = "";
  }
}

function getSheetFocusableElements(sheet) {
  if (!sheet?.querySelectorAll) return [];
  return [...sheet.querySelectorAll(
    'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
  )].filter((item) => !item.hidden
    && !item.closest?.("[hidden]")
    && item.getAttribute?.("aria-hidden") !== "true");
}

function openAccessibleSheet(sheet, options = {}) {
  if (!sheet) return;
  restoreDialogBackground();
  const currentFocus = document.activeElement && typeof document.activeElement.focus === "function"
    ? document.activeElement
    : null;
  activeDialogSheet = sheet;
  activeDialogDismissible = options.dismissible !== false;
  activeDialogReturnFocus = pendingDialogReturnFocus || options.returnFocus || currentFocus;
  pendingDialogReturnFocus = null;
  sheet.classList.remove("hidden");
  sheet.setAttribute("aria-hidden", "false");
  // Inert only siblings along the ancestor path; never hide a dialog ancestor.
  let branch = sheet;
  while (branch.parentElement) {
    for (const sibling of branch.parentElement.children) {
      if (sibling === branch || sibling === el.appStatus || sibling.contains?.(el.appStatus)) continue;
      dialogBackground.push([sibling, sibling.inert]);
      sibling.inert = true;
    }
    branch = branch.parentElement;
    if (branch === document.body) break;
  }
  setTimeout(() => {
    if (activeDialogSheet !== sheet) return;
    const heading = sheet.querySelector?.("h2");
    if (heading) heading.setAttribute("tabindex", "-1");
    const initial = heading || options.initialFocus || getSheetFocusableElements(sheet)[0];
    if (initial && typeof initial.focus === "function") initial.focus();
  }, 0);
}

function restoreDialogBackground() {
  dialogBackground.forEach(([node, wasInert]) => { node.inert = wasInert; });
  dialogBackground = [];
}

function closeAccessibleSheet(sheet) {
  if (!sheet) return;
  sheet.classList.add("hidden");
  sheet.setAttribute("aria-hidden", "true");
  if (activeDialogSheet === sheet) {
    restoreDialogBackground();
    activeDialogSheet = null;
    activeDialogDismissible = true;
    const returnFocus = activeDialogReturnFocus;
    activeDialogReturnFocus = null;
    pendingDialogReturnFocus = returnFocus;
    setTimeout(() => {
      if (!activeDialogSheet && pendingDialogReturnFocus === returnFocus) {
        pendingDialogReturnFocus = null;
        if (returnFocus && typeof returnFocus.focus === "function") returnFocus.focus();
      }
    }, 0);
  }
}

function wireDialogAccessibility() {
  document.addEventListener("keydown", (event) => {
    const sheet = activeDialogSheet;
    if (!sheet || sheet.classList.contains("hidden")) return;
    if (event.key === "Escape" && activeDialogDismissible) {
      event.preventDefault();
      if (sheet === el.profileSheet) closeProfileSheet();
      else if (sheet === el.slipSheet) closeSlipSheet();
      else if (sheet === el.nrtSheet) closeNRTSheet();
      else if (sheet === el.nrtLogSheet) closeNRTLogSheet();
      else if (sheet === el.nrtHistorySheet) closeNRTHistorySheet();
      else if (sheet === document.getElementById("patchTimeSheet")) closePatchTimeSheet();
      else if (sheet === el.milestoneModal) deferMilestones();
      else if (sheet === el.levelUpModal) finishLevelUpSequence();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = getSheetFocusableElements(sheet);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !focusable.includes(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });
}

function updateAppViewportHeight() {
  const viewportHeight = Number(window.visualViewport?.height || window.innerHeight || 0);
  if (viewportHeight > 0 && document.documentElement?.style?.setProperty) {
    document.documentElement.style.setProperty("--app-viewport-height", `${Math.round(viewportHeight)}px`);
  }
}

function setupVisualViewport() {
  updateAppViewportHeight();
  if (!window.visualViewport?.addEventListener) return;
  window.visualViewport.addEventListener("resize", updateAppViewportHeight);
  window.visualViewport.addEventListener("scroll", updateAppViewportHeight);
}

function openProfileSheet() {
  hydrateProfileForm();
  showLocalFeedback(el.profileFeedback, "");
  renderStorageHealth();
  openAccessibleSheet(el.profileSheet, {
    initialFocus: el.quitDateInput,
    returnFocus: document.getElementById("openProfile")
  });
  renderBaselineEstimatePreview();
}

function closeProfileSheet() {
  hydrateProfileForm();
  hideGlobalStatus();
  closeAccessibleSheet(el.profileSheet);
}

function wireNRTSheet() {
  const openBtn = document.getElementById("openNRTSheet");
  const closeBtn = document.getElementById("closeNRT");
  const closeBackdrop = document.getElementById("closeNRTBackdrop");
  const openLogBtn = document.getElementById("openNRTLogSheet");
  const closeLogBtn = document.getElementById("closeNRTLog");
  const closeLogBackdrop = document.getElementById("closeNRTLogBackdrop");
  const openHistoryBtn = document.getElementById("openNRTHistorySheet");
  const closeHistoryBtn = document.getElementById("closeNRTHistory");
  const closeHistoryBackdrop = document.getElementById("closeNRTHistoryBackdrop");

  if (openBtn) openBtn.addEventListener("click", openNRTSheet);
  if (closeBtn) closeBtn.addEventListener("click", closeNRTSheet);
  if (closeBackdrop) closeBackdrop.addEventListener("click", closeNRTSheet);
  if (openLogBtn) openLogBtn.addEventListener("click", openNRTLogSheet);
  if (closeLogBtn) closeLogBtn.addEventListener("click", closeNRTLogSheet);
  if (closeLogBackdrop) closeLogBackdrop.addEventListener("click", closeNRTLogSheet);
  if (openHistoryBtn) openHistoryBtn.addEventListener("click", openNRTHistorySheet);
  if (closeHistoryBtn) closeHistoryBtn.addEventListener("click", closeNRTHistorySheet);
  if (closeHistoryBackdrop) closeHistoryBackdrop.addEventListener("click", closeNRTHistorySheet);
  document.getElementById("closePatchTime")?.addEventListener("click", closePatchTimeSheet);
  document.getElementById("closePatchTimeBackdrop")?.addEventListener("click", closePatchTimeSheet);
  document.getElementById("savePatchTimes")?.addEventListener("click", savePatchTimeEdit);
  document.getElementById("patchEndNow")?.addEventListener("click", () => {
    patchRemovalNowISO = new Date().toISOString();
    document.getElementById("patchEndEditInput").value = toDatetimeLocal(patchRemovalNowISO);
    document.getElementById("patchEndEditInput").removeAttribute?.("aria-invalid");
    showLocalFeedback(document.getElementById("patchTimeFeedback"), "");
    renderPatchWearPreview();
  });
  ["patchStartEditInput", "patchEndEditInput"].forEach((id) => document.getElementById(id)?.addEventListener("input", () => {
    if (id === "patchEndEditInput") patchRemovalNowISO = "";
    document.getElementById(id)?.removeAttribute?.("aria-invalid");
    showLocalFeedback(document.getElementById("patchTimeFeedback"), "");
    renderPatchWearPreview();
  }));
}

function openNRTSheet() {
  if (!el.nrtSheet) return;
  openAccessibleSheet(el.nrtSheet, { initialFocus: el.customPatchNameInput });
}

function closeNRTSheet() {
  if (!el.nrtSheet) return;
  closeAccessibleSheet(el.nrtSheet);
}

function openNRTLogSheet() {
  if (!el.nrtLogSheet) return;
  resetNRTLogDraft();
  openAccessibleSheet(el.nrtLogSheet, { initialFocus: el.nrtHistoryDateTimeInput });
}

function resetNRTLogDraft() {
  setNRTLogDateTimeToNow();
  if (el.nrtPatchEndDateTimeInput) el.nrtPatchEndDateTimeInput.value = "";
  if (el.nrtHistoryQuantityInput) el.nrtHistoryQuantityInput.value = "1";
  showLocalFeedback(document.getElementById("nrtLogFeedback"), "");
  [el.nrtHistoryDateTimeInput, el.nrtPatchEndDateTimeInput, el.nrtHistoryQuantityInput].forEach((input) => input?.removeAttribute?.("aria-invalid"));
}

function closeNRTLogSheet() {
  if (!el.nrtLogSheet) return;
  closeAccessibleSheet(el.nrtLogSheet);
}

function openNRTHistorySheet() {
  if (!el.nrtHistorySheet) return;
  openAccessibleSheet(el.nrtHistorySheet);
}

function closeNRTHistorySheet() {
  if (!el.nrtHistorySheet) return;
  closeAccessibleSheet(el.nrtHistorySheet);
  closeOpenNRTLogSwipe();
}

function getOnboardingModeConfig(mode) {
  if (mode === "already_quit") {
    return {
      pill: "Past Quit",
      title: "Tell us when you already quit",
      label: "Already Quit",
      copy: "Use your real past quit date so milestones and health timing line up with your actual run.",
      needsDate: true
    };
  }
  if (mode === "planning_to_quit") {
    return {
      pill: "Future Quit",
      title: "Set your planned quit date",
      label: "Planning To Quit",
      copy: "Choose a future quit date and the app will start in prep mode instead of pretending the quit already began.",
      needsDate: true
    };
  }
  return {
    pill: "Quit Now",
    title: "Start your quit now",
    label: "Quit Now",
    copy: "Your quit start will be the moment you tap Start My Quit.",
    needsDate: false
  };
}

function renderWelcomeGate() {
  const active = !hasConfiguredProfile();
  document.body.classList.toggle("onboarding-active", active);
  if (!el.welcomeGate) return;
  el.welcomeGate.hidden = !active;
  if (!active) return;

  const config = onboardingMode ? getOnboardingModeConfig(onboardingMode) : null;
  if (el.welcomeModePill) el.welcomeModePill.textContent = config?.pill || "Choose";
  if (el.welcomeFormCard) el.welcomeFormCard.hidden = !config;
  if (!config) return;

  if (el.welcomeFormTitle) el.welcomeFormTitle.textContent = config.title;
  if (el.welcomeFormModeLabel) el.welcomeFormModeLabel.textContent = config.label;
  if (el.welcomeFormCopy) el.welcomeFormCopy.textContent = config.copy;
  if (el.welcomeQuitDateWrap) el.welcomeQuitDateWrap.hidden = !config.needsDate;
  if (!config.needsDate && el.welcomeQuitDateInput) el.welcomeQuitDateInput.value = "";
}

function hydrateWelcomeForm() {
  if (!el.welcomeProductTypeInput) return;
  onboardingMode = "";
  el.welcomeProductTypeInput.value = state.productType || "cigarettes";
  el.welcomeCurrencyInput.value = state.currency || "USD";
  el.welcomeDailyInput.value = Number(state.dailyConsumption || 0) > 0 ? String(state.dailyConsumption) : "";
  el.welcomeCostInput.value = Number(state.costPerPack || 0) > 0 ? String(state.costPerPack) : "";
  el.welcomePackSizeInput.value = String(Math.max(1, Number(state.packSize || 20)));
  el.welcomeCigaretteStrengthInput.value = normalizeCigaretteStrength(state.cigaretteStrength);
  el.welcomeQuitDateInput.value = "";
  renderWelcomeBaselineEstimatePreview();
  renderWelcomeGate();
}

function hydrateProfileForm() {
  [el.quitDateInput, el.lastSmokeAtInput, el.dailyInput, el.costInput, el.packSizeInput].forEach((input) => input?.removeAttribute?.("aria-invalid"));
  showLocalFeedback(el.profileFeedback, "");
  el.quitDateInput.value = toDatetimeLocal(state.quitDate);
  if (el.lastSmokeAtInput) el.lastSmokeAtInput.value = toDatetimeLocal(state.lastSmokeAt);
  el.productTypeInput.value = state.productType;
  el.currencyInput.value = state.currency || "USD";
  el.dailyInput.value = Number(state.dailyConsumption || 0) > 0 ? String(state.dailyConsumption) : "";
  el.costInput.value = Number(state.costPerPack || 0) > 0 ? String(state.costPerPack) : "";
  el.packSizeInput.value = String(state.packSize);
  el.cigaretteStrengthInput.value = normalizeCigaretteStrength(state.cigaretteStrength);
  renderBaselineEstimatePreview();
}

function toDatetimeLocal(isoDate) {
  const d = new Date(isoDate);
  if (!Number.isFinite(d.getTime())) return "";
  const pad2 = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function finalizeProfileSetup(mode, quitDate) {
  clearProgressForFreshRun();
  state.profileCompleted = true;
  state.quitDate = quitDate.toISOString();
  state.streakStartAt = state.quitDate;
  if (mode === "planning_to_quit") {
    state.nicotinePlan = normalizeNicotinePlan({ ...state.nicotinePlan, startDate: state.quitDate.slice(0, 10) });
  }

  milestoneQueue = [];
  queueMode = false;
  activeMilestone = null;
  levelUpContinuation = null;
  levelUpSequence = [];
  levelUpSequenceIndex = 0;
  closeMilestoneModal();
  hideLevelUpModal();

  seedDailyQuests();
  updateDailyNicotineHistory();
  saveState();
  hydrateProfileForm();
  hydrateWelcomeForm();
  hydrateNRTControls();
  hydrateNicotinePlanForm();
  switchTab("homeTab");
  renderAll();
  queueMissedMilestones();
}

function saveWelcomeProfileForm() {
  if (!onboardingMode) {
    const message = "Choose how you are starting first.";
    showLocalFeedback(el.welcomeFeedback, message);
    showFeedback(message);
    document.querySelector?.("[data-onboarding-mode]")?.focus();
    return;
  }
  showLocalFeedback(el.welcomeFeedback, "");

  const now = new Date();
  let quitDate = null;
  if (onboardingMode === "quit_now") {
    quitDate = now;
  } else {
    quitDate = new Date(el.welcomeQuitDateInput?.value || "");
    if (!Number.isFinite(quitDate.getTime())) {
      const message = "Choose a valid quit date and time.";
      showLocalFeedback(el.welcomeFeedback, message);
      showFeedback(message);
      el.welcomeQuitDateInput?.focus();
      return;
    }
    if (onboardingMode === "already_quit" && quitDate.getTime() > now.getTime()) {
      const message = "For Already Quit, choose a date and time in the past.";
      showLocalFeedback(el.welcomeFeedback, message);
      showFeedback(message);
      el.welcomeQuitDateInput?.focus();
      return;
    }
    if (onboardingMode === "planning_to_quit" && quitDate.getTime() <= now.getTime()) {
      const message = "For Planning To Quit, choose a date and time in the future.";
      showLocalFeedback(el.welcomeFeedback, message);
      showFeedback(message);
      el.welcomeQuitDateInput?.focus();
      return;
    }
  }

  const dailyInput = validateNumberField(el.welcomeDailyInput, "daily use", 1, 200, true, el.welcomeFeedback);
  if (dailyInput === null) return;
  const packInput = validateNumberField(el.welcomePackSizeInput, "units per pack", 1, 100, true, el.welcomeFeedback);
  if (packInput === null) return;
  const validatedCost = validateNumberField(el.welcomeCostInput, "cost per pack", 0, 200, false, el.welcomeFeedback);
  if (validatedCost === null) return;
  if (!Number.isFinite(dailyInput) || dailyInput < 1) {
    const message = "Enter your typical daily use, from 1 to 200.";
    showLocalFeedback(el.welcomeFeedback, message);
    showFeedback(message);
    el.welcomeDailyInput?.focus();
    return;
  }
  if (!Number.isFinite(packInput) || packInput < 1) {
    const message = "Enter how many units are in one pack or pod.";
    showLocalFeedback(el.welcomeFeedback, message);
    showFeedback(message);
    el.welcomePackSizeInput?.focus();
    return;
  }
  const dailyConsumption = Math.max(1, dailyInput);
  const costPerPack = validatedCost;
  const packSize = Math.max(1, packInput);

  state.productType = String(el.welcomeProductTypeInput?.value || "cigarettes");
  state.currency = String(el.welcomeCurrencyInput?.value || "USD");
  state.dailyConsumption = dailyConsumption;
  state.costPerPack = costPerPack;
  state.packSize = packSize;
  state.cigaretteStrength = normalizeCigaretteStrength(el.welcomeCigaretteStrengthInput?.value || "medium");

  finalizeProfileSetup(onboardingMode, quitDate);
  showFeedback(onboardingMode === "planning_to_quit" ? "Planning mode ready." : "Your quit is ready.");
}

function saveProfileForm() {
  showLocalFeedback(el.profileFeedback, "");
  const daily = validateNumberField(el.dailyInput, "daily use", 1, 200, true, el.profileFeedback);
  if (daily === null) return;
  const cost = validateNumberField(el.costInput, "cost per pack", 0, 200, false, el.profileFeedback);
  if (cost === null) return;
  const packSize = validateNumberField(el.packSizeInput, "units per pack", 1, 100, true, el.profileFeedback);
  if (packSize === null) return;
  const maybeQuitDate = new Date(el.quitDateInput.value);
  if (!Number.isFinite(maybeQuitDate.getTime())) {
    const message = "Choose a valid original quit date and time.";
    showLocalFeedback(el.profileFeedback, message);
    showFeedback(message);
    el.quitDateInput?.focus();
    return;
  }

  const rawLastSmoke = el.lastSmokeAtInput?.value?.trim() || "";
  const lastSmoke = rawLastSmoke ? new Date(rawLastSmoke) : null;
  if (lastSmoke && (!Number.isFinite(lastSmoke.getTime()) || lastSmoke.getTime() > Date.now())) {
    const message = "Choose a last-smoking time in the past.";
    showLocalFeedback(el.profileFeedback, message);
    showFeedback(message);
    el.lastSmokeAtInput?.focus();
    return;
  }
  if (lastSmoke && lastSmoke.getTime() < maybeQuitDate.getTime()) {
    const message = "The last-smoking time must be after your original quit date.";
    showLocalFeedback(el.profileFeedback, message);
    showFeedback(message);
    el.lastSmokeAtInput?.focus();
    return;
  }
  state.lastSmokeAt = lastSmoke ? lastSmoke.toISOString() : "";
  state.quitDate = maybeQuitDate.toISOString();
  if (!state.streakStartAt) state.streakStartAt = state.quitDate;
  state.profileCompleted = true;

  state.productType = el.productTypeInput.value;
  state.currency = el.currencyInput.value || "USD";
  state.dailyConsumption = daily;
  state.costPerPack = cost;
  state.packSize = packSize;
  state.cigaretteStrength = normalizeCigaretteStrength(el.cigaretteStrengthInput.value);
  updateDailyNicotineHistory();

  const saved = saveState();
  hydrateNRTControls();
  renderAll();
  queueMissedMilestones();
  if (saved) {
    closeProfileSheet();
    showFeedback("Changes saved. Your quit date and smoke-free streak are up to date.");
  } else {
    showLocalFeedback(el.profileFeedback, "Safari could not save these changes. Export a backup and try again.");
  }
}

function formatPromptDateTimeValue(dateInput) {
  const date = new Date(dateInput);
  if (!Number.isFinite(date.getTime())) return "";
  const pad2 = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function parsePromptDateTimeValue(rawValue) {
  if (rawValue == null) return null;
  const trimmed = String(rawValue).trim();
  if (!trimmed) return null;

  const isoLike = trimmed
    .replace(/\//g, "-")
    .replace(/\s+/, "T");

  let candidate = new Date(isoLike);
  if (!Number.isFinite(candidate.getTime()) && /^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    candidate = new Date(`${trimmed}T09:00`);
  }
  return Number.isFinite(candidate.getTime()) ? candidate : null;
}

function promptResetDateTime(message, fallbackDate) {
  const fallback = formatPromptDateTimeValue(fallbackDate);
  const raw = window.prompt(`${message}\nFormat: YYYY-MM-DD HH:mm`, fallback);
  if (raw == null) return null;
  const parsed = parsePromptDateTimeValue(raw);
  if (!parsed) {
    window.alert("Could not read that date/time. Use format YYYY-MM-DD HH:mm");
    return null;
  }
  return parsed;
}

function promptResetMode() {
  const raw = window.prompt(
    [
      "Reset mode:",
      "1 = Quit now (use current time)",
      "2 = Already quit (enter past quit date/time)",
      "3 = Planning to quit (enter future quit date/time)",
      "",
      "Type 1, 2, or 3"
    ].join("\n"),
    "1"
  );
  if (raw == null) return "";
  const value = String(raw).trim().toLowerCase();
  if (value === "1" || value === "quit now" || value === "now") return "quit_now";
  if (value === "2" || value === "already quit" || value === "already") return "already_quit";
  if (value === "3" || value === "planning" || value === "plan") return "planning_to_quit";
  return "";
}

function clearProgressForFreshRun() {
  state.lastSmokeAt = "";
  state.activeXP = 0;
  state.cravingsResisted = 0;
  state.streakShields = 1;
  state.shieldFragments = 0;
  state.slips = 0;
  state.selectedTrigger = "";
  state.lastChestDate = "";
  state.titleTokens = 0;
  state.dailyRecords = {};
  state.smokeLogByDay = {};
  state.smokeEvents = [];
  state.dailyActionLog = {};
  state.lastWeeklyReviewDate = getTodayKey();
  state.dailyNicotineHistory = {};
  state.nrtLogs = [];
  state.milestoneStatus = {};
  state.milestoneClaimedAt = {};
  state.milestoneClaimedXP = {};
}

function resetProgressFlow() {
  const confirmReset = window.confirm(
    "Reset your progress? This clears XP, levels, milestones, streaks, cravings, slips and nicotine replacement history. Your quit settings and saved patches stay."
  );
  if (!confirmReset) return;

  const mode = promptResetMode();
  if (!mode) {
    showFeedback("Reset canceled.");
    return;
  }

  const now = new Date();
  let quitDate = null;
  let modeLabel = "";

  if (mode === "quit_now") {
    quitDate = now;
    modeLabel = "Quit now";
  } else if (mode === "already_quit") {
    const fallback = Number.isFinite(new Date(state.quitDate).getTime())
      ? new Date(state.quitDate)
      : new Date(Date.now() - 24 * 60 * 60 * 1000);
    const picked = promptResetDateTime("Enter when you already quit.", fallback);
    if (!picked) {
      showFeedback("Reset canceled.");
      return;
    }
    if (picked.getTime() > now.getTime()) {
      window.alert("Already quit needs a past date/time. Use planning mode for future quit dates.");
      return;
    }
    quitDate = picked;
    modeLabel = "Already quit";
  } else if (mode === "planning_to_quit") {
    const fallback = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const picked = promptResetDateTime("Enter your planned quit date/time.", fallback);
    if (!picked) {
      showFeedback("Reset canceled.");
      return;
    }
    if (picked.getTime() <= now.getTime()) {
      window.alert("Planning mode needs a future date/time.");
      return;
    }
    quitDate = picked;
    modeLabel = "Planning to quit";
  }

  if (!quitDate) {
    showFeedback("Reset canceled.");
    return;
  }

  clearProgressForFreshRun();
  state.profileCompleted = true;
  state.quitDate = quitDate.toISOString();
  state.streakStartAt = state.quitDate;

  if (mode === "planning_to_quit") {
    const quitDay = state.quitDate.slice(0, 10);
    state.nicotinePlan = normalizeNicotinePlan({ ...state.nicotinePlan, startDate: quitDay });
  }

  milestoneQueue = [];
  queueMode = false;
  activeMilestone = null;
  levelUpContinuation = null;
  levelUpSequence = [];
  levelUpSequenceIndex = 0;
  closeMilestoneModal();
  hideLevelUpModal();

  seedDailyQuests();
  updateDailyNicotineHistory();
  saveState();
  hydrateProfileForm();
  hydrateWelcomeForm();
  hydrateNRTControls();
  hydrateNicotinePlanForm();
  renderAll();
  queueMissedMilestones();

  const quitText = new Date(state.quitDate).toLocaleString();
  showFeedback(`Progress reset (${modeLabel}). Quit date/time: ${quitText}`);
}

function estimateBaselineNicotine(productType, usage, strength) {
  const mgPerCig = Number(CIGARETTE_STRENGTH_NICOTINE_MG[strength] || CIGARETTE_STRENGTH_NICOTINE_MG.medium);

  if (productType === "cigarettes") return usage * mgPerCig;
  if (productType === "vape") return usage * 1.0;
  return usage * ((mgPerCig + 1.0) / 2);
}

function renderBaselineEstimateText(productTypeInput, dailyInput, strengthInput, output) {
  if (!output || !strengthInput) return;
  const productType = String(productTypeInput?.value || state.productType || "cigarettes");
  const usage = Math.max(0, Number(dailyInput?.value || state.dailyConsumption || 0));
  const strength = normalizeCigaretteStrength(strengthInput.value || state.cigaretteStrength);
  const estimate = Math.max(0, estimateBaselineNicotine(productType, usage, strength));
  const strengthLabel = strength.charAt(0).toUpperCase() + strength.slice(1);

  if (productType === "vape") {
    strengthInput.disabled = true;
    output.textContent = `Estimated baseline nicotine: ${estimate.toFixed(1)} mg/day (vape session model).`;
    return;
  }

  strengthInput.disabled = false;
  if (productType === "both") {
    output.textContent = `Estimated baseline nicotine: ${estimate.toFixed(1)} mg/day (cigarettes + vape model, ${strengthLabel} cigarettes).`;
    return;
  }

  output.textContent = `Estimated baseline nicotine: ${estimate.toFixed(1)} mg/day (${strengthLabel} cigarettes).`;
}

function renderBaselineEstimatePreview() {
  renderBaselineEstimateText(el.productTypeInput, el.dailyInput, el.cigaretteStrengthInput, el.baselineEstimateText);
}

function renderWelcomeBaselineEstimatePreview() {
  renderBaselineEstimateText(el.welcomeProductTypeInput, el.welcomeDailyInput, el.welcomeCigaretteStrengthInput, el.welcomeBaselineEstimateText);
}

function getNRTProductLabel(product) {
  return NRT_PRODUCT_META[product]?.label || product;
}

function isPatchProduct(product) {
  return product === "patch24" || product === "patch16" || product === "patchCustom";
}

function hydrateNRTControls() {
  state.customPatchProfiles = normalizeCustomPatchProfiles(state.customPatchProfiles);
  state.selectedCustomPatchId = normalizeSelectedCustomPatchId(state.selectedCustomPatchId, state.customPatchProfiles);
  if (el.nrtHistoryQuantityInput && !el.nrtHistoryQuantityInput.value) el.nrtHistoryQuantityInput.value = "1";
  if (el.nrtHistoryDateTimeInput && !el.nrtHistoryDateTimeInput.value) setNRTLogDateTimeToNow();
  if (el.customPatchNameInput && !el.customPatchNameInput.value) el.customPatchNameInput.value = "";
  if (el.customPatchHoursInput && !el.customPatchHoursInput.value) el.customPatchHoursInput.value = "24";
  if (el.customPatchMgInput && !el.customPatchMgInput.value) el.customPatchMgInput.value = "14";
  if (el.customPatchBoxUnitsInput && !el.customPatchBoxUnitsInput.value) el.customPatchBoxUnitsInput.value = "7";
  if (el.customPatchBoxCostInput && !el.customPatchBoxCostInput.value) el.customPatchBoxCostInput.value = "0";

  populateNRTHistoryTypeOptions();
  syncNRTHistoryQuantityInput();
  renderQuickPatchActions();
  renderActivePatchList();
  renderQuickApplyCustomPatchList();
  renderCustomPatchList();
  renderNRTLogList();
}

function setNRTLogDateTimeToNow() {
  if (!el.nrtHistoryDateTimeInput) return;
  el.nrtHistoryDateTimeInput.value = toDatetimeLocal(new Date().toISOString());
}

function setNRTPatchEndDateTimeToNow() {
  if (!el.nrtPatchEndDateTimeInput) return;
  el.nrtPatchEndDateTimeInput.value = toDatetimeLocal(new Date().toISOString());
}

function syncNRTHistoryQuantityInput() {
  if (!el.nrtHistoryQuantityInput) return;
  const selectedType = String(el.nrtHistoryTypeSelect?.value || "");
  const isPatchType = selectedType.startsWith("custom:") || isPatchProduct(selectedType);
  if (el.nrtLogDateTimeLabel) el.nrtLogDateTimeLabel.textContent = isPatchType ? "Put on at" : "When did you use it?";
  if (el.nrtPatchEndWrap) el.nrtPatchEndWrap.hidden = !isPatchType;
  if (isPatchType) {
    el.nrtHistoryQuantityInput.value = "1";
    el.nrtHistoryQuantityInput.disabled = true;
    el.nrtHistoryQuantityInput.title = "Add each patch separately.";
    return;
  }
  el.nrtHistoryQuantityInput.disabled = false;
  el.nrtHistoryQuantityInput.title = "";
}

function getSelectedNRTLogTimestampISO() {
  const raw = String(el.nrtHistoryDateTimeInput?.value || "").trim();
  const parsed = new Date(raw);
  if (!Number.isFinite(parsed.getTime())) {
    showLocalFeedback(document.getElementById("nrtLogFeedback"), "Enter a valid date and time, or choose Use current time.");
    el.nrtHistoryDateTimeInput?.setAttribute("aria-invalid", "true");
    el.nrtHistoryDateTimeInput?.focus();
    return null;
  }
  el.nrtHistoryDateTimeInput?.removeAttribute?.("aria-invalid");
  return parsed.toISOString();
}

function getSelectedPatchRemovalISO(startISO) {
  const raw = String(el.nrtPatchEndDateTimeInput?.value || "").trim();
  if (!raw) return "";
  const removed = new Date(raw);
  const start = new Date(startISO);
  const message = !Number.isFinite(removed.getTime()) ? "Enter a valid patch removal time."
    : removed.getTime() < start.getTime() ? "Patch removal must be after the start time."
      : removed.getTime() > Date.now() ? "Patch removal cannot be in the future." : "";
  if (message) {
    showLocalFeedback(document.getElementById("nrtLogFeedback"), message);
    el.nrtPatchEndDateTimeInput?.setAttribute("aria-invalid", "true");
    el.nrtPatchEndDateTimeInput?.focus();
    return null;
  }
  el.nrtPatchEndDateTimeInput?.removeAttribute?.("aria-invalid");
  return removed.toISOString();
}

function populateNRTHistoryTypeOptions() {
  if (!el.nrtHistoryTypeSelect) return;
  const previous = String(el.nrtHistoryTypeSelect.value || "");
  const options = [
    { value: "gum", label: "Gum" },
    { value: "lozenge", label: "Lozenge" },
    { value: "spray", label: "Spray" },
    { value: "patch24", label: `Built-in Patch 24h (${getNRTConfig("patch24").mgPerUnit} mg)` },
    { value: "patch16", label: `Built-in Patch 16h (${getNRTConfig("patch16").mgPerUnit} mg)` }
  ];

  getCustomPatchProfiles().forEach((profile) => {
    const unitCost = getCustomPatchUnitCost(profile);
    options.push({
      value: `custom:${profile.id}`,
      label: `${profile.label} • ${profile.hours}h • ${Number(profile.mgPerUnit).toFixed(1)} mg • ${formatMoney(unitCost)}/patch`
    });
  });

  el.nrtHistoryTypeSelect.innerHTML = "";
  options.forEach((opt) => {
    const option = document.createElement("option");
    option.value = opt.value;
    option.textContent = opt.label;
    el.nrtHistoryTypeSelect.appendChild(option);
  });

  const valid = options.some((opt) => opt.value === previous);
  if (valid) el.nrtHistoryTypeSelect.value = previous;
  syncNRTHistoryQuantityInput();
}

function saveCustomPatchProfile() {
  const rawName = String(el.customPatchNameInput?.value || "").trim();
  const feedback = document.getElementById("customPatchFeedback");
  showLocalFeedback(feedback, "");
  const hours = validateNumberField(el.customPatchHoursInput, "patch hours", 1, 72, true, feedback);
  if (hours === null) return null;
  const mgPerUnit = validateNumberField(el.customPatchMgInput, "patch milligrams", 0.1, 50, false, feedback);
  if (mgPerUnit === null) return null;
  const unitsPerBox = validateNumberField(el.customPatchBoxUnitsInput, "patches per box", 1, 200, true, feedback);
  if (unitsPerBox === null) return null;
  const boxCost = validateNumberField(el.customPatchBoxCostInput, "box cost", 0, 500, false, feedback);
  if (boxCost === null) return null;

  if (!rawName || rawName.length > 60) {
    showLocalFeedback(feedback, "Give your patch a name of 1 to 60 characters.");
    el.customPatchNameInput?.focus();
    return null;
  }
  if (!Number.isFinite(hours) || !Number.isFinite(mgPerUnit) || !Number.isFinite(unitsPerBox) || !Number.isFinite(boxCost)) {
    showFeedback("Set valid custom patch values.");
    return null;
  }

  const profile = {
    id: editingCustomPatchId || `cp-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
    label: rawName,
    hours,
    mgPerUnit,
    unitsPerBox,
    boxCost
  };

  if (editingCustomPatchId) {
    const index = state.customPatchProfiles.findIndex((item) => item.id === editingCustomPatchId);
    if (index < 0) return null;
    state.customPatchProfiles[index] = profile;
    cancelCustomPatchEdit();
    saveState();
    populateNRTHistoryTypeOptions();
    renderQuickApplyCustomPatchList();
    renderCustomPatchList();
    showFeedback("Patch details updated. Patches already in your history keep their original strength and wear time.");
    return profile;
  }
  const normalizedName = profile.label.trim().toLowerCase();
  const existing = getCustomPatchProfiles().find((item) =>
    String(item.label || "").trim().toLowerCase() === normalizedName &&
    item.hours === profile.hours &&
    Math.abs(Number(item.mgPerUnit) - Number(profile.mgPerUnit)) < 0.001 &&
    item.unitsPerBox === profile.unitsPerBox &&
    Math.abs(Number(item.boxCost) - Number(profile.boxCost)) < 0.001
  );

  if (existing) {
    state.selectedCustomPatchId = existing.id;
    saveState();
    populateNRTHistoryTypeOptions();
    renderQuickApplyCustomPatchList();
    renderCustomPatchList();
    showFeedback(`Custom patch already exists: ${getCustomPatchLabel(existing)}.`);
    return existing;
  }

  state.customPatchProfiles.push(profile);
  state.customPatchProfiles = normalizeCustomPatchProfiles(state.customPatchProfiles);
  state.selectedCustomPatchId = profile.id;
  saveState();
  populateNRTHistoryTypeOptions();
  renderQuickApplyCustomPatchList();
  renderCustomPatchList();
  showFeedback(`Patch saved: ${getCustomPatchLabel(profile)}.`);
  return profile;
}

function applyCustomPatchProfile(profileId) {
  const profile = getCustomPatchProfileById(profileId || state.selectedCustomPatchId);
  if (!profile) {
    showFeedback("Add your patch in My patches first.");
    return null;
  }

  state.selectedCustomPatchId = profile.id;
  saveState();
  if (el.nrtHistoryTypeSelect) {
    const customValue = `custom:${profile.id}`;
    if ([...el.nrtHistoryTypeSelect.options].some((opt) => opt.value === customValue)) {
      el.nrtHistoryTypeSelect.value = customValue;
      syncNRTHistoryQuantityInput();
    }
  }

  const unitCost = getCustomPatchUnitCost(profile);
  const timestampISO = new Date().toISOString();
  const log = logNRTUsage("patchCustom", 1, {
    nicotineMg: profile.mgPerUnit,
    cost: unitCost,
    timestampISO,
    patchProfileId: profile.id,
    patchHours: profile.hours,
    patchLabel: getCustomPatchLabel(profile)
  });
  showFeedback(`${getCustomPatchLabel(profile)} is on. Choose Remove patch when you take it off.`);
  return log;
}

function removeCustomPatchProfile(profileId) {
  const id = String(profileId || "");
  if (!id) return;

  const before = getCustomPatchProfiles();
  const next = before.filter((item) => item.id !== id);
  if (next.length === before.length) return;

  state.customPatchProfiles = next;
  state.selectedCustomPatchId = normalizeSelectedCustomPatchId(state.selectedCustomPatchId === id ? "" : state.selectedCustomPatchId, next);
  saveState();
  populateNRTHistoryTypeOptions();
  renderQuickApplyCustomPatchList();
  renderCustomPatchList();
  showFeedback("Custom patch removed.");
}

function createNRTUsageLog(product, quantity, options = {}) {
  const safeProduct = NRT_PRODUCTS.includes(product) ? product : "gum";
  const safeQuantity = Math.max(1, Math.round(Number(quantity) || 1));
  const config = getNRTConfig(safeProduct);
  const unitCost = Math.max(0, Number(config.packCost || 0)) / Math.max(1, Number(config.unitsPerPack || 1));
  const overrideNicotine = Number(options.nicotineMg);
  const overrideCost = Number(options.cost);
  const timestampCandidate = options.timestampISO ? new Date(options.timestampISO) : new Date();
  const timestampISO = Number.isFinite(timestampCandidate.getTime()) ? timestampCandidate.toISOString() : new Date().toISOString();
  const removedCandidate = new Date(options.removedAt || "");
  const removedAt = isPatchProduct(safeProduct)
    && Number.isFinite(removedCandidate.getTime())
    && removedCandidate.getTime() >= timestampCandidate.getTime()
    ? removedCandidate.toISOString()
    : "";
  const log = {
    id: `log-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    timestamp: timestampISO,
    product: safeProduct,
    quantity: safeQuantity,
    nicotineMg: Number((Number.isFinite(overrideNicotine) ? overrideNicotine : safeQuantity * Number(config.mgPerUnit || 0)).toFixed(2)),
    cost: Number((Number.isFinite(overrideCost) ? overrideCost : safeQuantity * unitCost).toFixed(2)),
    patchProfileId: options.patchProfileId ? String(options.patchProfileId) : "",
    patchHours: Math.max(0, Math.round(Number(options.patchHours || 0))),
    patchLabel: options.patchLabel ? String(options.patchLabel) : "",
    removedAt
  };
  return log;
}

function deleteNRTLog(logId) {
  const id = String(logId || "");
  if (!id || !Array.isArray(state.nrtLogs)) return false;
  const next = state.nrtLogs.filter((log) => String(log.id) !== id);
  if (next.length === state.nrtLogs.length) return false;
  state.nrtLogs = next;
  updateDailyNicotineHistory();
  lastNRTLogListSignature = "";
  closeOpenNRTLogSwipe();
  saveState();
  renderAll();
  showFeedback("Deleted from nicotine replacement history.");
  return true;
}

function logNRTUsage(product, quantity = 1, options = {}) {
  const log = createNRTUsageLog(product, quantity, options);
  state.nrtLogs.push(log);
  if (state.nrtLogs.length > 500) {
    state.nrtLogs = state.nrtLogs.slice(-500);
  }

  updateDailyNicotineHistory();
  saveState();
  renderAll();
  queueMissedMilestones();
  return log;
}

function saveNRTUsageLog() {
  const selectedType = String(el.nrtHistoryTypeSelect?.value || "gum");
  const quantityInput = validateNumberField(el.nrtHistoryQuantityInput, "quantity", 1, 50, true, document.getElementById("nrtLogFeedback"));
  if (quantityInput === null) return null;
  const timestampISO = getSelectedNRTLogTimestampISO();
  if (!timestampISO) return null;
  if (new Date(timestampISO).getTime() > Date.now()) {
    showLocalFeedback(document.getElementById("nrtLogFeedback"), "Choose a time that has already passed, or use the current time.");
    el.nrtHistoryDateTimeInput?.setAttribute("aria-invalid", "true");
    el.nrtHistoryDateTimeInput?.focus();
    return null;
  }
  const selectedIsPatch = selectedType.startsWith("custom:") || isPatchProduct(selectedType);
  const removedAt = selectedIsPatch ? getSelectedPatchRemovalISO(timestampISO) : "";
  if (removedAt === null) return null;

  if (selectedType.startsWith("custom:")) {
    const profileId = selectedType.slice("custom:".length);
    const profile = getCustomPatchProfileById(profileId);
    if (!profile) {
      showFeedback("This saved patch is no longer available. Choose another patch.");
      populateNRTHistoryTypeOptions();
      return null;
    }

    const unitCost = getCustomPatchUnitCost(profile);
    const log = logNRTUsage("patchCustom", 1, {
      nicotineMg: profile.mgPerUnit,
      cost: unitCost,
      timestampISO,
      removedAt,
      patchProfileId: profile.id,
      patchHours: profile.hours,
      patchLabel: getCustomPatchLabel(profile)
    });
    resetNRTLogDraft();
    closeNRTLogSheet();
    showFeedback(`${getCustomPatchLabel(profile)} added to your day at ${new Date(log.timestamp).toLocaleString()}.`);
    return log;
  }

  const product = NRT_PRODUCTS.includes(selectedType) ? selectedType : "gum";
  const quantity = isPatchProduct(product) ? 1 : quantityInput;
  if (!isPatchProduct(product) && quantity > 10) {
    const proceed = window.confirm(`Add ${quantity} ${getNRTProductLabel(product)} units to your day at ${new Date(timestampISO).toLocaleString()}?`);
    if (!proceed) return null;
  }

  const log = logNRTUsage(product, quantity, {
    timestampISO,
    removedAt,
    patchHours: product === "patch16" ? 16 : (product === "patch24" ? 24 : 0)
  });
  resetNRTLogDraft();
  closeNRTLogSheet();
  const patchEndText = isPatchProduct(product) && log.removedAt
    ? `, removed ${new Date(log.removedAt).toLocaleString()}`
    : "";
  showFeedback(`${getNRTProductLabel(product)} added to your day (${quantity} unit${quantity === 1 ? "" : "s"}) at ${new Date(log.timestamp).toLocaleString()}${patchEndText}.`);
  return log;
}

function undoLastNRTLog() {
  if (!Array.isArray(state.nrtLogs) || !state.nrtLogs.length) {
    showFeedback("There is no nicotine replacement history to delete.");
    return;
  }
  const removed = state.nrtLogs.pop();
  updateDailyNicotineHistory();
  saveState();
  renderAll();
  showFeedback(`Deleted latest from history: ${getNRTProductLabel(removed.product)} x${removed.quantity}.`);
}

function isPatchLog(log) {
  if (!log) return false;
  return ["patch24", "patch16", "patchCustom"].includes(String(log.product || ""));
}

function isPatchActive(log, nowMs = getNow()) {
  if (!isPatchLog(log) || log.removedAt) return false;
  const startMs = new Date(log.timestamp || "").getTime();
  if (!Number.isFinite(startMs) || startMs > nowMs) return false;
  return nowMs < startMs + getPatchNominalHours(log) * 3600000;
}

function getPatchWearStatusText(log, nowMs = getNow()) {
  const startMs = new Date(log?.timestamp || "").getTime();
  const endMs = getPatchWearEndMs(log, nowMs);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return "Wear time unavailable";
  const wornHours = Math.max(0, (endMs - startMs) / 3600000);
  if (log.removedAt) {
    return `Removed ${new Date(log.removedAt).toLocaleString()} • ${wornHours.toFixed(1)}h worn`;
  }
  if (isPatchActive(log, nowMs)) return `Active • ${wornHours.toFixed(1)}h worn`;
  return `${getPatchNominalHours(log)}h label wear time reached`;
}

function validatePatchTimes(startValue, endValue) {
  const startMs = new Date(startValue || "").getTime();
  const endMs = endValue ? new Date(endValue).getTime() : null;
  if (!Number.isFinite(startMs) || startMs > Date.now()) return { error: "Enter a valid patch start time that is not in the future." };
  if (endValue && (!Number.isFinite(endMs) || endMs > Date.now())) return { error: "Enter a valid removal time that is not in the future." };
  if (endMs !== null && endMs < startMs) return { error: "Removal must be at or after the patch start time." };
  return { startMs, endMs };
}

function editPatchLogTimes(logId, startValue, endValue = "") {
  const log = (state.nrtLogs || []).find((entry) => String(entry.id) === String(logId));
  if (!log || !isPatchLog(log)) return false;
  const times = validatePatchTimes(startValue, endValue);
  if (times.error) {
    showLocalFeedback(document.getElementById("patchTimeFeedback"), times.error);
    return false;
  }
  // Only chronology changes: retain the dose, price and profile snapshot recorded at application.
  log.timestamp = new Date(times.startMs).toISOString();
  log.removedAt = times.endMs === null ? "" : new Date(times.endMs).toISOString();
  updateDailyNicotineHistory();
  lastNRTLogListSignature = "";
  saveState();
  renderAll();
  showFeedback("Patch times updated. Your daily nicotine estimates now reflect how long you wore it.");
  return true;
}

function removePatchLog(logId, removedAtISO = new Date().toISOString()) {
  const log = (state.nrtLogs || []).find((entry) => String(entry.id) === String(logId));
  return log ? editPatchLogTimes(logId, log.timestamp, removedAtISO) : false;
}

function openPatchTimeSheet(logId) {
  const log = (state.nrtLogs || []).find((entry) => String(entry.id) === String(logId));
  const sheet = document.getElementById("patchTimeSheet");
  if (!log || !isPatchLog(log) || !sheet) return;
  patchTimeReturnToHistory = activeDialogSheet === el.nrtHistorySheet;
  if (patchTimeReturnToHistory) closeNRTHistorySheet();
  editingPatchLogId = String(log.id);
  patchRemovalNowISO = "";
  document.getElementById("patchTimeTitle").textContent = log.removedAt ? "Edit patch times" : "Remove patch";
  document.getElementById("patchStartEditInput").value = toDatetimeLocal(log.timestamp);
  document.getElementById("patchEndEditInput").value = log.removedAt ? toDatetimeLocal(log.removedAt) : "";
  ["patchStartEditInput", "patchEndEditInput"].forEach((id) => document.getElementById(id)?.removeAttribute?.("aria-invalid"));
  showLocalFeedback(document.getElementById("patchTimeFeedback"), "");
  renderPatchWearPreview();
  openAccessibleSheet(sheet, {
    initialFocus: document.getElementById("patchEndEditInput"),
    returnFocus: document.getElementById("openNRTHistorySheet")
  });
}

function closePatchTimeSheet() {
  editingPatchLogId = "";
  patchRemovalNowISO = "";
  closeAccessibleSheet(document.getElementById("patchTimeSheet"));
  if (patchTimeReturnToHistory) {
    patchTimeReturnToHistory = false;
    openNRTHistorySheet();
  }
}

function getPatchTimeDraft() {
  const draft = {
    start: document.getElementById("patchStartEditInput")?.value || "",
    end: document.getElementById("patchEndEditInput")?.value || ""
  };
  const log = (state.nrtLogs || []).find((entry) => String(entry.id) === editingPatchLogId);
  if (!log) return draft;
  // Use the same second-preserving values for both the preview and save.
  if (draft.start === toDatetimeLocal(log.timestamp)) draft.start = log.timestamp;
  if (patchRemovalNowISO && draft.end === toDatetimeLocal(patchRemovalNowISO)) {
    draft.end = patchRemovalNowISO;
  } else if (log.removedAt && draft.end === toDatetimeLocal(log.removedAt)) {
    draft.end = log.removedAt;
  } else if (draft.end && draft.end === toDatetimeLocal(draft.start) && new Date(draft.end).getTime() < new Date(draft.start).getTime()) {
    // A manually entered matching minute means zero wear, not removal before application.
    draft.end = draft.start;
  }
  return draft;
}

function patchDraftOverlaps(log, times) {
  const draftEnd = times.endMs ?? Math.min(Date.now(), times.startMs + getPatchNominalHours(log) * 3600000);
  return (state.nrtLogs || []).some((other) => isPatchLog(other) && other.id !== log.id
    && times.startMs < getPatchWearEndMs(other) && draftEnd > new Date(other.timestamp).getTime());
}

function renderPatchWearPreview() {
  const preview = document.getElementById("patchWearPreview");
  const log = (state.nrtLogs || []).find((entry) => String(entry.id) === editingPatchLogId);
  if (!preview || !log) return;
  const draft = getPatchTimeDraft();
  const times = validatePatchTimes(draft.start, draft.end);
  if (times.error) { preview.textContent = ""; return; }
  const endMs = times.endMs ?? Date.now();
  const hours = Math.max(0, (endMs - times.startMs) / 3600000);
  const labelMg = Number(log.nicotineMg || 0) * Math.min(1, hours / getPatchNominalHours(log));
  preview.textContent = `${hours.toFixed(1)} hours worn${times.endMs === null ? " so far" : ""} · ${labelMg.toFixed(1)} mg label delivery. Uses the original ${Number(log.nicotineMg).toFixed(1)} mg / ${getPatchNominalHours(log)}h patch.${patchDraftOverlaps(log, times) ? " This overlaps another patch; check both times before saving." : ""}`;
}

function savePatchTimeEdit() {
  const log = (state.nrtLogs || []).find((entry) => String(entry.id) === editingPatchLogId);
  if (!log) return false;
  const draft = getPatchTimeDraft();
  const times = validatePatchTimes(draft.start, draft.end);
  if (times.error) {
    showLocalFeedback(document.getElementById("patchTimeFeedback"), times.error);
    const badStart = !Number.isFinite(new Date(draft.start).getTime()) || new Date(draft.start).getTime() > Date.now();
    const input = document.getElementById(badStart ? "patchStartEditInput" : "patchEndEditInput");
    input?.setAttribute("aria-invalid", "true");
    input?.focus();
    return false;
  }
  if (patchDraftOverlaps(log, times) && !window.confirm("These times overlap another patch. Keep both patches at these times?")) return false;
  if (!editPatchLogTimes(editingPatchLogId, draft.start, draft.end)) return false;
  closePatchTimeSheet();
  return true;
}

function renderActivePatchList() {
  if (!el.activePatchList) return;
  const active = [...(state.nrtLogs || [])]
    .filter((log) => isPatchActive(log))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const homeStatus = document.getElementById("homePatchStatus");
  if (homeStatus) homeStatus.textContent = active.length
    ? `${active.length === 1 ? "Patch on" : `${active.length} patches on`} · ${getPatchWearStatusText(active[0]).replace("Active • ", "")}. Choose Remove patch when you take it off.`
    : "Using a patch, gum or other nicotine replacement? Add it now or choose an earlier time.";
  if (!active.length) {
    el.activePatchList.innerHTML = "";
    return;
  }
  el.activePatchList.innerHTML = active.map((log) => {
    const label = log.product === "patchCustom"
      ? (log.patchLabel || "Custom Patch")
      : getNRTProductLabel(log.product);
    const todayMg = getRawNicotineForLogOnDay(log, getTodayKey());
    return `
      <article class="active-patch-card">
        <div>
          <p class="mile-title">${escapeHTML(label)}</p>
          <p class="patch-strip-meta">${getPatchWearStatusText(log)} • ${todayMg.toFixed(1)} mg estimated today</p>
        </div>
        <button class="secondary-btn" type="button" data-edit-patch-times="${escapeHTML(log.id)}">Remove patch</button>
      </article>
    `;
  }).join("");
}

function getPatchShortcutConfigFromLog(log) {
  if (!log || !isPatchLog(log)) return null;
  if (log.product === "patchCustom") {
    const profile = getCustomPatchProfileById(log.patchProfileId);
    if (!profile) return null;
    return {
      type: "custom",
      profileId: log.patchProfileId || "",
      label: profile.label,
      mg: Number(profile?.mgPerUnit ?? log.nicotineMg ?? 0),
      hours: Number(profile?.hours ?? log.patchHours ?? 0),
      badge: "Latest"
    };
  }

  const product = log.product === "patch16" ? "patch16" : "patch24";
  const config = getNRTConfig(product);
  return {
    type: "builtIn",
    product,
    label: getNRTProductLabel(product),
    mg: Number(config.mgPerUnit || log.nicotineMg || 0),
    hours: product === "patch16" ? 16 : 24,
    badge: "Latest"
  };
}

function getFallbackPatchShortcut(product) {
  const safeProduct = product === "patch16" ? "patch16" : "patch24";
  const config = getNRTConfig(safeProduct);
  return {
    type: "builtIn",
    product: safeProduct,
    label: getNRTProductLabel(safeProduct),
    mg: Number(config.mgPerUnit || 0),
    hours: safeProduct === "patch16" ? 16 : 24,
    badge: "Saved"
  };
}

function getRecentPatchShortcuts() {
  const patchLogs = [...(state.nrtLogs || [])]
    .filter(isPatchLog)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const shortcuts = patchLogs.map(getPatchShortcutConfigFromLog).filter(Boolean);
  const latest = shortcuts[0] || getFallbackPatchShortcut("patch24");
  const key = (shortcut) => shortcut.type === "custom" ? `custom:${shortcut.profileId}` : shortcut.product;
  const previousLog = shortcuts.find((shortcut) => key(shortcut) !== key(latest));
  const previous = previousLog || getFallbackPatchShortcut(latest.product === "patch24" ? "patch16" : "patch24");

  latest.badge = shortcuts.length ? "Latest" : "Quick";
  previous.badge = previousLog ? "Previous" : "Quick";
  return [latest, previous];
}

function applyPatchShortcut(shortcut) {
  if (!shortcut) return null;
  if (shortcut.type === "custom" && shortcut.profileId) {
    return applyCustomPatchProfile(shortcut.profileId);
  }
  return logQuickPatch(shortcut.product === "patch16" ? "patch16" : "patch24");
}

function logCustomPatchEarlier(profileId) {
  const profile = getCustomPatchProfileById(profileId);
  if (!profile) return false;
  closeNRTSheet();
  populateNRTHistoryTypeOptions();
  el.nrtHistoryTypeSelect.value = `custom:${profile.id}`;
  syncNRTHistoryQuantityInput();
  openNRTLogSheet();
  return true;
}

function logQuickPatch(product) {
  const safeProduct = product === "patch16" ? "patch16" : "patch24";
  if (el.nrtHistoryTypeSelect && [...el.nrtHistoryTypeSelect.options].some((opt) => opt.value === safeProduct)) {
    el.nrtHistoryTypeSelect.value = safeProduct;
    syncNRTHistoryQuantityInput();
  }
  const timestampISO = new Date().toISOString();
  const log = logNRTUsage(safeProduct, 1, {
    timestampISO,
    patchHours: safeProduct === "patch16" ? 16 : 24
  });
  const label = getNRTProductLabel(safeProduct);
  showFeedback(`${label} is on from ${new Date(log.timestamp).toLocaleString()}. Choose Remove patch when you take it off.`);
  return log;
}

function renderQuickPatchActions() {
  if (!el.quickLogPatch24 || !el.quickLogPatch16 || !el.quickPatchInfo) return;

  const [latest, previous] = getRecentPatchShortcuts();
  const latestHours = latest.hours ? ` • ${latest.hours}h` : "";
  const previousHours = previous.hours ? ` • ${previous.hours}h` : "";

  el.quickLogPatch24.dataset.patchShortcut = JSON.stringify(latest);
  el.quickLogPatch16.dataset.patchShortcut = JSON.stringify(previous);

  el.quickLogPatch24.innerHTML = `Put on patch<br>${escapeHTML(latest.label)} (${latest.mg.toFixed(1)} mg${latestHours})`;
  el.quickLogPatch16.innerHTML = `Put on patch<br>${escapeHTML(previous.label)} (${previous.mg.toFixed(1)} mg${previousHours})`;
  el.quickPatchInfo.textContent = "Your usual patches, ready when you need them.";
}

function renderQuickApplyCustomPatchList() {
  if (!el.quickApplyCustomPatchList) return;
  const signature = JSON.stringify([getCustomPatchProfiles(), state.selectedCustomPatchId]);
  if (el.quickApplyCustomPatchList.dataset.renderSignature === signature) return;
  el.quickApplyCustomPatchList.dataset.renderSignature = signature;
  const profiles = [...getCustomPatchProfiles()].sort((a, b) => {
    if (a.id === state.selectedCustomPatchId) return -1;
    if (b.id === state.selectedCustomPatchId) return 1;
    return a.label.localeCompare(b.label);
  });

  if (!profiles.length) {
    el.quickApplyCustomPatchList.innerHTML = `<p class="subtle">Add your patch in My patches to find it here next time.</p>`;
    return;
  }

  el.quickApplyCustomPatchList.innerHTML = "";
  profiles.forEach((profile) => {
    const item = document.createElement("article");
    const selected = profile.id === state.selectedCustomPatchId;
    item.className = `patch-strip-card${selected ? " selected" : ""}`;
    item.innerHTML = `
      <div class="mile-head">
        <p class="mile-title">${escapeHTML(profile.label)}</p>
        <span class="pill">${selected ? "Default" : "Saved"}</span>
      </div>
      <p class="patch-strip-meta">${profile.hours}h • ${Number(profile.mgPerUnit).toFixed(1)} mg • ${profile.unitsPerBox} per box</p>
      <button class="primary-btn" data-apply-custom-patch-id="${escapeHTML(profile.id)}">Put on patch</button>
    `;
    el.quickApplyCustomPatchList.appendChild(item);
  });
}

function renderCustomPatchList() {
  if (!el.customPatchList) return;
  const profiles = getCustomPatchProfiles();
  const signature = JSON.stringify([profiles, state.selectedCustomPatchId]);
  if (el.customPatchList.dataset.renderSignature === signature) return;
  el.customPatchList.dataset.renderSignature = signature;

  if (!profiles.length) {
    el.customPatchList.innerHTML = `<p class="subtle">Add the details from your patch box above. Then choose Put on patch when you use one.</p>`;
    return;
  }

  el.customPatchList.innerHTML = "";
  profiles.forEach((profile) => {
    const selected = state.selectedCustomPatchId === profile.id;
    const item = document.createElement("article");
    item.className = "mile";
    item.innerHTML = `
      <div class="mile-head">
        <p class="mile-title">${escapeHTML(getCustomPatchLabel(profile))}</p>
        <span class="pill">${selected ? "Selected" : "Saved"}</span>
      </div>
      <p class="mile-meta">${profile.hours}h • ${Number(profile.mgPerUnit).toFixed(1)} mg • ${profile.unitsPerBox} per box</p>
      <div class="patch-profile-actions">
        <button class="primary-btn" data-apply-custom-patch-id="${escapeHTML(profile.id)}">Put on patch</button>
        <button class="secondary-btn" data-log-custom-patch-id="${escapeHTML(profile.id)}">Used earlier</button>
      </div>
      <div class="rescue-actions" style="margin-top:8px;">
        <button class="secondary-btn" data-patch-edit="${escapeHTML(profile.id)}">Edit</button>
        <button class="secondary-btn" data-select-custom-patch-id="${escapeHTML(profile.id)}">Make usual patch</button>
        <button class="danger-btn" data-remove-custom-patch-id="${escapeHTML(profile.id)}">Delete saved patch</button>
      </div>
    `;
    el.customPatchList.appendChild(item);
  });
}

function renderNRTLogList() {
  if (!el.nrtLogList) return;
  const moreButton = document.getElementById("loadMoreNRTHistory");
  const sorted = [...(state.nrtLogs || [])].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  if (!sorted.length) {
    if (moreButton) moreButton.hidden = true;
    lastNRTLogListSignature = "";
    el.nrtLogList.innerHTML = `<p class="subtle">Nothing here yet. Add the nicotine replacement you use to see it here, including anything you used earlier.</p>`;
    return;
  }

  const signature = `${nrtHistoryVisibleDays}|${getTodayKey()}|${sorted.map((log) => `${log.id}:${log.timestamp}:${log.removedAt || ""}:${log.product}:${log.quantity}:${log.nicotineMg}:${log.patchLabel || ""}`).join("|")}`;
  if (signature === lastNRTLogListSignature && el.nrtLogList.childElementCount) return;
  lastNRTLogListSignature = signature;

  const previouslyOpen = new Set(
    [...el.nrtLogList.querySelectorAll("details.log-day[open]")]
      .map((node) => node.dataset.dayKey)
      .filter(Boolean)
  );

  const groups = [];
  sorted.forEach((log) => {
    const dayKey = getLogDayKey(log);
    let group = groups.find((entry) => entry.dayKey === dayKey);
    if (!group) {
      group = { dayKey, logs: [], nicotine: getNRTLogTotalsForDay(dayKey).nicotine };
      groups.push(group);
    }
    group.logs.push(log);
  });

  el.nrtLogList.innerHTML = "";

  if (moreButton) {
    moreButton.hidden = groups.length <= nrtHistoryVisibleDays;
    moreButton.textContent = `Show older days (${Math.max(0, groups.length - nrtHistoryVisibleDays)} more days)`;
  }

  groups.slice(0, nrtHistoryVisibleDays).forEach((group, idx) => {
    const labels = [...new Set(group.logs.map((log) =>
      log.product === "patchCustom"
        ? (log.patchLabel || `${Math.max(0, Number(log.patchHours || 0)) || "?"}h Patch`)
        : getNRTProductLabel(log.product)
    ))];
    const details = document.createElement("details");
    details.className = "log-day";
    details.dataset.dayKey = group.dayKey;
    if (idx === 0 || previouslyOpen.has(group.dayKey)) details.open = true;

    const dayDate = parseDayKey(group.dayKey);
    const dayTitle = group.dayKey === getTodayKey()
      ? "Today"
      : group.dayKey === addDaysToDayKey(getTodayKey(), -1)
        ? "Yesterday"
        : (dayDate ? dayDate.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) : group.dayKey);
    const productSummary = labels.slice(0, 3).join(" • ");
    const moreCount = Math.max(0, labels.length - 3);

    details.innerHTML = `
      <summary>
        <div class="log-day-summary-main">
          <p class="mile-title">${escapeHTML(dayTitle)}</p>
          <p class="mile-meta">${group.logs.length} use${group.logs.length === 1 ? "" : "s"} • ${escapeHTML(productSummary)}${moreCount ? ` • +${moreCount} more` : ""}</p>
        </div>
        <div class="log-day-summary-extra">
          <span class="pill">${group.nicotine.toFixed(1)} mg</span>
        </div>
      </summary>
      <div class="log-day-entries">
        ${group.logs.map((log) => {
          const productLabel = log.product === "patchCustom"
            ? (log.patchLabel || `${Math.max(0, Number(log.patchHours || 0)) || "?"}h Patch`)
            : getNRTProductLabel(log.product);
          const when = new Date(log.timestamp);
          const patch = isPatchLog(log);
          const timeText = patch
            ? `Put on ${when.toLocaleString()} • ${getPatchWearStatusText(log)}`
            : when.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          const nicotineForDay = getRawNicotineForLogOnDay(log, group.dayKey);
          const removeButton = patch
            ? `<button class="secondary-btn log-entry-remove" type="button" data-edit-patch-times="${escapeHTML(log.id)}">${log.removedAt ? "Edit times" : "Remove patch"}</button>`
            : "";
          return `
            <div class="log-entry-swipe" data-log-id="${escapeHTML(log.id)}">
              <button class="log-entry-delete" data-delete-nrt-log-id="${escapeHTML(log.id)}">Delete from history</button>
              <div class="log-entry-surface">
                <div class="log-entry-main">
                  <p class="mile-title">${escapeHTML(productLabel)} x${escapeHTML(log.quantity)}</p>
                  <p class="log-entry-time">${escapeHTML(timeText)}</p>
                  ${removeButton}
                </div>
                <div class="log-entry-value">
                  <div>${nicotineForDay.toFixed(1)} mg</div>
                  ${patch ? `<div class="log-entry-time">that day</div>` : ""}
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
    el.nrtLogList.appendChild(details);
  });
}

function setNRTLogSwipeOffset(row, offsetPx) {
  if (!(row instanceof HTMLElement)) return;
  const surface = row.querySelector(".log-entry-surface");
  if (!(surface instanceof HTMLElement)) return;
  const clamped = Math.max(-NRT_LOG_SWIPE_DELETE_WIDTH, Math.min(0, Number(offsetPx) || 0));
  row.dataset.offset = String(clamped);
  row.classList.toggle("swiped", clamped <= -NRT_LOG_SWIPE_DELETE_WIDTH / 2);
  surface.style.transform = `translateX(${clamped}px)`;
}

function closeOpenNRTLogSwipe(exceptLogId = "") {
  if (!el.nrtLogList) return;
  el.nrtLogList.querySelectorAll(".log-entry-swipe.swiped").forEach((row) => {
    if (!(row instanceof HTMLElement)) return;
    if (exceptLogId && row.dataset.logId === exceptLogId) return;
    setNRTLogSwipeOffset(row, 0);
  });
}

function endActiveNRTLogSwipe(commitOpen = false) {
  if (!activeNRTLogSwipe) return;
  const { row, surface, pointerId } = activeNRTLogSwipe;
  if (surface instanceof HTMLElement && surface.releasePointerCapture) {
    try {
      surface.releasePointerCapture(pointerId);
    } catch (error) {
      // ignore pointer capture cleanup issues
    }
  }
  if (row instanceof HTMLElement) {
    row.classList.remove("dragging");
    const current = Number(row.dataset.offset || 0);
    setNRTLogSwipeOffset(row, commitOpen && current <= -NRT_LOG_SWIPE_DELETE_WIDTH / 2 ? -NRT_LOG_SWIPE_DELETE_WIDTH : 0);
  }
  activeNRTLogSwipe = null;
}

function getPlanPhaseInputRefs() {
  return [
    { mg: el.planPhase1Mg, days: el.planPhase1Days },
    { mg: el.planPhase2Mg, days: el.planPhase2Days },
    { mg: el.planPhase3Mg, days: el.planPhase3Days },
    { mg: el.planPhase4Mg, days: el.planPhase4Days }
  ];
}

function hydrateNicotinePlanForm() {
  if (!el.planStartDateInput) return;

  state.nicotinePlan = normalizeNicotinePlan(state.nicotinePlan);
  el.planStartDateInput.value = state.nicotinePlan.startDate;

  const refs = getPlanPhaseInputRefs();
  refs.forEach((ref, idx) => {
    const phase = state.nicotinePlan.phases[idx] || { mgPerDay: 0, days: 0 };
    ref.mg.value = String(phase.mgPerDay);
    ref.days.value = String(phase.days);
  });
}

function saveNicotinePlanFromForm() {
  if (!el.planStartDateInput) return;

  const startDate = isDayKey(el.planStartDateInput.value) ? el.planStartDateInput.value : getTodayKey();
  const refs = getPlanPhaseInputRefs();
  const phases = refs.map((ref) => ({
    mgPerDay: Math.max(0, Number(ref.mg.value) || 0),
    days: Math.max(0, Math.round(Number(ref.days.value) || 0))
  }));

  state.nicotinePlan = normalizeNicotinePlan({ startDate, phases });
  saveState();
  renderAll();
  showFeedback("Nicotine taper plan saved.");
}

function applyExampleNicotinePlan() {
  const quitDateKey = new Date(state.quitDate).toISOString().slice(0, 10);
  state.nicotinePlan = normalizeNicotinePlan({
    startDate: quitDateKey,
    phases: [
      { mgPerDay: 14, days: 10 },
      { mgPerDay: 15, days: 6 },
      { mgPerDay: 15, days: 8 },
      { mgPerDay: 7, days: 28 }
    ]
  });
  hydrateNicotinePlanForm();
  saveState();
  renderAll();
  showFeedback("Example plan applied: 14mg x10d -> 15mg x6d -> 15mg x8d -> 7mg x28d.");
}

function getActualNicotineByDayMap() {
  return Object.fromEntries(
    Object.entries(state.dailyNicotineHistory || {})
      .filter(([dayKey, value]) => isDayKey(dayKey) && Number.isFinite(Number(value)))
      .map(([dayKey, value]) => [dayKey, Math.max(0, Number(value))])
  );
}

function getPlannedNicotineByDayMap() {
  const plan = normalizeNicotinePlan(state.nicotinePlan);
  const map = {};
  let cursor = plan.startDate;

  plan.phases.forEach((phase) => {
    const mg = Math.max(0, Number(phase.mgPerDay || 0));
    const days = Math.max(0, Math.round(Number(phase.days || 0)));
    for (let i = 0; i < days; i += 1) {
      map[cursor] = mg;
      cursor = addDaysToDayKey(cursor, 1);
    }
  });

  return map;
}

function getNicotineTrendSeries() {
  const actual = getActualNicotineByDayMap();
  const planned = getPlannedNicotineByDayMap();

  const allKeys = [...new Set([...Object.keys(actual), ...Object.keys(planned)])];

  if (!allKeys.length) {
    const today = getTodayKey();
    return [{ dayKey: today, mg: 0, source: "none" }];
  }

  const sortedKeys = [...allKeys].sort();
  let start = sortedKeys[0];
  let end = sortedKeys[sortedKeys.length - 1];
  const today = getTodayKey();
  if (today < start) start = today;
  if (today > end) end = today;

  let spanGuard = 0;
  let spanStart = start;
  while (spanStart < end && spanGuard < 365) {
    spanStart = addDaysToDayKey(spanStart, 1);
    spanGuard += 1;
  }
  if (spanGuard >= NICOTINE_TREND_MAX_DAYS) {
    start = addDaysToDayKey(end, -(NICOTINE_TREND_MAX_DAYS - 1));
  }

  const series = [];
  let cursor = start;
  let guard = 0;
  while (cursor <= end && guard < NICOTINE_TREND_MAX_DAYS) {
    if (actual[cursor] != null) {
      series.push({ dayKey: cursor, mg: Number(actual[cursor]) || 0, source: "actual" });
    } else if (planned[cursor] != null) {
      series.push({ dayKey: cursor, mg: Number(planned[cursor]) || 0, source: "planned" });
    } else {
      series.push({ dayKey: cursor, mg: 0, source: "none" });
    }
    cursor = addDaysToDayKey(cursor, 1);
    guard += 1;
  }

  return series;
}

function formatDayLabel(dayKey) {
  const date = parseDayKey(dayKey);
  if (!date) return dayKey;
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

function renderNicotineTrendChart() {
  if (!el.nicotineTrendChart) return;

  const series = getNicotineTrendSeries();
  const tableBody = document.getElementById("nicotineDataBody");
  const dataSignature = series.map((point) => `${point.dayKey}:${point.mg}:${point.source}`).join("|");
  if (tableBody && tableBody.dataset.signature !== dataSignature) {
    tableBody.dataset.signature = dataSignature;
    tableBody.innerHTML = series.map((point) => {
      const day = parseDayKey(point.dayKey);
      const dateLabel = day ? day.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }) : point.dayKey;
      const hasValue = point.source === "actual" || point.source === "planned";
      const value = hasValue ? Number(point.mg).toFixed(1) : "Unknown";
      const source = point.source === "actual" ? "Based on your use" : point.source === "planned" ? "Planned" : "Unknown";
      return `<tr><th scope="row">${escapeHTML(dateLabel)}</th><td>${escapeHTML(value)}</td><td>${escapeHTML(source)}</td></tr>`;
    }).join("");
  }
  const canvas = el.nicotineTrendChart;
  const hasData = series.some((point) => point.source === "actual" || point.source === "planned");
  const chartWrap = document.getElementById("nicotineChartWrap") || canvas.parentElement;
  if (chartWrap) chartWrap.hidden = !hasData;
  const emptyState = document.getElementById("nicotineEmptyState");
  if (emptyState) emptyState.hidden = hasData;
  if (!hasData) {
    if (el.nicotineTrendSummary) el.nicotineTrendSummary.textContent = "Add what you used to see your daily nicotine trend.";
    lastNicotineTrendSignature = "";
    return;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const wrapper = canvas.parentElement;
  const visibleWidth = Math.max(280, wrapper?.clientWidth || canvas.clientWidth || 320);
  const baselineMg = Math.max(0, getBaselineNicotineMg());
  const darkMode = Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const signature = `${darkMode}|${window.devicePixelRatio || 1}|${visibleWidth}|${baselineMg}|${series.map((point) => `${point.dayKey}:${point.mg}:${point.source}`).join(",")}`;
  if (signature === lastNicotineTrendSignature) return;
  lastNicotineTrendSignature = signature;

  const previousScrollLeft = Number(wrapper?.scrollLeft || 0);
  const cssWidth = Math.max(visibleWidth, Math.min(1440, series.length * 18));
  const cssHeight = 220;
  const dpr = Math.max(1, Math.min(3, Number(window.devicePixelRatio) || 1));

  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;

  canvas.width = Math.floor(cssWidth * dpr);
  canvas.height = Math.floor(cssHeight * dpr);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const pad = { left: 34, right: 10, top: 14, bottom: 24 };
  const plotW = cssWidth - pad.left - pad.right;
  const plotH = cssHeight - pad.top - pad.bottom;
  const maxMg = Math.max(1, baselineMg, ...series.map((s) => s.mg));
  const stepX = plotW / Math.max(1, series.length);
  const barW = Math.max(1.2, stepX * 0.72);
  const today = getTodayKey();
  const chartText = darkMode ? "#c6d7e7" : "#334b60";
  const chartGrid = darkMode ? "rgba(198, 215, 231, 0.25)" : "rgba(16, 37, 59, 0.16)";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-describedby", "nicotineTrendSummary");
  canvas.setAttribute("aria-label", `Daily nicotine estimates in milligrams. Smoking baseline ${baselineMg.toFixed(1)} milligrams per day.`);

  ctx.font = "11px SF Pro Display, sans-serif";
  ctx.textBaseline = "middle";

  [0, 0.5, 1].forEach((ratio) => {
    const y = pad.top + plotH * (1 - ratio);
    ctx.strokeStyle = chartGrid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + plotW, y);
    ctx.stroke();

    const label = `${Math.round(maxMg * ratio)}mg`;
    ctx.fillStyle = chartText;
    ctx.fillText(label, 2, y);
  });

  if (baselineMg > 0) {
    const baselineY = pad.top + plotH - (baselineMg / maxMg) * plotH;
    ctx.strokeStyle = "rgba(255, 122, 47, 0.92)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, baselineY);
    ctx.lineTo(pad.left + plotW, baselineY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  series.forEach((point, idx) => {
    const mg = Math.max(0, Number(point.mg || 0));
    const h = (mg / maxMg) * plotH;
    const x = pad.left + idx * stepX + (stepX - barW) / 2;
    const y = pad.top + plotH - h;

    if (point.source === "actual") {
      ctx.fillStyle = "rgba(25, 213, 196, 0.88)";
    } else if (point.source === "planned" && point.dayKey > today) {
      ctx.fillStyle = "rgba(255, 122, 47, 0.86)";
    } else if (point.source === "planned") {
      ctx.fillStyle = "rgba(255, 122, 47, 0.58)";
    } else {
      ctx.fillStyle = "rgba(16, 37, 59, 0.1)";
    }

    ctx.fillRect(x, y, barW, Math.max(1, h));
  });

  const todayIndex = series.findIndex((s) => s.dayKey === today);
  if (todayIndex >= 0) {
    const x = pad.left + todayIndex * stepX + stepX / 2;
    ctx.strokeStyle = chartText;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x, pad.top - 2);
    ctx.lineTo(x, pad.top + plotH + 2);
    ctx.stroke();
  }

  const labelIndexes = [0, Math.floor((series.length - 1) / 2), series.length - 1];
  const printed = new Set();
  ctx.fillStyle = chartText;
  ctx.textBaseline = "top";
  labelIndexes.forEach((idx) => {
    if (idx < 0 || idx >= series.length || printed.has(idx)) return;
    printed.add(idx);
    const x = pad.left + idx * stepX + stepX / 2;
    const label = formatDayLabel(series[idx].dayKey);
    ctx.fillText(label, Math.max(2, x - 12), pad.top + plotH + 6);
  });

  const scrollAnchorIndex = Math.max(0, series.findIndex((s) => s.dayKey === today));
  const maxScroll = Math.max(0, cssWidth - visibleWidth);
  if (wrapper && maxScroll > 0 && !canvas.dataset.scrollPositioned) {
    const targetScroll = Math.max(
      0,
      Math.min(
        maxScroll,
        pad.left + Math.max(0, scrollAnchorIndex + 1) * stepX - visibleWidth + 20
      )
    );
    wrapper.scrollLeft = targetScroll;
  } else if (wrapper) {
    wrapper.scrollLeft = Math.min(maxScroll, previousScrollLeft);
  }
  canvas.dataset.scrollPositioned = "true";

  const nonZero = series.filter((s) => s.mg > 0);
  if (el.nicotineTrendSummary) {
    if (!nonZero.length) {
      el.nicotineTrendSummary.textContent = "Add your nicotine replacement or a plan to see your trend.";
    } else {
      const startMg = nonZero[0].mg;
      const endMg = nonZero[nonZero.length - 1].mg;
      const reductionPct = startMg > 0 ? Math.round(((startMg - endMg) / startMg) * 100) : 0;
      const actualDays = series.filter((s) => s.source === "actual").length;
      const plannedDays = series.filter((s) => s.source === "planned").length;
      const recentWindowLabel = `Showing the current ${Math.min(NICOTINE_TREND_DEFAULT_PAST_DAYS, series.length)}-day view ending at today. Scroll left for older days.`;
      el.nicotineTrendSummary.textContent = `Trend: ${startMg.toFixed(1)} -> ${endMg.toFixed(1)} mg/day (${reductionPct}% down). Orange line = smoking baseline at ${baselineMg.toFixed(1)} mg/day. Days with use added: ${actualDays}. Planned days: ${plannedDays}. ${recentWindowLabel}`;
    }
  }
}

function wireNRTConfigActions() {
  if (el.nrtHistoryLogBtn) el.nrtHistoryLogBtn.addEventListener("click", saveNRTUsageLog);
  if (el.nrtHistoryUseNowBtn) el.nrtHistoryUseNowBtn.addEventListener("click", setNRTLogDateTimeToNow);
  if (el.nrtPatchEndUseNowBtn) el.nrtPatchEndUseNowBtn.addEventListener("click", setNRTPatchEndDateTimeToNow);
  if (el.nrtHistoryTypeSelect) el.nrtHistoryTypeSelect.addEventListener("change", syncNRTHistoryQuantityInput);
  if (el.undoLastNRTLog) el.undoLastNRTLog.addEventListener("click", undoLastNRTLog);
  if (el.quickLogPatch24) {
    el.quickLogPatch24.addEventListener("click", () => {
      const shortcut = JSON.parse(el.quickLogPatch24.dataset.patchShortcut || "{}");
      applyPatchShortcut(shortcut);
    });
  }
  if (el.quickLogPatch16) {
    el.quickLogPatch16.addEventListener("click", () => {
      const shortcut = JSON.parse(el.quickLogPatch16.dataset.patchShortcut || "{}");
      applyPatchShortcut(shortcut);
    });
  }

  if (el.quickApplyCustomPatchList) {
    el.quickApplyCustomPatchList.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const applyId = target.dataset.applyCustomPatchId;
      if (!applyId) return;
      applyCustomPatchProfile(applyId);
    });
  }

  if (el.saveCustomPatch) el.saveCustomPatch.addEventListener("click", saveCustomPatchProfile);
  if (el.activePatchList) {
    el.activePatchList.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const logId = target.dataset.editPatchTimes;
      if (logId) openPatchTimeSheet(logId);
    });
  }
  if (el.customPatchList) {
    el.customPatchList.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const applyId = target.dataset.applyCustomPatchId;
      if (applyId) {
        closeNRTSheet();
        applyCustomPatchProfile(applyId);
        return;
      }
      const earlierId = target.dataset.logCustomPatchId;
      if (earlierId) { logCustomPatchEarlier(earlierId); return; }
      const selectId = target.dataset.selectCustomPatchId;
      if (selectId) {
        state.selectedCustomPatchId = selectId;
        saveState();
        populateNRTHistoryTypeOptions();
        renderQuickApplyCustomPatchList();
        renderCustomPatchList();
        showFeedback("Custom patch selected.");
        return;
      }
      const removeId = target.dataset.removeCustomPatchId;
      if (removeId) {
        const confirmDelete = window.confirm("Delete this saved patch? Patches already in your history will stay.");
        if (!confirmDelete) return;
        removeCustomPatchProfile(removeId);
      }
    });
  }

  if (el.nrtLogList) {
    el.nrtLogList.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const action = target.closest("[data-edit-patch-times], [data-delete-nrt-log-id]");
      if (!action || !el.nrtLogList.contains(action)) return;
      const removePatchId = action.dataset.editPatchTimes;
      if (removePatchId) {
        event.preventDefault();
        event.stopPropagation();
        openPatchTimeSheet(removePatchId);
        return;
      }
      const deleteId = action.dataset.deleteNrtLogId;
      if (!deleteId) return;
      event.preventDefault();
      event.stopPropagation();
      deleteNRTLog(deleteId);
    });

    el.nrtLogList.addEventListener("pointerdown", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      // Capturing a button's pointer on the swipe surface retargets its click,
      // preventing Edit times and other nested controls from activating.
      if (target.closest("button, a, input, select, textarea, summary, [role='button'], [contenteditable='true']")) return;
      const surface = target.closest(".log-entry-surface");
      if (!(surface instanceof HTMLElement) || !el.nrtLogList.contains(surface)) return;
      const row = surface.closest(".log-entry-swipe");
      if (!(row instanceof HTMLElement)) return;

      closeOpenNRTLogSwipe(row.dataset.logId || "");
      activeNRTLogSwipe = {
        pointerId: event.pointerId,
        row,
        surface,
        startX: event.clientX,
        startY: event.clientY,
        baseOffset: Number(row.dataset.offset || 0),
        dragging: false
      };
      row.classList.add("dragging");
      if (surface.setPointerCapture) {
        try {
          surface.setPointerCapture(event.pointerId);
        } catch (error) {
          // ignore pointer capture failures
        }
      }
    });
  }

  document.addEventListener("pointermove", (event) => {
    if (!activeNRTLogSwipe || event.pointerId !== activeNRTLogSwipe.pointerId) return;
    const dx = event.clientX - activeNRTLogSwipe.startX;
    const dy = event.clientY - activeNRTLogSwipe.startY;

    if (!activeNRTLogSwipe.dragging) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        endActiveNRTLogSwipe(false);
        return;
      }
      if (Math.abs(dx) < 8) return;
      activeNRTLogSwipe.dragging = true;
    }

    event.preventDefault();
    setNRTLogSwipeOffset(activeNRTLogSwipe.row, activeNRTLogSwipe.baseOffset + dx);
  }, { passive: false });

  const finishSwipe = (event) => {
    if (!activeNRTLogSwipe || event.pointerId !== activeNRTLogSwipe.pointerId) return;
    const current = Number(activeNRTLogSwipe.row?.dataset.offset || 0);
    endActiveNRTLogSwipe(current <= -NRT_LOG_SWIPE_DELETE_WIDTH / 2);
  };
  document.addEventListener("pointerup", finishSwipe);
  document.addEventListener("pointercancel", finishSwipe);

  if (el.saveNicotinePlan) el.saveNicotinePlan.addEventListener("click", saveNicotinePlanFromForm);
  if (el.applyExamplePlan) el.applyExamplePlan.addEventListener("click", applyExampleNicotinePlan);
}

function getMilestoneSortValue(m) {
  if (typeof m.prepOrder === "number") return m.prepOrder;
  if (typeof m.reductionPct === "number") return m.reductionPct;
  if (typeof m.hours === "number") return m.hours;
  if (typeof m.targetNicotineMg === "number") return m.targetNicotineMg;
  if (typeof m.amount === "number") return m.amount;
  if (typeof m.count === "number") return m.count;
  return 999999;
}

function showLevelUpModal(data) {
  const level = Number(data?.level || 1);
  const progress = Math.max(0, Math.min(1, Number(data?.progress || 0)));
  const progressPct = Math.round(progress * 100);
  const xpToNext = Math.max(0, Number(data?.xpToNext || 0));
  const leveledUp = Boolean(data?.leveledUp);
  const milestoneTitle = String(data?.milestoneTitle || "Milestone unlocked");
  const milestoneXP = Math.max(0, Number(data?.milestoneXP || 0));

  el.levelUpTitle.textContent = leveledUp ? "Level Up" : "Milestone Unlocked";
  el.levelUpMilestone.textContent = `${milestoneTitle} • +${milestoneXP} XP`;
  el.levelUpText.textContent = `Level ${level}`;
  el.levelUpProgressText.textContent = `${progressPct}% to Level ${Math.min(100, level + 1)} • ${xpToNext} XP to go`;
  el.levelUpProgressFill.style.width = `${progressPct}%`;
  openAccessibleSheet(el.levelUpModal, { initialFocus: el.levelUpContinueBtn });
}

function hideLevelUpModal() {
  closeAccessibleSheet(el.levelUpModal);
}

function openMilestoneModal(milestone, fromQueue = false) {
  activeMilestone = milestone;
  queueMode = fromQueue;
  const unlockXP = getMilestoneUnlockXP(milestone);
  el.milestoneModalTitle.textContent = milestone.title;
  el.milestoneModalDesc.textContent = milestone.desc;
  el.milestoneModalMeta.textContent = `+${unlockXP} XP`;
  openAccessibleSheet(el.milestoneModal, { initialFocus: el.milestoneUnlockBtn });
}

function closeMilestoneModal() {
  closeAccessibleSheet(el.milestoneModal);
}

function proceedMilestoneFlow() {
  if (queueMode) {
    showNextMilestoneFromQueue();
    return;
  }
  activeMilestone = null;
}

function collectReadyMilestones() {
  return getAllMilestones()
    .filter((m) => isMilestoneUnlocked(m) && !isMilestoneClaimed(m.id) && !isMilestoneSkipped(m.id))
    .sort((a, b) => getMilestoneSortValue(a) - getMilestoneSortValue(b));
}

function collectModalContextMilestones() {
  const source = queueMode ? [activeMilestone, ...milestoneQueue] : [activeMilestone, ...collectReadyMilestones()];
  const deduped = new Map();
  source.forEach((m) => {
    if (!m || !m.id) return;
    if (!deduped.has(m.id)) deduped.set(m.id, m);
  });
  return [...deduped.values()].filter((m) => isMilestoneUnlocked(m) && !isMilestoneClaimed(m.id));
}

function claimMilestoneForCelebration(milestone) {
  if (!milestone || !isMilestoneUnlocked(milestone) || isMilestoneClaimed(milestone.id)) return null;

  const unlockXP = getMilestoneUnlockXP(milestone);
  const before = getLevelData(getTotalXP());
  state.activeXP += unlockXP;
  setMilestoneStatus(milestone.id, "claimed");
  state.milestoneClaimedAt[milestone.id] = new Date().toISOString();
  state.milestoneClaimedXP[milestone.id] = unlockXP;
  const after = getLevelData(getTotalXP());

  return {
    level: after.level,
    progress: after.progress,
    xpToNext: after.xpToNext,
    leveledUp: after.level > before.level,
    milestoneTitle: milestone.title,
    milestoneXP: unlockXP
  };
}

function finishLevelUpSequence() {
  levelUpSequence = [];
  levelUpSequenceIndex = 0;
  hideLevelUpModal();
  if (typeof levelUpContinuation === "function") {
    const next = levelUpContinuation;
    levelUpContinuation = null;
    next();
  }
}

function startLevelUpSequence(entries, onDone = null) {
  levelUpSequence = Array.isArray(entries) ? entries.filter(Boolean) : [];
  levelUpSequenceIndex = 0;
  levelUpContinuation = typeof onDone === "function" ? onDone : null;
  if (!levelUpSequence.length) {
    finishLevelUpSequence();
    return;
  }
  showLevelUpModal(levelUpSequence[0]);
}

function continueLevelUpSequence() {
  if (!levelUpSequence.length) {
    finishLevelUpSequence();
    return;
  }

  levelUpSequenceIndex += 1;
  if (levelUpSequenceIndex >= levelUpSequence.length) {
    finishLevelUpSequence();
    return;
  }
  showLevelUpModal(levelUpSequence[levelUpSequenceIndex]);
}

function skipRemainingLevelUpSequence() {
  finishLevelUpSequence();
}

function unlockActiveMilestone() {
  if (!activeMilestone) return;
  const milestone = activeMilestone;
  if (isMilestoneClaimed(milestone.id)) {
    closeMilestoneModal();
    proceedMilestoneFlow();
    return;
  }

  const celebration = claimMilestoneForCelebration(milestone);
  if (!celebration) {
    closeMilestoneModal();
    proceedMilestoneFlow();
    return;
  }

  saveState();
  closeMilestoneModal();
  renderAll();
  startLevelUpSequence([celebration], proceedMilestoneFlow);
}

function unlockAllReadyMilestones() {
  const targets = collectModalContextMilestones();
  if (!targets.length) {
    showFeedback("No ready milestones to unlock.");
    closeMilestoneModal();
    proceedMilestoneFlow();
    return;
  }

  const celebrations = targets.map((m) => claimMilestoneForCelebration(m)).filter(Boolean);
  milestoneQueue = [];
  queueMode = false;
  activeMilestone = null;
  closeMilestoneModal();
  saveState();
  renderAll();
  startLevelUpSequence(celebrations);
}

function skipAllReadyMilestones() {
  const targets = collectModalContextMilestones();
  if (!targets.length) {
    showFeedback("No ready milestones to skip.");
    closeMilestoneModal();
    proceedMilestoneFlow();
    return;
  }

  let skippedCount = 0;
  targets.forEach((milestone) => {
    if (!milestone || !isMilestoneUnlocked(milestone) || isMilestoneClaimed(milestone.id) || isMilestoneSkipped(milestone.id)) return;
    setMilestoneStatus(milestone.id, "skipped");
    clearMilestoneClaimMeta(milestone.id);
    skippedCount += 1;
  });

  milestoneQueue = [];
  queueMode = false;
  activeMilestone = null;
  closeMilestoneModal();
  saveState();
  renderAll();
  showFeedback(`Skipped ${skippedCount} ready milestone${skippedCount === 1 ? "" : "s"}.`);
}

function skipActiveMilestone() {
  if (!activeMilestone) return;
  setMilestoneStatus(activeMilestone.id, "skipped");
  clearMilestoneClaimMeta(activeMilestone.id);
  saveState();
  closeMilestoneModal();
  renderAll();
  proceedMilestoneFlow();
}

function showNextMilestoneFromQueue() {
  if (!milestoneQueue.length) {
    queueMode = false;
    activeMilestone = null;
    return;
  }

  const next = milestoneQueue.shift();
  openMilestoneModal(next, true);
}

function queueMissedMilestones() {
  // Achievements are reviewed from Milestones, never forced over a logging task.
  milestoneQueue = [];
  queueMode = false;
}

function deferMilestones() {
  milestoneQueue = [];
  queueMode = false;
  activeMilestone = null;
  closeMilestoneModal();
}

function wireMilestoneActions() {
  document.getElementById("closeMilestone")?.addEventListener("click", deferMilestones);
  document.getElementById("showAllMilestones")?.addEventListener("click", () => {
    showAllMilestones = !showAllMilestones;
    renderMilestones();
  });
  el.milestoneList.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.matches("button[data-unlock-id]")) return;

    const id = target.dataset.unlockId;
    const milestone = getAllMilestones().find((m) => m.id === id);
    if (!milestone || !isMilestoneUnlocked(milestone) || isMilestoneClaimed(milestone.id)) return;
    openMilestoneModal(milestone, false);
  });

  el.milestoneUnlockBtn.addEventListener("click", unlockActiveMilestone);
  if (el.milestoneUnlockAllBtn) el.milestoneUnlockAllBtn.addEventListener("click", unlockAllReadyMilestones);
  el.milestoneSkipBtn.addEventListener("click", skipActiveMilestone);
  if (el.milestoneSkipAllBtn) el.milestoneSkipAllBtn.addEventListener("click", skipAllReadyMilestones);
  el.levelUpContinueBtn.addEventListener("click", continueLevelUpSequence);
  if (el.levelUpSkipBtn) el.levelUpSkipBtn.addEventListener("click", skipRemainingLevelUpSequence);
}

function wireCravingActions() {
  document.getElementById("startRescue").addEventListener("click", startRescue);
  document.getElementById("logResisted").addEventListener("click", logResistedCraving);
  document.getElementById("logSlip").addEventListener("click", openSlipSheet);
  if (el.closeSlip) el.closeSlip.addEventListener("click", closeSlipSheet);
  if (el.closeSlipBackdrop) el.closeSlipBackdrop.addEventListener("click", closeSlipSheet);
  if (el.slipUseNowBtn) el.slipUseNowBtn.addEventListener("click", setSlipDateTimeToNow);
  if (el.saveSlipLog) el.saveSlipLog.addEventListener("click", reviewSlipLogEntry);
  if (el.editSlipLog) el.editSlipLog.addEventListener("click", editSlipLogEntry);
  if (el.confirmSlipLog) el.confirmSlipLog.addEventListener("click", confirmSlipLogEntry);
  if (el.startSlipRescue) el.startSlipRescue.addEventListener("click", startRescueAfterSlip);

  document.querySelectorAll(".trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".trigger").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".trigger").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      btn.classList.add("active");
      state.selectedTrigger = btn.dataset.trigger;
      el.selectedTrigger.textContent = `Trigger: ${state.selectedTrigger}`;
      saveState();
      renderTriggerCoach();
    });
  });

  if (state.selectedTrigger) {
    const match = document.querySelector(`.trigger[data-trigger="${CSS.escape(state.selectedTrigger)}"]`);
    if (match) match.classList.add("active");
    if (match) match.setAttribute("aria-pressed", "true");
    el.selectedTrigger.textContent = `Trigger: ${state.selectedTrigger}`;
  }
  renderTriggerCoach();
}

function startRescue() {
  if (rescueRunning) return;

  rescueRunning = true;
  rescueRemaining = 90;
  renderRescueRing();
  showFeedback("Rescue started. Breathe slow: in 4, hold 4, out 6.");

  rescueInterval = setInterval(() => {
    rescueRemaining -= 1;
    renderRescueRing();

    if (rescueRemaining <= 0) {
      clearInterval(rescueInterval);
      rescueRunning = false;
      noteDailyAction("rescuesCompleted");
      awardXP(45, "Rescue complete");
      maybeOpenMysteryChest(0.4);
      saveState();
      renderAll();
      showFeedback("Craving wave passed. Huge win.");
    }
  }, 1000);
}

function renderRescueRing() {
  const total = 90;
  const done = total - rescueRemaining;
  const progress = Math.max(0, Math.min(1, done / total));
  el.rescueRing.style.setProperty("--rescue-progress", String(progress));

  const mins = Math.floor(Math.max(0, rescueRemaining) / 60);
  const secs = Math.max(0, rescueRemaining) % 60;
  el.rescueTime.textContent = `${pad(mins)}:${pad(secs)}`;
}

function wireQuestActions() {
  el.questList.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.matches("button[data-quest-id]")) {
      completeQuest(target.dataset.questId);
    }
  });
}

function wireFilters() {
  document.querySelectorAll(".filter").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.filter === activeFilter));
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-pressed", String(b === btn)); });
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderMilestones();
    });
  });
}

function clearStatusAction() {
  statusActionHandler = null;
  if (el.appStatusAction) {
    el.appStatusAction.hidden = true;
    el.appStatusAction.textContent = "";
  }
}

function showLocalFeedback(target, message) {
  if (!target) return;
  target.textContent = String(message || "");
  target.hidden = !message;
}

function hideGlobalStatus() {
  if (!el.appStatus) return;
  el.appStatus.hidden = true;
  el.appStatus.classList.remove("visible");
  clearStatusAction();
}

function showFeedback(msg, options = {}) {
  const message = String(msg || "").trim();
  if (!message) return;
  if (options.rescue && el.rescueFeedback) el.rescueFeedback.textContent = message;
  if (!el.appStatus || !el.appStatusText) return;

  if (statusDismissTimer) clearTimeout(statusDismissTimer);
  el.appStatusText.textContent = message;
  el.appStatus.hidden = false;
  el.appStatus.classList.add("visible");
  clearStatusAction();

  if (options.actionLabel && typeof options.action === "function" && el.appStatusAction) {
    statusActionHandler = options.action;
    el.appStatusAction.textContent = options.actionLabel;
    el.appStatusAction.hidden = false;
  }

  if (!options.persistent) {
    const duration = Math.max(2500, Number(options.duration || 6000));
    statusDismissTimer = setTimeout(hideGlobalStatus, duration);
  }
}

function wireGlobalStatus() {
  if (!el.appStatusAction) return;
  el.appStatusAction.addEventListener("click", () => {
    const action = statusActionHandler;
    if (typeof action === "function") action();
  });
}

function wireSupportTools() {
  if (!el.supportTools) return;
  el.supportTools.addEventListener("toggle", () => {
    if (!el.supportTools.open) return;
    lastNicotineTrendSignature = "";
    window.requestAnimationFrame?.(() => renderNicotineTrendChart());
  });
}

function switchTab(tabId) {
  const scroller = document.querySelector?.(".phone-shell");
  const previous = document.querySelector?.(".tab-pane.active");
  if (scroller && previous) tabScrollPositions.set(previous.id, scroller.scrollTop);
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
    if (btn.dataset.tab === tabId) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute?.("aria-current");
  });
  document.querySelectorAll(".tab-pane").forEach((pane) => {
    pane.classList.toggle("active", pane.id === tabId);
  });
  window.requestAnimationFrame(() => {
    renderAll();
    if (scroller) scroller.scrollTop = tabScrollPositions.get(tabId) || 0;
    const heading = document.getElementById(tabId)?.querySelector?.("h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  });
}

function wireHomeActions() {
  document.getElementById("homeNRTBtn")?.addEventListener("click", () => {
    switchTab("cravingTab");
    const tools = document.getElementById("supportTools");
    if (tools) {
      tools.open = true;
      window.requestAnimationFrame(() => {
        tools.scrollIntoView?.({ block: "start", behavior: "auto" });
        const heading = tools.querySelector?.("h2");
        heading?.setAttribute("tabindex", "-1");
        heading?.focus({ preventScroll: true });
      });
    }
  });
  document.getElementById("homeSmokingBtn")?.addEventListener("click", openSlipSheet);
  if (el.protectRunBtn) {
    el.protectRunBtn.addEventListener("click", () => {
      switchTab("cravingTab");
      startRescue();
    });
  }
  if (el.viewRewardsBtn) {
    el.viewRewardsBtn.addEventListener("click", () => {
      switchTab("milestonesTab");
    });
  }
}

function getHeroMoodText() {
  if (isPlanningMode()) {
    return "Preparation beats willpower. Build the runway now.";
  }

  const hours = getElapsedHours();
  if (hours < 24) return "Take the first day one hour at a time. Every step counts.";
  if (hours < 72) return "Take the next urge one moment at a time. Support is here whenever you need it.";
  if (hours < 168) return "Keep the support that works for you close. Each smoke-free moment counts.";
  return "Notice what is helping, and keep taking it one day at a time.";
}

function getProtectionStatus() {
  const next = getNextMilestone();
  const questCount = getQuestCompletedCount();
  const dailyActions = getDailyActionRecord();
  const hasSupportToday = (state.nrtLogs || []).some((log) => getLogDayKey(log) === getTodayKey());
  const hasTriggerPlan = Boolean(state.selectedTrigger);
  let points = 1;

  if (questCount >= 1) points += 1;
  if (questCount >= 3) points += 1;
  if (dailyActions.rescuesCompleted > 0 || dailyActions.resistedLogs > 0) points += 1;
  if (hasSupportToday || hasTriggerPlan) points += 1;

  const total = 5;
  const clamped = Math.max(0, Math.min(total, points));

  if (isPlanningMode()) {
    const title = clamped >= 3
      ? "Quit day is getting easier because you are preparing it on purpose."
      : "The easiest quit is the one you set up before the cravings arrive.";
    const copy = next
      ? `Your next prep reward is ${next.title}. Each small setup step removes friction from quit day.`
      : "Keep setting up cues, support, and replacement rituals until quit day feels obvious.";
    return {
      points: clamped,
      total,
      pill: `Prep ${clamped}/${total}`,
      title,
      copy,
      lossText: "Preparation is protective. The less you leave to willpower, the less the urge can bargain with."
    };
  }

  const tone = clamped <= 2 ? "Building" : clamped === 3 ? "Steady" : clamped === 4 ? "Supported" : "Strong";
  let title = "The next urge is not worth the progress you already own.";
  let copy = "You start each day with momentum. Build protection by using rescue early, finishing small quests, and keeping your support tools close.";
  if (clamped <= 2) {
    title = "Take your next small step. Every smoke-free moment counts.";
    copy = "Try a rescue, a small daily quest or your planned support. Choose what helps you right now.";
  } else if (clamped === 3) {
    title = "You have momentum now. The smart move is to keep it expensive to lose.";
    copy = "You are not chasing perfection. You are making the next cigarette feel smaller than what you would give up.";
  } else if (clamped >= 4) {
    title = "Today already has real protection around it. Keep the urge temporary.";
    copy = "The strongest quit days are not the easiest ones. They are the ones where you protect what you built before the craving can negotiate.";
  }

  const rewardText = next ? `${next.title} ${milestoneEtaLabel(next)}` : "another major reward";
  return {
    points: clamped,
    total,
    pill: `${tone} ${clamped}/${total}`,
    title,
    copy,
    lossText: `Take today one step at a time. ${rewardText} is your next reward, and support is here whenever you need it.`
  };
}

function renderProtectState() {
  if (!el.protectPill || !el.protectTitle || !el.protectCopy || !el.guardMeter || !el.protectLossText) return;

  const status = getProtectionStatus();
  el.protectPill.textContent = status.pill;
  el.protectTitle.textContent = status.title;
  el.protectCopy.textContent = status.copy;
  el.protectLossText.textContent = status.lossText;
  el.guardMeter.innerHTML = "";

  for (let i = 0; i < status.total; i += 1) {
    const dot = document.createElement("span");
    dot.className = `guard-dot${i < status.points ? " active" : ""}`;
    el.guardMeter.appendChild(dot);
  }
}

function renderTriggerCoach() {
  if (!el.triggerCoachPill || !el.triggerCoachTitle || !el.triggerCoachCopy || !el.triggerCoachSteps) return;

  const selected = state.selectedTrigger && TRIGGER_COACH_MAP[state.selectedTrigger]
    ? TRIGGER_COACH_MAP[state.selectedTrigger]
    : {
        badge: "Ready",
        title: "Protect the next 10 minutes, not forever.",
        copy: "Start the reset first. If naming the trigger would help, open the optional trigger choices afterward.",
        steps: [
          "Start the 90-second rescue before the urge gets louder.",
          "If it helps, name the trigger so your response becomes easier next time.",
          "Use gum, patch, or another planned support tool if that is part of your quit strategy."
        ]
      };

  el.triggerCoachPill.textContent = selected.badge;
  el.triggerCoachTitle.textContent = selected.title;
  el.triggerCoachCopy.textContent = selected.copy;
  el.triggerCoachSteps.innerHTML = "";
  selected.steps.forEach((step, idx) => {
    const item = document.createElement("div");
    item.className = "coach-step";
    item.innerHTML = `<span class="coach-step-num">${idx + 1}</span><p>${step}</p>`;
    el.triggerCoachSteps.appendChild(item);
  });
}

function renderAll() {
  renderSmokingHistory();
  renderWelcomeGate();
  if (!hasConfiguredProfile()) return;

  updateDailyNicotineHistory();
  const quitMs = getQuitDateMs();
  const nowMs = getNow();
  const elapsedMs = getElapsedMs();
  const totalXP = getTotalXP();
  const levelData = getLevelData(totalXP);

  el.levelValue.textContent = String(levelData.level);
  if (el.lastSmokeTimer) {
    el.lastSmokeTimer.textContent = Number.isFinite(getSmokeFreeStartMs())
      ? formatDuration(getSmokeFreeElapsedMs())
      : "Add your last cigarette in My quit";
  }
  el.levelRing.style.setProperty("--progress", String(levelData.progress));
  if (quitMs > nowMs) {
    el.timeClean.textContent = `T-${formatDuration(quitMs - nowMs)}`;
  } else {
    el.timeClean.textContent = formatDuration(elapsedMs);
  }
  el.xpText.textContent = `${totalXP} XP • ${levelData.xpToNext} to next`;
  el.trustScore.textContent = `Support ${getTrustScore()}`;
  if (el.heroMood) el.heroMood.textContent = getHeroMoodText();

  el.moneySaved.textContent = formatMoney(getMoneySaved());
  el.nrtSpent.textContent = formatMoney(getNRTSpent());
  if (el.netSavings) el.netSavings.textContent = formatMoney(getMoneySaved() - getNRTSpent());
  const hasTodayData = hasNicotineLogForDay() || getSmokingNicotineMgForDay() > 0;
  if (el.nicotineToday) el.nicotineToday.textContent = hasTodayData ? `~${getCurrentNicotineEquivalentMg().toFixed(1)} mg` : "Not added";
  const reduction = getNicotineReductionPct();
  el.nicotineReduction.textContent = reduction == null ? "No use added today" : `~${Math.round(reduction)}%`;
  if (el.nrtQuickSummary) {
    const dayTotals = getNRTLogTotalsForDay();
    const smokingMg = getSmokingNicotineMgForDay();
    const totalEquivalent = getCurrentNicotineEquivalentMg();
    el.nrtQuickSummary.textContent = hasTodayData
      ? `Today: ~${totalEquivalent.toFixed(1)} mg estimated • ${dayTotals.nicotine.toFixed(1)} mg from nicotine replacement • ${smokingMg.toFixed(1)} mg from smoking you added.`
      : "No nicotine use added today.";
  }
  if (el.nrtConfigNote) {
    const effective = getCurrentNicotineEquivalentMg();
    const baseline = getBaselineNicotineMg();
    const selectedType = String(el.nrtHistoryTypeSelect?.value || "");
    let configText = "";

    if (selectedType.startsWith("custom:")) {
      const profile = getCustomPatchProfileById(selectedType.slice("custom:".length));
      if (profile) {
        configText = `${getCustomPatchLabel(profile)}: ${profile.mgPerUnit} mg/patch.`;
      }
    }

    if (!configText) {
      const product = NRT_PRODUCTS.includes(selectedType)
        ? selectedType
        : (NRT_PRODUCTS.includes(state.nrtSelectedProduct) ? state.nrtSelectedProduct : "gum");
      const cfg = getNRTConfig(product);
      configText = `${getNRTProductLabel(product)} config: ${cfg.mgPerUnit} mg/unit.`;
    }

    const hasNRT = hasNicotineLogForDay();
    const smokingMg = getSmokingNicotineMgForDay();
    el.nrtConfigNote.textContent = hasNRT
      ? `Nicotine replacement label delivery so far: ${getCurrentNicotineMg().toFixed(1)} mg. Combined daily estimate, including smoking you added: ~${effective.toFixed(1)} mg (not a blood-level measurement). Smoking baseline estimate: ${baseline.toFixed(1)} mg/day. ${configText}`
      : smokingMg > 0
        ? `Estimate from smoking you added: ${smokingMg.toFixed(1)} mg. No nicotine replacement has been added today, so the combined total may be incomplete. ${configText}`
        : "Nothing has been added today, so nicotine exposure is unknown, not zero. Add any patches, other nicotine replacement or smoking to see an estimate.";
  }
  el.cigsAvoided.textContent = Math.floor(getCigsAvoided()).toLocaleString();
  el.cravingsResisted.textContent = state.cravingsResisted.toLocaleString();
  el.shieldCount.textContent = `${state.streakShields} (+${state.shieldFragments}/3)`;

  renderProtectState();
  renderTriggerCoach();
  renderNextUnlock();
  renderQuests();
  renderMilestones();
  renderQuickPatchActions();
  renderActivePatchList();
  renderCustomPatchList();
  renderNRTLogList();
  renderNicotineTrendChart();
  renderStorageHealth();

  // Timer refreshes only derive the display. Persist at the action that changes progress,
  // otherwise a sleeping or stale tab can overwrite a newer save from another tab.
}

function renderNextUnlock() {
  const next = getNextMilestone();
  if (!next) {
    el.nextUnlockEta.textContent = "Legend";
    el.nextUnlockTitle.textContent = "All seeded milestones unlocked";
    el.nextUnlockDesc.textContent = "Keep stacking resilience and personal goals.";
    return;
  }

  el.nextUnlockEta.textContent = milestoneEtaLabel(next);
  el.nextUnlockTitle.textContent = next.title;
  el.nextUnlockDesc.textContent = next.desc;
}

function renderQuests() {
  const day = getTodayKey();
  const record = state.dailyRecords[day];
  const quests = getTodayQuests();

  el.questList.innerHTML = "";

  quests.forEach((quest) => {
    const done = Boolean(record?.completed?.[quest.id]);
    const li = document.createElement("li");
    li.className = `quest-item${done ? " done" : ""}`;

    li.innerHTML = `
      <div>
        <p class="quest-title">${quest.title}</p>
        <p class="quest-sub">${quest.subtitle} • +${quest.xp} XP</p>
      </div>
      <button class="${done ? "secondary-btn" : "primary-btn"}" data-quest-id="${quest.id}" ${done ? "disabled" : ""}>
        ${done ? "Done" : "Complete"}
      </button>
    `;

    el.questList.appendChild(li);
  });

  el.questCount.textContent = `${getQuestCompletedCount()}/3`;
}

function renderMilestones() {
  const all = getAllMilestones();
  const signature = JSON.stringify([showAllMilestones, activeFilter, all.map((m) => [m.id, isMilestoneUnlocked(m), isMilestoneClaimed(m.id), isMilestoneSkipped(m.id)])]);
  if (signature === lastMilestoneSignature) return;
  lastMilestoneSignature = signature;
  const completedWasOpen = Boolean(el.milestoneList.querySelector?.("details[open]"));
  let filtered = all.filter((m) => !showAllMilestones || activeFilter === "all" || m.type === activeFilter);

  filtered.sort((a, b) => getMilestoneSortValue(a) - getMilestoneSortValue(b));

  el.milestoneList.innerHTML = "";
  const sections = new Map();
  const toggle = document.getElementById("showAllMilestones");
  if (toggle) {
    toggle.textContent = showAllMilestones ? "Show my progress" : "View all milestones";
    toggle.setAttribute("aria-expanded", String(showAllMilestones));
  }
  const filters = document.getElementById("milestoneFilters");
  if (filters) filters.hidden = !showAllMilestones;
  if (!showAllMilestones) {
    const ready = filtered.filter((m) => isMilestoneUnlocked(m) && !isMilestoneClaimed(m.id) && !isMilestoneSkipped(m.id));
    const next = filtered.filter((m) => !isMilestoneUnlocked(m)).slice(0, 3);
    const completed = filtered.filter((m) => isMilestoneClaimed(m.id));
    filtered = [...ready, ...next, ...completed];
    for (const [title, entries] of [["Ready now", ready], ["Next three", next], ["Completed", completed]]) {
      const group = document.createElement(title === "Completed" ? "details" : "section");
      if (title === "Completed") group.open = completedWasOpen;
      group.className = "milestone-group";
      const heading = document.createElement(title === "Completed" ? "summary" : "h3");
      heading.textContent = `${title} (${entries.length})`;
      group.appendChild(heading);
      if (!entries.length) {
        const note = document.createElement("p");
        note.className = "subtle";
        note.textContent = title === "Ready now" ? "Your next achievements will appear here when ready." : "Your progress will appear here.";
        group.appendChild(note);
      }
      el.milestoneList.appendChild(group);
      entries.forEach((m) => sections.set(m.id, group));
    }
  }

  if (showAllMilestones && !filtered.length) {
    const empty = document.createElement("section");
    empty.className = "milestone-empty";
    const note = document.createElement("p");
    note.className = "subtle";
    note.textContent = activeFilter === "nicotine"
      ? "No nicotine milestones are available for your current plan. You can still track daily nicotine in your patch tools."
      : "No milestones match this category for your current plan.";
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "secondary-btn";
    reset.textContent = "Show all milestones";
    reset.addEventListener("click", () => {
      activeFilter = "all";
      document.querySelectorAll(".filter").forEach((button) => {
        const selected = button.dataset.filter === "all";
        button.classList.toggle("active", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      renderMilestones();
    });
    empty.appendChild(note);
    empty.appendChild(reset);
    el.milestoneList.appendChild(empty);
  }

  filtered.forEach((m) => {
    const unlocked = isMilestoneUnlocked(m);
    const claimed = isMilestoneClaimed(m.id);
    const skipped = isMilestoneSkipped(m.id);
    const card = document.createElement("article");
    card.className = `mile${claimed ? " unlocked" : unlocked ? " unlocked" : ""}`;

    const meta = [];
    if (typeof m.hoursUntilQuitMax === "number") meta.push(`T-${formatShortHoursWindow(m.hoursUntilQuitMax)}`);
    if (typeof m.hours === "number") {
      if (m.hours < 1) meta.push(`${Math.round(m.hours * 60)}m`);
      else if (m.hours < 24) meta.push(`${Math.round(m.hours)}h`);
      else meta.push(`${Math.round(m.hours / 24)}d`);
    }
    if (typeof m.reductionPct === "number") meta.push(`${m.reductionPct}% target`);
    if (typeof m.targetNicotineMg === "number") meta.push(`<= ${m.targetNicotineMg.toFixed(1)} mg/day`);
    if (typeof m.amount === "number") meta.push(formatMoney(m.amount));
    if (typeof m.count === "number") meta.push(`${m.count} wins`);
    if (typeof m.evidence === "string" && m.evidence) meta.push(`evidence: ${m.evidence}`);

    card.innerHTML = `
      <div class="mile-head">
        <p class="mile-title">${m.title}</p>
        <span class="pill">${
          claimed
            ? "Unlocked"
            : unlocked
              ? skipped ? "Skipped" : "Ready"
              : milestoneEtaLabel(m)
        }</span>
      </div>
      <p class="mile-meta">${m.type.toUpperCase()} • ${meta.join(" • ")} • +${m.xp} XP</p>
      <p class="mile-desc">${m.desc}</p>
      ${
        unlocked && !claimed
          ? `<button class="primary-btn" data-unlock-id="${m.id}" style="margin-top:8px;">Unlock</button>`
          : ""
      }
    `;

    (sections.get(m.id) || el.milestoneList).appendChild(card);
  });
}
