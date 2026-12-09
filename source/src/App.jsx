import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Timer, Target, CalendarDays, ShoppingBag, ListChecks, Clock, Sparkles, Plus, Minus, Trash2, Check,
  ChevronLeft, ChevronRight, ChevronDown, MoreHorizontal, Languages, Database, X, ClipboardCopy,
  ClipboardPaste, FileDown, RotateCcw, Play, Pause, Hourglass, PiggyBank, Calendar, Bell, Wallet, FoldHorizontal, UnfoldHorizontal,
} from "lucide-react";

/* ============================================================
   Begin // ADHD focus, goals and impulse control
   Built on the My Bimax design kit: same theme, motion and shell.
   All state persists to localStorage under STORAGE_KEY.
   ============================================================ */

const STORAGE_KEY = "begin-adhd-v1";
const LANG_KEY = "begin-lang";

/* ---------------- Swedish wording (DOM translator, as in My Bimax) ---------------- */
const SV = {
  "Now": "Nu", "Goals": "Mål", "Calendar": "Kalender", "Wishlist": "Önskelista", "More": "Mer",
  "Focus": "Fokus", "Focus timer": "Fokustimer", "Start": "Starta", "Pause": "Pausa", "Resume": "Fortsätt", "Reset": "Återställ",
  "Pick a length and just start.": "Välj en längd och börja bara.", "Stuck? Pick a task for me": "Fast? Välj en uppgift åt mig",
  "Today": "Idag", "Done today": "Klart idag", "Focus sessions": "Fokuspass", "tasks": "uppgifter", "sessions": "pass",
  "Today's plan": "Dagens plan", "Nothing scheduled today": "Inget inplanerat idag",
  "Tasks": "Uppgifter", "New task": "Ny uppgift", "Tiny first step (optional)": "Pyttelitet första steg (valfritt)",
  "Nothing here. Add one small thing.": "Tomt här. Lägg till en liten sak.", "Add task": "Lägg till uppgift",
  "Mark done": "Markera klar", "Mark not done": "Markera ej klar", "Delete": "Ta bort",
  "Your goals": "Dina mål", "No goals yet. Start with something small.": "Inga mål än. Börja med något litet.",
  "New goal": "Nytt mål", "e.g. Go for a walk": "t.ex. Ta en promenad", "Target": "Mål", "Period": "Period",
  "today": "idag", "this week": "denna vecka", "this month": "denna månad", "Add goal": "Lägg till mål",
  "Swipe to change month · tap the month name to jump": "Svep för att byta månad · tryck på månaden för att hoppa",
  "Free day": "Ledig dag", "Add event": "Lägg till händelse", "Coming up": "Kommande", "Nothing upcoming": "Inget kommande",
  "Appointment": "Möte", "Focus block": "Fokusblock", "Health": "Hälsa", "Social": "Socialt", "Errand": "Ärende",
  "Saved by letting go": "Sparat genom att avstå", "Bought after waiting": "Köpt efter väntan",
  "Cooling off": "Betänketid", "Ready": "Klar", "Cooling-off is over. Do you still want it?": "Betänketiden är slut. Vill du fortfarande ha den?",
  "Buy it": "Köp", "Let it go": "Avstå", "Nothing cooling off. Impulse under control.": "Inget i betänketid. Impulsen under kontroll.",
  "Want something?": "Vill du ha något?", "What do you want to buy?": "Vad vill du köpa?", "Price": "Pris", "Wait": "Vänta",
  "Start cooling-off timer": "Starta betänketid", "Your hourly take-home pay": "Din timlön efter skatt",
  "Prices are shown as hours of work.": "Priser visas som arbetstimmar.", "Decided": "Beslutat",
  "Decisions you make after waiting show up here.": "Beslut du tar efter väntan visas här.", "Bought": "Köpt", "Let go": "Avstod",
  "Language: English": "Språk: Svenska", "Tap for Svenska": "Tryck för English", "Backup & data": "Säkerhetskopia & data",
  "Copy, save or restore": "Kopiera, spara eller återställ", "Load sample data": "Ladda exempeldata", "Replace with example tasks and goals": "Ersätt med exempeluppgifter och mål",
  "Everything is stored only on this device. Keep a copy somewhere safe.": "Allt sparas bara på den här enheten. Spara en kopia någonstans säkert.",
  "Export": "Exportera", "Copy backup": "Kopiera säkerhetskopia", "Paste it into Notes or a message": "Klistra in i Anteckningar eller ett meddelande",
  "Save as file": "Spara som fil", "Restore": "Återställ", "Paste backup": "Klistra in säkerhetskopia", "Paste backup here": "Klistra in säkerhetskopia här",
  "Restore from pasted backup": "Återställ från inklistrad kopia", "Reset to empty": "Töm allt", "Tap again to erase everything": "Tryck igen för att radera allt",
  "Close": "Stäng", "Time is up": "Tiden är ute", "Done": "Klart", "Goal reached": "Mål uppnått", "Just 2 minutes": "Bara 2 minuter",
  "Timer started": "Timern startad", "Cooling-off over": "Betänketiden är över", "All clear": "Allt klart",
  "No open tasks. Add one tiny thing.": "Inga öppna uppgifter. Lägg till en liten sak.",
  "You started, and that is the hard part. Keep going or take a 5-minute break.": "Du kom igång, och det är det svåra. Fortsätt eller ta 5 minuters paus.",
  "Nice. One less thing.": "Snyggt. En sak mindre.", "Done is better than perfect.": "Klart är bättre än perfekt.",
  "Momentum! Pick the next tiny step.": "Fart! Välj nästa lilla steg.", "You did the hard part: starting.": "Du gjorde det svåraste: att börja.",
  "Stop after 2 if you want.": "Sluta efter 2 om du vill.", "Backup copied": "Kopierat", "Backup restored": "Återställd",
  "That isn't a valid backup": "Det där är ingen giltig säkerhetskopia", "Copy blocked by the browser": "Webbläsaren blockerade kopieringen",
  "Saving file…": "Sparar fil…", "Sample data loaded": "Exempeldata laddad", "Cleared": "Rensat",
  "focus · goals · impulse control": "fokus · mål · impulskontroll", "open": "öppna",
};
const SV_RX = [
  [/^(\d+) min$/, "$1 min"],
  [/^First step: (.+)$/, "Första steget: $1"],
  [/^Focusing on: (.+)$/, "Fokuserar på: $1"],
  [/^about ([\d.,]+) h of work$/, "ca $1 h arbete"],
  [/^([\dd hms ]+) left$/, "$1 kvar"],
  [/^Do you still want the (.+)\?$/, "Vill du fortfarande ha $1?"],
  [/^You kept (.+)\.$/, "Du behöll $1."],
  [/^You'll be asked again in (.+)\.$/, "Du får frågan igen om $1."],
  [/^(\d+) hours$/, "$1 timmar"], [/^(\d+) days$/, "$1 dagar"], [/^1 minute \(demo\)$/, "1 minut (demo)"],
];
let CUR_LANG = "en";
const LOC = () => (CUR_LANG === "sv" ? "sv-SE" : "en-GB");
const trSV = (t) => {
  const k = (t || "").trim();
  if (!k) return null;
  if (Object.prototype.hasOwnProperty.call(SV, k)) return t.replace(k, SV[k]);
  for (const [rx, rep] of SV_RX) if (rx.test(k)) return t.replace(k, k.replace(rx, rep));
  return null;
};

/* ---------------- helpers ---------------- */
const pad = (n) => String(n).padStart(2, "0");
const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const parseLocal = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const shortDate = (s) => parseLocal(s).toLocaleDateString(LOC(), { day: "2-digit", month: "short" });
const kr = (n) => Math.round(n).toLocaleString("sv-SE") + " kr";
const mmss = (s) => { s = Math.ceil(s); return pad(Math.floor(s / 60)) + ":" + pad(s % 60); };
const H = 36e5, D = 864e5;
const dur = (ms) => { const s = Math.ceil(ms / 1000); if (ms >= D) return `${Math.floor(ms / D)}d ${Math.floor((ms % D) / H)}h`; if (ms >= H) return `${Math.floor(ms / H)}h ${Math.floor((ms % H) / 6e4)}m`; return `${Math.floor(s / 60)}m ${pad(s % 60)}s`; };
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return localDate(d); };
const CATS = {
  appt: { label: "Appointment", c: "var(--ink)" },
  focus: { label: "Focus block", c: "var(--acc)" },
  health: { label: "Health", c: "var(--good)" },
  social: { label: "Social", c: "var(--warn)" },
  errand: { label: "Errand", c: "var(--bad)" },
};
const CHEERS = ["Nice. One less thing.", "Done is better than perfect.", "Momentum! Pick the next tiny step.", "You did the hard part: starting."];
const WAITS = [[6e4, "1 minute (demo)"], [D, "24 hours"], [3 * D, "72 hours"], [7 * D, "7 days"], [30 * D, "30 days"]];

const emptyState = () => ({
  v: 1, tasks: [], goals: [], events: [], wish: [], wage: 200, saved: 0, spent: 0, hist: [], sess: {},
  timer: { dur: 1500, left: 1500, endAt: null, label: "" },
});
const sampleState = () => {
  const n = Date.now(), t = localDate();
  return {
    ...emptyState(),
    tasks: [
      { id: uid(), t: "Reply to landlord email", s: "Open it and write one sentence", done: false },
      { id: uid(), t: "Clean desk", s: "Clear only the keyboard area", done: false },
      { id: uid(), t: "Book dentist appointment", s: "Find the phone number", done: false },
    ],
    goals: [
      { id: uid(), n: "Workouts", c: 1, target: 3, u: "this week" },
      { id: uid(), n: "Focus sessions", c: 4, target: 10, u: "this week" },
      { id: uid(), n: "Pages read", c: 6, target: 20, u: "today" },
    ],
    events: [
      { id: uid(), date: t, time: "10:00", title: "Team stand-up", cat: "appt" },
      { id: uid(), date: t, time: "17:30", title: "Gym", cat: "health" },
      { id: uid(), date: addDays(1), time: "12:00", title: "Lunch with Alex", cat: "social" },
      { id: uid(), date: addDays(4), time: "09:00", title: "Pay rent", cat: "errand" },
    ],
    wish: [
      { id: uid(), n: "Mechanical keyboard", p: 1490, added: n - 20 * H, cool: D },
      { id: uid(), n: "New sneakers", p: 1899, added: n - D, cool: 7 * D },
      { id: uid(), n: "Noise-cancelling earbuds", p: 2290, added: n - 3 * D - H, cool: 3 * D },
    ],
  };
};
const loadState = () => {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) { const d = JSON.parse(raw); if (d && d.v === 1) return { ...emptyState(), ...d }; } } catch {}
  return sampleState();
};

