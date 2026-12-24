import React, { useRef, useState } from "react";
import { Play, Shuffle, Plus, ChevronRight, ChevronLeft, ChevronDown, Repeat, Zap, Check, ListTodo } from "lucide-react";
import { L, LOC, D, ymd, parse, shift, week, monday, cap, kr, span, clock, dayName, CATS, goalDay, goalCount, bump, eventsOn, at, nextStep, suggest } from "./lib.js";
import { c, Card, Btn, IconBtn, Seg, Tick, Ring, Disc } from "./ui.jsx";

const Grid = ({ children }) => <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">{children}</div>;
const Col = ({ children }) => <div className="min-w-0 space-y-4">{children}</div>;
const Empty = ({ children, action, onClick }) => <div className="py-3 text-[15px] text-[rgb(var(--mute))]">{children}{action && <button onClick={onClick} className="block mt-1 min-h-[44px] font-medium text-[rgb(var(--acc))]">{action}</button>}</div>;
const AddLink = ({ onClick, label }) => <IconBtn label={label} onClick={onClick} className="-mr-2 -my-2 text-[rgb(var(--acc))]"><Plus size={22} /></IconBtn>;

/* ================= NOW ================= */
export function Now({ s, set, today, nowMs, left, start, openFocus, edit, toggleTask }) {
  const [skip, setSkip] = useState(0), [later, setLater] = useState(false), [all, setAll] = useState(false), [doneOpen, setDoneOpen] = useState(false);
  const open = s.tasks.filter((t) => !t.done);
  const todays = suggest(open.filter((t) => t.day && t.day <= today), s.energy), rest = open.filter((t) => !t.day || t.day > today).sort((a, b) => (a.day || "9").localeCompare(b.day || "9"));
  const pool = todays.length ? todays : suggest(rest, s.energy);
  const up = pool.length ? pool[skip % pool.length] : null, step = nextStep(up);
  const done = s.tasks.filter((t) => t.done && t.doneAt && ymd(new Date(t.doneAt)) === today);
  const T = s.timer;
  const row = (t) => {
    const n = t.steps.length, k = t.steps.filter((x) => x.d).length;
    return (
      <li key={t.id} className="flex items-center gap-3 min-h-[60px] py-1.5">
        <Tick on={t.done} onClick={() => toggleTask(t)} label={`${t.done ? L("Mark not done", "Markera ej klar") : L("Mark done", "Markera klar")}: ${t.t}`} />
        <button onClick={() => edit("task", t)} className="flex-1 min-w-0 text-left py-1.5">
          <span className={c("block text-[16px] leading-snug", t.done && "line-through text-[rgb(var(--mute))]")}>{t.t}</span>
          {!t.done && (n > 0 || !t.day || t.day > today) && <span className="block text-[13px] text-[rgb(var(--mute))] mt-0.5 truncate">{t.day > today ? dayName(t.day, today) + (n ? " · " : "") : ""}{n ? (k ? L(`${k} of ${n} steps`, `${k} av ${n} steg`) : nextStep(t)?.t) : !t.day ? L("Any time", "När som helst") : ""}</span>}
        </button>
        {!t.done && <IconBtn label={`${L("Start", "Starta")}: ${t.t}`} onClick={() => start(t, s.len)} className="-mr-2 text-[rgb(var(--acc))]"><Play size={18} fill="currentColor" /></IconBtn>}
      </li>
    );
  };
  const ev = eventsOn(s.events, today), next = ev.find((e) => at(today, e.time) + e.dur * 6e4 > nowMs);
  const d0 = at(today, "06:00"), pc = (t) => Math.max(0, Math.min(100, (t - d0) / (18 * 36e5) * 100));
  return (
    <Grid>
      <Col>
        <Card className="!pt-6 text-center">
          {T.on ? (
            <button onClick={openFocus} className="w-full">
              <Disc frac={T.dur ? left / T.dur : 0} size="min(58vw,220px)" tone={T.kind === "break" ? "var(--good)" : "var(--acc)"}><span className="num text-[34px] font-semibold tracking-tight">{clock(left)}</span></Disc>
              <span className="block mt-4 text-[20px] font-semibold tracking-tight">{T.label || L("Focusing", "Fokus")}</span>
              <span className="block mt-1 text-[15px] text-[rgb(var(--acc))]">{T.ended ? L("Time is up. What now?", "Tiden är ute. Vad nu?") : L("Open focus view", "Öppna fokusvyn")}</span>
            </button>
          ) : (
            <>
              <Disc frac={s.len / 60} minutes={s.len} onSet={(len) => set({ len })} size="min(58vw,220px)">
                <span className="num text-[40px] leading-none font-semibold tracking-tight">{s.len}</span><span className="mt-1 text-[13px] text-[rgb(var(--mute))]">{L("minutes", "minuter")}</span>
              </Disc>
              <div className="mt-5 text-[13px] text-[rgb(var(--mute))]">{up ? L("Next up", "Härnäst") : L("Nothing planned", "Inget planerat")}</div>
              <div key={up?.id} className="pop-item">
                <div className="mt-0.5 text-[24px] leading-tight font-semibold tracking-tight [text-wrap:balance]">{up ? up.t : L("Just focus", "Bara fokusera")}</div>
                {step && <div className="mt-1.5 text-[15px] text-[rgb(var(--ink3))]">{L("First: ", "Först: ")}{step.t}</div>}
              </div>
              <div className="mt-5 flex gap-2">
                <Btn v="main" className="flex-1 !min-h-[54px] text-[17px] font-semibold" onClick={() => start(up, s.len)}><Play size={18} fill="currentColor" /> {L("Start", "Starta")}</Btn>
                {pool.length > 1 && <Btn aria-label={L("Suggest something else", "Föreslå något annat")} title={L("Suggest something else", "Föreslå något annat")} className="!min-h-[54px] w-[54px] !px-0" onClick={() => setSkip(skip + 1)}><Shuffle size={19} /></Btn>}
              </div>
              {s.len !== 2 && <Btn v="plain" className="mt-1 w-full" onClick={() => start(up, 2)}>{L("Can't get going? Do just 2 minutes", "Svårt att börja? Gör bara 2 minuter")}</Btn>}
            </>
          )}
        </Card>
        <Card title={L("Your energy right now", "Din energi just nu")} right={<Zap size={18} className="text-[rgb(var(--warn))]" />}>
          <Seg label={L("Energy", "Energi")} value={s.energy} onChange={(energy) => { set({ energy }); setSkip(0); }} items={[[1, L("Low", "Låg")], [2, L("Okay", "Okej")], [3, L("High", "Hög")]]} />
          <p className="mt-3 text-[13px] text-[rgb(var(--mute))]">{{ 1: L("Smallest tasks come first.", "De minsta uppgifterna kommer först."), 2: L("Tasks stay in your own order.", "Uppgifterna ligger i din egen ordning."), 3: L("Biggest tasks come first.", "De största uppgifterna kommer först.") }[s.energy]}</p>
        </Card>
      </Col>
      <Col>
        <Card title={L("Your day", "Din dag")} right={<AddLink label={L("Add event", "Lägg till händelse")} onClick={() => edit("event", { date: today })} />}>
          <div className="relative h-9 rounded-xl bg-[rgb(var(--hover))] overflow-hidden" aria-hidden="true">
            <div className="absolute inset-y-0 left-0 bg-[rgb(var(--line))]" style={{ width: pc(nowMs) + "%" }} />
            {ev.map((e) => { const a = pc(at(today, e.time)), b = pc(at(today, e.time) + e.dur * 6e4); return <div key={e.id} className="absolute top-2 bottom-2 rounded-md" style={{ left: a + "%", width: `max(6px, ${b - a}%)`, background: `rgb(${CATS[e.cat]?.c || "var(--mute)"})` }} />; })}
            <div className="absolute inset-y-0 w-[3px] -ml-[1px] bg-[rgb(var(--acc))]" style={{ left: pc(nowMs) + "%" }} />
          </div>
          <div className="num mt-1.5 flex justify-between text-[12px] text-[rgb(var(--mute))]" aria-hidden="true">{["06", "12", "18", "24"].map((x) => <span key={x}>{x}</span>)}</div>
          <ul className="mt-2">
            {ev.map((e) => { const a = at(today, e.time), over = a + e.dur * 6e4 <= nowMs, on = a <= nowMs && !over; return (
              <li key={e.id}><button onClick={() => edit("event", e)} className={c("w-full min-h-[44px] flex items-center gap-3 text-left", over && "opacity-50")}>
                <span className="num w-12 shrink-0 text-[15px] text-[rgb(var(--ink3))]">{e.time}</span><span className="w-2 h-2 rounded-full shrink-0" style={{ background: `rgb(${CATS[e.cat]?.c})` }} />
                <span className="flex-1 min-w-0 truncate text-[16px]">{e.title}</span>
                {e === next && <span className="num shrink-0 text-[13px] font-medium text-[rgb(var(--acc))]">{on ? L("now", "nu") : L("in ", "om ") + span(a - nowMs)}</span>}
              </button></li>); })}
            {!ev.length && <Empty>{L("Nothing booked. The day is yours.", "Inget bokat. Dagen är din.")}</Empty>}
          </ul>
        </Card>
        <Card title={L("Today's tasks", "Dagens uppgifter")} right={<AddLink label={L("Add task", "Lägg till uppgift")} onClick={() => edit("task", { day: today })} />}>
          <ul className="divide-y divide-[rgb(var(--line))]">{(all ? todays : todays.slice(0, 5)).map(row)}</ul>
          {todays.length > 5 && <button onClick={() => setAll(!all)} className="min-h-[44px] text-[15px] font-medium text-[rgb(var(--acc))]">{all ? L("Show fewer", "Visa färre") : L(`Show ${todays.length - 5} more`, `Visa ${todays.length - 5} till`)}</button>}
          {!todays.length && <Empty action={L("Add a small one", "Lägg till en liten")} onClick={() => edit("task", { day: today })}>{done.length ? L("All done for today.", "Allt klart för idag.") : L("No tasks for today.", "Inga uppgifter idag.")}</Empty>}
          {[[later, setLater, rest, L("Later", "Senare")], [doneOpen, setDoneOpen, done, L("Done today", "Klart idag")]].map(([o, f, list, l]) => list.length > 0 && (
            <div key={l} className="border-t border-[rgb(var(--line))]">
              <button aria-expanded={o} onClick={() => f(!o)} className="w-full min-h-[48px] flex items-center gap-2 text-[15px] text-[rgb(var(--ink3))]"><span>{l}</span><span className="num text-[rgb(var(--mute))]">{list.length}</span><ChevronDown size={18} className={c("ml-auto transition-transform", o && "rotate-180")} /></button>
              {o && <ul className="pop-item divide-y divide-[rgb(var(--line))]">{list.map(row)}</ul>}
            </div>
          ))}
        </Card>
      </Col>
    </Grid>
  );
}

