const DEFAULT_CONFIG = {
  baseWidth: 69,
  baseHeight: 28.2,
  extraWidth: 25,
  extraHeight: 0,
  cardWidth: 320,
  cardHeight: 168,
  horizOffset: 0,
  topOffset: 10.3,
  notchMode: false,
  radiusMode: "custom",
  cornerRadius: 45,
  previewState: "music",
  expanded: false,
  glyphSync: false,
  dotMatrix: false,
  theme: "dark"
};

let config = { ...DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem("di_config") || "{}") };
let timerSeconds = 125;
let timerInterval = null;
let isPlaying = true;

const els = {
  islandAnchor: document.getElementById("islandAnchor"),
  dynamicIsland: document.getElementById("dynamicIsland"),
  lpIsland: document.getElementById("lpIsland"),
  lpMid: document.getElementById("lpMid"),
  compactLabel: document.getElementById("compactLabel"),
  expTitle: document.getElementById("expTitle"),
  expSubtitle: document.getElementById("expSubtitle"),
  glyphRing: document.getElementById("glyphRing"),
  notchOverlay: document.getElementById("notchOverlay"),
  saveStatus: document.getElementById("saveStatus")
};

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getStateMeta(state) {
  switch (state) {
    case "clock": return { label: "2:20", title: "World Clock", sub: "Kolhapur • IST" };
    case "message": return { label: "OTP 4829", title: "WhatsApp • Message", sub: "Tap to copy OTP 482910" };
    case "timer": return { label: fmtTime(timerSeconds), title: "Countdown Timer", sub: "Live Activity running" };
    case "call": return { label: "0:42", title: "Incoming Call", sub: "SIM 1 • HD Voice" };
    case "charging": return { label: "⚡ 56%", title: "Fast Charging", sub: "33W • 32 min to full" };
    default: return { label: "Music", title: "Midnight Drive", sub: "Nothing OS • Spotify" };
  }
}

function applyUI() {
  const totalW = Math.max(48, config.baseWidth + config.extraWidth);
  const totalH = Math.max(20, config.baseHeight + config.extraHeight);
  const radius = config.radiusMode === "auto"
    ? Math.round((config.expanded ? config.cardHeight : totalH) / 2)
    : config.cornerRadius;

  // Position
  els.islandAnchor.style.top = `${config.notchMode ? 0 : config.topOffset}px`;
  els.islandAnchor.style.left = `calc(50% + ${config.horizOffset}px)`;
  els.dynamicIsland.classList.toggle("notch-mode", config.notchMode);

  // Dimensions
  if (config.expanded) {
    els.dynamicIsland.classList.add("expanded");
    els.dynamicIsland.style.width = `${config.cardWidth}px`;
    els.dynamicIsland.style.height = `${config.cardHeight}px`;
    els.dynamicIsland.style.borderRadius = `${Math.min(radius, 42)}px`;
  } else {
    els.dynamicIsland.classList.remove("expanded");
    els.dynamicIsland.style.width = `${totalW}px`;
    els.dynamicIsland.style.height = `${totalH}px`;
    els.dynamicIsland.style.borderRadius = `${radius}px`;
  }

  // Live Preview Card Capsule
  els.lpIsland.style.width = `${Math.min(260, Math.max(84, totalW + 30))}px`;
  els.lpIsland.style.height = `${Math.min(64, Math.max(28, totalH + 6))}px`;
  els.lpIsland.style.borderRadius = `${radius}px`;

  // Content Meta
  const meta = getStateMeta(config.previewState);
  els.compactLabel.textContent = meta.label;
  els.lpMid.textContent = config.previewState === "music" ? "" : meta.label;
  els.expTitle.textContent = meta.title;
  els.expSubtitle.textContent = meta.sub;

  // Badges
  document.getElementById("valExtraHeight").textContent = `${config.extraHeight >= 0 ? "+" : ""}${config.extraHeight} dp`;
  document.getElementById("valExtraWidth").textContent = `${config.extraWidth >= 0 ? "+" : ""}${config.extraWidth} dp`;
  document.getElementById("valCardHeight").textContent = `${config.cardHeight} dp`;
  document.getElementById("valCardWidth").textContent = `${config.cardWidth} dp`;
  document.getElementById("valCornerRadius").textContent = `${config.cornerRadius} dp`;
  document.getElementById("valHoriz").textContent = `${config.horizOffset} dp`;
  document.getElementById("horizLabel").textContent = config.horizOffset === 0 ? "Center" : (config.horizOffset < 0 ? "Left" : "Right");
  document.getElementById("valTopOffset").textContent = `${Number(config.topOffset).toFixed(1)} dp`;
  document.getElementById("valBaseWidth").textContent = `${config.baseWidth} dp`;
  document.getElementById("valBaseHeight").textContent = `${Number(config.baseHeight).toFixed(1)} dp`;

  // Sync Inputs
  ["extraHeight", "extraWidth", "cardHeight", "cardWidth", "cornerRadius", "horizOffset", "topOffset", "baseWidth", "baseHeight"].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = config[id];
  });
  document.getElementById("notchMode").checked = config.notchMode;

  // Toggles
  els.glyphRing.classList.toggle("active", config.glyphSync);
  document.getElementById("toggleGlyph").classList.toggle("active", config.glyphSync);
  document.getElementById("toggleExpand").classList.toggle("active", config.expanded);
  document.getElementById("toggleNothing").classList.toggle("active", config.dotMatrix);
  document.body.classList.toggle("dot-matrix", config.dotMatrix);
  document.body.setAttribute("data-theme", config.theme);
  document.getElementById("toggleTheme").classList.toggle("active", config.theme === "light");
  document.getElementById("toggleTheme").textContent = config.theme === "light" ? "Dark Mode" : "Light Mode";

  // Active state buttons
  document.querySelectorAll("[data-preview]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.preview === config.previewState);
  });
}