/* ---------------- Small UI atoms (from My Bimax) ---------------- */
const Card = ({ title, icon: Icon, right, children, className = "" }) => (
  <section className={`min-w-0 [overflow-wrap:anywhere] bg-[rgb(var(--card))] border border-[rgb(var(--line))] rounded-2xl p-5 ${className}`}>
    {(title || right) && (
      <header className="flex items-center justify-between gap-3 mb-3">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold text-[rgb(var(--ink2))]">
          {Icon && <Icon size={16} className="text-[rgb(var(--mute))] shrink-0" />}
          {title}
        </h2>
        {right}
      </header>
    )}
    {children}
  </section>
);
const Btn = ({ children, onClick, variant = "ghost", className = "", ...p }) => {
  const v = {
    ghost: "border border-[rgb(var(--line))] text-[rgb(var(--ink2))] hover:bg-[rgb(var(--hover))]",
    primary: "bg-[rgb(var(--ink))] text-[rgb(var(--bg))] hover:opacity-85 font-semibold",
    danger: "border border-[rgb(var(--line))] text-[rgb(var(--bad))] hover:bg-[rgb(var(--bad)/0.08)]",
  }[variant];
  return (
    <button onClick={onClick} className={`min-h-[44px] px-3 rounded-lg text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform,opacity] duration-200 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--acc))] ${v} ${className}`} {...p}>
      {children}
    </button>
  );
};
const inputCls = "w-full min-h-[44px] bg-[rgb(var(--bg))] border border-[rgb(var(--line))] rounded-lg px-3 text-base text-[rgb(var(--ink))] placeholder:text-[rgb(var(--faint))] focus:outline-none focus:border-[rgb(var(--ink))]";
const Bar = ({ value, max, tone = "sky" }) => {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  const c = { sky: "bg-[rgb(var(--acc))]", emerald: "bg-[rgb(var(--good))]", amber: "bg-[rgb(var(--warn))]" }[tone];
  return (
    <div className="h-2 rounded-full bg-[rgb(var(--bg))] border border-[rgb(var(--line))] overflow-hidden">
      <div className={`h-full ${c} transition-all duration-500`} style={{ width: pct + "%" }} />
    </div>
  );
};
const Stat = ({ label, value, unit, sub }) => (
  <div className="min-w-0">
    <div className="text-[12px] text-[rgb(var(--mute))]">{label}</div>
    <div className="font-mono text-2xl text-[rgb(var(--ink))] tabular-nums whitespace-nowrap">
      {value}
      {unit && <span className="text-sm text-[rgb(var(--mute))] ml-1">{unit}</span>}
    </div>
    {sub && <div className="text-[12px] text-[rgb(var(--mute))] mt-0.5">{sub}</div>}
  </div>
);
const Row = ({ icon: Icon, label, sub, onClick, danger, right }) => (
  <button onClick={onClick} className={`w-full min-h-[52px] flex items-center gap-3 px-4 text-left active:bg-[rgb(var(--hover))] hover:bg-[rgb(var(--hover))] transition-colors ${danger ? "text-[rgb(var(--bad))]" : "text-[rgb(var(--ink))]"}`}>
    <Icon size={18} className={danger ? "" : "text-[rgb(var(--ink3))]"} />
    <span className="flex-1 min-w-0">
      <span className="block text-[15px]">{label}</span>
      {sub && <span className="block text-[12px] text-[rgb(var(--mute))]">{sub}</span>}
    </span>
    {right ?? <ChevronRight size={16} className="text-[rgb(var(--faint))]" />}
  </button>
);
const Group = ({ title, children }) => (
  <div className="mt-4">
    {title && <div className="px-1 mb-1.5 text-[12px] text-[rgb(var(--mute))]">{title}</div>}
    <div className="rounded-2xl bg-[rgb(var(--bg))] border border-[rgb(var(--line))] overflow-hidden divide-y divide-[rgb(var(--line))]">{children}</div>
  </div>
);
const Chips = ({ items, value, onChange }) => (
  <div className="flex flex-wrap gap-1.5">
    {items.map(([k, l, dot]) => (
      <button type="button" key={k} onClick={() => onChange(k)} className={`h-8 px-3 rounded-full text-[12px] border inline-flex items-center gap-1.5 transition-colors active:scale-95 ${value === k ? "bg-[rgb(var(--ink))] text-[rgb(var(--bg))] border-transparent" : "border-[rgb(var(--line))] text-[rgb(var(--ink3))]"}`}>
        {dot && <span className="w-1.5 h-1.5 rounded-full" style={{ background: `rgb(${dot})` }} />}{l}
      </button>
    ))}
  </div>
);

/* ---------------- Visual timer ring ---------------- */
function Dial({ frac, label, running }) {
  const R = 88, C = 2 * Math.PI * R;
  return (
    <div className="relative w-[min(62vw,220px)] aspect-square mx-auto">
      <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full -rotate-90">
        <circle cx="100" cy="100" r={R} fill="none" stroke="rgb(var(--line))" strokeWidth="10" />
        <circle cx="100" cy="100" r={R} fill="none" stroke="rgb(var(--acc))" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - Math.max(0, Math.min(1, frac)))} style={{ transition: "stroke-dashoffset .5s linear" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-mono tabular-nums leading-none text-[clamp(40px,12vw,52px)] tracking-tight text-[rgb(var(--ink))]">{label}</div>
        <div className={`mt-2 font-mono text-[10px] tracking-[0.2em] uppercase ${running ? "text-[rgb(var(--acc))]" : "text-[rgb(var(--mute))]"}`}>{running ? "Focus" : "Ready"}</div>
      </div>
    </div>
  );
}

/* ---------------- Fold / unfold (Surface Duo & foldables) ---------------- */

// Returns hinge geometry when the window spans two side-by-side screens.
// Uses the Viewport Segments API (window.viewport.segments) and the legacy
// Duo-era window.getWindowSegments(); returns null on single screens.
function readSegments() {
  try {
    const segs = (window.viewport && window.viewport.segments) || (window.getWindowSegments && window.getWindowSegments());
    if (segs && segs.length === 2) {
      const [a, b] = [...segs].sort((p, q) => p.x - q.x);
      if (Math.abs(a.y - b.y) < 2 && b.x > a.x) {
        return { seg: a.width, hinge: Math.max(0, b.x - (a.x + a.width)) };
      }
    }
  } catch { /* API unavailable */ }
  return null;
}

