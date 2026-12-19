const STORAGE_KEY = "gofish_v3_state";

const DEFAULT_SETTINGS = {
  locationId: "kawana",
  speciesId: "all",
  pinned: ["wellington", "peel", "kawana", "noosamain"],
  boatIdx: 2, // 4.5m
  risk: 3,
  sheltered: false,
  surf: false,
  cruising: false,
  lightRainOk: false
};

let state = loadState();
let currentForecast = null;
const apiCache = new Map();

const els = {
  dashboardView: document.getElementById("dashboardView"),
  windyView: document.getElementById("windyView"),
  topSpotsView: document.getElementById("topSpotsView"),
  locationSelect: document.getElementById("locationSelect"),
  speciesSelect: document.getElementById("speciesSelect"),
  speciesBriefing: document.getElementById("speciesBriefing"),
  pinBtn: document.getElementById("pinLocationBtn"),
  topSpotsBtn: document.getElementById("topSpotsBtn"),
  profileBar: document.getElementById("profileBar"),
  gaugeNote: document.getElementById("gaugeNote"),
  cardsGrid: document.getElementById("cardsGrid"),
  loadStatus: document.getElementById("loadStatus"),
  windyLinkRow: document.getElementById("windyLinkRow"),
  chartLinkRow: document.getElementById("chartLinkRow"),
  windyBackBtn: document.getElementById("windyBackBtn"),
  windyViewTitle: document.getElementById("windyViewTitle"),
  windyFrame: document.getElementById("windyFrame"),
  topSpotsBackBtn: document.getElementById("topSpotsBackBtn"),
  topSpotsRefreshBtn: document.getElementById("topSpotsRefreshBtn"),
  topSpotsTitle: document.getElementById("topSpotsTitle"),
  topSpotsList: document.getElementById("topSpotsList"),
  topSpotsStatus: document.getElementById("topSpotsStatus"),
  rainPrefToggle: document.getElementById("rainPrefToggle"),
  shelteredToggle: document.getElementById("shelteredToggle"),
  cruisingToggle: document.getElementById("cruisingToggle"),
  surfToggle: document.getElementById("surfToggle"),
  riskSlider: document.getElementById("riskSlider"),
  riskValue: document.getElementById("riskValue"),
  boatSlider: document.getElementById("boatSlider"),
  boatValue: document.getElementById("boatValue"),
  resetSettingsBtn: document.getElementById("resetSettingsBtn"),
  limitsTableBody: document.getElementById("limitsTableBody")
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...DEFAULT_SETTINGS, ...(saved || {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getLocation(id = state.locationId) {
  return LOCATIONS.find(l =>