function saveConfig() {
  localStorage.setItem("di_config", JSON.stringify(config));
  els.saveStatus.classList.add("show");
  setTimeout(() => els.saveStatus.classList.remove("show"), 1800);
}

// Bind Sliders
["extraHeight", "extraWidth", "cardHeight", "cardWidth", "cornerRadius", "horizOffset", "topOffset", "baseWidth", "baseHeight"].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener("input", () => {
    config[id] = parseFloat(el.value);
    applyUI();
  });
});

// Stepper buttons
document.querySelectorAll(".step-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.step;
    const delta = parseFloat(btn.dataset.delta);
    const input = document.getElementById(key);
    const next = Math.min(parseFloat(input.max), Math.max(parseFloat(input.min), parseFloat(config[key]) + delta));
    config[key] = Math.round(next * 10) / 10;
    applyUI();
  });
});

// Top Navigation Tabs
document.querySelectorAll(".top-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".top-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".settings-screen").forEach(s => s.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`screen-${tab.dataset.screen}`).classList.add("active");
    els.notchOverlay.style.display = tab.dataset.screen === "positionSize" ? "block" : "none";
  });
});

// Segmented Capsule/Card Tabs
document.querySelectorAll("[data-target]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-target]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const isCard = btn.dataset.target === "card";
    document.getElementById("group-capsule").classList.toggle("hidden", isCard);
    document.getElementById("group-card").classList.toggle("hidden", !isCard);
    config.expanded = isCard;
    applyUI();
  });
});

// Corner Radius Mode
document.querySelectorAll("[data-radius-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-radius-mode]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    config.radiusMode = btn.dataset.radiusMode;
    document.getElementById("group-radius").style.opacity = config.radiusMode === "auto" ? "0.45" : "1";
    applyUI();
  });
});

// Preview State Switchers
document.querySelectorAll("[data-preview]").forEach(btn => {
  btn.addEventListener("click", () => {
    config.previewState = btn.dataset.preview;
    if (config.previewState === "timer" && !timerInterval) {
      timerInterval = setInterval(() => {
        if (timerSeconds > 0) timerSeconds--;
        if (config.previewState === "timer") applyUI();
      }, 1000);
    }
    applyUI();
  });
});

// Features Hub Triggers
document.querySelectorAll("[data-trigger]").forEach(btn => {
  btn.addEventListener("click", () => {
    config.previewState = btn.dataset.trigger;
    config.expanded = true;
    applyUI();
  });
});

document.getElementById("btnGlyphQuick").addEventListener("click", () => {
  config.glyphSync = !config.glyphSync;
  applyUI();
});

// Notch Mode Toggle
document.getElementById("notchMode").addEventListener("change", (e) => {
  config.notchMode = e.target.checked;
  applyUI();
});

// Click Island to Expand/Collapse
els.dynamicIsland.addEventListener("click", () => {
  config.expanded = !config.expanded;
  applyUI();
});

// Quick Toggles on Phone
document.getElementById("toggleExpand").addEventListener("click", () => {
  config.expanded = !config.expanded;
  applyUI();
});
document.getElementById("toggleGlyph").addEventListener("click", () => {
  config.glyphSync = !config.glyphSync;
  applyUI();
});
document.getElementById("toggleNothing").addEventListener("click", () => {
  config.dotMatrix = !config.dotMatrix;
  applyUI();
});
document.getElementById("toggleTheme").addEventListener("click", () => {
  config.theme = config.theme === "dark" ? "light" : "dark";
  applyUI();
});

document.getElementById("btnPlayPause").addEventListener("click", (e) => {
  e.stopPropagation();
  isPlaying = !isPlaying;
  e.target.textContent = isPlaying ? "⏸" : "▶";
  document.querySelectorAll(".eq-bars span").forEach(s => {
    s.style.animationPlayState = isPlaying ? "running" : "paused";
  });
});

document.getElementById("btnSave").addEventListener("click", saveConfig);
document.getElementById("btnReset").addEventListener("click", () => {
  config = { ...DEFAULT_CONFIG };
  localStorage.removeItem("di_config");
  applyUI();
});

applyUI();
