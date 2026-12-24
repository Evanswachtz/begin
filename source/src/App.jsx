import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Timer, Target, CalendarDays, ShoppingBag, Plus, Settings2 } from "lucide-react";
import { STORAGE_KEY, L, LOC, setLangGlobal, load, ymd, span as fmt, clock, cap, eventsOn, at, unlockSound, chime } from "./lib.js";
import { c, IconBtn } from "./ui.jsx";
import { Now, Goals, Cal, Wish } from "./views.jsx";
import { Editor, Decide, Settings, Focus } from "./sheets.jsx";
import { readSegments, UNFOLD_CSS } from "./duo.js";

/* Begin: focus, goals and impulse control. Shell, tab bars and Duo layouts come from My Bimax. */
const LANG_KEY = "begin-lang", TABS = ["now", "goals", "cal", "wish"];
const Logo = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="rgb(var(--ink))" strokeWidth="2.4" /><path d="M12 12 V3 A9 9 0 0 1 20.2 15.7 Z" fill="rgb(var(--acc))" /></svg>
);

export default function Begin() {
  const [lang, setLangState] = useState(() => { let l = "en"; try { l = localStorage.getItem(LANG_KEY) || "en"; } catch {} setLangGlobal(l); return l; });
  setLangGlobal(lang);
  const setLang = (v) => { setLangState(v); try { localStorage.setItem(LANG_KEY, v); } catch {} };
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const [s, setS] = useState(load);
  const set = (patch) => setS((p) => ({ ...p, ...(typeof patch === "function" ? patch(p) : patch) }));
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {} }, [s]);
  useLayoutEffect(() => { const r = document.documentElement; s.theme === "auto" ? r.removeAttribute("data-theme") : r.setAttribute("data-theme", s.theme); }, [s.theme]);

  const [tab, setTab] = useState(() => { const h = location.hash.slice(1); return TABS.includes(h) ? h : "now"; });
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

  /* ---- toasts, with undo ---- */
  const [banner, setBanner] = useState(null);
  const bannerT = useRef(null);
  const toast = (title, body, undo) => { setBanner({ title, body, undo, k: Date.now() }); clearTimeout(bannerT.current); bannerT.current = setTimeout(() => setBanner(null), undo ? 6000 : 4500); };
  const undoable = (title, body, patch) => { const prev = s; set(patch); toast(title, body, () => { setS((cur) => ({ ...prev, timer: cur.timer })); setBanner(null); }); };

  /* ---- clock ---- */
  const T = s.timer;
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => { setNowMs(Date.now()); const f = () => setNowMs(Date.now()), t = setInterval(f, T.endAt ? 250 : 1000); document.addEventListener("visibilitychange", f); return () => { clearInterval(t); document.removeEventListener("visibilitychange", f); }; }, [T.endAt]);
  const today = ymd(new Date(nowMs));
  const left = T.endAt ? Math.min(T.dur, Math.max(0, (T.endAt - nowMs) / 1000)) : T.left;

  /* ---- focus timer: time worked is always dur - left, and is logged once ---- */
  const [focusOpen, setFocusOpen] = useState(false);
  const logged = (p, l) => {
    const t = p.timer, m = Math.round((t.dur - l) / 60);
    if (t.kind !== "focus" || t.ended || !t.on || t.dur - l < 55) return {};
    const d = ymd(new Date(t.endAt && t.endAt < Date.now() ? t.endAt : Date.now()));
    return { mins: { ...p.mins, [d]: (p.mins[d] || 0) + m }, sess: { ...p.sess, [d]: (p.sess[d] || 0) + 1 } };
  };
  const rem = (t) => (t.endAt ? Math.max(0, (t.endAt - Date.now()) / 1000) : t.left);
  const begin = (kind) => (task, min) => {
    unlockSound();
    set((p) => ({ ...logged(p, rem(p.timer)), timer: { dur: min * 60, left: min * 60, endAt: Date.now() + min * 6e4, on: true, ended: false, kind, taskId: task?.id || null, label: task?.t || "" } }));
    setFocusOpen(true);
  };
  const start = begin("focus");
  const setTimer = (f) => set((p) => ({ timer: { ...p.timer, ...f(p.timer) } }));
  const pause = () => setTimer((t) => ({ left: rem(t), endAt: null }));
  const resume = () => { unlockSound(); setTimer((t) => ({ endAt: Date.now() + t.left * 1000 })); };
  const add5 = () => setTimer((t) => ({ dur: t.dur + 300, left: t.left + 300, endAt: t.endAt && t.endAt + 3e5 }));
  const stop = () => { set((p) => ({ ...logged(p, rem(p.timer)), timer: { ...p.timer, on: false, ended: false, endAt: null, left: 0 } })); setFocusOpen(false); };
  const setDone = (p, id, on) => {
    const t = p.tasks.find((x) => x.id === id); if (!t || t.done === on) return {};
    const d = ymd(on ? new Date() : new Date(t.doneAt || Date.now()));
    return { tasks: p.tasks.map((x) => (x.id === id ? { ...x, done: on, doneAt: on ? Date.now() : null } : x)), doneLog: { ...p.doneLog, [d]: Math.max(0, (p.doneLog[d] || 0) + (on ? 1 : -1)) } };
  };
  const toggleTask = (t) => (t.done ? set((p) => setDone(p, t.id, false)) : undoable(L("Done", "Klart"), t.t, (p) => setDone(p, t.id, true)));
  const finishTask = () => { set((p) => ({ ...logged(p, rem(p.timer)), ...setDone(p, p.timer.taskId, true), timer: { ...p.timer, on: false, ended: false, endAt: null, left: 0 } })); setFocusOpen(false); toast(L("Done. Nice work.", "Klart. Bra jobbat."), T.label); };
  const warned = useRef(new Set());
  useEffect(() => {
    if (T.endAt && T.endAt <= Date.now()) {
      set((p) => (p.timer.endAt ? { ...logged(p, 0), timer: { ...p.timer, endAt: null, left: 0, ended: true } } : {}));
      if (s.sound) chime();
      try { navigator.vibrate?.([60, 60, 60]); } catch {}
      if (!focusOpen) toast(T.kind === "break" ? L("Break's over", "Pausen är slut") : L("Time is up", "Tiden är ute"), T.label);
    }
    const w = !(T.endAt && T.kind === "focus") && s.wish.find((x) => !x.notified && x.added + x.cool <= nowMs);
    if (w) { set((p) => ({ wish: p.wish.map((x) => (x.id === w.id ? { ...x, notified: true } : x)) })); toast(L("The wait is over", "Väntan är över"), L(`Do you still want ${w.n}?`, `Vill du fortfarande ha ${w.n}?`)); }
    eventsOn(s.events, today).forEach((e) => { const d = at(today, e.time) - nowMs, k = e.id + today + e.time; if (d > 0 && d <= 6e5 && !warned.current.has(k)) { warned.current.add(k); toast(e.title, L(`Starts in ${fmt(d)}`, `Börjar om ${fmt(d)}`)); } });
  }, [nowMs]);
  /* keep the screen awake while focusing */
  useEffect(() => {
    if (!T.endAt || !navigator.wakeLock) return;
    let lock, dead = false;
    const get = () => { if (!document.hidden) navigator.wakeLock.request("screen").then((x) => { dead ? x.release() : (lock = x); }).catch(() => {}); };
    get(); document.addEventListener("visibilitychange", get);
    return () => { dead = true; lock?.release?.().catch(() => {}); document.removeEventListener("visibilitychange", get); };
  }, [!!T.endAt]);

  /* ---- navigation and panels ---- */
  const [sel, setSel] = useState(today);
  const [panel, setPanel] = useState(null);
  const edit = (kind, item) => setPanel({ k: "edit", kind, item, id: Date.now() });
  const add = () => ({ now: () => edit("task", {}), goals: () => edit("goal", {}), cal: () => edit("event", { date: sel }), wish: () => edit("wish", {}) })[tab]();
  const NAV = [
    { id: "now", label: L("Now", "Nu"), icon: Timer }, { id: "goals", label: L("Goals", "Mål"), icon: Target },
    { id: "cal", label: L("Calendar", "Kalender"), icon: CalendarDays }, { id: "wish", label: L("Wishlist", "Önskelista"), icon: ShoppingBag },
  ];
  const go = (id) => { if (id === tab) { scrollerRef.current?.scrollTo({ top: 0, behavior: "smooth" }); return; } setTabDir(TABS.indexOf(id) > TABS.indexOf(tab) ? 1 : -1); setTab(id); scrollerRef.current?.scrollTo({ top: 0 }); };
  const tabIdx = TABS.indexOf(tab), col = [0, 1, 3, 4][tabIdx];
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


  const ctx = { s, set, today, nowMs, left, start, edit, toggleTask, toast, sel, setSel, openFocus: () => setFocusOpen(true), decide: (w) => setPanel({ k: "decide", w }) };
  const View = { now: Now, goals: Goals, cal: Cal, wish: Wish }[tab];
  const m = s.mins[today] || 0, n = s.doneLog[today] || 0;
  const sub = [cap(new Date(nowMs).toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long" })), n ? L(`${n} done`, `${n} klara`) : "", m ? L(`${m} min focused`, `${m} min fokus`) : ""].filter(Boolean).join(" · ");
  const pill = T.on && !focusOpen && tab !== "now";

  return (
    <div className={`fixed inset-0 overflow-hidden bg-[rgb(var(--bg))] text-[rgb(var(--ink))] ${boot ? "booting" : ""} ${relayout && !anim ? "relayout" : ""} ${scrub ? "scrubbing" : ""} m-${mode} ${span ? "spanned" : ""} ${anim ? (anim.type === "unfold" ? "unfold-run" : "fold-run") : ""}`} style={{ fontFamily: "Inter, system-ui, sans-serif", "--hinge": `${span ? span.hinge : 0}px` }}>
      <style>{UNFOLD_CSS}</style>

      {hasSidebar && (
        <aside className="flex fixed inset-y-0 left-0 z-30 flex-col px-4 py-6" style={{ width: 240 }}>
          <div className="flex items-center gap-2.5 px-2 mb-6"><Logo size={28} /><div className="text-[20px] font-semibold tracking-tight">Begin</div></div>
          <button onClick={add} className="mb-4 min-h-[48px] rounded-2xl bg-[rgb(var(--ink))] text-[rgb(var(--bg))] font-medium text-[15px] flex items-center justify-center gap-2 active:scale-[0.97] transition-transform"><Plus size={19} /> {L("Add", "Lägg till")}</button>
          <nav className="space-y-1">{NAV.map((x) => <button key={x.id} aria-current={tab === x.id ? "page" : undefined} onClick={() => go(x.id)} className={c("w-full min-h-[48px] flex items-center gap-3.5 px-3 rounded-2xl text-[15px] transition-colors", tab === x.id ? "bg-[rgb(var(--card))] font-semibold" : "text-[rgb(var(--ink3))] hover:bg-[rgb(var(--hover))]")}><x.icon size={20} />{x.label}</button>)}</nav>
          <button onClick={() => setPanel({ k: "settings" })} className="mt-auto min-h-[48px] flex items-center gap-3.5 px-3 rounded-2xl text-[15px] text-[rgb(var(--ink3))] hover:bg-[rgb(var(--hover))]"><Settings2 size={20} />{L("Settings", "Inställningar")}</button>
        </aside>
      )}

      <div className="h-[100dvh] flex flex-col" style={{ paddingLeft: hasSidebar ? 240 : 0 }}>
        <header className="rail-pad shrink-0 relative z-30 flex items-center gap-3" style={{ paddingTop: mode === "folded" || mode === "landscape" ? "14px" : "max(14px, calc(env(safe-area-inset-top) + 6px))", paddingBottom: "8px", paddingLeft: "max(20px, calc(env(safe-area-inset-left) + 8px))", paddingRight: "max(12px, env(safe-area-inset-right))" }}>
          <div className={c("min-w-0 flex-1", mode === "portrait" && "max-w-[38%]")}><h1 className="text-[30px] leading-9 font-semibold tracking-[-0.025em] truncate">{NAV[tabIdx].label}</h1><div className="num text-[13px] leading-5 text-[rgb(var(--mute))] truncate">{sub}</div></div>
          {pill && <button onClick={() => setFocusOpen(true)} aria-label={L("Open focus view", "Öppna fokusvyn")} className={c("pop-item num min-h-[44px] px-4 rounded-full text-[15px] font-semibold text-white", mode === "portrait" && "ml-auto", T.kind === "break" ? "bg-[#047857]" : "bg-[#2563eb]")}>{T.ended ? L("Time's up", "Tiden ute") : clock(left)}</button>}
          {mode === "phone" && <IconBtn label={L("Settings", "Inställningar")} onClick={() => setPanel({ k: "settings" })} className="text-[rgb(var(--ink3))]"><Settings2 size={22} /></IconBtn>}
        </header>
        <div className="rail-mar relative flex-1 min-h-0 overflow-hidden [overflow:clip]">
          <div ref={scrollerRef} onScroll={onScrollThumb} className="scroller absolute top-0 bottom-0 left-0 -right-6 pr-6 overflow-y-auto overflow-x-hidden">
            <main className={`pt-2 px-3 lg:px-6 ${mode === "phone" ? "pb-28" : mode === "portrait" ? "pb-28" : "pb-6"} max-w-[1120px]`} style={{ paddingLeft: "max(12px, env(safe-area-inset-left))", paddingRight: "max(12px, env(safe-area-inset-right))" }}>
              <div key={tab} className="tab-in" style={{ "--dir": tabDir }}><View {...ctx} /></div>
            </main>
          </div>
        </div>
      </div>

      {mode === "phone" && (
        <nav {...scrubHandlers("bar")} aria-label={L("Sections", "Sektioner")} className="tabbar touch-none select-none [-webkit-touch-callout:none] fixed bottom-0 inset-x-0 z-40 bg-[rgb(var(--card)/0.94)] backdrop-blur-xl border-t border-[rgb(var(--line))] grid grid-cols-5" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <div className="ind absolute top-1 left-0 h-[50px] w-1/5 px-1 pointer-events-none" style={{ transform: `translateX(${col * 100}%)` }}><div key={tab} className={c("blob-x w-full h-full rounded-2xl bg-[rgb(var(--ink)/0.07)]", scrub === "bar" && "scale-110")} /></div>
          {[...NAV.slice(0, 2), null, ...NAV.slice(2)].map((x) => (x ? (
            <button key={x.id} data-tab aria-current={tab === x.id ? "page" : undefined} onClick={() => go(x.id)} className={c("relative min-h-[58px] flex flex-col items-center justify-center gap-1 text-[11px] transition-[color,transform] duration-300", scrub === "bar" && tab === x.id ? "scale-[1.12] -translate-y-0.5" : "active:scale-90", tab === x.id ? "font-semibold text-[rgb(var(--ink))]" : "text-[rgb(var(--mute))]")}><x.icon size={21} /><span className="truncate max-w-full">{x.label}</span></button>
          ) : (
            <div key="add" className="flex items-center justify-center"><button onClick={add} aria-label={L("Add", "Lägg till")} className="w-12 h-12 rounded-full bg-[rgb(var(--ink))] text-[rgb(var(--bg))] flex items-center justify-center active:scale-90 transition-transform"><Plus size={24} /></button></div>
          )))}
        </nav>
      )}

      {/* ===== Duo unfolded portrait: centred icon tab bar at the bottom ===== */}
      {mode === "portrait" && (
        <nav key={"pb" + navKey} {...scrubHandlers("bar")} className="touch-none select-none [-webkit-touch-callout:none] fixed z-40 left-1/2 -translate-x-1/2 flex items-center p-1 rounded-[26px] bg-[rgb(var(--card)/0.96)] backdrop-blur-xl border border-[rgb(var(--line))] shadow-[0_6px_24px_rgba(0,0,0,0.16)]" style={{ bottom: "max(14px, calc(env(safe-area-inset-bottom) + 6px))" }} aria-label={L("Sections", "Sektioner")}>
          <div className="ind absolute top-1 left-1 w-[64px] h-[48px] pointer-events-none" style={{ transform: `translateX(${tabIdx * 64}px)` }}><div key={tab} className={`blob-x w-full h-full rounded-[22px] bg-[rgb(var(--hover))] ${scrub === "bar" ? "scale-110" : ""}`} /></div>
          {NAV.map((n) => (
            <button key={n.id} data-tab onClick={() => go(n.id)} aria-label={n.label} title={n.label} className={`relative w-[64px] h-[48px] rounded-[22px] flex items-center justify-center transition-[color,transform] duration-300 ${scrub === "bar" && tab === n.id ? "scale-[1.15]" : "active:scale-90"} ${tab === n.id ? "text-[rgb(var(--ink))]" : "text-[rgb(var(--mute))]"}`}>
              <n.icon size={22} />
            </button>
          ))}
        </nav>
      )}

      {/* ===== Action pill (Add + Settings): right side when folded / landscape, top-centre in portrait ===== */}
      {(mode === "folded" || mode === "landscape" || mode === "portrait") && (
        <div key={"ap" + navKey} className={`fixed z-40 flex ${mode === "portrait" ? "flex-row left-1/2 -translate-x-1/2" : "flex-col"} items-center gap-[2px] p-[2px] rounded-full bg-[rgb(var(--card)/0.96)] backdrop-blur-xl border border-[rgb(var(--line))] shadow-[0_6px_24px_rgba(0,0,0,0.16)]`}
          style={mode === "portrait" ? { top: "max(10px, calc(env(safe-area-inset-top) + 6px))" } : { right: "max(8px, calc(env(safe-area-inset-right) - 60px))", top: mode === "landscape" ? "96px" : "172px" }}>
          <button onClick={add} aria-label={L("Add", "Lägg till")} title={L("Add", "Lägg till")} className="w-[44px] h-[44px] rounded-full flex items-center justify-center bg-[rgb(var(--ink))] text-[rgb(var(--bg))] active:scale-90 transition-transform"><Plus size={22} /></button>
          <button onClick={() => setPanel({ k: "settings" })} aria-label={L("Settings", "Inställningar")} title={L("Settings", "Inställningar")} className="w-[44px] h-[44px] rounded-full flex items-center justify-center text-[rgb(var(--ink3))] active:scale-90 transition-transform"><Settings2 size={21} /></button>
        </div>
      )}

      {/* ===== Duo folded / landscape: vertical tab pill on the right ===== */}
      {(mode === "folded" || mode === "landscape") && (
        <nav key={"rl" + navKey} {...scrubHandlers("rail")} className={`rail touch-none select-none [-webkit-touch-callout:none] flex fixed z-40 transition-transform duration-300 ${scrub === "rail" ? "scale-[1.04]" : ""} flex-col items-center gap-[2px] p-[2px] rounded-full bg-[rgb(var(--card)/0.96)] backdrop-blur-xl border border-[rgb(var(--line))] shadow-[0_6px_24px_rgba(0,0,0,0.16)]`} style={{ right: "max(8px, calc(env(safe-area-inset-right) - 60px))", bottom: "max(16px, calc(env(safe-area-inset-bottom) + 8px))" }} aria-label={L("Sections", "Sektioner")}>
          <div className="ind absolute left-[2px] top-[2px] w-[44px] h-[44px] pointer-events-none" style={{ transform: `translateY(${tabIdx * 46}px)` }}><div key={tab} className={`blob-y w-full h-full rounded-full bg-[rgb(var(--ink))] transition-transform duration-300 ${scrub === "rail" ? "scale-[1.18] shadow-[0_6px_20px_rgba(0,0,0,0.35)]" : ""}`} /></div>
          {NAV.map((n) => (
            <button key={n.id} data-tab onClick={() => go(n.id)} aria-label={n.label} title={n.label} className={`relative w-[44px] h-[44px] rounded-full flex items-center justify-center transition-[color,transform] duration-300 ${scrub === "rail" && tab === n.id ? "scale-[1.18]" : "active:scale-90"} ${tab === n.id ? "text-[rgb(var(--bg))]" : "text-[rgb(var(--ink3))] hover:text-[rgb(var(--ink))]"}`}>
              <n.icon size={21} />
            </button>
          ))}
        </nav>
      )}

      {focusOpen && T.on && <Focus {...ctx} pause={pause} resume={resume} add5={add5} stop={stop} brk={() => begin("break")(s.tasks.find((t) => t.id === T.taskId), 5)} finishTask={finishTask} onMin={() => setFocusOpen(false)} />}
      {panel?.k === "edit" && <Editor key={panel.id} init={panel} s={s} set={set} today={today} toast={toast} undoable={undoable} onClose={() => setPanel(null)} />}
      {panel?.k === "decide" && <Decide w={panel.w} set={set} toast={toast} onClose={() => setPanel(null)} />}
      {panel?.k === "settings" && <Settings s={s} setS={setS} set={set} lang={lang} setLang={setLang} toast={toast} undoable={undoable} playAnim={playAnim} onClose={() => setPanel(null)} />}

      <div className="fixed z-[60] inset-x-0 flex justify-center px-2.5 pointer-events-none" style={{ top: "max(10px, calc(env(safe-area-inset-top) + 6px))" }} role="status">
        {banner && <div key={banner.k} className="pop pointer-events-auto w-full max-w-[420px] flex items-center gap-3 min-h-[60px] pl-5 pr-2 py-2 rounded-[22px] bg-[rgb(var(--ink))] text-[rgb(var(--bg))] shadow-[0_12px_40px_rgba(0,0,0,0.3)]" style={{ transformOrigin: "top center" }} onClick={() => setBanner(null)}>
          <div className="flex-1 min-w-0"><div className="text-[15px] font-semibold">{banner.title}</div>{banner.body && <div className="text-[14px] opacity-75 truncate">{banner.body}</div>}</div>
          {banner.undo && <button onClick={(e) => { e.stopPropagation(); banner.undo(); }} className="min-h-[44px] px-4 rounded-2xl bg-[rgb(var(--bg)/0.16)] text-[15px] font-semibold">{L("Undo", "Ångra")}</button>}
        </div>}
      </div>
      <div ref={thumbRef} className="thumb" aria-hidden="true" />
    </div>
  );
}