/* ================= GOALS ================= */
export function Goals({ s, set, today, edit, toast }) {
  const days = week(today), max = Math.max(30, ...days.map((d) => s.mins[d] || 0)), total = days.reduce((a, d) => a + (s.mins[d] || 0), 0);
  const tasks = days.reduce((a, d) => a + (s.doneLog[d] || 0), 0);
  const U = { day: L("today", "idag"), week: L("this week", "denna vecka"), month: L("this month", "denna månad") };
  const wd = (d) => parse(d).toLocaleDateString(LOC(), { weekday: "narrow" });
  return (
    <Grid>
      <Col>
        <Card>
          <div className="flex items-end justify-between gap-3">
            <div><div className="text-[13px] text-[rgb(var(--mute))]">{L("Focused this week", "Fokuserat denna vecka")}</div><div className="num mt-0.5 text-[34px] leading-tight font-semibold tracking-tight">{total ? span(total * 6e4) : "0 min"}</div></div>
            <div className="text-right"><div className="num text-[20px] font-semibold">{tasks}</div><div className="text-[13px] text-[rgb(var(--mute))]">{L("tasks done", "klara uppgifter")}</div></div>
          </div>
          <div className="mt-5 grid grid-cols-7 gap-2">
            {days.map((d) => { const m = s.mins[d] || 0; return (
              <div key={d} className="text-center">
                <div className="num h-4 text-[12px] text-[rgb(var(--mute))]">{m || ""}</div>
                <div className="mt-1 h-24 flex items-end"><div className="w-full rounded-lg transition-[height] duration-500" style={{ height: m ? `${Math.max(8, m / max * 100)}%` : "4px", background: m ? `rgb(var(--acc)${d === today ? "" : "/0.45"})` : "rgb(var(--line))" }} /></div>
                <div className={c("mt-2 text-[13px]", d === today ? "font-semibold text-[rgb(var(--acc))]" : "text-[rgb(var(--mute))]")}>{wd(d)}</div>
              </div>); })}
          </div>
          <p className="sr-only">{L("Minutes of focus per day", "Fokusminuter per dag")}</p>
        </Card>
      </Col>
      <Col>
        <Card title={L("Your goals", "Dina mål")} right={<AddLink label={L("Add goal", "Lägg till mål")} onClick={() => edit("goal", {})} />}>
          <ul className="divide-y divide-[rgb(var(--line))]">
            {s.goals.map((g) => {
              const n = goalCount(s, g, today), hit = n >= g.target;
              const ring = <Ring frac={n / g.target} tone={hit ? "var(--good)" : "var(--acc)"}>{hit ? <Check size={22} strokeWidth={3} className="chk-pop text-[rgb(var(--good))]" /> : g.auto ? <span className="num text-[15px] font-semibold">{n}</span> : <Plus size={22} />}</Ring>;
              return (
                <li key={g.id} className="py-3 flex items-center gap-4">
                  {g.auto ? ring : <button aria-label={`${g.n} +${g.step}`} onClick={() => { set((p) => ({ goals: p.goals.map((x) => (x.id === g.id ? bump(x, g.step, today) : x)) })); if (!hit && n + g.step >= g.target) toast(L("Goal reached", "Mål uppnått"), g.n); }} className="rounded-full active:scale-90 transition-transform">{ring}</button>}
                  <button onClick={() => edit("goal", g)} className="flex-1 min-w-0 text-left">
                    <span className="block text-[16px] font-medium leading-snug">{g.n}</span>
                    <span className="num block text-[13px] text-[rgb(var(--mute))]">{L(`${n} of ${g.target}`, `${n} av ${g.target}`)}{g.auto === "mins" ? " min" : ""} {U[g.u]}</span>
                    <span className="mt-2 flex gap-1.5" aria-hidden="true">{days.map((d) => <span key={d} className="h-1.5 flex-1 max-w-[22px] rounded-full" style={{ background: goalDay(s, g, d) ? `rgb(${hit ? "var(--good)" : "var(--acc)"})` : "rgb(var(--line))" }} />)}</span>
                  </button>
                  <ChevronRight size={18} className="shrink-0 text-[rgb(var(--faint))]" />
                </li>
              );
            })}
          </ul>
          {!s.goals.length && <Empty action={L("Add your first goal", "Lägg till ditt första mål")} onClick={() => edit("goal", {})}>{L("Pick something you want to do a few times a week.", "Välj något du vill göra några gånger i veckan.")}</Empty>}
          {s.goals.length > 0 && <p className="mt-3 text-[13px] text-[rgb(var(--mute))]">{L("Tap a circle to log progress. Goals start fresh each day, week or month.", "Tryck på en cirkel för att logga. Målen börjar om varje dag, vecka eller månad.")}</p>}
        </Card>
      </Col>
    </Grid>
  );
}