const UNFOLD_CSS = `
:root{color-scheme:dark;
  --bg:25 25 25;--card:44 44 44;--hover:56 56 56;--line:60 60 60;--chat:21 21 21;
  --ink:242 242 242;--ink2:214 214 214;--ink3:166 166 166;--mute:130 130 130;--faint:84 84 84;
  --acc:96 165 250;--good:52 211 153;--warn:251 191 36;--bad:248 113 113}
${["@media (prefers-color-scheme: light){:root:not([data-theme=dark])", ":root[data-theme=light]"].map((sel) => `${sel}{color-scheme:light;
  --bg:250 249 245;--card:255 255 255;--hover:242 240 233;--line:229 227 219;
  --ink:31 30 29;--ink2:56 55 52;--ink3:94 92 88;--mute:125 123 118;--faint:196 193 186;--chat:255 255 255;
  --acc:37 99 235;--good:5 150 105;--warn:202 138 4;--bad:220 38 38}${sel.startsWith("@media") ? "}" : ""}`).join("\n")}
*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
input,textarea,[contenteditable],.sel,.sel *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
img{-webkit-user-drag:none}
html,body{background:rgb(var(--bg));transition:background-color .4s ease;height:100%;overflow:hidden;overscroll-behavior:none}
.scroller{-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain;scrollbar-width:none}.scroller::-webkit-scrollbar{display:none;width:0;height:0}
.thumb{position:fixed;width:2.5px;border-radius:3px;background:rgb(var(--ink)/.38);opacity:0;transition:opacity .35s ease;pointer-events:none;z-index:70}
.vclip{margin-right:-24px;padding-right:24px;clip-path:inset(0 24px 0 0)}
.hs{padding-bottom:22px!important;margin-bottom:-20px!important;clip-path:inset(-12px 0 20px 0)}.thumb.on{opacity:1;transition-duration:.1s}
::selection{background:rgb(var(--ink));color:rgb(var(--bg))}
input[type=date],input[type=datetime-local]{color-scheme:inherit;-webkit-appearance:none;appearance:none;display:block;min-width:0;max-width:100%}
input::-webkit-date-and-time-value{text-align:left;margin:0}
input::-webkit-datetime-edit{padding:0}
details>summary{list-style:none}details>summary::-webkit-details-marker{display:none}details>summary::before{content:'›';display:inline-block;margin-right:6px;transition:transform .2s}details[open]>summary::before{transform:rotate(90deg)}

/* ---- Unfold / fold: slow spring choreography (no splash) ---- */
:root{--spring:cubic-bezier(.32,.72,0,1);--spring-soft:cubic-bezier(.32,.72,0,1);--spring-u:cubic-bezier(.25,.8,.25,1);--spring-f:cubic-bezier(.25,.8,.25,1)}
@supports (animation-timing-function:linear(0,1)){:root{--spring:linear(0,0.0178,0.0645,0.1315,0.2113,0.2982,0.3873,0.4752,0.5591,0.6371,0.7082,0.7715,0.8269,0.8744,0.9144,0.9474,0.974,0.9949,1.0108,1.0224,1.0303,1.0353,1.0378,1.0384,1.0376,1.0356,1.033,1.0299,1.0265,1.0231,1.0197,1.0165,1.0136,1.0109,1.0085,1.0064,1.0046,1.0031,1.0019,1.0009,1.0001,0.9995,0.9991,0.9988,0.9986,0.9985,0.9985,0.9986,1);--spring-soft:linear(0,0.0305,0.1048,0.2025,0.3094,0.4162,0.5168,0.6078,0.6876,0.7557,0.8126,0.8592,0.8966,0.9262,0.949,0.9664,0.9792,0.9885,0.9951,0.9995,1.0023,1.004,1.0048,1.005,1.0049,1.0045,1.004,1.0035,1.003,1.0025,1.002,1.0016,1.0013,1.001,1.0007,1.0005,1);--spring-u:linear(0,0.014,0.0509,0.1039,0.1676,0.2377,0.3105,0.3836,0.4549,0.5229,0.5866,0.6455,0.6991,0.7473,0.7902,0.828,0.8609,0.8893,0.9136,0.9341,0.9512,0.9653,0.9769,0.9861,0.9935,0.9991,1.0034,1.0065,1.0086,1.01,1.0108,1.0111,1.011,1.0107,1.0101,1.0094,1.0087,1.0079,1.007,1.0062,1.0055,1.0048,1.0041,1.0035,1.0029,1.0024,1.002,1.0016,1.0013,1.001,1.0008,1.0006,1.0004,1.0003,1.0002,1.0001,1,1,0.9999,0.9999,1);--spring-f:linear(0,0.0184,0.0653,0.1303,0.2055,0.2852,0.3653,0.4427,0.5158,0.5832,0.6443,0.6991,0.7474,0.7897,0.8262,0.8576,0.8843,0.9068,0.9256,0.9412,0.9541,0.9646,0.9731,0.9799,0.9853,0.9896,0.9929,0.9954,0.9974,0.9988,0.9998,1.0005,1.001,1.0013,1.0015,1.0015,1.0015,1.0014,1.0014,1.0012,1.0011,1.001,1.0009,1.0008,1.0007,1.0006,1.0005,1.0004,1)}}
.unfold-run main{animation:stage 3.4s var(--spring-u) both;transform-origin:50% 40%}
@keyframes stage{from{transform:scale(.965)}to{transform:none}}
.unfold-run main>.tab-in>div>*{animation:uMove 3s var(--spring-u) both,uFade 1.7s cubic-bezier(.16,1,.3,1) both;will-change:transform,opacity}
.unfold-run main>.tab-in>div>*:nth-child(odd){transform-origin:100% 50%;--tx:64px;--ry:-12deg}
.unfold-run main>.tab-in>div>*:nth-child(even){transform-origin:0% 50%;--tx:-64px;--ry:12deg}
${[1,2,3,4,5,6,7,8].map((i)=>`.unfold-run main>.tab-in>div>*:nth-child(${i}){animation-delay:${(i-1)*140}ms}.fold-run main>.tab-in>div>*:nth-child(${i}){animation-delay:${(i-1)*110}ms}`).join("")}
@keyframes uMove{from{transform:perspective(1600px) translateX(var(--tx)) rotateY(var(--ry)) scale(.88)}to{transform:none}}
@keyframes uFade{0%{opacity:0}100%{opacity:1}}
.booting .tab-in,.booting .tab-in>div>*,.booting .pop-item,.booting .blob-x,.booting .blob-y{animation:none!important}
.relayout main,.relayout header{animation:relay .45s cubic-bezier(.2,.8,.2,1) both}
@keyframes relay{from{opacity:.0;transform:scale(.985)}to{opacity:1;transform:none}}
.unfold-run .backdrop-blur,.fold-run .backdrop-blur,.unfold-run .backdrop-blur-xl,.fold-run .backdrop-blur-xl{-webkit-backdrop-filter:none;backdrop-filter:none}
.unfold-run header,.fold-run header{animation:hdr .9s var(--spring-f) both}
@keyframes hdr{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}
.fold-run main{animation:stageF 2.6s var(--spring-f) both;transform-origin:50% 30%}
@keyframes stageF{from{transform:scale(1.04)}to{transform:none}}
.fold-run main>.tab-in>div>*{animation:fMove 2.4s var(--spring-f) both,uFade 1.4s cubic-bezier(.16,1,.3,1) both;will-change:transform,opacity}
@keyframes fMove{from{transform:scale(1.07) translateY(-10px)}to{transform:none}}
/* ---- Tabs, menu, sheet ---- */
.tab-in{animation:tabIn .6s var(--spring) both}
@keyframes tabIn{from{opacity:0;transform:translateX(calc(var(--dir,1) * 18px)) scale(.985)}to{opacity:1;transform:none}}
.tab-in>div>*{animation:tabCard .7s var(--spring) both}
${[1,2,3,4,5,6,7,8].map((i)=>`.tab-in>div>*:nth-child(${i}){animation-delay:${(i-1)*35}ms}`).join("")}
@keyframes tabCard{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
.ind{transition:transform .5s var(--spring-soft),opacity .3s}
.chat-sheet{--card:var(--chat)}
.ai-dock{bottom:0}.m-phone .ai-dock{bottom:calc(env(safe-area-inset-bottom) + 50px)}.m-portrait .ai-dock{bottom:calc(env(safe-area-inset-bottom) + 72px)}
.ind{transition:transform .55s var(--spring),opacity .3s}
.blob-y{animation:blobY .55s var(--spring) both}@keyframes blobY{0%{transform:scale(.86,1.28)}100%{transform:none}}
.blob-x{animation:blobX .55s var(--spring) both}@keyframes blobX{0%{transform:scale(1.5,1)}100%{transform:none}}
button,a{transition-timing-function:cubic-bezier(.34,1.56,.64,1)}
.done-pill{bottom:calc(env(safe-area-inset-bottom) + 16px)}.m-phone .done-pill,.m-portrait .done-pill{bottom:calc(env(safe-area-inset-bottom) + 84px)}
.jiggle{animation:jig .3s ease-in-out infinite alternate}@keyframes jig{from{rotate:-.35deg}to{rotate:.35deg}}
.jiggle-i{animation:jigI .26s ease-in-out infinite alternate}@keyframes jigI{from{rotate:-3deg}to{rotate:3deg}}
.editing .tab-in,.editing .tab-in>div>*{animation:none}
.scrubbing .tab-in{animation:scrubIn .32s cubic-bezier(.2,.9,.25,1) both!important}.scrubbing .tab-in>div>*{animation:scrubCard .38s cubic-bezier(.2,.9,.25,1) both!important;animation-delay:0s!important}
@keyframes scrubIn{from{opacity:.25;transform:translateX(calc(var(--dir,1) * 14px)) scale(.99);filter:blur(2px)}to{opacity:1;transform:none;filter:blur(0)}}@keyframes scrubCard{from{transform:translateY(6px)}to{transform:none}}
.scrubbing .ind{transition:transform .38s var(--spring)}
.cal-grid{animation:calIn .45s var(--spring-soft) both}@keyframes calIn{from{opacity:0;transform:translateX(calc(var(--cdir,0) * 24px))}to{opacity:1;transform:none}}
.pop{animation:popIn .5s var(--spring) both}
.pop.closing{animation:popOut .16s cubic-bezier(.4,0,1,1) both}
@keyframes popIn{from{opacity:0;transform:scale(.6);filter:blur(8px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes popOut{to{opacity:0;transform:scale(.92)}}
.pop-item{animation:popItem .4s var(--spring-soft) both}
@keyframes popItem{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.scrim{animation:bgIn .25s ease both}.scrim.closing{animation:bgOut .28s ease both}
@keyframes bgIn{from{opacity:0}to{opacity:1}}@keyframes bgOut{to{opacity:0}}
.sheet{animation:sheetUp .62s var(--spring) backwards}
.sheet.closing{animation:sheetDown .3s cubic-bezier(.4,0,1,1) both}
@keyframes sheetUp{from{transform:translateY(100%)}to{transform:none}}
@keyframes sheetDown{from{transform:translateY(var(--dy,0px))}to{transform:translateY(105%)}}
@media(min-width:700px){@keyframes sheetUp{from{transform:translateY(24px) scale(.96);opacity:0}to{transform:none;opacity:1}}@keyframes sheetDown{to{transform:translateY(16px) scale(.97);opacity:0}}}
.expand{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s var(--spring-soft)}.expand.open{grid-template-rows:1fr}.expand>div{overflow:hidden}
.shimmer{background:linear-gradient(90deg,rgb(var(--line)/.6) 25%,rgb(var(--line)) 50%,rgb(var(--line)/.6) 75%);background-size:200% 100%;animation:shim 1.1s linear infinite}@keyframes shim{from{background-position:200% 0}to{background-position:-200% 0}}
.chk-pop{animation:chk .35s var(--spring) both}@keyframes chk{from{transform:scale(.4)}to{transform:none}}

/* ---- Spanned across the Duo hinge: one column per screen ---- */
.spanned aside{display:none!important}
.spanned .lg\\:pl-60{padding-left:0!important}
.spanned nav.tabbar{display:grid!important;column-gap:var(--hinge)}
.spanned .rail{display:none!important}
.m-folded .scrim,.m-landscape .scrim{padding-right:max(0px, env(safe-area-inset-right))}.m-landscape .scrim{padding-right:max(12px, env(safe-area-inset-right))}
.spanned .avoid-strip{margin-right:0}
.m-folded .rail-pad,.m-landscape .rail-pad{padding-right:max(66px, env(safe-area-inset-right))!important}.m-folded .rail-mar,.m-landscape .rail-mar{margin-right:max(66px, env(safe-area-inset-right))}.m-folded .rail-mar main,.m-landscape .rail-mar main{padding-right:12px!important}.spanned .rail-pad{padding-right:12px!important}.spanned .rail-mar{margin-right:0}
.spanned main{padding:12px!important;max-width:none!important}
.spanned main>.tab-in>div{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;column-gap:calc(var(--hinge) + 24px)!important}
.spanned main>.tab-in>div>*{grid-column:span 1!important}
@media (prefers-reduced-motion:reduce){.unfold-run *,.fold-run *,.sheet,.scrim,.pop,.pop-item,.tab-in,.tab-in *{animation:none!important}.ind{transition:none}}
`;


/* ============================================================ */

