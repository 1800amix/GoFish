const STORAGE_KEY = "gofish_v5_state";
const FORECAST_CACHE_PREFIX = "gofish_fc_";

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
let seaMap = null;
let seaMapMarker = null;

const els = {
  dashboardView: document.getElementById("dashboardView"),
  windyView: document.getElementById("windyView"),
  chartView: document.getElementById("chartView"),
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
  chartBackBtn: document.getElementById("chartBackBtn"),
  chartViewTitle: document.getElementById("chartViewTitle"),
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
  return LOCATIONS.find(l => l.id === id) || LOCATIONS[0];
}

function getSpecies(id = state.speciesId) {
  return TARGET_SPECIES.find(s => s.id === id) || TARGET_SPECIES[0];
}

// --- INITIALISATION ---
function init() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  populateLocations();
  populateSpecies();
  renderProfiles();
  renderLimitsTable();
  syncSettingsUI();
  wireEvents();
  loadLocationForecast();
}

function populateLocations() {
  const select = els.locationSelect;
  select.innerHTML = "";

  const pinnedLocs = state.pinned.map(id => LOCATIONS.find(l => l.id === id)).filter(Boolean);
  if (pinnedLocs.length) {
    const og = document.createElement("optgroup");
    og.label = "★ Pinned Favourites";
    pinnedLocs.forEach(loc => {
      const opt = document.createElement("option");
      opt.value = loc.id;
      opt.textContent = loc.name;
      og.appendChild(opt);
    });
    select.appendChild(og);
  }

  const groups = [...new Set(LOCATIONS.map(l => l.group))];
  groups.forEach(groupName => {
    const og = document.createElement("optgroup");
    og.label = groupName;
    LOCATIONS.filter(l => l.group === groupName).forEach(loc => {
      const opt = document.createElement("option");
      opt.value = loc.id;
      opt.textContent = loc.name;
      og.appendChild(opt);
    });
    select.appendChild(og);
  });

  select.value = state.locationId;
  updatePinButton();
}

function populateSpecies() {
  els.speciesSelect.innerHTML = TARGET_SPECIES.map(sp =>
    `<option value="${sp.id}">${sp.icon} Target: ${sp.name}</option>`
  ).join("");
  els.speciesSelect.value = state.speciesId;
}

function updatePinButton() {
  const isPinned = state.pinned.includes(state.locationId);
  els.pinBtn.textContent = isPinned ? "★" : "☆";
  els.pinBtn.classList.toggle("pinned", isPinned);
}

function renderProfiles() {
  els.profileBar.innerHTML = "";
  PROFILES.forEach(p => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "profile-chip";
    btn.textContent = p.label;
    const isActive =
      state.boatIdx === p.settings.boatIdx &&
      state.sheltered === p.settings.sheltered &&
      state.surf === p.settings.surf &&
      state.cruising === p.settings.cruising;
    btn.classList.toggle("active", isActive);
    btn.addEventListener("click", () => {
      Object.assign(state, p.settings);
      saveState();
      syncSettingsUI();
      renderProfiles();
      if (currentForecast) renderDashboard(currentForecast);
    });
    els.profileBar.appendChild(btn);
  });
}

function renderLimitsTable() {
  els.limitsTableBody.innerHTML = QLD_LIMITS.map(row => `
    <tr>
      <td><strong>${row.species}</strong></td>
      <td class="num">${row.min}</td>
      <td class="num">${row.limit}${row.note ? `<span class="variant">${row.note}</span>` : ""}</td>
    </tr>
  `).join("");
}

function syncSettingsUI() {
  els.rainPrefToggle.checked = state.lightRainOk;
  els.shelteredToggle.checked = state.sheltered;
  els.cruisingToggle.checked = state.cruising;
  els.surfToggle.checked = state.surf;
  els.riskSlider.value = state.risk;
  els.riskValue.textContent = `${state.risk} / 5`;
  els.boatSlider.value = state.boatIdx;
  els.boatValue.textContent = BOAT_LENGTHS[state.boatIdx].label;
}