/* ================= CALENDAR ================= */
export function Cal({ s, today, edit, toggleTask, sel, setSel }) {
  const [mode, setMode] = useState("month"), [dir, setDir] = useState(1), [anchor, setAnchor] = useState(sel);
  const sw = useRef(null), swiped = useRef(false);
  const a = parse(anchor), first = ymd(new Date(a.getFullYear(), a.getMonth(), 1)), start = monday(first);
  const n = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(), rows = Math.ceil(((parse(first).getDay() + 6) % 7 + n) / 7);
  const cells = mode === "week" ? week(anchor) : Array.from({ length: rows * 7 }, (_, i) => shift(start, i));
  const move = (k) => { setDir(k); if (mode === "week") { setAnchor(shift(anchor, 7 * k)); setSel(shift(sel, 7 * k)); } else setAnchor(ymd(new Date(a.getFullYear(), a.getMonth() + k, 1))); };
  const pick = (d) => { setSel(d); setAnchor(d); };
  const ev = eventsOn(s.events, sel), tasks = s.tasks.filter((t) => t.day === sel);
  const coming = []; for (let i = 1; i <= 14 && coming.length < 5; i++) { const d = shift(today, i); eventsOn(s.events, d).forEach((e) => coming.length < 5 && coming.push([d, e])); }
  return (
    <Grid>
      <Col>
        <Card>
          <div className="flex items-center gap-1 mb-2">
            <h2 className="flex-1 min-w-0 text-[20px] font-semibold tracking-tight truncate">{cap(a.toLocaleDateString(LOC(), { month: "long" }))} <span className="font-normal text-[rgb(var(--mute))]">{a.getFullYear()}</span></h2>
            {(sel !== today || anchor.slice(0, 7) !== today.slice(0, 7)) && <button onClick={() => pick(today)} className="min-h-[44px] px-2 text-[15px] font-medium text-[rgb(var(--acc))]">{L("Today", "Idag")}</button>}
            <IconBtn label={L("Previous", "Föregående")} onClick={() => move(-1)}><ChevronLeft size={21} /></IconBtn>
            <IconBtn label={L("Next", "Nästa")} onClick={() => move(1)} className="-mr-2"><ChevronRight size={21} /></IconBtn>
          </div>
          <Seg label={L("View", "Vy")} value={mode} onChange={(m) => { setMode(m); setAnchor(sel); }} items={[["week", L("Week", "Vecka")], ["month", L("Month", "Månad")]]} />
          <div className="mt-4 grid grid-cols-7 text-center text-[13px] text-[rgb(var(--mute))]">{week(today).map((d) => <div key={d}>{parse(d).toLocaleDateString(LOC(), { weekday: "narrow" })}</div>)}</div>
          <div key={mode + cells[0]} className="cal-grid mt-1 grid grid-cols-7" style={{ "--cdir": dir, touchAction: "pan-y" }}
            onPointerDown={(e) => { sw.current = [e.clientX, e.clientY]; }}
            onPointerUp={(e) => { if (!sw.current) return; const dx = e.clientX - sw.current[0], dy = e.clientY - sw.current[1]; sw.current = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped.current = true; setTimeout(() => (swiped.current = false), 60); move(dx < 0 ? 1 : -1); } }}
            onClickCapture={(e) => { if (swiped.current) { e.stopPropagation(); e.preventDefault(); } }}>
            {cells.map((d) => { const on = d === sel, dots = [...new Set(eventsOn(s.events, d).map((e) => e.cat))].slice(0, 3); return (
              <button key={d} onClick={() => pick(d)} aria-label={parse(d).toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long" })} aria-pressed={on} className={c("h-[50px] flex flex-col items-center pt-1 active:scale-90 transition-transform", mode === "month" && d.slice(0, 7) !== anchor.slice(0, 7) && "opacity-30")}>
                <span className={c("num w-9 h-9 rounded-full flex items-center justify-center text-[16px]", on ? "bg-[rgb(var(--ink))] text-[rgb(var(--bg))] font-semibold" : d === today && "text-[rgb(var(--acc))] font-semibold bg-[rgb(var(--acc)/0.12)]")}>{+d.slice(8)}</span>
                <span className="flex gap-[3px] mt-[3px] h-[5px]">{dots.map((k) => <span key={k} className="w-[5px] h-[5px] rounded-full" style={{ background: `rgb(${CATS[k]?.c || "var(--mute)"})` }} />)}</span>
              </button>); })}
          </div>
        </Card>
      </Col>
      <Col>
        <Card title={sel === today || sel === shift(today, 1) ? dayName(sel, today) : cap(parse(sel).toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long" }))} right={<AddLink label={L("Add event", "Lägg till händelse")} onClick={() => edit("event", { date: sel })} />}>
          <ul key={sel} className="pop-item space-y-2">
            {ev.map((e) => (
              <li key={e.id}><button onClick={() => edit("event", e)} className="w-full flex items-center gap-3 rounded-2xl bg-[rgb(var(--hover))] px-4 py-3 text-left active:scale-[0.98] transition-transform">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: `rgb(${CATS[e.cat]?.c})` }} />
                <span className="flex-1 min-w-0"><span className="block text-[16px] font-medium leading-snug">{e.title}</span><span className="num text-[13px] text-[rgb(var(--ink3))]">{e.time} · {span(e.dur * 6e4)}</span></span>
                {e.rep && <Repeat size={16} className="shrink-0 text-[rgb(var(--mute))]" aria-label={L("Repeats", "Upprepas")} />}
              </button></li>))}
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-3 min-h-[48px]"><Tick on={t.done} onClick={() => toggleTask(t)} label={t.t} size={22} /><button onClick={() => edit("task", t)} className={c("flex-1 min-w-0 min-h-[44px] text-left text-[16px]", t.done && "line-through text-[rgb(var(--mute))]")}>{t.t}</button><ListTodo size={16} className="text-[rgb(var(--mute))]" /></li>))}
          </ul>
          {!ev.length && !tasks.length && <Empty action={L("Add something", "Lägg till något")} onClick={() => edit("event", { date: sel })}>{L("Free day.", "Ledig dag.")}</Empty>}
        </Card>
        {coming.length > 0 && <Card title={L("Coming up", "Kommande")}>
          <ul className="-my-1">{coming.map(([d, e]) => <li key={d + e.id}><button onClick={() => pick(d)} className="w-full min-h-[48px] flex items-center gap-3 text-left"><span className="w-2 h-2 rounded-full shrink-0" style={{ background: `rgb(${CATS[e.cat]?.c})` }} /><span className="flex-1 min-w-0 truncate text-[16px]">{e.title}</span><span className="num shrink-0 text-[13px] text-[rgb(var(--mute))]">{dayName(d, today)} {e.time}</span></button></li>)}</ul>
        </Card>}
      </Col>
    </Grid>
  );
}

