/* Plain site — theme button, color customizer, and tiny helpers. */

/* ---------- Theme button: OLED dark -> Light -> System ----------
   First visit defaults to OLED dark (set pre-paint in index.html).
   The pick is saved in localStorage ("theme-mode") and restored on
   the next visit. "System" follows prefers-color-scheme live. */
const THEME_MODES = ["dark", "light", "system"];
const THEME_UI = {
  dark: { icon: "🌙", label: "OLED", title: "Theme: OLED dark (click to change)" },
  light: { icon: "☀️", label: "Light", title: "Theme: Light (click to change)" },
  system: { icon: "💻", label: "System", title: "Theme: System (click to change)" },
};
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)");

function storedThemeMode() {
  try {
    const saved = localStorage.getItem("theme-mode");
    return THEME_MODES.includes(saved) ? saved : "dark"; // first visit -> OLED
  } catch {
    return "dark";
  }
}

function applyBaseTheme(mode) {
  const resolved =
    mode === "system" ? (systemPrefersDark.matches ? "dark" : "light") : mode;
  document.documentElement.dataset.mode = mode;
  document.documentElement.dataset.theme = resolved;
  const ui = THEME_UI[mode] || THEME_UI.dark;
  if (themeIcon) themeIcon.textContent = ui.icon;
  if (themeLabel) themeLabel.textContent = ui.label;
  if (themeToggle) themeToggle.title = ui.title;
  return resolved;
}

/* ---------- Custom colors: every visitor mixes their own ----------
   Background gradient (2 colors + angle), accent gradient (2 colors)
   and a text color. Saved as JSON in localStorage ("custom-theme")
   and re-applied before paint on the next visit (see index.html).
   Clicking the OLED/Light/System button clears the custom colors. */
const BASE_COLORS = {
  dark: { bg1: "#000000", bg2: "#000000", angle: 135, accent1: "#8b5cf6", accent2: "#8b5cf6", text: "#f4f4f5" },
  light: { bg1: "#f7f7f9", bg2: "#f7f7f9", angle: 135, accent1: "#7c3aed", accent2: "#7c3aed", text: "#09090b" },
};

const PRESETS = [
  { name: "OLED", bg1: "#000000", bg2: "#000000", angle: 135, accent1: "#8b5cf6", accent2: "#ec4899", text: "#f4f4f5" },
  { name: "Ocean", bg1: "#020617", bg2: "#0e3a5d", angle: 135, accent1: "#38bdf8", accent2: "#2dd4bf", text: "#e0f2fe" },
  { name: "Sunset", bg1: "#2b0a2e", bg2: "#7c2d12", angle: 135, accent1: "#f472b6", accent2: "#fb923c", text: "#fff7ed" },
  { name: "Forest", bg1: "#02120a", bg2: "#052e1b", angle: 135, accent1: "#4ade80", accent2: "#a3e635", text: "#ecfdf5" },
  { name: "Candy", bg1: "#fdf4ff", bg2: "#fce7f3", angle: 135, accent1: "#c026d3", accent2: "#f472b6", text: "#4a044e" },
  { name: "Arctic", bg1: "#ffffff", bg2: "#e0f2fe", angle: 135, accent1: "#0284c7", accent2: "#0891b2", text: "#082f49" },
];

const CUSTOM_PROPS = [
  "--bg", "--bg-gradient", "--accent", "--accent-2", "--accent-gradient",
  "--accent-soft", "--text", "--muted", "--surface", "--border",
  "--border-strong", "--header-bg",
];

const paletteToggle = document.getElementById("paletteToggle");
const colorPanel = document.getElementById("colorPanel");
const presetRow = document.getElementById("presetRow");
const FIELDS = {
  bg1: document.getElementById("bg1"),
  bg2: document.getElementById("bg2"),
  angle: document.getElementById("bgAngle"),
  angleOut: document.getElementById("bgAngleOut"),
  accent1: document.getElementById("accent1"),
  accent2: document.getElementById("accent2"),
  text: document.getElementById("textColor"),
};