function wireEvents() {
  els.locationSelect.addEventListener("change", () => {
    state.locationId = els.locationSelect.value;
    saveState();
    updatePinButton();
    loadLocationForecast();
  });

  els.speciesSelect.addEventListener("change", () => {
    state.speciesId = els.speciesSelect.value;
    saveState();
    renderSpeciesBriefing();
    if (currentForecast) renderDashboard(currentForecast);
  });

  els.pinBtn.addEventListener("click", () => {
    const idx = state.pinned.indexOf(state.locationId);
    if (idx >= 0) state.pinned.splice(idx, 1);
    else state.pinned.unshift(state.locationId);
    saveState();
    populateLocations();
  });

  const onSettingChange = () => {
    state.lightRainOk = els.rainPrefToggle.checked;
    state.sheltered = els.shelteredToggle.checked;
    state.cruising = els.cruisingToggle.checked;
    state.surf = els.surfToggle.checked;
    if (state.surf) state.boatIdx = 0;
    state.risk = Number(els.riskSlider.value);
    state.boatIdx = Number(els.boatSlider.value);
    if (state.boatIdx > 0 && state.surf) state.surf = false;
    saveState();
    syncSettingsUI();
    renderProfiles();
    if (currentForecast) renderDashboard(currentForecast);
  };

  [els.rainPrefToggle, els.shelteredToggle, els.cruisingToggle, els.surfToggle].forEach(el =>
    el.addEventListener("change", onSettingChange)
  );
  els.riskSlider.addEventListener("input", onSettingChange);
  els.boatSlider.addEventListener("input", () => {
    state.boatIdx = Number(els.boatSlider.value);
    state.surf = state.boatIdx === 0;
    saveState();
    syncSettingsUI();
    renderProfiles();
    if (currentForecast) renderDashboard(currentForecast);
  });

  els.resetSettingsBtn.addEventListener("click", () => {
    Object.assign(state, {
      boatIdx: 2, risk: 3, sheltered: false, surf: false, cruising: false, lightRainOk: false
    });
    saveState();
    syncSettingsUI();
    renderProfiles();
    if (currentForecast) renderDashboard(currentForecast);
  });

  els.windyLinkRow.addEventListener("click", openWindyView);
  els.windyBackBtn.addEventListener("click", () => showView("dashboard"));

  els.chartLinkRow.addEventListener("click", openChartView);
  els.chartBackBtn.addEventListener("click", () => showView("dashboard"));

  els.topSpotsBtn.addEventListener("click", () => {
    showView("topSpots");
    scanTopSpots(false);
  });
  els.topSpotsBackBtn.addEventListener("click", () => showView("dashboard"));
  els.topSpotsRefreshBtn.addEventListener("click", () => scanTopSpots(true));
}

function showView(name) {
  els.dashboardView.hidden = name !== "dashboard";
  els.windyView.hidden = name !== "windy";
  els.chartView.hidden = name !== "chart";
  els.topSpotsView.hidden = name !== "topSpots";
  window.scrollTo({ top: 0, behavior: "instant" });
}

function openWindyView() {
  const loc = getLocation();
  els.windyViewTitle.textContent = `Live Wind Map — ${loc.name}`;
  els.windyFrame.src =
    `https://embed.windy.com/embed2.html?lat=${loc.lat}&lon=${loc.lon}&detailLat=${loc.lat}&detailLon=${loc.lon}` +
    `&zoom=11&level=surface&overlay=wind&product=ecmwf&menu=&message=true&marker=true&calendar=now&pressure=true` +
    `&type=map&location=coordinates&detail=true&metricWind=kt&metricTemp=%C2%B0C`;
  showView("windy");
}

function openChartView() {
  const loc = getLocation();
  els.chartViewTitle.textContent = `Marine Chart (OpenSeaMap) — ${loc.name}`;
  showView("chart");

  if (typeof L === "undefined") return;

  if (!seaMap) {
    seaMap = L.map("seaMap").setView([loc.lat, loc.lon], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(seaMap);
    L.tileLayer("https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenSeaMap contributors"
    }).addTo(seaMap);
  } else {
    seaMap.setView([loc.lat, loc.lon], 13);
  }

  if (seaMapMarker) seaMap.removeLayer(seaMapMarker);
  seaMapMarker = L.marker([loc.lat, loc.lon])
    .addTo(seaMap)
    .bindPopup(`<strong>${loc.name}</strong><br>${loc.note}`)
    .openPopup();

  setTimeout(() => seaMap.invalidateSize(), 80);
}

// --- BEACH ASPECT AWARENESS ---
function evaluateAspect(windDeg, loc) {
  if (loc.aspect == null) {
    return { kind: "open", label: "Open / 360°", bonus: 0, note: "Open water — seek island or point lee." };
  }
  const diff = Math.abs(((windDeg - loc.aspect + 540) % 360) - 180);
  const shoreDir = degToCompass(loc.aspect);
  if (diff >= 125) {
    return {
      kind: "offshore",
      label: "Offshore / Sheltered",
      bonus: 4,
      note: `Offshore for this ${shoreDir}-facing beach — cleaner, flatter water.`
    };
  }
  if (diff <= 55) {
    return {
      kind: "onshore",
      label: "Onshore / Exposed",
      bonus: -3,
      note: `Onshore onto this ${shoreDir}-facing beach — builds chop & stirred water.`
    };
  }
  return {
    kind: "cross",
    label: "Cross-shore",
    bonus: 0,
    note: `Cross-shore across this ${shoreDir}-facing beach.`
  };
}