/* ================= WISHLIST ================= */
export function Wish({ s, nowMs, edit, decide }) {
  const [hist, setHist] = useState(false);
  const rem = (w) => w.added + w.cool - nowMs, ready = s.wish.filter((w) => rem(w) <= 0), cooling = s.wish.filter((w) => rem(w) > 0).sort((a, b) => rem(a) - rem(b));
  const work = (p) => (s.wage > 0 ? L(`${(p / s.wage).toFixed(1)} h of work`, `${(p / s.wage).toFixed(1).replace(".", ",")} h arbete`) : "");
  const tot = s.saved + s.spent, waiting = s.wish.reduce((a, w) => a + w.p, 0);
  return (
    <Grid>
      <Col>
        <Card>
          <div className="text-[13px] text-[rgb(var(--mute))]">{L("Saved by letting go", "Sparat genom att avstå")}</div>
          <div className="num mt-0.5 text-[40px] leading-tight font-semibold tracking-tight text-[rgb(var(--good))]">{kr(s.saved)}</div>
          {s.saved > 0 && s.wage > 0 && <div className="text-[15px] text-[rgb(var(--ink3))]">{work(s.saved)}</div>}
          {tot > 0 && <div className="mt-4 h-2.5 rounded-full overflow-hidden bg-[rgb(var(--line))]"><div className="h-full rounded-full bg-[rgb(var(--good))] transition-[width] duration-500" style={{ width: s.saved / tot * 100 + "%" }} /></div>}
          <div className="num mt-3 flex flex-wrap justify-between gap-x-4 text-[13px] text-[rgb(var(--mute))]"><span>{L("Bought", "Köpt")} {kr(s.spent)}</span><span>{L("Still waiting", "Väntar")} {kr(waiting)}</span></div>
        </Card>
        {ready.map((w) => (
          <Card key={w.id} className="ring-2 ring-[rgb(var(--good))]">
            <div className="text-[13px] font-medium text-[rgb(var(--good))]">{L("The wait is over", "Väntan är över")}</div>
            <button onClick={() => edit("wish", w)} className="mt-1 block text-left text-[20px] leading-tight font-semibold tracking-tight">{w.n}</button>
            <div className="num mt-1 text-[15px] text-[rgb(var(--ink3))]">{kr(w.p)}{s.wage > 0 && ` · ${work(w.p)}`}</div>
            <Btn v="main" className="mt-4 w-full" onClick={() => decide(w)}>{L("Do I still want it?", "Vill jag fortfarande ha den?")}</Btn>
          </Card>
        ))}
      </Col>
      <Col>
        <Card title={L("Cooling off", "Betänketid")} right={<AddLink label={L("Add a want", "Lägg till")} onClick={() => edit("wish", {})} />}>
          <ul className="divide-y divide-[rgb(var(--line))]">
            {cooling.map((w) => (
              <li key={w.id}><button onClick={() => edit("wish", w)} className="w-full py-3 flex items-center gap-4 text-left">
                <Ring frac={1 - rem(w) / w.cool} size={48} w={5} tone="var(--warn)"><span className="num text-[12px] font-semibold">{Math.floor((1 - rem(w) / w.cool) * 100)}%</span></Ring>
                <span className="flex-1 min-w-0"><span className="block text-[16px] font-medium leading-snug">{w.n}</span><span className="num block text-[13px] text-[rgb(var(--mute))]">{kr(w.p)}{s.wage > 0 && ` · ${work(w.p)}`}</span></span>
                <span className="num shrink-0 text-[14px] text-[rgb(var(--ink3))]">{span(rem(w))}</span>
              </button></li>))}
          </ul>
          {!cooling.length && <Empty action={L("Add something you want", "Lägg till något du vill ha")} onClick={() => edit("wish", {})}>{L("Tempted by something? Park it here and decide later.", "Sugen på något? Parkera det här och bestäm senare.")}</Empty>}
        </Card>
        {s.hist.length > 0 && <Card>
          <button aria-expanded={hist} onClick={() => setHist(!hist)} className="w-full min-h-[28px] flex items-center gap-2"><span className="text-[17px] font-semibold tracking-tight">{L("Decided", "Beslutat")}</span><span className="num text-[15px] text-[rgb(var(--mute))]">{s.hist.length}</span><ChevronDown size={18} className={c("ml-auto text-[rgb(var(--mute))] transition-transform", hist && "rotate-180")} /></button>
          {hist && <ul className="pop-item mt-2 divide-y divide-[rgb(var(--line))]">{s.hist.map((h, i) => <li key={i} className="min-h-[48px] flex items-center gap-3"><span className="flex-1 min-w-0 truncate text-[16px]">{h.n}</span><span className={c("num text-[14px]", h.b ? "text-[rgb(var(--mute))]" : "text-[rgb(var(--good))]")}>{h.b ? L("Bought", "Köpt") : L("Let go", "Avstod")} · {kr(h.p)}</span></li>)}</ul>}
        </Card>}
      </Col>
    </Grid>
  );
}
