/* State, dates and calculations. No UI in here. */
export const STORAGE_KEY = "begin-adhd-v1";
export const H = 36e5, D = 864e5;

let LANG = "en";
export const setLangGlobal = (l) => { LANG = l; };
export const L = (en, sv) => (LANG === "sv" ? sv : en);
export const LOC = () => (LANG === "sv" ? "sv-SE" : "en-GB");

export const pad = (n) => String(n).padStart(2, "0");
export const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const uid = () => Math.random().toString(36).slice(2, 10);
export const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const shift = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const monday = (s) => shift(s, -((parse(s).getDay() + 6) % 7));
export const week = (s) => { const m = monday(s); return [0, 1, 2, 3, 4, 5, 6].map((i) => shift(m, i)); };
export const kr = (n) => Math.round(n).toLocaleString("sv-SE") + "\u00a0kr";
export const clock = (sec) => { const s = Math.max(0, Math.ceil(sec)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const span = (ms) => {
  const m = Math.max(1, Math.ceil(ms / 6e4));
  if (m >= 1440) { const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60); return h && d < 4 ? `${d} d ${h} h` : `${d} ${L(d === 1 ? "day" : "days", d === 1 ? "dag" : "dagar")}`; }
  if (m >= 60) return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;
  return `${m} min`;
};
export const dayName = (d, today) => {
  if (d === today) return L("Today", "Idag");
  if (d === shift(today, 1)) return L("Tomorrow", "Imorgon");
  return cap(parse(d).toLocaleDateString(LOC(), { weekday: "short", day: "numeric", month: "short" }));
};

export const CATS = {
  appt: { l: () => L("Appointment", "Möte"), c: "var(--ink)" },
  focus: { l: () => L("Focus", "Fokus"), c: "var(--acc)" },
  health: { l: () => L("Health", "Hälsa"), c: "var(--good)" },
  social: { l: () => L("Social", "Socialt"), c: "var(--warn)" },
  errand: { l: () => L("Errand", "Ärende"), c: "var(--bad)" },
};

export const empty = () => ({
  v: 1, tasks: [], goals: [], events: [], wish: [], hist: [], wage: 200, saved: 0, spent: 0,
  sess: {}, mins: {}, doneLog: {}, energy: 2, len: 10, sound: true, theme: "auto",
  timer: { dur: 600, left: 600, endAt: null, on: false, ended: false, kind: "focus", taskId: null, label: "" },
});

/* Accepts anything saved by the first version and brings it up to date. */
export const norm = (raw) => {
  const d = { ...empty(), ...raw, v: 1 }, today = ymd();
  const U = { today: "day", "this week": "week", "this month": "month" };
  d.tasks = (d.tasks || []).map(({ s, ...t }) => ({ e: 2, day: today, ...t, steps: t.steps || (s ? [{ id: uid(), t: s, d: false }] : []) }));
  d.goals = (d.goals || []).map(({ c, ...g }) => ({ step: 1, auto: "", ...g, u: U[g.u] || g.u || "week", target: Math.max(1, +g.target || 1), log: g.log || (c ? { [today]: c } : {}) }));
  d.events = (d.events || []).map((e) => ({ rep: "", dur: 60, ...e }));
  d.wish = d.wish || []; d.hist = d.hist || [];
  if (!raw.doneLog) { d.doneLog = {}; d.tasks.forEach((t) => { if (t.done && t.doneAt) { const k = ymd(new Date(t.doneAt)); d.doneLog[k] = (d.doneLog[k] || 0) + 1; } }); }
  if (!raw.timer || raw.timer.on === undefined) d.timer = empty().timer;
  return d;
};

export const sample = () => {
  const n = Date.now(), t = ymd(), S = (...a) => a.map((x) => ({ id: uid(), t: x, d: false }));
  const mins = {}, sess = {}, doneLog = {};
  [[1, 35, 2, 3], [2, 50, 3, 4], [3, 10, 1, 1], [5, 25, 1, 2], [6, 40, 2, 3]].forEach(([b, m, s, k]) => { const d = shift(t, -b); mins[d] = m; sess[d] = s; doneLog[d] = k; });
  return norm({
    ...empty(), mins, sess, doneLog,
    tasks: [
      { id: uid(), t: L("Reply to landlord email", "Svara hyresvärden"), e: 1, day: t, done: false, steps: S(L("Open the email", "Öppna mejlet"), L("Write one sentence", "Skriv en mening"), L("Send it", "Skicka")) },
      { id: uid(), t: L("Clean desk", "Städa skrivbordet"), e: 2, day: t, done: false, steps: S(L("Clear the keyboard area", "Rensa runt tangentbordet"), L("Throw away the rubbish", "Släng skräpet")) },
      { id: uid(), t: L("Book dentist appointment", "Boka tandläkare"), e: 1, day: t, done: false, steps: S(L("Find the phone number", "Hitta telefonnumret")) },
      { id: uid(), t: L("Sort photos from summer", "Sortera sommarbilder"), e: 3, day: "", done: false, steps: [] },
    ],
    goals: [
      { id: uid(), n: L("Work out", "Träna"), target: 3, u: "week", log: { [t]: 1 } },
      { id: uid(), n: L("Focus time", "Fokustid"), target: 120, u: "week", auto: "mins" },
      { id: uid(), n: L("Read pages", "Läs sidor"), target: 20, u: "day", step: 5, log: { [t]: 5, [shift(t, -1)]: 20, [shift(t, -2)]: 20 } },
    ],
    events: [
      { id: uid(), date: t, time: "10:00", title: L("Team stand-up", "Teammöte"), cat: "appt", dur: 30 },
      { id: uid(), date: t, time: "17:30", title: L("Gym", "Gym"), cat: "health", rep: "weekly" },
      { id: uid(), date: shift(t, 1), time: "12:00", title: L("Lunch with Alex", "Lunch med Alex"), cat: "social" },
      { id: uid(), date: shift(t, 4), time: "09:00", title: L("Pay rent", "Betala hyran"), cat: "errand", dur: 15 },
    ],
    wish: [
      { id: uid(), n: L("Noise-cancelling earbuds", "Brusreducerande hörlurar"), p: 2290, added: n - 3 * D - H, cool: 3 * D, notified: true },
      { id: uid(), n: L("Mechanical keyboard", "Mekaniskt tangentbord"), p: 1490, added: n - 20 * H, cool: D },
      { id: uid(), n: L("New sneakers", "Nya sneakers"), p: 1899, added: n - D, cool: 7 * D },
    ],
  });
};
export const load = () => {
  try { const r = JSON.parse(localStorage.getItem(STORAGE_KEY)); if (r && r.v === 1) return norm(r); } catch {}
  return sample();
};

/* Goals: counts come from a per-day log, so each day, week and month starts fresh by itself. */
const SRC = { sess: "sess", mins: "mins", tasks: "doneLog" };
export const goalDay = (s, g, d) => (g.auto ? s[SRC[g.auto]]?.[d] : g.log?.[d]) || 0;
export const periodDays = (u, today) => {
  if (u === "day") return [today];
  if (u === "week") return week(today);
  const f = parse(today), n = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate();
  return Array.from({ length: n }, (_, i) => `${today.slice(0, 8)}${pad(i + 1)}`);
};
export const goalCount = (s, g, today) => periodDays(g.u, today).reduce((a, d) => a + goalDay(s, g, d), 0);
export const bump = (g, n, today) => {
  const log = { ...g.log };
  if (n > 0) log[today] = (log[today] || 0) + n;
  else { let k = -n; for (const d of periodDays(g.u, today).filter((x) => x <= today).reverse()) { const t = Math.min(k, log[d] || 0); if (t) { log[d] -= t; k -= t; } if (!k) break; } }
  return { ...g, log };
};

export const eventsOn = (events, d) => events.filter((e) => {
  if (e.date === d) return true;
  if (!e.rep || e.date > d) return false;
  const wd = parse(d).getDay();
  return e.rep === "daily" || (e.rep === "weekdays" && wd > 0 && wd < 6) || (e.rep === "weekly" && wd === parse(e.date).getDay());
}).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
export const at = (d, time) => { const x = parse(d), [h, m] = (time || "09:00").split(":").map(Number); x.setHours(h, m); return x.getTime(); };

export const nextStep = (t) => t?.steps?.find((x) => !x.d);
/* Suggested order: low energy puts the smallest task first, high energy the biggest. */
export const suggest = (tasks, energy) => [...tasks].map((t, i) => ({ t, i })).sort((a, b) => {
  const w = (x) => (energy === 1 ? x.t.e : energy === 3 ? -x.t.e : 0);
  return w(a) - w(b) || a.i - b.i;
}).map((x) => x.t);

/* A real calendar file, so the phone's own calendar can alert when Begin is closed. */
export const shareIcs = async ({ title, ts, dur = 30, rep, alarm = 15 }) => {
  const f = (t) => { const d = new Date(t); return `${ymd(d).replace(/-/g, "")}T${pad(d.getHours())}${pad(d.getMinutes())}00`; };
  const x = title.replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, " ");
  const R = { daily: "FREQ=DAILY", weekly: "FREQ=WEEKLY", weekdays: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR" }[rep];
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Begin//EN", "BEGIN:VEVENT", `UID:${uid()}${uid()}@begin`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART:${f(ts)}`, `DTEND:${f(ts + dur * 6e4)}`, `SUMMARY:${x}`, ...(R ? [`RRULE:${R}`] : []), "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${x}`, `TRIGGER:-PT${alarm}M`, "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  await giveFile(new File([body], "begin.ics", { type: "text/calendar" }));
};
export const giveFile = async (file) => {
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

let ac;
export const unlockSound = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} };
export const chime = () => {
  if (!ac) return;
  try { [523.25, 659.25, 783.99].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.18; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 1.2); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.3); }); } catch {}
};