// --- LOCAL SOLUNAR CALCULATOR (ZERO API) ---
function computeSolunar(dateStr, sunriseHour, sunsetHour) {
  const dateObj = new Date(dateStr + "T12:00:00+10:00");
  const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const synodicMonth = 29.53058867;
  const daysSince = (dateObj.getTime() - knownNewMoonMs) / 86400000;
  const lunarAge = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const phaseFrac = lunarAge / synodicMonth;

  const phases = [
    { icon: "🌑", name: "New Moon" },
    { icon: "🌒", name: "Waxing Crescent" },
    { icon: "🌓", name: "First Quarter" },
    { icon: "🌔", name: "Waxing Gibbous" },
    { icon: "🌕", name: "Full Moon" },
    { icon: "🌖", name: "Waning Gibbous" },
    { icon: "🌗", name: "Last Quarter" },
    { icon: "🌘", name: "Waning Crescent" }
  ];
  const phase = phases[Math.floor(((phaseFrac * 8) + 0.5) % 8)];

  const major1 = (12 + lunarAge * (24 / synodicMonth)) % 24;
  const major2 = (major1 + 12.42) % 24;
  const minor1 = (major1 + 6.21) % 24;
  const minor2 = (major1 + 18.63) % 24;

  const makeWin = (type, centerHour, halfDur) => {
    const start = (centerHour - halfDur + 24) % 24;
    const end = (centerHour + halfDur) % 24;
    const nearDawn = Math.abs(centerHour - sunriseHour) <= 1.25;
    const nearDusk = Math.abs(centerHour - sunsetHour) <= 1.25;
    const star = nearDawn || nearDusk;
    return {
      type,
      startHour: start,
      range: `${formatDecimalHour(start)} – ${formatDecimalHour(end)}`,
      star,
      note: nearDawn ? "⭐ near dawn" : nearDusk ? "⭐ near dusk" : ""
    };
  };

  const windows = [
    makeWin("Major", major1, 1.0),
    makeWin("Major", major2, 1.0),
    makeWin("Minor", minor1, 0.5),
    makeWin("Minor", minor2, 0.5)
  ].sort((a, b) => a.startHour - b.startHour);

  return { phase, windows };
}