function isHex(v) {
  return typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a, b, t) {
  // t = 0 -> a, t = 1 -> b
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const out = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return "#" + out.map((v) => v.toString(16).padStart(2, "0")).join("");
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function syncInputs(theme) {
  if (!FIELDS.bg1) return;
  FIELDS.bg1.value = theme.bg1;
  FIELDS.bg2.value = theme.bg2;
  FIELDS.accent1.value = theme.accent1;
  FIELDS.accent2.value = theme.accent2;
  FIELDS.text.value = theme.text;
  FIELDS.angle.value = theme.angle;
  if (FIELDS.angleOut) FIELDS.angleOut.textContent = `${theme.angle}°`;
}

function readInputs() {
  return {
    bg1: FIELDS.bg1.value,
    bg2: FIELDS.bg2.value,
    angle: Math.round(Number(FIELDS.angle.value) || 0),
    accent1: FIELDS.accent1.value,
    accent2: FIELDS.accent2.value,
    text: FIELDS.text.value,
  };
}

function applyCustom(theme, save = true) {
  const angle = Math.round(Number(theme.angle) || 135);
  const s = document.documentElement.style;
  s.setProperty("--bg", theme.bg1);
  s.setProperty("--bg-gradient", `linear-gradient(${angle}deg, ${theme.bg1}, ${theme.bg2})`);
  s.setProperty("--accent", theme.accent1);
  s.setProperty("--accent-2", theme.accent2);
  s.setProperty("--accent-gradient", `linear-gradient(90deg, ${theme.accent1}, ${theme.accent2})`);
  s.setProperty("--accent-soft", `${theme.accent1}24`);
  s.setProperty("--text", theme.text);
  // Derived tones so panels/cards stay readable on any mix:
  s.setProperty("--muted", mixHex(theme.text, theme.bg1, 0.45));
  s.setProperty("--surface", mixHex(theme.bg1, theme.text, 0.07));
  s.setProperty("--border", mixHex(theme.bg1, theme.text, 0.18));
  s.setProperty("--border-strong", mixHex(theme.bg1, theme.text, 0.3));
  s.setProperty("--header-bg", `${theme.bg1}b3`);
  document.documentElement.dataset.custom = "1";
  paletteToggle?.classList.add("active");
  syncInputs({ ...theme, angle });
  if (save) {
    try {
      localStorage.setItem(
        "custom-theme",
        JSON.stringify({
          bg1: theme.bg1, bg2: theme.bg2, angle,
          accent1: theme.accent1, accent2: theme.accent2, text: theme.text,
        })
      );
    } catch {}
  }
}

function clearCustom() {
  const s = document.documentElement.style;
  CUSTOM_PROPS.forEach((prop) => s.removeProperty(prop));
  delete document.documentElement.dataset.custom;
  paletteToggle?.classList.remove("active");
  try {
    localStorage.removeItem("custom-theme");
  } catch {}
  syncInputs(BASE_COLORS[document.documentElement.dataset.theme] || BASE_COLORS.dark);
}

function loadCustomTheme() {
  try {
    const c = JSON.parse(localStorage.getItem("custom-theme") || "null");
    if (
      c &&
      [c.bg1, c.bg2, c.accent1, c.accent2, c.text].every(isHex) &&
      Number.isFinite(Number(c.angle))
    ) {
      return { ...c, angle: Math.round(Number(c.angle)) };
    }
  } catch {}
  return null;
}

// Theme button: cycle base theme and drop any custom colors.
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.dataset.mode || "dark";
    const next = THEME_MODES[(THEME_MODES.indexOf(current) + 1) % THEME_MODES.length];
    try {
      localStorage.setItem("theme-mode", next);
    } catch {}
    applyBaseTheme(next);
    clearCustom();
  });
  systemPrefersDark.addEventListener?.("change", () => {
    if (document.documentElement.dataset.mode === "system") applyBaseTheme("system");
  });
}

// Init: base theme first, then the visitor's custom colors on top.
applyBaseTheme(document.documentElement.dataset.mode || storedThemeMode());
const savedCustom = loadCustomTheme();
if (savedCustom) {
  applyCustom(savedCustom, false);
} else {
  syncInputs(BASE_COLORS[document.documentElement.dataset.theme] || BASE_COLORS.dark);
}

// Panel open/close
function setPanelOpen(open) {
  if (!colorPanel || !paletteToggle) return;
  colorPanel.hidden = !open;
  paletteToggle.setAttribute("aria-expanded", String(open));
}

paletteToggle?.addEventListener("click", () => {
  setPanelOpen(colorPanel.hidden);
});

document.addEventListener("click", (e) => {
  if (!colorPanel || colorPanel.hidden) return;
  if (colorPanel.contains(e.target)) return;
  if (e.target.closest?.("#paletteToggle")) return;
  setPanelOpen(false);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && colorPanel && !colorPanel.hidden) {
    setPanelOpen(false);
    paletteToggle?.focus();
  }
});

// Preset swatches
if (presetRow) {
  for (const preset of PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-btn";
    btn.title = preset.name;
    btn.setAttribute("aria-label", `Use ${preset.name} colors`);
    btn.style.background = `linear-gradient(${preset.angle}deg, ${preset.bg1}, ${preset.bg2})`;
    const label = document.createElement("span");
    label.textContent = preset.name;
    btn.appendChild(label);
    btn.addEventListener("click", () => applyCustom({ ...preset }));
    presetRow.appendChild(btn);
  }
}

// Any picker change = a brand-new custom mix
colorPanel?.addEventListener("input", () => {
  applyCustom(readInputs());
});

// Random mix
function randomHex() {
  return "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");
}

document.getElementById("randomTheme")?.addEventListener("click", () => {
  const bg1 = randomHex();
  const bg2 = randomHex();
  const mid = mixHex(bg1, bg2, 0.5);
  applyCustom({
    bg1,
    bg2,
    angle: Math.floor(Math.random() * 361),
    accent1: randomHex(),
    accent2: randomHex(),
    text: luminance(mid) > 0.35 ? "#111111" : "#f4f4f5",
  });
});

// Reset back to the chosen base theme (OLED / Light / System)
document.getElementById("resetTheme")?.addEventListener("click", () => {
  clearCustom();
});

// Footer year
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Gentle fade-in as sections scroll into view
const reveals = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion || !("IntersectionObserver" in window)) {
  reveals.forEach((el) => el.classList.add("in"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
  );
  reveals.forEach((el) => observer.observe(el));
}
