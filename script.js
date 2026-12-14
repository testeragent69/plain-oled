/* Plain site — tiny helpers only. Add your own JavaScript below. */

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

function applyTheme(mode) {
  const resolved =
    mode === "system" ? (systemPrefersDark.matches ? "dark" : "light") : mode;
  document.documentElement.dataset.mode = mode;
  document.documentElement.dataset.theme = resolved;
  const ui = THEME_UI[mode];
  if (themeIcon) themeIcon.textContent = ui.icon;
  if (themeLabel) themeLabel.textContent = ui.label;
  if (themeToggle) themeToggle.title = ui.title;
}

if (themeToggle) {
  applyTheme(document.documentElement.dataset.mode || storedThemeMode());
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.dataset.mode || "dark";
    const next = THEME_MODES[(THEME_MODES.indexOf(current) + 1) % THEME_MODES.length];
    try {
      localStorage.setItem("theme-mode", next);
    } catch {}
    applyTheme(next);
  });
  systemPrefersDark.addEventListener?.("change", () => {
    if (document.documentElement.dataset.mode === "system") applyTheme("system");
  });
}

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