function formatDecimalHour(dec) {
  const totalMins = Math.round(((dec % 24) + 24) % 24 * 60);
  const h24 = Math.floor(totalMins / 60) % 24;
  const mins = totalMins % 60;
  const ampm = h24 >= 12 ? "pm" : "am";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, "0")}${ampm}`;
}

// --- TARGET SPECIES ENGINE ---
function isClosedSeason(species, dateObj) {
  if (!species.closedSeason) return false;
  const { startMonth, startDay, endMonth, endDay } = species.closedSeason;
  const m = dateObj.getMonth() + 1;
  const d = dateObj.getDate();
  const afterStart = m > startMonth || (m === startMonth && d >= startDay);
  const beforeEnd = m < endMonth || (m === endMonth && d <= endDay);
  return afterStart && beforeEnd;
}

function evaluateSpeciesForDay(species, day, loc) {
  if (!species || species.id === "all") return null;

  const dateObj = new Date(day.dateStr + "T00:00:00");
  const month = dateObj.getMonth() + 1;

  if (isClosedSeason(species, dateObj)) {
    return { tier: "CLOSED", tagClass: "closed", windowText: species.closedSeason.note, fitScore: 0 };
  }

  const habitatOk = species.habitats.includes(loc.type);
  const inSeason = species.peakMonths.includes(month);
  const aspectEval = evaluateAspect(day.dawnDir, loc);

  let fit = 0;
  if (habitatOk) fit += 40;
  fit += inSeason ? 25 : 10;

  if (species.windClarity === "clean") fit += aspectEval.kind === "offshore" || day.dawnWind <= 10 ? 15 : 6;
  else if (species.windClarity === "chop") fit += day.dawnWind >= 6 && day.dawnWind <= 18 ? 15 : 8;
  else fit += 12;

  let windowText = `Dawn (${day.sunrise}) & Dusk (${day.sunset})`;
  const highs = day.tides.events.filter(e => e.type === "H" && e.hour >= 5 && e.hour <= 20);
  const lows = day.tides.events.filter(e => e.type === "L" && e.hour >= 5 && e.hour <= 20);

  if (species.tidePref === "runin" && highs.length) {
    const h = highs[0].hour;
    windowText = `Run-in: ${formatHour(Math.max(4, h - 3))}–${formatHour(h)}`;
    fit += 20;
  } else if (species.tidePref === "runout" && lows.length) {
    const l = lows[0].hour;
    windowText = `Run-out: ${formatHour(Math.max(4, l - 3))}–${formatHour(l)}`;
    fit += 20;
  } else if (species.tidePref === "highSlack" && highs.length) {
    const h = highs[0].hour;
    windowText = `High slack: ${formatHour(Math.max(4, h - 1))}–${formatHour(Math.min(22, h + 1))}`;
    fit += 20;
  } else if (species.tidePref === "dawnDusk") {
    fit += 18;
  } else {
    fit += 12;
  }

  if (!habitatOk) {
    return {
      tier: "HABITAT MISMATCH",
      tagClass: "warn",
      windowText: `Prefers ${species.habitats.join(" / ")} spots (this is a ${loc.type} spot).`,
      fitScore: 20
    };
  }

  const tier = fit >= 82 ? "PRIME" : fit >= 65 ? "GOOD" : "FAIR";
  const tagClass = fit >= 82 ? "prime" : fit >= 65 ? "good" : "warn";
  return { tier, tagClass, windowText, fitScore: fit };
}

function renderSpeciesBriefing() {
  const sp = getSpecies();
  const loc = getLocation();
  if (sp.id === "all") {
    els.speciesBriefing.hidden = true;
    return;
  }

  const today = new Date();
  const closed = isClosedSeason(sp, today);
  const inSeason = sp.peakMonths.includes(today.getMonth() + 1);
  const habitatOk = sp.habitats.includes(loc.type);

  let badgeText = inSeason ? "In Season" : "Shoulder Season";
  let badgeClass = inSeason ? "prime" : "warn";
  if (closed) { badgeText = "Closed Season"; badgeClass = "closed"; }
  else if (!habitatOk) { badgeText = `Not a ${loc.type} target`; badgeClass = "warn"; }

  els.speciesBriefing.hidden = false;
  els.speciesBriefing.innerHTML = `
    <div class="species-briefing-head">
      <span class="species-briefing-title">${sp.icon} ${sp.name} Tactics</span>
      <span class="species-tag ${badgeClass}">${badgeText}</span>
    </div>
    <p><strong>Where:</strong> ${sp.structure}</p>
    <p><strong>Bait / Lures:</strong> ${sp.baitLure}</p>
    <p><strong>QLD Rules:</strong> ${sp.legal}</p>
  `;
}

// --- API FETCHING WITH OFFLINE FALLBACK ---
async function fetchLocationData(loc, forceRefresh = false) {
  const cached = apiCache.get(loc.id);
  if (!forceRefresh && cached && Date.now() - cached.ts < 15 * 60 * 1000) {
    return { days: cached.data, offline: false };
  }

  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}` +
    `&hourly=temperature_2m,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset` +
    `&wind_speed_unit=kn&timezone=Australia%2FBrisbane&forecast_days=7`;

  const marineUrl =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${loc.lat}&longitude=${loc.lon}` +
    `&hourly=wave_height,wave_period,sea_level_height_msl` +
    `&timezone=Australia%2FBrisbane&forecast_days=7`;

  try {
    const [wRes, mRes] = await Promise.all([
      fetch(weatherUrl),
      fetch(marineUrl).catch(() => null)
    ]);

    if (!wRes.ok) throw new Error("Weather API failed");
    const weather = await wRes.json();
    const marine = mRes && mRes.ok ? await mRes.json() : null;

    const parsed = parseDailyData(weather, marine);
    apiCache.set(loc.id, { ts: Date.now(), data: parsed });
    try {
      localStorage.setItem(FORECAST_CACHE_PREFIX + loc.id, JSON.stringify({ ts: Date.now(), data: parsed }));
    } catch {}
    return { days: parsed, offline: false };
  } catch (err) {
    // Offline fallback from localStorage
    try {
      const saved = JSON.parse(localStorage.getItem(FORECAST_CACHE_PREFIX + loc.id));
      if (saved && saved.data) return { days: saved.data, offline: true, ts: saved.ts };
    } catch {}
    throw err;
  }
}

function parseDailyData(weather, marine) {
  const days = [];
  const d = weather.daily;
  const h = weather.hourly;
  const mh = marine && marine.hourly ? marine.hourly : null;

  for (let dayIdx = 0; dayIdx < d.time.length; dayIdx++) {
    const start = dayIdx * 24;
    const end = start + 24;

    const winds = h.wind_speed_10m.slice(start, end);
    const gusts = h.wind_gusts_10m.slice(start, end);
    const dirs = h.wind_direction_10m.slice(start, end);
    const rains = h.precipitation.slice(start, end);
    const pressures = h.pressure_msl.slice(start, end);
    const codes = h.weather_code.slice(start, end);

    const waves = mh && mh.wave_height ? mh.wave_height.slice(start, end) : [];
    const periods = mh && mh.wave_period ? mh.wave_period.slice(start, end) : [];
    const seaLevels = mh && mh.sea_level_height_msl ? mh.sea_level_height_msl.slice(start, end) : [];

    const dawnWind = avg(winds.slice(5, 9));
    const pmWind = avg(winds.slice(15, 19));
    const dawnDir = dirs[6] ?? 0;
    const maxGust = Math.max(...gusts.slice(5, 19).filter(v => v != null), 0);
    const dawnDuskRain = sum(rains.slice(5, 9)) + sum(rains.slice(15, 19));
    const totalRain = sum(rains.slice(5, 20));
    const pressureDelta = (pressures[16] ?? 1013) - (pressures[6] ?? 1013);
    const hasStorm = codes.slice(5, 21).some(c => c >= 95);

    const validWaves = waves.slice(5, 19).filter(v => v != null);
    const maxWave = validWaves.length ? Math.max(...validWaves) : null;
    const validPeriods = periods.slice(5, 19).filter(v => v != null);
    const avgPeriod = validPeriods.length ? avg(validPeriods) : null;

    const sunriseHour = new Date(d.sunrise[dayIdx]).getHours();
    const sunsetHour = new Date(d.sunset[dayIdx]).getHours();

    days.push({
      dateStr: d.time[dayIdx],
      minTemp: Math.round(d.temperature_2m_min[dayIdx]),
      maxTemp: Math.round(d.temperature_2m_max[dayIdx]),
      sunrise: formatClock(d.sunrise[dayIdx]),
      sunset: formatClock(d.sunset[dayIdx]),
      sunriseHour,
      sunsetHour,
      dawnWind,
      pmWind,
      dawnDir,
      maxGust,
      gustsDaytime: gusts.slice(5, 19),
      dawnDuskRain,
      totalRain,
      pressureDelta,
      hasStorm,
      maxWave,
      avgPeriod,
      tides: extractTides(seaLevels),
      solunar: computeSolunar(d.time[dayIdx], sunriseHour, sunsetHour)
    });
  }
  return days;
}

function extractTides(levels) {
  const valid = levels.filter(v => v != null);
  if (valid.length < 12) return { events: [], range: null };

  const events = [];
  for (let i = 1; i < levels.length - 1; i++) {
    const prev = levels[i - 1], curr = levels[i], next = levels[i + 1];
    if (prev == null || curr == null || next == null) continue;
    if (curr >= prev && curr > next) events.push({ type: "H", hour: i, val: curr });
    else if (curr <= prev && curr < next) events.push({ type: "L", hour: i, val: curr });
  }
  return { events, range: Math.max(...valid) - Math.min(...valid) };
}

// --- SCORING ENGINE ---
function scoreDay(day, loc) {
  const riskFactor = 1 + (state.risk - 3) * 0.14;
  const boatMetres = BOAT_LENGTHS[state.boatIdx].metres;
  const aspectEval = evaluateAspect(day.dawnDir, loc);

  const checks = [];
  let earned = 0;
  let possible = 0;

  // 1. Wind + Beach Aspect Awareness (30 pts)
  const avgWind = (day.dawnWind + day.pmWind) / 2;
  const idealWind = 8 * riskFactor;
  const maxWind = 20 * riskFactor;
  let windPts = Math.round(clamp((maxWind - avgWind) / (maxWind - idealWind), 0, 1) * 30);

  if (aspectEval.kind === "offshore") windPts = Math.min(30, windPts + aspectEval.bonus);
  else if (aspectEval.kind === "onshore" && avgWind > 10) windPts = Math.max(0, windPts + aspectEval.bonus);

  earned += windPts;
  possible += 30;
  const compass = degToCompass(day.dawnDir);
  checks.push({
    icon: "💨",
    label: "Wind & Aspect",
    pts: `${windPts}/30`,
    text: `Dawn ${Math.round(day.dawnWind)}kt ${compass}, PM ${Math.round(day.pmWind)}kt (${aspectEval.label}). ${aspectEval.note}`
  });

  // 2. Wave & Swell Period (20 pts)
  let chopWarning = false;
  if (!state.sheltered && day.maxWave !== null) {
    let wavePts = 20;
    if (!state.surf && boatMetres > 0) {
      const comfort = boatMetres * 0.15 * riskFactor;
      const limit = boatMetres * 0.30 * riskFactor;
      wavePts = Math.round(clamp((limit - day.maxWave) / (limit - comfort), 0, 1) * 20);
    } else {
      wavePts = Math.round(clamp((2.5 * riskFactor - day.maxWave) / (1.8 * riskFactor), 0, 1) * 20);
    }

    if (day.avgPeriod !== null && day.avgPeriod < 7 && day.maxWave > 0.65) {
      wavePts = Math.max(0, wavePts - 4);
      chopWarning = true;
    }

    earned += wavePts;
    possible += 20;
    const periodTxt = day.avgPeriod ? ` @ ${day.avgPeriod.toFixed(1)}s` : "";
    checks.push({
      icon: "🌊",
      label: "Waves",
      pts: `${wavePts}/20`,
      text: `Up to ${day.maxWave.toFixed(1)}m${periodTxt}.${chopWarning ? " Short-period steep chop." : ""}`
    });
  }

  // 3. Tide (30 pts)
  if (!state.cruising && day.tides.events.length) {
    let minGap = 6;
    day.tides.events.forEach(ev => {
      minGap = Math.min(minGap, Math.abs(ev.hour - day.sunriseHour), Math.abs(ev.hour - day.sunsetHour));
    });
    const timingPts = Math.round(clamp((3.5 - minGap) / 3.5, 0, 1) * 21);
    const rangePts = Math.round(clamp((day.tides.range || 0) / 1.8, 0, 1) * 9);
    const tidePts = timingPts + rangePts;
    earned += tidePts;
    possible += 30;
    checks.push({
      icon: "⚓",
      label: "Tide",
      pts: `${tidePts}/30`,
      text: `Range ~${day.tides.range.toFixed(1)}m; closest turn ${minGap.toFixed(0)}h from dawn/dusk.`
    });
  }

  // 4. Barometric Pressure (10 pts)
  if (!state.cruising) {
    let pPts = 7;
    let pDesc = "Stable pressure.";
    if (day.pressureDelta <= -4) { pPts = 3; pDesc = "Sharp frontal drop (can shut down bite)."; }
    else if (day.pressureDelta <= -1) { pPts = 10; pDesc = "Falling pre-frontal (prime bite trigger)."; }
    else if (day.pressureDelta >= 2) { pPts = 5; pDesc = "Rising post-frontal pressure."; }
    earned += pPts;
    possible += 10;
    checks.push({ icon: "📉", label: "Pressure", pts: `${pPts}/10`, text: pDesc });
  }

  // 5. Rain (10 pts)
  const useLightRainBonus = state.lightRainOk && !state.cruising;
  let rainPts = 10;
  if (day.dawnDuskRain > 6 * riskFactor) rainPts = 2;
  else if (day.dawnDuskRain > 1.5 * riskFactor) rainPts = useLightRainBonus ? 8 : 5;
  else if (day.dawnDuskRain > 0.2) rainPts = useLightRainBonus ? 10 : 8;
  earned += rainPts;
  possible += 10;
  checks.push({
    icon: "🌧️",
    label: "Rain",
    pts: `${rainPts}/10`,
    text: day.totalRain < 0.3 ? "Dry conditions." : `${day.totalRain.toFixed(1)}mm expected today.`
  });

  let total = possible > 0 ? Math.round((earned / possible) * 100) : 0;
  if (day.hasStorm && total > 65) total = 65;

  const status = total >= 70 ? "GO" : total >= 40 ? "MAYBE" : "NO-GO";

  const gustLimit = Math.round(18 * riskFactor);
  const roughIdx = day.gustsDaytime.findIndex(g => g >= gustLimit);
  let safeUntilText = "Comfortable wind gusts all day.";
  let safeUntilGood = true;
  if (roughIdx === 0) {
    safeUntilText = `Gusty from dawn (≥ ${gustLimit}kt).`;
    safeUntilGood = false;
  } else if (roughIdx > 0) {
    safeUntilText = `Comfortable until ~${formatHour(5 + roughIdx)}, then gusts build.`;
    safeUntilGood = false;
  }

  return { total, status, checks, aspectEval, chopWarning, gustLimit, safeUntilText, safeUntilGood };
}

// --- RENDERING ---
async function loadLocationForecast() {
  const loc = getLocation();
  const aspectTxt = loc.aspect != null ? ` · Faces ${degToCompass(loc.aspect)}` : "";
  els.gaugeNote.textContent = `[${loc.type.toUpperCase()}${aspectTxt}] ${loc.note}`;
  renderSpeciesBriefing();

  els.loadStatus.textContent = `Fetching live conditions for ${loc.name}...`;
  els.cardsGrid.innerHTML = `<div class="skeleton-card"></div><div class="skeleton-card"></div><div class="skeleton-card"></div>`;

  try {
    const result = await fetchLocationData(loc);
    currentForecast = result.days;
    renderDashboard(currentForecast);
    if (result.offline) {
      els.loadStatus.textContent = `Offline mode — showing saved forecast from ${new Date(result.ts).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}`;
    } else {
      els.loadStatus.textContent = `Updated ${new Date().toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}`;
    }
  } catch {
    els.cardsGrid.innerHTML = `<div class="forecast-card NO-GO"><h3>Could not load forecast</h3><p class="muted">Check your internet connection and try again.</p></div>`;
    els.loadStatus.textContent = "";
  }
}

function renderDashboard(days) {
  const loc = getLocation();
  const sp = getSpecies();
  const scored = days.map(day => ({
    day,
    res: scoreDay(day, loc),
    spEval: evaluateSpeciesForDay(sp, day, loc)
  }));
  const bestScore = Math.max(...scored.map(s => s.res.total));

  const weekChipsHTML = scored.map((item, i) => {
    const label = i === 0 ? "Today" : formatDayShort(item.day.dateStr);
    return `
      <button type="button" class="chip ${item.res.status}" data-jump="${i}">
        <span class="d">${label}</span>
        <span class="s">${item.res.total}</span>
      </button>
    `;
  }).join("");

  let html = `
    <div class="forecast-card week-card">
      <div class="chip-grid">${weekChipsHTML}</div>
    </div>
  `;

  scored.forEach(({ day, res, spEval }, idx) => {
    const isBest = res.total === bestScore && res.total >= 70;
    const dayLabel = idx === 0 ? "Today" : formatDayName(day.dateStr);
    const tideStr = day.tides.events.length
      ? "⚓ " + day.tides.events.map(e => `${e.type} ${formatHour(e.hour)}`).join(" · ")
      : "⚓ Tide data unavailable for this spot";

    const speciesHTML = spEval ? `
      <div class="species-card-box">
        <div class="species-card-top">
          <span class="species-card-name">${sp.icon} ${sp.name}</span>
          <span class="species-tag ${spEval.tagClass}">${spEval.tier}</span>
        </div>
        <div class="species-card-window">${spEval.windowText}</div>
      </div>
    ` : "";

    const solunarRows = day.solunar.windows.map(w => `
      <div class="marker-line">
        <strong>${w.type}:</strong> ${w.range} ${w.note ? `<span style="color:#fcd34d;">${w.note}</span>` : ""}
      </div>
    `).join("");

    html += `
      <div class="forecast-card ${res.status} ${idx === 0 ? "today-card" : ""} ${isBest ? "best" : ""}" id="dayCard-${idx}">
        ${isBest ? `<span class="best-badge">BEST DAY</span>` : ""}
        <div class="score-row">
          <div class="score">${res.total}<span class="max">/100</span></div>
          <button type="button" class="status-pill ${res.status}" data-share-idx="${idx}" title="Share this day">
            ${res.status} ↗
          </button>
        </div>

        <h3 class="day-heading">${dayLabel} <span class="heading-temp">${day.minTemp}° / ${day.maxTemp}°</span></h3>
        <div class="meta-line">🌅 ${day.sunrise} · 🌇 ${day.sunset} · ${day.solunar.phase.icon}</div>
        <div class="meta-line">${tideStr}</div>

        ${speciesHTML}
        ${day.hasStorm ? `<div class="flag-banner flag-storm">⚡ Storm risk forecast today</div>` : ""}
        ${res.chopWarning ? `<div class="flag-banner flag-warn">🌊 Short-period steep chop (${day.avgPeriod.toFixed(1)}s)</div>` : ""}

        <div class="spark-wrap">
          <div class="spark-label">
            <span>${res.safeUntilGood ? "✅" : "🕒"} ${res.safeUntilText}</span>
          </div>
          ${buildSparklineSVG(day.gustsDaytime, res.gustLimit)}
        </div>

        <details class="card-toggle">
          <summary>Score breakdown &amp; notes</summary>
          <div class="marker-lines">
            ${res.checks.map(c => `
              <div class="marker-line">
                <span>${c.icon} <strong>${c.label}</strong></span>
                <span class="m-pts">${c.pts}</span>
                <span>${c.text}</span>
              </div>
            `).join("")}
          </div>
        </details>

        <details class="card-toggle">
          <summary>${day.solunar.phase.icon} Solunar bite times (${day.solunar.phase.name})</summary>
          <div class="marker-lines">${solunarRows}</div>
        </details>
      </div>
    `;
  });

  els.cardsGrid.innerHTML = html;

  els.cardsGrid.querySelectorAll("[data-jump]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(`dayCard-${btn.dataset.jump}`);
      if (target) target.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    });
  });

  els.cardsGrid.querySelectorAll("[data-share-idx]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const idx = Number(btn.dataset.shareIdx);
      const { day, res, spEval } = scored[idx];
      const dayLabel = idx === 0 ? "Today" : formatDayName(day.dateStr);
      const spLine = spEval ? `