export default function Begin() {
  const [s, setS] = useState(loadState);
  const set = (patch) => setS((p) => ({ ...p, ...(typeof patch === "function" ? patch(p) : patch) }));
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {} }, [s]);

  const [tab, setTab] = useState(() => { try { const h = location.hash.slice(1); return ["now", "goals", "cal", "wish"].includes(h) ? h : "now"; } catch { return "now"; } });
  const [tabDir, setTabDir] = useState(1);
  const calcMode = () => {
    if (typeof window === "undefined") return "phone";
    const w = window.innerWidth, h = window.innerHeight;
    if (w >= 1025) return "desktop";
    if (w < 450) return "phone";
    if (w >= 500 && h > w) return "portrait";   // Duo unfolded, portrait (~538×765)
    if (w >= 700) return "landscape";           // Duo unfolded, landscape
    return "folded";                            // Duo folded
  };
  const [mode, setMode] = useState(calcMode);
  const [navKey, setNavKey] = useState(0);
  const [boot, setBoot] = useState(true);
  useEffect(() => { const t = setTimeout(() => setBoot(false), 900); return () => clearTimeout(t); }, []);
  const [relayout, setRelayout] = useState(0);
  const prevMode = useRef(null);
  useEffect(() => { const op = (m) => m === "landscape" || m === "portrait" || m === "desktop"; if (prevMode.current && prevMode.current !== mode && op(prevMode.current) === op(mode)) setRelayout(Date.now()); prevMode.current = mode; }, [mode]);
  useEffect(() => { if (!relayout) return; const t = setTimeout(() => setRelayout(0), 500); return () => clearTimeout(t); }, [relayout]);
  useEffect(() => { let t, lastW = window.innerWidth; const g = () => { clearTimeout(t); t = setTimeout(() => { if (window.innerWidth === lastW) { setMode(calcMode()); return; } lastW = window.innerWidth; try { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch {} setMode(calcMode()); setNavKey((k) => k + 1); }, 260); }; window.addEventListener("resize", g); window.addEventListener("orientationchange", g); window.visualViewport?.addEventListener?.("resize", g); return () => { clearTimeout(t); window.removeEventListener("resize", g); window.removeEventListener("orientationchange", g); window.visualViewport?.removeEventListener?.("resize", g); }; }, []);
  useEffect(() => { const f = () => setMode(calcMode()); window.addEventListener("resize", f); window.addEventListener("orientationchange", f); return () => { window.removeEventListener("resize", f); window.removeEventListener("orientationchange", f); }; }, []);
  const hasSidebar = mode === "desktop";

  const [span, setSpan] = useState(() => (typeof window !== "undefined" ? readSegments() : null));
  const [anim, setAnim] = useState(null); // { type: "unfold" | "fold", key }
  const modeRef = useRef(null);
  const playAnim = (type) => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setAnim({ type, key: Date.now() });
  };
  useEffect(() => {
    if (!anim) return;
    const t = setTimeout(() => setAnim(null), anim.type === "unfold" ? 4400 : 3400);
    return () => clearTimeout(t);
  }, [anim]);
  useEffect(() => {
    // "open" = spanning two screens, or the viewport jumped to tablet width (unfolded)
    const openNow = () => { const m = calcMode(); return readSegments() || m === "landscape" || m === "portrait" || m === "desktop" ? "open" : "closed"; };
    let quietUntil = 0, settle;
    const check = () => {
      const seg = readSegments();
      setSpan(seg);
      if (document.hidden) return;
      const m = openNow();
      if (modeRef.current && modeRef.current !== m) {
        clearTimeout(settle);
        // only animate a real fold/unfold that holds for a moment, and never right after returning to the app
        settle = setTimeout(() => { const again = openNow(); if (again === m && Date.now() > quietUntil && !document.hidden) playAnim(m === "open" ? "unfold" : "fold"); modeRef.current = again; }, 180);
        return;
      }
      modeRef.current = m;
    };
    check();
    const onVis = () => { if (!document.hidden) { quietUntil = Date.now() + 1500; modeRef.current = openNow(); } };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pageshow", onVis);
    let raf;
    const onResize = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(check); };
    window.addEventListener("resize", onResize);
    window.viewport?.addEventListener?.("segmentchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.viewport?.removeEventListener?.("segmentchange", onResize);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pageshow", onVis);
      cancelAnimationFrame(raf); clearTimeout(settle);
    };
  }, []);


  /* ---- language (same MutationObserver translator as My Bimax) ---- */
  const [lang, setLangState] = useState(() => { try { return localStorage.getItem(LANG_KEY) || "en"; } catch { return "en"; } });
  const setLang = (v) => { setLangState(v); try { localStorage.setItem(LANG_KEY, v); } catch {} };
  CUR_LANG = lang;
  const trState = useRef({ orig: new Map(), attrs: new Map(), last: new WeakMap() });
  useLayoutEffect(() => {
    const T = trState.current;
    document.documentElement.lang = lang === "sv" ? "sv" : "en";
    const ATTRS = ["placeholder", "aria-label", "title"];
    const restore = () => {
      T.orig.forEach((v, n) => { if (n.isConnected && T.last.get(n) === n.nodeValue) n.nodeValue = v; });
      T.attrs.forEach((m, el) => { m.forEach((v, a) => { if (el.getAttribute(a) === T.last.get(el)?.[a]) el.setAttribute(a, v); }); });
      T.orig.clear(); T.attrs.clear();
    };
    if (lang !== "sv") { restore(); return; }
    const skip = (el) => !el || el.closest("script,style,textarea,.sel,[data-notr]");
    const doText = (n) => {
      if (skip(n.parentElement)) return;
      const cur = n.nodeValue; if (T.last.get(n) === cur) return;
      const tr = trSV(cur);
      if (tr != null && tr !== cur) { T.orig.set(n, cur); T.last.set(n, tr); n.nodeValue = tr; }
    };
    const doAttrs = (el) => {
      if (skip(el)) return;
      ATTRS.forEach((a) => {
        const cur = el.getAttribute(a); if (!cur) return;
        const prev = T.last.get(el) || {}; if (prev[a] === cur) return;
        const tr = trSV(cur);
        if (tr != null && tr !== cur) { if (!T.attrs.has(el)) T.attrs.set(el, new Map()); T.attrs.get(el).set(a, cur); T.last.set(el, { ...prev, [a]: tr }); el.setAttribute(a, tr); }
      });
    };
    const walk = (root) => {
      if (root.nodeType === 3) return doText(root);
      if (root.nodeType !== 1) return;
      doAttrs(root);
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n; while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doAttrs(n);
    };
    walk(document.body);
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    return () => mo.disconnect();
  }, [lang]);

  /* ---- scroller + custom thumb ---- */
  const scrollerRef = useRef(null);
  const thumbRef = useRef(null);
  const thumbTimer = useRef(null);
  const onScrollThumb = (e) => {
    const sc = e?.currentTarget || scrollerRef.current, th = thumbRef.current; if (!sc || !th) return;
    const { scrollTop, scrollHeight, clientHeight } = sc;
    if (scrollHeight <= clientHeight + 2) { th.classList.remove("on"); return; }
    const r = (sc.parentElement || sc).getBoundingClientRect();
    const h = 36, p = Math.min(1, Math.max(0, scrollTop / (scrollHeight - clientHeight)));
    th.style.height = h + "px"; th.style.top = r.top + 6 + p * (clientHeight - h - 12) + "px"; th.style.left = r.right - 5 + "px";
    th.classList.add("on");
    clearTimeout(thumbTimer.current); thumbTimer.current = setTimeout(() => th.classList.remove("on"), 700);
  };
  useEffect(() => {
    const block = (e) => { if (!e.target.closest?.(".scroller, .sheet, .pop, textarea")) e.preventDefault(); };
    document.addEventListener("touchmove", block, { passive: false });
    return () => document.removeEventListener("touchmove", block);
  }, []);

  /* ---- banner notifications ---- */
  const [banner, setBanner] = useState(null);
  const bannerT = useRef(null);
  const notify = (title, body) => {
    setBanner({ title, body, k: Date.now() });
    try { navigator.vibrate?.([30, 40, 30]); } catch {}
    clearTimeout(bannerT.current); bannerT.current = setTimeout(() => setBanner(null), 4500);
  };

  /* ---- clock ---- */
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNowMs(Date.now()), 500); return () => clearInterval(t); }, []);
  const today = localDate(new Date(nowMs));

  /* ---- timer ---- */
  const T = s.timer;
  const left = T.endAt ? Math.max(0, (T.endAt - nowMs) / 1000) : T.left;
  const setTimer = (p) => set((st) => ({ timer: { ...st.timer, ...(typeof p === "function" ? p(st.timer) : p) } }));
  const startTimer = (sec, label) => setTimer((t) => {
    const n = { ...t };
    if (sec) { n.dur = sec; n.left = sec; }
    if (label !== undefined) n.label = label;
    if (n.left <= 0) n.left = n.dur;
    n.endAt = Date.now() + n.left * 1000;
    return n;
  });
  const pauseTimer = () => setTimer((t) => ({ left: Math.max(0, (t.endAt - Date.now()) / 1000), endAt: null }));
  useEffect(() => {
    if (T.endAt && left <= 0) {
      set((st) => ({ timer: { ...st.timer, endAt: null, left: 0 }, sess: { ...st.sess, [today]: (st.sess[today] || 0) + 1 } }));
      notify("Time is up", "You started, and that is the hard part. Keep going or take a 5-minute break.");
    }
    const ready = s.wish.filter((w) => !w.notified && w.added + w.cool <= nowMs);
    if (ready.length) {
      set((st) => ({ wish: st.wish.map((w) => (ready.some((r) => r.id === w.id) ? { ...w, notified: true } : w)) }));
      notify("Cooling-off over", `Do you still want the ${ready[0].n}?`);
    }
  }, [nowMs]);
  const go = (id) => {
    if (id === tab) return;
    setTabDir(NAV.findIndex((n) => n.id === id) > NAV.findIndex((n) => n.id === tab) ? 1 : -1);
    setTab(id);
    try { scrollerRef.current?.scrollTo({ top: 0 }); } catch {}
  };
  const pickForMe = () => {
    const open = s.tasks.filter((t) => !t.done);
    if (!open.length) { notify("All clear", "No open tasks. Add one tiny thing."); return; }
    const t = open[Math.floor(Math.random() * open.length)];
    startTimer(120, t.t); notify("Just 2 minutes", t.s ? `First step: ${t.s}` : "Stop after 2 if you want.");
    go("now"); try { scrollerRef.current?.scrollTo({ top: 0, behavior: "smooth" }); } catch {}
  };

  /* ================= NOW ================= */
  const [taskForm, setTaskForm] = useState({ t: "", s: "" });
  const openTasks = s.tasks.filter((t) => !t.done), doneTasks = s.tasks.filter((t) => t.done);
  const doneToday = s.tasks.filter((t) => t.done && t.doneAt && localDate(new Date(t.doneAt)) === today).length;
  const todayEvents = (s.events || []).filter((e) => e.date === today).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  const running = !!T.endAt;

  const NowView = (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
      <Card className="!p-4">
        <div className="flex items-center justify-between">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-[rgb(var(--mute))]">Focus timer</div>
          <div className="font-mono text-[11px] text-[rgb(var(--mute))]">{Math.round(T.dur / 60)} min</div>
        </div>
        <div className="mt-3"><Dial frac={T.dur ? left / T.dur : 0} label={mmss(left)} running={running} /></div>
        <div className="mt-3 text-center text-[13px] text-[rgb(var(--ink3))] min-h-[20px] truncate">{T.label ? `Focusing on: ${T.label}` : "Pick a length and just start."}</div>
        <div className="mt-3 flex justify-center">
          <Chips items={[2, 5, 15, 25, 45].map((m) => [m * 60, `${m} min`])} value={T.dur} onChange={(v) => setTimer({ dur: v, left: v, endAt: null })} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Btn variant="primary" onClick={() => (running ? pauseTimer() : startTimer())}>{running ? <><Pause size={16} /> Pause</> : <><Play size={16} /> {left > 0 && left < T.dur ? "Resume" : "Start"}</>}</Btn>
          <Btn onClick={() => setTimer((t) => ({ endAt: null, left: t.dur, label: "" }))}><RotateCcw size={15} /> Reset</Btn>
        </div>
        <Btn className="mt-2 w-full" onClick={pickForMe}><Sparkles size={15} className="text-[rgb(var(--warn))]" /> Stuck? Pick a task for me</Btn>
      </Card>

      <Card title="Today" icon={Calendar}>
        <div className="grid grid-cols-2 gap-4">
          <Stat label="Done today" value={doneToday} unit="tasks" />
          <Stat label="Focus sessions" value={s.sess[today] || 0} unit="sessions" />
        </div>
        <ul className="mt-4 divide-y divide-[rgb(var(--line))]">
          {todayEvents.map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-2.5">
              <span className="font-mono text-[13px] w-12 shrink-0 text-[rgb(var(--ink3))]">{e.time || "—"}</span>
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: `rgb(${CATS[e.cat]?.c || "var(--mute)"})` }} />
              <span className="flex-1 min-w-0 truncate text-[14px] text-[rgb(var(--ink))]">{e.title}</span>
            </li>
          ))}
          {!todayEvents.length && <li className="text-[13px] text-[rgb(var(--faint))] py-2">Nothing scheduled today</li>}
        </ul>
      </Card>

      <Card title="Tasks" icon={ListChecks} right={<span className="font-mono text-[12px] text-[rgb(var(--mute))]">{openTasks.length} open</span>}>
        <ul className="space-y-2">
          {[...openTasks, ...doneTasks].map((t) => (
            <li key={t.id} className="flex items-center gap-3 rounded-xl bg-[rgb(var(--bg))] border border-[rgb(var(--line))] pl-2.5 pr-1 py-1.5">
              <button aria-label={t.done ? "Mark not done" : "Mark done"} onClick={() => { set((p) => ({ tasks: p.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done, doneAt: x.done ? null : Date.now() } : x)) })); if (!t.done) notify("Done", CHEERS[Math.floor(Math.random() * CHEERS.length)]); }}
                className={`w-7 h-7 shrink-0 rounded-full border-2 flex items-center justify-center active:scale-90 transition-transform ${t.done ? "bg-[rgb(var(--good))] border-[rgb(var(--good))] text-[rgb(var(--bg))]" : "border-[rgb(var(--faint))]"}`}>
                {t.done && <Check size={15} strokeWidth={3} className="chk-pop" />}
              </button>
              <span className="flex-1 min-w-0 py-1">
                <span className={`block text-[15px] ${t.done ? "line-through text-[rgb(var(--mute))]" : "text-[rgb(var(--ink))]"}`}>{t.t}</span>
                {t.s && !t.done && <span className="block text-[12px] text-[rgb(var(--mute))]">First step: {t.s}</span>}
              </span>
              {!t.done && <button onClick={() => { startTimer(120, t.t); notify("Just 2 minutes", t.s ? `First step: ${t.s}` : "Stop after 2 if you want."); try { scrollerRef.current?.scrollTo({ top: 0, behavior: "smooth" }); } catch {} }} className="h-8 px-2.5 rounded-full border border-[rgb(var(--line))] font-mono text-[12px] text-[rgb(var(--acc))] active:scale-95 transition-transform whitespace-nowrap">2 min</button>}
              <button aria-label="Delete" onClick={() => set((p) => ({ tasks: p.tasks.filter((x) => x.id !== t.id) }))} className="w-9 h-9 flex items-center justify-center text-[rgb(var(--faint))] hover:text-[rgb(var(--bad))]"><Trash2 size={14} /></button>
            </li>
          ))}
          {!s.tasks.length && <li className="text-[13px] text-[rgb(var(--faint))] py-1">Nothing here. Add one small thing.</li>}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); if (!taskForm.t.trim()) return; set((p) => ({ tasks: [{ id: uid(), t: taskForm.t.trim(), s: taskForm.s.trim(), done: false }, ...p.tasks] })); setTaskForm({ t: "", s: "" }); }} className="mt-4 space-y-2">
          <input value={taskForm.t} onChange={(e) => setTaskForm({ ...taskForm, t: e.target.value })} placeholder="New task" maxLength={80} className={inputCls} />
          <div className="flex gap-2">
            <input value={taskForm.s} onChange={(e) => setTaskForm({ ...taskForm, s: e.target.value })} placeholder="Tiny first step (optional)" maxLength={80} className={inputCls + " flex-1 min-w-0 !w-auto"} />
            <Btn variant="primary" type="submit" aria-label="Add task"><Plus size={16} /></Btn>
          </div>
        </form>
      </Card>
    </div>
  );

  /* ================= GOALS ================= */
  const [goalForm, setGoalForm] = useState({ n: "", target: "5", u: "this week" });
  const bumpGoal = (g, d) => {
    set((p) => ({ goals: p.goals.map((x) => (x.id === g.id ? { ...x, c: Math.max(0, x.c + d) } : x)) }));
    if (d > 0 && g.c + 1 === g.target) notify("Goal reached", `${g.n}: ${g.target} ${g.u}`);
  };
  const reached = s.goals.filter((g) => g.c >= g.target).length;
  const GoalsView = (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card title="Your goals" icon={Target} className="md:col-span-2 lg:col-span-2" right={<span className="font-mono text-[12px] text-[rgb(var(--mute))]">{reached} / {s.goals.length}</span>}>
        <div className="space-y-5">
          {s.goals.map((g) => (
            <div key={g.id}>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[15px] text-[rgb(var(--ink))] truncate">{g.n}</div>
                  <div className="font-mono text-[12px] text-[rgb(var(--mute))]"><span className="text-[rgb(var(--ink))] text-[17px]">{g.c}</span> / {g.target} · <span>{g.u}</span></div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button aria-label="Delete" onClick={() => set((p) => ({ goals: p.goals.filter((x) => x.id !== g.id) }))} className="w-9 h-9 flex items-center justify-center text-[rgb(var(--faint))] hover:text-[rgb(var(--bad))]"><Trash2 size={14} /></button>
                  <button aria-label="Minus one" onClick={() => bumpGoal(g, -1)} className="w-10 h-10 rounded-full border border-[rgb(var(--line))] flex items-center justify-center text-[rgb(var(--ink3))] active:scale-90 transition-transform"><Minus size={16} /></button>
                  <button aria-label="Plus one" onClick={() => bumpGoal(g, 1)} className="w-10 h-10 rounded-full bg-[rgb(var(--ink))] text-[rgb(var(--bg))] flex items-center justify-center active:scale-90 transition-transform"><Plus size={16} /></button>
                </div>
              </div>
              <div className="mt-2"><Bar value={g.c} max={g.target} tone={g.c >= g.target ? "emerald" : "sky"} /></div>
            </div>
          ))}
          {!s.goals.length && <div className="text-[13px] text-[rgb(var(--faint))]">No goals yet. Start with something small.</div>}
        </div>
      </Card>
      <Card title="New goal" icon={Plus}>
        <form onSubmit={(e) => { e.preventDefault(); if (!goalForm.n.trim()) return; set((p) => ({ goals: [...p.goals, { id: uid(), n: goalForm.n.trim(), c: 0, target: Math.max(1, parseInt(goalForm.target) || 1), u: goalForm.u }] })); setGoalForm({ ...goalForm, n: "" }); }} className="space-y-3">
          <input value={goalForm.n} onChange={(e) => setGoalForm({ ...goalForm, n: e.target.value })} placeholder="e.g. Go for a walk" maxLength={60} className={inputCls} />
          <div className="flex gap-2 items-center">
            <span className="text-[13px] text-[rgb(var(--mute))] w-14">Target</span>
            <input type="number" inputMode="numeric" min="1" value={goalForm.target} onChange={(e) => setGoalForm({ ...goalForm, target: e.target.value })} className={inputCls + " font-mono !w-24"} />
          </div>
          <Chips items={[["today", "today"], ["this week", "this week"], ["this month", "this month"]]} value={goalForm.u} onChange={(u) => setGoalForm({ ...goalForm, u })} />
          <Btn variant="primary" type="submit" className="w-full"><Plus size={16} /> Add goal</Btn>
        </form>
      </Card>
    </div>
  );

  /* ================= CALENDAR (My Bimax calendar) ================= */
  const [calMonth, setCalMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [calDir, setCalDir] = useState(1);
  const [calSel, setCalSel] = useState(localDate());
  const [evForm, setEvForm] = useState({ title: "", cat: "appt", time: "09:00" });
  const byDate = useMemo(() => { const m = {}; (s.events || []).forEach((e) => { (m[e.date] = m[e.date] || []).push(e); }); return m; }, [s.events]);
  const [calPicker, setCalPicker] = useState(false);
  const [pickYear, setPickYear] = useState(() => new Date().getFullYear());
  const calSwipe = useRef(null);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthHasEvents = (y, m) => { const pre = `${y}-${pad(m + 1)}`; return (s.events || []).some((e) => e.date.startsWith(pre)); };
  const jumpTo = (y, m) => { const cur = calMonth.getFullYear() * 12 + calMonth.getMonth(); setCalDir(y * 12 + m > cur ? 1 : -1); setCalMonth(new Date(y, m, 1)); setCalPicker(false); };
  const shiftMonth = (n) => { setCalDir(n); setCalMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1)); };
  const monthCells = (() => {
    const first = calMonth, offset = (first.getDay() + 6) % 7;
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(localDate(new Date(first.getFullYear(), first.getMonth(), d)));
    while (cells.length % 7) cells.push(null);
    return cells;
  })();
  const selEvents = (byDate[calSel] || []).slice().sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  const upcoming = (s.events || []).filter((e) => e.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 6);
  const dayLabel = (d) => parseLocal(d).toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long" });
  const CalendarView = (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2">
        <div className="flex items-center gap-1 mb-3">
          <button onClick={() => { setPickYear(calMonth.getFullYear()); setCalPicker((v) => !v); }} className="flex-1 min-w-0 flex items-center gap-1.5 h-10 -ml-1 px-1 rounded-xl text-left whitespace-nowrap [overflow-wrap:normal] overflow-hidden active:opacity-60">
            <span className="text-[19px] font-semibold tracking-tight text-[rgb(var(--ink))]">{calMonth.toLocaleDateString(LOC(), { month: "long" })}</span>
            <span className="text-[19px] text-[rgb(var(--mute))]">{calMonth.getFullYear()}</span>
            <ChevronDown size={18} className={`text-[rgb(var(--acc))] transition-transform duration-300 ${calPicker ? "rotate-180" : ""}`} />
          </button>
          {!calPicker && <>
            <button onClick={() => shiftMonth(-1)} aria-label="Previous month" className="w-10 h-10 rounded-full flex items-center justify-center text-[rgb(var(--acc))] hover:bg-[rgb(var(--hover))] active:scale-90 transition-transform"><ChevronLeft size={20} /></button>
            <button onClick={() => shiftMonth(1)} aria-label="Next month" className="w-10 h-10 rounded-full flex items-center justify-center text-[rgb(var(--acc))] hover:bg-[rgb(var(--hover))] active:scale-90 transition-transform"><ChevronRight size={20} /></button>
          </>}
          <button onClick={() => { const d = new Date(); jumpTo(d.getFullYear(), d.getMonth()); setCalSel(today); }} className="h-8 px-3 ml-1 rounded-full text-[12px] border border-[rgb(var(--line))] text-[rgb(var(--ink2))] active:scale-95 transition-transform">Today</button>
        </div>
        {calPicker ? (
          <div className="pop-item">
            <div className="flex items-center justify-between mb-3">
              <button onClick={() => setPickYear((y) => y - 1)} aria-label="Previous year" className="w-10 h-10 rounded-full flex items-center justify-center text-[rgb(var(--acc))] active:scale-90"><ChevronLeft size={20} /></button>
              <span className="font-mono text-[17px] text-[rgb(var(--ink))]">{pickYear}</span>
              <button onClick={() => setPickYear((y) => y + 1)} aria-label="Next year" className="w-10 h-10 rounded-full flex items-center justify-center text-[rgb(var(--acc))] active:scale-90"><ChevronRight size={20} /></button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {MONTHS.map((m, i) => {
                const isCur = calMonth.getFullYear() === pickYear && calMonth.getMonth() === i;
                const isNow = new Date().getFullYear() === pickYear && new Date().getMonth() === i;
                return (
                  <button key={m} onClick={() => jumpTo(pickYear, i)} className={`relative h-12 rounded-2xl text-[15px] transition-colors active:scale-95 ${isCur ? "bg-[rgb(var(--ink))] text-[rgb(var(--bg))] font-semibold" : isNow ? "border border-[rgb(var(--acc))] text-[rgb(var(--acc))]" : "bg-[rgb(var(--bg))] text-[rgb(var(--ink2))]"}`}>
                    {new Date(2000, i, 1).toLocaleDateString(LOC(), { month: "short" }).replace(".", "")}
                    {monthHasEvents(pickYear, i) && <span className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${isCur ? "bg-[rgb(var(--bg))]" : "bg-[rgb(var(--acc))]"}`} />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : <>
          <div className="grid grid-cols-7 text-center text-[11px] text-[rgb(var(--mute))] mb-1">
            {(lang === "sv" ? ["M", "T", "O", "T", "F", "L", "S"] : ["M", "T", "W", "T", "F", "S", "S"]).map((d, i) => <div key={i} data-notr>{d}</div>)}
          </div>
          <div key={calMonth.toISOString()} className="cal-grid grid grid-cols-7 gap-y-1" style={{ "--cdir": calDir, touchAction: "pan-y" }}
            onPointerDown={(e) => { calSwipe.current = { x: e.clientX, y: e.clientY }; }}
            onPointerUp={(e) => { const st = calSwipe.current; calSwipe.current = null; if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { calSwipe.swiped = true; setTimeout(() => (calSwipe.swiped = false), 60); shiftMonth(dx < 0 ? 1 : -1); } }}
            onClickCapture={(e) => { if (calSwipe.swiped) { e.stopPropagation(); e.preventDefault(); } }}>
            {monthCells.map((d, i) => {
              if (!d) return <div key={i} />;
              const evs = byDate[d] || [];
              const isSel = d === calSel, isToday = d === today;
              return (
                <button key={d} onClick={() => setCalSel(d)} className="h-12 flex flex-col items-center justify-start pt-1 rounded-xl active:scale-90 transition-transform">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-[14px] font-mono transition-colors ${isSel ? "bg-[rgb(var(--ink))] text-[rgb(var(--bg))]" : isToday ? "ring-1 ring-[rgb(var(--acc))] text-[rgb(var(--acc))]" : "text-[rgb(var(--ink2))]"}`}>{Number(d.slice(8))}</span>
                  <span className="flex gap-[3px] mt-0.5 h-1.5">
                    {[...new Set(evs.map((e) => e.cat))].slice(0, 3).map((c) => <span key={c} className="w-1.5 h-1.5 rounded-full" style={{ background: `rgb(${CATS[c]?.c || "var(--mute)"})` }} />)}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
            {Object.entries(CATS).map(([k, v]) => <span key={k} className="inline-flex items-center gap-1.5 text-[11px] text-[rgb(var(--mute))]"><span className="w-1.5 h-1.5 rounded-full" style={{ background: `rgb(${v.c})` }} />{v.label}</span>)}
          </div>
          <div className="mt-1 text-[11px] text-[rgb(var(--faint))]">Swipe to change month · tap the month name to jump</div>
        </>}
      </Card>

      <Card title={dayLabel(calSel)} icon={Calendar}>
        <ul key={calSel} className="tab-in space-y-2">
          {selEvents.map((e) => (
            <li key={e.id} className="flex items-start gap-3 rounded-xl bg-[rgb(var(--bg))] border border-[rgb(var(--line))] px-3 py-2.5">
              <span className="mt-1.5 w-2 h-2 rounded-full shrink-0" style={{ background: `rgb(${CATS[e.cat]?.c || "var(--mute)"})` }} />
              <span className="flex-1 min-w-0">
                <span className="block text-[15px] text-[rgb(var(--ink))] sel">{e.title}</span>
                <span className="block text-[12px] text-[rgb(var(--mute))]"><span className="font-mono">{e.time || "—"}</span> · {CATS[e.cat]?.label}</span>
              </span>
              <button aria-label="Delete" onClick={() => set((p) => ({ events: p.events.filter((x) => x.id !== e.id) }))} className="w-9 h-9 -mr-1 flex items-center justify-center text-[rgb(var(--faint))] hover:text-[rgb(var(--bad))]"><Trash2 size={14} /></button>
            </li>
          ))}
          {!selEvents.length && <li className="text-[13px] text-[rgb(var(--faint))] py-1">Free day</li>}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); if (!evForm.title.trim()) return; set((p) => ({ events: [...(p.events || []), { id: uid(), date: calSel, time: evForm.time, title: evForm.title.trim(), cat: evForm.cat }] })); setEvForm({ ...evForm, title: "" }); }} className="mt-4 space-y-2">
          <input value={evForm.title} onChange={(e) => setEvForm({ ...evForm, title: e.target.value })} placeholder="Add event" maxLength={80} className={inputCls} />
          <Chips items={Object.entries(CATS).map(([k, v]) => [k, v.label, v.c])} value={evForm.cat} onChange={(cat) => setEvForm({ ...evForm, cat })} />
          <div className="flex gap-2">
            <input type="time" value={evForm.time} onChange={(e) => setEvForm({ ...evForm, time: e.target.value })} aria-label="Time" className={inputCls + " font-mono flex-1 min-w-0 !w-auto"} />
            <Btn variant="primary" type="submit" aria-label="Add event"><Plus size={16} /></Btn>
          </div>
        </form>
      </Card>

      <Card title="Coming up" icon={Clock} className="md:col-span-2 lg:col-span-3">
        <ul className="divide-y divide-[rgb(var(--line))]">
          {upcoming.map((e) => (
            <li key={e.id}>
              <button onClick={() => { const d = parseLocal(e.date); setCalMonth(new Date(d.getFullYear(), d.getMonth(), 1)); setCalSel(e.date); try { scrollerRef.current?.scrollTo({ top: 0, behavior: "smooth" }); } catch {} }} className="w-full flex items-center gap-3 py-2.5 text-left active:opacity-60">
                <span className="font-mono text-[13px] w-16 shrink-0 text-[rgb(var(--ink3))]">{shortDate(e.date)}</span>
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: `rgb(${CATS[e.cat]?.c})` }} />
                <span className="flex-1 min-w-0 truncate text-[14px] text-[rgb(var(--ink))]">{e.title}</span>
                <span className="font-mono text-[12px] text-[rgb(var(--mute))]">{Math.round((parseLocal(e.date) - parseLocal(today)) / D)}d</span>
              </button>
            </li>
          ))}
          {!upcoming.length && <li className="text-[13px] text-[rgb(var(--faint))] py-2">Nothing upcoming</li>}
        </ul>
      </Card>
    </div>
  );

  /* ================= WISHLIST ================= */
  const [wishForm, setWishForm] = useState({ n: "", p: "", cool: 3 * D });
  const decide = (w, bought) => {
    set((p) => ({ wish: p.wish.filter((x) => x.id !== w.id), hist: [{ n: w.n, p: w.p, b: bought, at: Date.now() }, ...p.hist].slice(0, 30), saved: p.saved + (bought ? 0 : w.p), spent: p.spent + (bought ? w.p : 0) }));
    if (!bought) notify("Let go", `You kept ${kr(w.p)}.`);
  };
  const WishView = (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card title="Impulse control" icon={PiggyBank}>
        <div className="grid grid-cols-2 gap-4">
          <Stat label="Saved by letting go" value={Math.round(s.saved).toLocaleString("sv-SE")} unit="kr" />
          <Stat label="Bought after waiting" value={Math.round(s.spent).toLocaleString("sv-SE")} unit="kr" />
        </div>
      </Card>

      <Card title="Cooling off" icon={Hourglass} className="md:row-span-2 lg:col-span-2">
        <ul className="space-y-2">
          {s.wish.map((w) => {
            const rem = w.added + w.cool - nowMs, hrs = s.wage > 0 ? w.p / s.wage : 0;
            return (
              <li key={w.id} className="rounded-xl bg-[rgb(var(--bg))] border border-[rgb(var(--line))] px-3 py-2.5">
                <div className="flex items-start gap-3">
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] text-[rgb(var(--ink))] sel">{w.n}</span>
                    <span className="block text-[12px] text-[rgb(var(--mute))]"><span className="font-mono">{kr(w.p)}</span>{hrs ? <> · <span>{`about ${hrs.toFixed(1)} h of work`}</span></> : null}</span>
                  </span>
                  {rem > 0
                    ? <span className="shrink-0 inline-flex px-2.5 py-1 rounded-full border font-mono text-[12px] text-[rgb(var(--warn))] border-[rgb(var(--warn)/0.4)] bg-[rgb(var(--warn)/0.1)] whitespace-nowrap">{`${dur(rem)} left`}</span>
                    : <span className="shrink-0 inline-flex px-2.5 py-1 rounded-full border text-[12px] text-[rgb(var(--good))] border-[rgb(var(--good)/0.4)] bg-[rgb(var(--good)/0.1)]">Ready</span>}
                  <button aria-label="Delete" onClick={() => set((p) => ({ wish: p.wish.filter((x) => x.id !== w.id) }))} className="w-8 h-8 -mr-1 -mt-0.5 flex items-center justify-center text-[rgb(var(--faint))] hover:text-[rgb(var(--bad))]"><Trash2 size={14} /></button>
                </div>
                {rem > 0
                  ? <div className="mt-2"><Bar value={w.cool - rem} max={w.cool} tone="amber" /></div>
                  : <div className="pop-item">
                      <div className="mt-2 text-[13px] text-[rgb(var(--ink3))]">Cooling-off is over. Do you still want it?</div>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <Btn onClick={() => decide(w, true)}><Wallet size={15} /> Buy it</Btn>
                        <Btn variant="primary" onClick={() => decide(w, false)}><Check size={15} /> Let it go</Btn>
                      </div>
                    </div>}
              </li>
            );
          })}
          {!s.wish.length && <li className="text-[13px] text-[rgb(var(--faint))] py-1">Nothing cooling off. Impulse under control.</li>}
        </ul>
      </Card>

      <Card title="Want something?" icon={ShoppingBag}>
        <form onSubmit={(e) => { e.preventDefault(); const p = parseFloat(wishForm.p); if (!wishForm.n.trim() || !(p > 0)) return; set((st) => ({ wish: [{ id: uid(), n: wishForm.n.trim(), p, added: Date.now(), cool: wishForm.cool }, ...st.wish] })); setWishForm({ ...wishForm, n: "", p: "" }); notify("Timer started", `You'll be asked again in ${WAITS.find((x) => x[0] === wishForm.cool)?.[1] || dur(wishForm.cool)}.`); }} className="space-y-3">
          <input value={wishForm.n} onChange={(e) => setWishForm({ ...wishForm, n: e.target.value })} placeholder="What do you want to buy?" maxLength={60} className={inputCls} />
          <div className="flex gap-2 items-center">
            <span className="text-[13px] text-[rgb(var(--mute))] w-14">Price</span>
            <input type="number" inputMode="decimal" min="1" value={wishForm.p} onChange={(e) => setWishForm({ ...wishForm, p: e.target.value })} placeholder="0" className={inputCls + " font-mono flex-1 min-w-0 !w-auto"} />
            <span className="font-mono text-[13px] text-[rgb(var(--mute))]">kr</span>
          </div>
          <div>
            <div className="mb-1.5 text-[12px] text-[rgb(var(--mute))]">Wait</div>
            <Chips items={WAITS.map(([v, l]) => [v, l])} value={wishForm.cool} onChange={(cool) => setWishForm({ ...wishForm, cool })} />
          </div>
          <Btn variant="primary" type="submit" className="w-full"><Hourglass size={15} /> Start cooling-off timer</Btn>
        </form>
        <div className="mt-5 pt-4 border-t border-[rgb(var(--line))]">
          <div className="text-[13px] text-[rgb(var(--ink3))]">Your hourly take-home pay</div>
          <div className="mt-1.5 flex gap-2 items-center">
            <input type="number" inputMode="numeric" min="0" value={s.wage || ""} onChange={(e) => set({ wage: Math.max(0, parseFloat(e.target.value) || 0) })} className={inputCls + " font-mono !w-28"} />
            <span className="font-mono text-[13px] text-[rgb(var(--mute))]">kr/h</span>
          </div>
          <div className="mt-1 text-[11px] text-[rgb(var(--faint))]">Prices are shown as hours of work.</div>
        </div>
      </Card>

      <Card title="Decided" icon={Check} className="md:col-span-2 lg:col-span-3">
        <ul className="divide-y divide-[rgb(var(--line))]">
          {s.hist.slice(0, 8).map((h, i) => (
            <li key={i} className="flex items-center gap-3 py-2.5">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: `rgb(${h.b ? "var(--mute)" : "var(--good)"})` }} />
              <span className="flex-1 min-w-0 truncate text-[14px] text-[rgb(var(--ink))]">{h.n}</span>
              <span className="text-[12px] text-[rgb(var(--mute))]">{h.b ? "Bought" : "Let go"}</span>
              <span className="font-mono text-[13px] text-[rgb(var(--ink3))] w-24 text-right">{kr(h.p)}</span>
            </li>
          ))}
          {!s.hist.length && <li className="text-[13px] text-[rgb(var(--faint))] py-2">Decisions you make after waiting show up here.</li>}
        </ul>
      </Card>
    </div>
  );

  /* ================= More menu + Backup sheet ================= */
  const [sheet, setSheet] = useState(false);
  const [menu, setMenu] = useState(null);
  const [importText, setImportText] = useState("");
  const [msg, setMsg] = useState("");
  const [pasteOpen, setPasteOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dragY, setDragY] = useState(0);
  const drag = useRef(null);
  const flash = (t) => { setMsg(t); clearTimeout(flash.t); flash.t = setTimeout(() => setMsg(""), 2600); };
  const exportJson = () => JSON.stringify(s, null, 2);
  const doImport = (txt) => {
    try { const d = JSON.parse(txt); if (!d || typeof d !== "object") throw 0; setS({ ...emptyState(), ...d, v: 1 }); flash("Backup restored"); setImportText(""); setPasteOpen(false); }
    catch { flash("That isn't a valid backup"); }
  };
  const download = () => {
    try { const blob = new Blob([exportJson()], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `begin-backup-${localDate()}.json`; a.click(); flash("Saving file…"); }
    catch { flash("Copy blocked by the browser"); }
  };
  const copyBackup = async () => { try { await navigator.clipboard.writeText(exportJson()); flash("Backup copied"); } catch { flash("Copy blocked by the browser"); } };
  const openSheet = () => { setMsg(""); setPasteOpen(false); setConfirmReset(false); setDragY(0); setSheet("open"); };
  const closeSheet = () => { setSheet((v) => (v ? "closing" : v)); setTimeout(() => { setSheet(false); setDragY(0); }, 300); };
  const openMenu = (e) => { const r = e.currentTarget.getBoundingClientRect(); setMenu((m) => (m && !m.closing ? null : { rect: { top: r.top, left: r.left, right: r.right, bottom: r.bottom }, closing: false })); };
  const closeMenu = (then) => { setMenu((m) => (m ? { ...m, closing: true } : m)); setTimeout(() => { setMenu(null); then && then(); }, 150); };
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { if (menu) closeMenu(); else if (sheet) closeSheet(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  const menuPos = (() => {
    if (!menu) return {};
    const W = window.innerWidth, H = window.innerHeight, r = menu.rect, M = 12;
    let sat = 0;
    try { const pr = document.createElement("div"); pr.style.cssText = "position:fixed;top:0;height:env(safe-area-inset-top);visibility:hidden"; document.body.appendChild(pr); sat = pr.offsetHeight; pr.remove(); } catch {}
    const leftSide = r.left < W / 2;
    const h = leftSide ? { left: r.right + 10 } : (r.top > H - 110 ? { right: Math.max(10, W - r.right) } : { right: W - r.left + 10 });
    const maxHeight = `calc(100dvh - ${sat + M}px - env(safe-area-inset-bottom) - ${M}px)`;
    if (r.top > H - 110) return { ...h, bottom: H - r.top + 10, maxHeight, transformOrigin: `bottom ${leftSide ? "left" : "right"}` };
    // horizontal pill at the very top (unfolded portrait): drop straight down below the button
    if (!leftSide && r.bottom < 140) return { right: Math.max(10, W - r.right), top: r.bottom + 8, maxHeight, transformOrigin: "top right" };
    // anchor in the upper half: drop down from its top edge; otherwise grow up from its bottom edge
    if ((r.top + r.bottom) / 2 < H / 2) return { ...h, top: Math.max(sat + 8, r.top), maxHeight, transformOrigin: `top ${leftSide ? "left" : "right"}` };
    return { ...h, bottom: Math.max(M, H - r.bottom), maxHeight, transformOrigin: `bottom ${leftSide ? "left" : "right"}` };
  })();

  const MENU_ITEMS = [
    { icon: Languages, label: lang === "sv" ? "Språk: Svenska" : "Language: English", sub: lang === "sv" ? "Tryck för English" : "Tap for Svenska", run: () => setLang(lang === "sv" ? "en" : "sv") },
    { icon: Database, label: "Backup & data", sub: "Copy, save or restore", run: openSheet },
    { icon: Sparkles, label: "Load sample data", sub: "Replace with example tasks and goals", run: () => { setS(sampleState()); notify("Sample data loaded", ""); } },
    { icon: UnfoldHorizontal, label: "Preview unfold", run: () => playAnim("unfold") },
    { icon: FoldHorizontal, label: "Preview fold", run: () => playAnim("fold") },
  ];
  const Menu = menu && (
    <div className="fixed inset-0 z-50" onClick={() => closeMenu()}>
      <div role="menu" className={`pop ${menu.closing ? "closing" : ""} fixed min-w-[232px] overflow-y-auto overscroll-contain p-1.5 rounded-2xl bg-[rgb(var(--card)/0.92)] backdrop-blur-xl border border-[rgb(var(--line))] shadow-[0_16px_48px_rgba(0,0,0,0.35)]`} style={menuPos} onClick={(e) => e.stopPropagation()}>
        {MENU_ITEMS.map((it, i) => (
          <button key={it.label} role="menuitem" onClick={() => closeMenu(it.run)} className="pop-item w-full min-h-[48px] flex items-center gap-3 px-3 rounded-xl text-left hover:bg-[rgb(var(--hover))] active:bg-[rgb(var(--hover))] active:scale-[0.98] transition-transform" style={{ animationDelay: `${40 + i * 30}ms` }}>
            <it.icon size={18} className="text-[rgb(var(--ink3))] shrink-0" />
            <span className="min-w-0">
              <span className="block text-[15px] text-[rgb(var(--ink))]">{it.label}</span>
              {it.sub && <span className="block text-[12px] text-[rgb(var(--mute))]">{it.sub}</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
  const onDragStart = (e) => { drag.current = { y: e.clientY, t: Date.now() }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const onDragMove = (e) => { if (!drag.current) return; const d = e.clientY - drag.current.y; setDragY(d > 0 ? d : d / 6); };
  const onDragEnd = (e) => { if (!drag.current) return; const d = e.clientY - drag.current.y, v = d / Math.max(1, Date.now() - drag.current.t); drag.current = null; if (d > 110 || v > 0.6) closeSheet(); else setDragY(0); };
  const Backup = sheet && (
    <div className={`scrim ${sheet === "closing" ? "closing" : ""} fixed inset-0 z-50 bg-black/50 flex items-end md:items-center justify-center md:p-3`} onClick={closeSheet}>
      <div role="dialog" aria-label="Backup & data" className={`sheet min-w-0 ${sheet === "closing" ? "closing" : ""} bg-[rgb(var(--card))] border border-[rgb(var(--line))] rounded-t-[28px] md:rounded-[24px] w-full max-w-md max-h-[88dvh] flex flex-col [overflow:clip]`}
        style={{ paddingBottom: "max(18px, env(safe-area-inset-bottom))", "--dy": `${Math.max(0, dragY)}px`, ...(sheet === "open" && dragY ? { transform: `translateY(${dragY}px)`, transition: "none" } : sheet === "open" ? { transition: "transform .45s cubic-bezier(.32,.72,0,1)" } : {}) }}
        onClick={(e) => e.stopPropagation()}>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          <div className="sticky top-0 z-10 bg-[rgb(var(--card))] px-4 pt-2 pb-2 cursor-grab touch-none select-none" onPointerDown={onDragStart} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerCancel={onDragEnd}>
            <div className="mx-auto mb-2 h-[5px] w-10 rounded-full bg-[rgb(var(--faint))] md:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-[rgb(var(--ink))]">Backup & data</h2>
              <button onPointerDown={(e) => e.stopPropagation()} onClick={closeSheet} aria-label="Close" className="w-9 h-9 rounded-full bg-[rgb(var(--hover))] flex items-center justify-center text-[rgb(var(--ink3))] active:scale-90 transition-transform"><X size={16} /></button>
            </div>
          </div>
          <div className="px-4">
            <p className="text-[13px] text-[rgb(var(--mute))]">Everything is stored only on this device. Keep a copy somewhere safe.</p>
            <Group title="Export">
              <Row icon={ClipboardCopy} label="Copy backup" sub="Paste it into Notes or a message" onClick={copyBackup} right={<span />} />
              <Row icon={FileDown} label="Save as file" onClick={download} right={<span />} />
            </Group>
            <Group title="Restore">
              <Row icon={ClipboardPaste} label="Paste backup" onClick={() => setPasteOpen((v) => !v)} right={<ChevronRight size={16} className={`text-[rgb(var(--faint))] transition-transform duration-300 ${pasteOpen ? "rotate-90" : ""}`} />} />
              <div className={`expand ${pasteOpen ? "open" : ""}`}>
                <div>
                  <div className="p-3 space-y-2">
                    <textarea value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="Paste backup here" className="w-full h-24 bg-[rgb(var(--card))] border border-[rgb(var(--line))] rounded-xl p-2 font-mono text-base text-[rgb(var(--ink))] focus:outline-none focus:border-[rgb(var(--ink3))]" />
                    <Btn variant="primary" className="w-full rounded-xl" onClick={() => doImport(importText)}>Restore from pasted backup</Btn>
                  </div>
                </div>
              </div>
            </Group>
            <Group>
              <Row icon={RotateCcw} danger label={confirmReset ? "Tap again to erase everything" : "Reset to empty"} onClick={() => { if (confirmReset) { setS(emptyState()); setConfirmReset(false); flash("Cleared"); } else { setConfirmReset(true); setTimeout(() => setConfirmReset(false), 3500); } }} right={<span />} />
            </Group>
            <div className={`mt-4 h-9 flex items-center justify-center text-[13px] transition-opacity duration-300 ${msg ? "opacity-100" : "opacity-0"}`}>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgb(var(--ink))] text-[rgb(var(--bg))]"><Check size={14} />{msg || " "}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /* ================= Nav + shell (My Bimax) ================= */
  const NAV = [
    { id: "now", label: "Now", icon: Timer },
    { id: "goals", label: "Goals", icon: Target },
    { id: "cal", label: "Calendar", icon: CalendarDays },
    { id: "wish", label: "Wishlist", icon: ShoppingBag },
  ];
  const VIEWS = { now: NowView, goals: GoalsView, cal: CalendarView, wish: WishView };
  const TITLES = { now: "Now", goals: "Goals", cal: "Calendar", wish: "Wishlist" };
  const tabIdx = NAV.findIndex((n) => n.id === tab);

  const [scrub, setScrub] = useState(null);
  const scrubRef = useRef(null);
  const suppressClick = useRef(false);
  const scrubTo = (kind, el, e) => {
    const items = [...el.querySelectorAll("[data-tab]")];
    let best = 0, bd = Infinity;
    items.forEach((b, i) => { const r = b.getBoundingClientRect(); const d = kind === "rail" ? Math.abs(e.clientY - (r.top + r.height / 2)) : Math.abs(e.clientX - (r.left + r.width / 2)); if (d < bd) { bd = d; best = i; } });
    const id = NAV[Math.min(NAV.length - 1, best)]?.id;
    if (id && id !== scrubRef.current.last) { scrubRef.current.last = id; go(id); }
  };
  const scrubHandlers = (kind) => ({
    onPointerDown: (e) => {
      if (e.button > 0 || !e.target.closest("[data-tab]")) return;
      const el = e.currentTarget, pid = e.pointerId, x = e.clientX, y = e.clientY;
      const start = (ev) => { const st = scrubRef.current; if (!st || st.active) return; st.active = true; setScrub(kind); try { el.setPointerCapture(pid); } catch {} try { navigator.vibrate?.(8); } catch {} scrubTo(kind, el, ev); };
      scrubRef.current = { el, pid, x, y, active: false, last: tab, start, timer: setTimeout(() => start(e), 280) };
    },
    onPointerMove: (e) => {
      const st = scrubRef.current; if (!st || st.pid !== e.pointerId) return;
      if (!st.active) { const d = kind === "bar" ? Math.abs(e.clientX - st.x) : Math.abs(e.clientY - st.y); if (d > 10) { clearTimeout(st.timer); st.start(e); } return; }
      scrubTo(kind, st.el, e);
    },
    onPointerUp: () => { const st = scrubRef.current; if (!st) return; clearTimeout(st.timer); if (st.active) { suppressClick.current = true; setTimeout(() => (suppressClick.current = false), 50); } scrubRef.current = null; setScrub(null); },
    onPointerCancel: () => { const st = scrubRef.current; if (st) clearTimeout(st.timer); scrubRef.current = null; setScrub(null); },
    onClickCapture: (e) => { if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); } },
    onContextMenu: (e) => e.preventDefault(),
  });

  const Logo = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="rgb(var(--ink))" strokeWidth="2.4" />
      <path d="M12 12 V3 A9 9 0 0 1 20.2 15.7 Z" fill="rgb(var(--acc))" />
    </svg>
  );

  return (
    <div className={`fixed inset-0 overflow-hidden bg-[rgb(var(--bg))] text-[rgb(var(--ink))] ${boot ? "booting" : ""} ${relayout && !anim ? "relayout" : ""} ${scrub ? "scrubbing" : ""} m-${mode} ${span ? "spanned" : ""} ${anim ? (anim.type === "unfold" ? "unfold-run" : "fold-run") : ""}`} style={{ fontFamily: "Inter, system-ui, sans-serif", "--hinge": `${span ? span.hinge : 0}px` }}>
      <style>{UNFOLD_CSS}</style>

      {hasSidebar && (
        <aside className="flex fixed inset-y-0 left-0 z-30 flex-col border-r border-[rgb(var(--line))] bg-[rgb(var(--bg))] px-3" style={{ width: 240, paddingTop: "max(20px, calc(env(safe-area-inset-top) + 10px))", paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}>
          <div className="flex items-center gap-2.5 px-2"><Logo size={28} /><div className="text-[19px] font-semibold tracking-tight text-[rgb(var(--ink))]">Begin</div></div>
          <div className="px-2 font-mono text-[11px] text-[rgb(var(--mute))] mt-1 mb-5">focus · goals · impulse control</div>
          <nav className="space-y-1">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => go(n.id)} className={`w-full min-h-[48px] flex items-center gap-3.5 px-3 rounded-2xl text-[15px] transition-colors ${tab === n.id ? "bg-[rgb(var(--card))] text-[rgb(var(--ink))]" : "text-[rgb(var(--ink2))] hover:bg-[rgb(var(--hover))]"}`}>
                <n.icon size={20} className="shrink-0" /> <span className="truncate">{n.label}</span>
              </button>
            ))}
          </nav>
          <div className="mt-auto flex items-center gap-2 pt-3">
            <button onClick={openMenu} aria-label="More" className="w-12 h-12 rounded-full bg-[rgb(var(--card))] border border-[rgb(var(--line))] flex items-center justify-center text-[rgb(var(--ink2))] active:scale-90 transition-transform"><MoreHorizontal size={20} /></button>
            <button onClick={pickForMe} aria-label="Stuck? Pick a task for me" className="ml-auto w-12 h-12 rounded-full bg-[rgb(var(--ink))] text-[rgb(var(--bg))] flex items-center justify-center shadow-md active:scale-90 transition-transform"><Sparkles size={20} /></button>
          </div>
        </aside>
      )}

      <div className="h-[100dvh] flex flex-col" style={{ paddingLeft: hasSidebar ? 240 : 0 }}>
        <header className="rail-pad shrink-0 relative z-30 bg-[rgb(var(--bg)/0.9)] backdrop-blur border-b border-[rgb(var(--line))] flex items-center gap-3" style={{ paddingTop: mode === "folded" || mode === "landscape" ? "14px" : "max(14px, calc(env(safe-area-inset-top) + 4px))", paddingBottom: "10px", paddingLeft: "max(20px, calc(env(safe-area-inset-left) + 8px))", paddingRight: "max(16px, env(safe-area-inset-right))" }}>
          <div className="min-w-0 flex-1">
            <div className={`${hasSidebar ? "hidden" : "flex"} items-center gap-1.5 text-[12px] leading-5 text-[rgb(var(--mute))]`}><Logo /><span className="font-semibold text-[rgb(var(--ink))]">Begin</span> <span className="font-mono">· {running ? mmss(left) : `${openTasks.length} open`}</span></div>
            <h1 className="text-[17px] leading-6 font-semibold truncate">{TITLES[tab]}</h1>
          </div>
        </header>

        <div className="rail-mar relative flex-1 min-h-0 overflow-hidden [overflow:clip]">
          <div ref={scrollerRef} onScroll={onScrollThumb} className="scroller absolute top-0 bottom-0 left-0 -right-6 pr-6 overflow-y-auto overflow-x-hidden">
            <main className={`p-3 md:p-4 lg:p-6 ${mode === "phone" ? "pb-24" : mode === "portrait" ? "pb-28" : "pb-6"} max-w-[1400px]`} style={{ paddingLeft: "max(12px, env(safe-area-inset-left))", paddingRight: "max(12px, env(safe-area-inset-right))" }}>
              <div key={tab} className="tab-in" style={{ "--dir": tabDir }}>{VIEWS[tab]}</div>
            </main>
          </div>
        </div>
      </div>

      {mode === "phone" && (
        <nav {...scrubHandlers("bar")} className="tabbar touch-none select-none [-webkit-touch-callout:none] fixed bottom-0 inset-x-0 z-40 bg-[rgb(var(--card)/0.96)] backdrop-blur border-t border-[rgb(var(--line))] grid" style={{ paddingBottom: "env(safe-area-inset-bottom)", gridTemplateColumns: `repeat(${NAV.length + 1}, minmax(0, 1fr))` }}>
          <div className="ind absolute top-1 bottom-1 left-0 px-1 pointer-events-none" style={{ width: `${100 / (NAV.length + 1)}%`, transform: `translateX(${tabIdx * 100}%)` }}><div className={`w-full h-full rounded-2xl bg-[rgb(var(--ink)/0.08)] transition-[opacity,transform] duration-300 ${scrub === "bar" ? "opacity-100 scale-100" : "opacity-0 scale-75"}`} /></div>
          <div className="ind absolute top-0 left-0 h-[2px] flex justify-center pointer-events-none" style={{ width: `${100 / (NAV.length + 1)}%`, transform: `translateX(${tabIdx * 100}%)` }}><div key={tab} className="blob-x h-full w-8 rounded-full bg-[rgb(var(--ink))]" /></div>
          {NAV.map((n) => (
            <button key={n.id} data-tab onClick={() => go(n.id)} className={`relative min-h-[50px] flex flex-col items-center justify-center gap-0.5 text-[10px] transition-[color,transform] duration-300 ${scrub === "bar" && tab === n.id ? "scale-[1.15] -translate-y-0.5" : "active:scale-90"} ${tab === n.id ? "text-[rgb(var(--ink))]" : "text-[rgb(var(--mute))]"}`}>
              <n.icon size={19} /><span className="truncate max-w-full px-0.5">{n.label}</span>
            </button>
          ))}
          <button onClick={openMenu} className="min-h-[50px] flex flex-col items-center justify-center gap-0.5 text-[10px] text-[rgb(var(--mute))]" aria-label="More"><MoreHorizontal size={19} />More</button>
        </nav>
      )}

      {/* ===== Duo unfolded portrait: centred icon tab bar at the bottom ===== */}
      {mode === "portrait" && (
        <nav key={"pb" + navKey} {...scrubHandlers("bar")} className="touch-none select-none [-webkit-touch-callout:none] fixed z-40 left-1/2 -translate-x-1/2 flex items-center p-1 rounded-[26px] bg-[rgb(var(--card)/0.96)] backdrop-blur-xl border border-[rgb(var(--line))] shadow-[0_8px_30px_rgba(0,0,0,0.3)]" style={{ bottom: "max(14px, calc(env(safe-area-inset-bottom) + 6px))" }} aria-label="Sections">
          <div className="ind absolute top-1 left-1 w-[64px] h-[48px] pointer-events-none" style={{ transform: `translateX(${tabIdx * 64}px)` }}><div key={tab} className={`blob-x w-full h-full rounded-[22px] bg-[rgb(var(--hover))] ${scrub === "bar" ? "scale-110" : ""}`} /></div>
          {NAV.map((n) => (
            <button key={n.id} data-tab onClick={() => go(n.id)} aria-label={n.label} title={n.label} className={`relative w-[64px] h-[48px] rounded-[22px] flex items-center justify-center transition-[color,transform] duration-300 ${scrub === "bar" && tab === n.id ? "scale-[1.15]" : "active:scale-90"} ${tab === n.id ? "text-[rgb(var(--ink))]" : "text-[rgb(var(--mute))]"}`}>
              <n.icon size={22} />
            </button>
          ))}
        </nav>
      )}

      {/* ===== Action pill (Pick for me + More): right side when folded / landscape, top-centre in portrait ===== */}
      {(mode === "folded" || mode === "landscape" || mode === "portrait") && (
        <div key={"ap" + navKey} className={`fixed z-40 flex ${mode === "portrait" ? "flex-row left-1/2 -translate-x-1/2" : "flex-col"} items-center gap-[2px] p-[2px] rounded-full bg-[rgb(var(--card)/0.96)] backdrop-blur-xl border border-[rgb(var(--line))] shadow-[0_8px_30px_rgba(0,0,0,0.25)]`}
          style={mode === "portrait" ? { top: "max(10px, calc(env(safe-area-inset-top) + 6px))" } : { right: "max(8px, calc(env(safe-area-inset-right) - 60px))", top: mode === "landscape" ? "96px" : "172px" }}>
          <button onClick={pickForMe} aria-label="Stuck? Pick a task for me" title="Stuck? Pick a task for me" className="w-[44px] h-[44px] rounded-full flex items-center justify-center text-[rgb(var(--warn))] active:scale-90 transition-transform"><Sparkles size={21} /></button>
          <button onClick={openMenu} aria-label="More" title="More" className="w-[44px] h-[44px] rounded-full flex items-center justify-center text-[rgb(var(--ink3))] active:scale-90 transition-transform"><MoreHorizontal size={21} /></button>
        </div>
      )}

      {/* ===== Duo folded / landscape: vertical tab pill on the right ===== */}
      {(mode === "folded" || mode === "landscape") && (
        <nav key={"rl" + navKey} {...scrubHandlers("rail")} className={`rail touch-none select-none [-webkit-touch-callout:none] flex fixed z-40 transition-transform duration-300 ${scrub === "rail" ? "scale-[1.04]" : ""} flex-col items-center gap-[2px] p-[2px] rounded-full bg-[rgb(var(--card)/0.96)] backdrop-blur-xl border border-[rgb(var(--line))] shadow-[0_8px_30px_rgba(0,0,0,0.25)]`} style={{ right: "max(8px, calc(env(safe-area-inset-right) - 60px))", bottom: "max(16px, calc(env(safe-area-inset-bottom) + 8px))" }} aria-label="Sections">
          <div className="ind absolute left-[2px] top-[2px] w-[44px] h-[44px] pointer-events-none" style={{ transform: `translateY(${tabIdx * 46}px)` }}><div key={tab} className={`blob-y w-full h-full rounded-full bg-[rgb(var(--ink))] transition-transform duration-300 ${scrub === "rail" ? "scale-[1.18] shadow-[0_6px_20px_rgba(0,0,0,0.35)]" : ""}`} /></div>
          {NAV.map((n) => (
            <button key={n.id} data-tab onClick={() => go(n.id)} aria-label={n.label} title={n.label} className={`relative w-[44px] h-[44px] rounded-full flex items-center justify-center transition-[color,transform] duration-300 ${scrub === "rail" && tab === n.id ? "scale-[1.18]" : "active:scale-90"} ${tab === n.id ? "text-[rgb(var(--bg))]" : "text-[rgb(var(--ink3))] hover:text-[rgb(var(--ink))]"}`}>
              <n.icon size={21} />
            </button>
          ))}
        </nav>
      )}

      {banner && (
        <div className="fixed z-[60] inset-x-0 flex justify-center px-2.5 pointer-events-none" style={{ top: "max(10px, calc(env(safe-area-inset-top) + 6px))" }} role="status"><div key={banner.k} className="pop pointer-events-auto w-full max-w-[440px]" style={{ transformOrigin: "top center" }} onClick={() => setBanner(null)}>
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[rgb(var(--card)/0.92)] backdrop-blur-xl border border-[rgb(var(--line))] shadow-[0_16px_48px_rgba(0,0,0,0.35)]">
            <div className="w-10 h-10 rounded-xl bg-[rgb(var(--ink))] flex items-center justify-center shrink-0"><Bell size={18} className="text-[rgb(var(--bg))]" /></div>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[rgb(var(--ink))]">{banner.title}</div>
              {banner.body && <div className="text-[13px] text-[rgb(var(--ink3))]">{banner.body}</div>}
            </div>
          </div>
        </div></div>
      )}
      <div ref={thumbRef} className="thumb" aria-hidden="true" />
      {Backup}
      {Menu}
    </div>
  );
}