Target: ${sp.name} (${spEval.tier} – ${spEval.windowText})` : "";
      const text =
        `Go Fish – ${loc.name} (${dayLabel}): ${res.status} (${res.total}/100)${spLine}
` +
        `Wind: ${Math.round(day.dawnWind)}–${Math.round(day.pmWind)}kt (${res.aspectEval.label})
` +
        `${res.safeUntilText}`;

      if (navigator.share) {
        try { await navigator.share({ title: `Go Fish: ${loc.name}`, text }); return; } catch {}
      }
      await navigator.clipboard.writeText(text);
      const orig = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = orig; }, 1400);
    });
  });
}

function buildSparklineSVG(gusts, threshold) {
  const w = 220, h = 42, pad = 4;
  const maxVal = Math.max(threshold + 6, ...gusts, 25);
  const points = gusts.map((g, i) => {
    const x = pad + (i / Math.max(gusts.length - 1, 1)) * (w - pad * 2);
    const y = h - pad - (clamp(g ?? 0, 0, maxVal) / maxVal) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  const threshY = (h - pad - (threshold / maxVal) * (h - pad * 2)).toFixed(1);

  return `
    <svg class="spark-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-label="Hourly wind gusts">
      <line x1="0" y1="${threshY}" x2="${w}" y2="${threshY}" stroke="#fcd34d" stroke-width="1" stroke-dasharray="3 3" opacity="0.7" />
      <polyline fill="none" stroke="#60a5fa" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${points}" />
    </svg>
  `;
}

// --- TOP SPOTS SCANNER (SPECIES & ASPECT AWARE) ---
async function scanTopSpots(forceRefresh) {
  const sp = getSpecies();
  els.topSpotsRefreshBtn.classList.add("spinning");
  els.topSpotsTitle.textContent = sp.id === "all"
    ? "Best Spots (Next 3 Days)"
    : `Best ${sp.name} Spots (Next 3 Days)`;
  els.topSpotsStatus.textContent = "Scanning matching spots for the best 3-day window...";
  els.topSpotsList.innerHTML = "";

  let pool = LOCATIONS;
  if (sp.id !== "all") {
    pool = LOCATIONS.filter(l => sp.habitats.includes(l.type));
  }

  const pinnedMatching = pool.filter(l => state.pinned.includes(l.id));
  const others = pool.filter(l => !state.pinned.includes(l.id));
  const step = Math.max(1, Math.floor(others.length / Math.max(1, 10 - pinnedMatching.length)));
  const sampled = others.filter((_, i) => i % step === 0);
  const targets = [...pinnedMatching, ...sampled].slice(0, 10);

  try {
    const results = await Promise.all(
      targets.map(async loc => {
        const { days } = await fetchLocationData(loc, forceRefresh);
        const next3 = days.slice(0, 3).map((d, i) => ({
          day: d,
          idx: i,
          res: scoreDay(d, loc),
          spEval: evaluateSpeciesForDay(sp, d, loc)
        }));
        next3.sort((a, b) => b.res.total - a.res.total);
        return { loc, best: next3[0] };
      })
    );

    results.sort((a, b) => b.best.res.total - a.best.res.total);

    els.topSpotsList.innerHTML = results.map((item, rank) => {
      const dayLabel = item.best.idx === 0 ? "Today" : formatDayName(item.best.day.dateStr);
      const spMeta = item.best.spEval ? ` · ${item.best.spEval.tier}` : "";
      return `
        <button type="button" class="best-spot-item" data-pick="${item.loc.id}">
          <span class="best-spot-rank">${rank + 1}</span>
          <div class="best-spot-info">
            <div class="best-spot-name">${item.loc.name}</div>
            <div class="best-spot-meta">Best: ${dayLabel}${spMeta} · ${item.best.res.aspectEval.label} · ${Math.round(item.best.day.dawnWind)}kt</div>
          </div>
          <span class="status-pill ${item.best.res.status}">${item.best.res.total}</span>
        </button>
      `;
    }).join("");

    els.topSpotsList.querySelectorAll("[data-pick]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.locationId = btn.dataset.pick;
        saveState();
        els.locationSelect.value = state.locationId;
        updatePinButton();
        showView("dashboard");
        loadLocationForecast();
      });
    });

    els.topSpotsStatus.textContent = "Ranked by best single-day score over the next 3 days. Tap to open.";
  } catch {
    els.topSpotsStatus.textContent = "Scan failed — check your connection and retry.";
  } finally {
    els.topSpotsRefreshBtn.classList.remove("spinning");
  }
}

// --- HELPERS ---
function avg(arr) {
  const valid = arr.filter(v => v != null);
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
}
function sum(arr) {
  return arr.filter(v => v != null).reduce((a, b) => a + b, 0);
}
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
function degToCompass(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}
function formatClock(isoStr) {
  return new Date(isoStr).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
}
function formatHour(h) {
  if (h === 0) return "12am";
  if (h < 12) return `${h}am`;
  if (h === 12) return "12pm";
  return `${h - 12}pm`;
}
function formatDayName(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-AU", { weekday: "long" });
}
function formatDayShort(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-AU", { weekday: "short" });
}

init();
