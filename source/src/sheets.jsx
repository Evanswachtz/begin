import React, { useEffect, useRef, useState } from "react";
import { Plus, X, Trash2, CalendarPlus, Pause, Play, Check, ChevronDown, Coffee, Languages, ClipboardCopy, FileDown, Sparkles, RotateCcw, UnfoldHorizontal, FoldHorizontal, Volume2 } from "lucide-react";
import { L, D, uid, ymd, shift, dayName, CATS, clock, kr, at, bump, goalCount, shareIcs, giveFile, empty, sample, norm } from "./lib.js";
import { c, Btn, IconBtn, input, Seg, Chips, Field, Stepper, Tick, Disc, Sheet } from "./ui.jsx";

const NEW = {
  task: (d) => ({ t: "", e: 2, day: d.today, steps: [], done: false }),
  event: (d) => ({ title: "", date: d.today, time: "09:00", dur: 60, cat: "appt", rep: "" }),
  goal: () => ({ n: "", target: 3, u: "week", step: 1, auto: "", log: {} }),
  wish: () => ({ n: "", p: "", cool: 3 * D }),
};
const LIST = { task: "tasks", event: "events", goal: "goals", wish: "wish" }, NAME = { task: "t", event: "title", goal: "n", wish: "n" };

/* One sheet adds and edits everything. */
export function Editor({ init, s, set, today, onClose, toast, undoable }) {
  const isNew = !init.item.id;
  const [kind, setKind] = useState(init.kind), [d, setD] = useState({ ...NEW[init.kind]({ today }), ...init.item }), [step, setStep] = useState("");
  const up = (p) => setD((x) => ({ ...x, ...p })), nm = NAME[kind], title = d[nm] || "";
  const swap = (k) => { setKind(k); setD({ ...NEW[k]({ today }), [NAME[k]]: title }); };
  const ok = title.trim() && (kind !== "wish" || +d.p > 0);
  const addStep = () => { if (step.trim()) { up({ steps: [...d.steps, { id: uid(), t: step.trim(), d: false }] }); setStep(""); } };
  const save = (close) => {
    if (!ok) return;
    const x = { ...d, [nm]: title.trim() };
    if (kind === "task" && step.trim()) x.steps = [...x.steps, { id: uid(), t: step.trim(), d: false }];
    if (kind === "goal") { x.target = Math.max(1, +x.target || 1); x.step = Math.max(1, +x.step || 1); }
    if (kind === "wish") x.p = +x.p;
    if (isNew) { x.id = uid(); if (kind === "wish") x.added = Date.now(); set((p) => ({ [LIST[kind]]: [...p[LIST[kind]], x] })); }
    else { if (kind === "wish" && x.added + x.cool > Date.now()) x.notified = false; set((p) => ({ [LIST[kind]]: p[LIST[kind]].map((y) => (y.id === x.id ? x : y)) })); }
    close();
  };
  const del = (close) => { undoable(L("Deleted", "Borttaget"), title, (p) => ({ [LIST[kind]]: p[LIST[kind]].filter((y) => y.id !== d.id) })); close(); };
  const phone = () => (kind === "event" ? shareIcs({ title, ts: at(d.date, d.time), dur: +d.dur, rep: d.rep }) : shareIcs({ title: L("Still want: ", "Vill du ha: ") + title + "?", ts: d.added + d.cool, dur: 15, alarm: 0 }));
  const T = { task: [L("New task", "Ny uppgift"), L("Task", "Uppgift")], event: [L("New event", "Ny händelse"), L("Event", "Händelse")], goal: [L("New goal", "Nytt mål"), L("Goal", "Mål")], wish: [L("New want", "Ny önskan"), L("Want", "Önskan")] }[kind][isNew ? 0 : 1];
  const PH = { task: L("What needs doing?", "Vad behöver göras?"), event: L("What's happening?", "Vad händer?"), goal: L("e.g. Go for a walk", "t.ex. Ta en promenad"), wish: L("What do you want to buy?", "Vad vill du köpa?") }[kind];
  return (
    <Sheet title={T} onClose={onClose} footer={(close) => <>
      {!isNew && <Btn v="bad" aria-label={L("Delete", "Ta bort")} onClick={() => del(close)}><Trash2 size={18} /></Btn>}
      <Btn v="main" className="flex-1" disabled={!ok} onClick={() => save(close)}>{isNew ? (kind === "wish" ? L("Start the wait", "Starta väntan") : L("Add", "Lägg till")) : L("Save", "Spara")}</Btn>
    </>}>
      {(close) => (
        <form onSubmit={(e) => { e.preventDefault(); save(close); }}>
          {isNew && <div className="mb-4"><Seg label={L("Type", "Typ")} value={kind} onChange={swap} items={[["task", L("Task", "Uppgift")], ["event", L("Event", "Händelse")], ["goal", L("Goal", "Mål")], ["wish", L("Want", "Önskan")]]} /></div>}
          <input data-autofocus={isNew ? "" : undefined} aria-label={PH} value={title} onChange={(e) => up({ [nm]: e.target.value })} placeholder={PH} maxLength={100} enterKeyHint="done" className={c(input, "!min-h-[56px] !text-[18px] font-medium")} />

          {kind === "task" && <>
            <Field label={L("When", "När")}>
              <Chips label={L("When", "När")} value={d.day && d.day <= today ? today : d.day} onChange={(day) => up({ day })} items={[[today, L("Today", "Idag")], [shift(today, 1), L("Tomorrow", "Imorgon")], ["", L("Any time", "När som helst")], ...(d.day > shift(today, 1) ? [[d.day, dayName(d.day, today)]] : [])]} />
              <input type="date" aria-label={L("Pick a date", "Välj datum")} min={today} value={d.day || ""} onChange={(e) => up({ day: e.target.value })} className={c(input, "mt-2")} />
            </Field>
            <Field label={L("Small steps. Make the first one almost too easy.", "Små steg. Gör det första nästan för enkelt.")}>
              <ul>{d.steps.map((x) => <li key={x.id} className="flex items-center gap-3 min-h-[48px] pl-1"><Tick size={22} on={x.d} label={x.t} onClick={() => up({ steps: d.steps.map((y) => (y.id === x.id ? { ...y, d: !y.d } : y)) })} /><span className={c("flex-1 min-w-0 text-[16px]", x.d && "line-through text-[rgb(var(--mute))]")}>{x.t}</span><IconBtn label={L("Remove step", "Ta bort steg")} onClick={() => up({ steps: d.steps.filter((y) => y.id !== x.id) })} className="text-[rgb(var(--mute))]"><X size={16} /></IconBtn></li>)}</ul>
              <div className="flex gap-2"><input aria-label={L("Add a step", "Lägg till steg")} value={step} onChange={(e) => setStep(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addStep(); } }} placeholder={d.steps.length ? L("Next step", "Nästa steg") : L("e.g. Open the document", "t.ex. Öppna dokumentet")} maxLength={100} className={c(input, "flex-1")} /><Btn aria-label={L("Add step", "Lägg till steg")} onClick={addStep}><Plus size={19} /></Btn></div>
            </Field>
            <Field label={L("Effort", "Ansträngning")}><Seg label={L("Effort", "Ansträngning")} value={d.e} onChange={(e) => up({ e })} items={[[1, L("Small", "Liten")], [2, L("Medium", "Medel")], [3, L("Big", "Stor")]]} /></Field>
          </>}

          {kind === "event" && <>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <label className="min-w-0"><span className="block mb-2 text-[13px] text-[rgb(var(--mute))]">{L("Date", "Datum")}</span><input type="date" required value={d.date} onChange={(e) => e.target.value && up({ date: e.target.value })} className={input} /></label>
              <label className="min-w-0"><span className="block mb-2 text-[13px] text-[rgb(var(--mute))]">{L("Time", "Tid")}</span><input type="time" required value={d.time} onChange={(e) => e.target.value && up({ time: e.target.value })} className={input} /></label>
            </div>
            <Field label={L("Length", "Längd")}><Seg label={L("Length", "Längd")} value={d.dur} onChange={(dur) => up({ dur })} items={[[15, "15 min"], [30, "30 min"], [60, "1 h"], [120, "2 h"]]} /></Field>
            <Field label={L("Type", "Typ")}><Chips label={L("Type", "Typ")} value={d.cat} onChange={(cat) => up({ cat })} items={Object.entries(CATS).map(([k, v]) => [k, v.l(), v.c])} /></Field>
            <Field label={L("Repeat", "Upprepa")}><Chips label={L("Repeat", "Upprepa")} value={d.rep} onChange={(rep) => up({ rep })} items={[["", L("Never", "Aldrig")], ["daily", L("Daily", "Dagligen")], ["weekdays", L("Weekdays", "Vardagar")], ["weekly", L("Weekly", "Varje vecka")]]} /></Field>
          </>}

          {kind === "goal" && <>
            <Field label={L("Starts over every", "Börjar om varje")}><Seg label={L("Period", "Period")} value={d.u} onChange={(u) => up({ u })} items={[["day", L("Day", "Dag")], ["week", L("Week", "Vecka")], ["month", L("Month", "Månad")]]} /></Field>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <div><div className="mb-2 text-[13px] text-[rgb(var(--mute))]">{L("Target", "Mål")}</div><Stepper label={L("Target", "Mål")} value={d.target} onChange={(target) => up({ target })} /></div>
              {!d.auto && <div><div className="mb-2 text-[13px] text-[rgb(var(--mute))]">{L("Each tap adds", "Varje tryck ger")}</div><Stepper label={L("Each tap adds", "Varje tryck ger")} value={d.step} onChange={(x) => up({ step: x })} /></div>}
            </div>
            <Field label={L("Count", "Räkna")}><Chips label={L("Count", "Räkna")} value={d.auto} onChange={(auto) => up({ auto })} items={[["", L("I log it myself", "Jag loggar själv")], ["mins", L("Focus minutes", "Fokusminuter")], ["sess", L("Focus sessions", "Fokuspass")], ["tasks", L("Tasks done", "Klara uppgifter")]]} /></Field>
            {!isNew && !d.auto && goalCount(s, d, today) > 0 && <Btn className="mt-4 w-full" onClick={() => setD(bump(d, -(+d.step || 1), today))}>{L(`Logged too many? Take back ${d.step}`, `Loggat för mycket? Ta bort ${d.step}`)} ({goalCount(s, d, today)})</Btn>}
          </>}

          {kind === "wish" && <>
            <Field label={L("Price in kr", "Pris i kr")}><input inputMode="decimal" aria-label={L("Price in kr", "Pris i kr")} value={d.p} onChange={(e) => up({ p: e.target.value.replace(",", ".").replace(/[^\d.]/g, "") })} placeholder="0" className={c(input, "num")} />{+d.p > 0 && s.wage > 0 && <p className="mt-2 text-[15px] text-[rgb(var(--ink3))]">{L(`That is ${(d.p / s.wage).toFixed(1)} hours of your work.`, `Det är ${(d.p / s.wage).toFixed(1).replace(".", ",")} timmar av ditt arbete.`)}</p>}</Field>
            <Field label={L("Wait before deciding", "Vänta innan du bestämmer")}><Chips label={L("Wait", "Vänta")} value={d.cool} onChange={(cool) => up({ cool })} items={[[D, L("1 day", "1 dag")], [3 * D, L("3 days", "3 dagar")], [7 * D, L("1 week", "1 vecka")], [30 * D, L("30 days", "30 dagar")]]} /></Field>
          </>}

          {(kind === "event" || (kind === "wish" && !isNew && d.added + d.cool > Date.now())) && title.trim() && <>
            <Btn className="mt-5 w-full" onClick={phone}><CalendarPlus size={18} /> {L("Add to phone calendar", "Lägg till i telefonens kalender")}</Btn>
            <p className="mt-2 text-[13px] text-[rgb(var(--mute))]">{L("Your phone can then remind you even when Begin is closed.", "Då kan telefonen påminna dig även när Begin är stängd.")}</p>
          </>}
          <button type="submit" className="hidden" />
        </form>
      )}
    </Sheet>
  );
}

/* Three quick questions before money is spent. */
export function Decide({ w, set, onClose, toast }) {
  const [a, setA] = useState({});
  const Q = [L("Would I buy it today at full price?", "Skulle jag köpa den idag till fullt pris?"), L("Will I use it this month?", "Kommer jag använda den den här månaden?"), L("Is it better than what I already have?", "Är den bättre än det jag redan har?")];
  const n = Object.keys(a).length, yes = Object.values(a).filter(Boolean).length;
  const end = (b, close) => { set((p) => ({ wish: p.wish.filter((x) => x.id !== w.id), hist: [{ n: w.n, p: w.p, b, at: Date.now() }, ...p.hist].slice(0, 50), [b ? "spent" : "saved"]: p[b ? "spent" : "saved"] + w.p })); close(); if (!b) toast(L("You let it go", "Du avstod"), L(`${kr(w.p)} stays with you.`, `${kr(w.p)} stannar hos dig.`)); };
  return (
    <Sheet title={w.n} onClose={onClose} footer={(close) => <><Btn className="flex-1" onClick={() => end(true, close)}>{L("Buy it", "Köp den")}</Btn><Btn v="main" className="flex-1" onClick={() => end(false, close)}>{L("Let it go", "Avstå")}</Btn></>}>
      {(close) => <>
        <div className="num text-[15px] text-[rgb(var(--ink3))]">{kr(w.p)}</div>
        <ul className="mt-3 space-y-2">{Q.map((q, i) => <li key={i} className="flex items-center gap-3 rounded-2xl bg-[rgb(var(--hover))] p-2 pl-4"><span className="flex-1 min-w-0 text-[15px]">{q}</span>{[[true, L("Yes", "Ja")], [false, L("No", "Nej")]].map(([v, l]) => <button key={l} aria-pressed={a[i] === v} onClick={() => setA({ ...a, [i]: v })} className={c("min-h-[44px] w-12 rounded-xl text-[15px] font-medium transition-colors", a[i] === v ? "bg-[rgb(var(--ink))] text-[rgb(var(--bg))]" : "bg-[rgb(var(--card))]")}>{l}</button>)}</li>)}</ul>
        <p className="mt-4 min-h-[44px] text-[15px] text-[rgb(var(--ink3))]" role="status">{n < 3 ? L("Answer honestly. There is no wrong choice.", "Svara ärligt. Det finns inget fel val.") : yes === 3 ? L("Three yeses. You have thought it through.", "Tre ja. Du har tänkt igenom det.") : yes === 0 ? L("Three nos. The urge has probably passed.", "Tre nej. Suget har nog gått över.") : L(`${yes} of 3. Not sure? Waiting costs nothing.`, `${yes} av 3. Osäker? Att vänta kostar inget.`)}</p>
        <Btn v="plain" className="w-full" onClick={() => { set((p) => ({ wish: p.wish.map((x) => (x.id === w.id ? { ...x, added: Date.now(), cool: 7 * D, notified: false } : x)) })); close(); }}>{L("Wait one more week", "Vänta en vecka till")}</Btn>
      </>}
    </Sheet>
  );
}

const Row = ({ icon: I, label, sub, onClick, danger, right }) => (
  <button type="button" onClick={onClick} className={c("w-full min-h-[54px] flex items-center gap-3 px-4 py-2 text-left", danger && "text-[rgb(var(--bad))]")}><I size={19} className={danger ? "" : "text-[rgb(var(--ink3))]"} /><span className="flex-1 min-w-0"><span className="block text-[16px]">{label}</span>{sub && <span className="block text-[13px] text-[rgb(var(--mute))]">{sub}</span>}</span>{right}</button>
);
const Box = ({ children }) => <div className="rounded-2xl bg-[rgb(var(--hover))] overflow-hidden divide-y divide-[rgb(var(--line))]">{children}</div>;
export function Settings({ s, setS, set, lang, setLang, onClose, toast, undoable, playAnim }) {
  const [paste, setPaste] = useState(""), [sure, setSure] = useState("");
  const json = () => JSON.stringify(s, null, 2);
  const confirm = (k, run) => () => { if (sure === k) { run(); setSure(""); } else { setSure(k); setTimeout(() => setSure((x) => (x === k ? "" : x)), 3500); } };
  const again = L("Tap again to replace everything", "Tryck igen för att ersätta allt");
  return (
    <Sheet title={L("Settings", "Inställningar")} onClose={onClose}>
      {(close) => <>
        <Field label={L("Language", "Språk")}><Seg label={L("Language", "Språk")} value={lang} onChange={setLang} items={[["en", "English"], ["sv", "Svenska"]]} /></Field>
        <Field label={L("Appearance", "Utseende")}><Seg label={L("Appearance", "Utseende")} value={s.theme} onChange={(theme) => set({ theme })} items={[["auto", L("Automatic", "Automatiskt")], ["light", L("Light", "Ljust")], ["dark", L("Dark", "Mörkt")]]} /></Field>
        <Field label={L("Hourly pay after tax, in kr. Shows prices as hours of work.", "Timlön efter skatt, i kr. Visar priser som arbetstid.")}><input inputMode="numeric" aria-label={L("Hourly pay", "Timlön")} value={s.wage || ""} onChange={(e) => set({ wage: +e.target.value.replace(/\D/g, "") || 0 })} placeholder="0" className={c(input, "num")} /></Field>
        <div className="mt-5"><Box><Row icon={Volume2} label={L("Sound when time is up", "Ljud när tiden är ute")} onClick={() => set({ sound: !s.sound })} right={<span className={c("w-[50px] h-[30px] rounded-full p-[3px] transition-colors", s.sound ? "bg-[rgb(var(--good))]" : "bg-[rgb(var(--faint))]")}><span className={c("block w-6 h-6 rounded-full bg-white transition-transform", s.sound && "translate-x-5")} /><span className="sr-only">{s.sound ? L("On", "På") : L("Off", "Av")}</span></span>} /></Box></div>
        <Field label={L("Your data is stored only on this device. Keep a copy.", "Din data finns bara på den här enheten. Spara en kopia.")}>
          <Box>
            <Row icon={ClipboardCopy} label={L("Copy backup", "Kopiera säkerhetskopia")} onClick={async () => { try { await navigator.clipboard.writeText(json()); toast(L("Backup copied", "Säkerhetskopia kopierad"), L("Paste it somewhere safe.", "Klistra in den någonstans säkert.")); } catch { toast(L("Couldn't copy", "Kunde inte kopiera"), L("Save it as a file instead.", "Spara den som fil istället.")); } }} />
            <Row icon={FileDown} label={L("Save as file", "Spara som fil")} onClick={() => giveFile(new File([json()], `begin-backup-${ymd()}.json`, { type: "application/json" }))} />
          </Box>
          <textarea aria-label={L("Paste a backup to restore", "Klistra in en kopia för att återställa")} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={L("Paste a backup to restore", "Klistra in en kopia för att återställa")} className={c(input, "mt-2 h-20 py-3")} />
          {paste.trim() && <Btn v="main" className="mt-2 w-full" onClick={() => { try { const d = JSON.parse(paste); if (!d || !Array.isArray(d.tasks)) throw 0; undoable(L("Backup restored", "Återställd"), "", () => norm(d)); close(); } catch { toast(L("That isn't a Begin backup", "Det är ingen Begin-kopia"), L("Copy the whole text and try again.", "Kopiera hela texten och försök igen.")); } }}>{L("Restore", "Återställ")}</Btn>}
        </Field>
        <div className="mt-5"><Box>
          <Row icon={Sparkles} label={sure === "s" ? again : L("Load sample data", "Ladda exempeldata")} onClick={confirm("s", () => { undoable(L("Sample data loaded", "Exempeldata laddad"), "", sample); close(); })} />
          <Row icon={RotateCcw} danger label={sure === "r" ? L("Tap again to erase everything", "Tryck igen för att radera allt") : L("Erase everything", "Radera allt")} onClick={confirm("r", () => { undoable(L("Everything erased", "Allt raderat"), "", (p) => ({ ...empty(), theme: p.theme, wage: p.wage, sound: p.sound })); close(); })} />
        </Box></div>
        <Field label="Duo"><Box>
          <Row icon={UnfoldHorizontal} label={L("Preview unfold", "Visa utvikning")} onClick={() => close(() => playAnim("unfold"))} />
          <Row icon={FoldHorizontal} label={L("Preview fold", "Visa hopvikning")} onClick={() => close(() => playAnim("fold"))} />
        </Box></Field>
        <div style={{ height: "env(safe-area-inset-bottom)" }} />
      </>}
    </Sheet>
  );
}

/* Full-screen focus: one task, one shrinking disc, one place to park stray thoughts. */
export function Focus({ s, set, left, today, pause, resume, add5, stop, start, brk, finishTask, onMin }) {
  const T = s.timer, task = s.tasks.find((t) => t.id === T.taskId), run = !!T.endAt, rest = T.kind === "break";
  const [th, setTh] = useState(""), [n, setN] = useState(0), box = useRef(null);
  useEffect(() => { box.current?.focus({ preventScroll: true }); }, []);
  const park = (e) => { e.preventDefault(); if (!th.trim()) return; set((p) => ({ tasks: [...p.tasks, { id: uid(), t: th.trim(), e: 1, day: "", steps: [], done: false }] })); setTh(""); setN(n + 1); };
  const step = (x) => set((p) => ({ tasks: p.tasks.map((t) => (t.id === task.id ? { ...t, steps: t.steps.map((y) => (y.id === x.id ? { ...y, d: !y.d } : y)) } : t)) }));
  const mins = Math.max(1, Math.round(T.dur / 60));
  return (
    <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={L("Focus", "Fokus")} onKeyDown={(e) => e.key === "Escape" && onMin()} className="focus focus-in scroller outline-none fixed inset-0 z-[45] overflow-y-auto bg-[rgb(var(--bg))] text-[rgb(var(--ink))]" style={{ "--disc": "var(--bg)" }}>
      <div className="min-h-full max-w-[520px] mx-auto px-5 flex flex-col" style={{ paddingTop: "max(12px, calc(env(safe-area-inset-top) + 4px))", paddingBottom: "max(20px, calc(env(safe-area-inset-bottom) + 8px))" }}>
        <div className="flex items-center justify-between"><IconBtn label={L("Minimise", "Minimera")} onClick={onMin} className="-ml-2 text-[rgb(var(--ink3))]"><ChevronDown size={26} /></IconBtn><Btn v="plain" className="-mr-3" onClick={stop}>{T.ended ? L("Close", "Stäng") : L("End", "Avsluta")}</Btn></div>
        <div className="flex-1 flex flex-col justify-center py-4 text-center">
          <Disc frac={T.dur ? left / T.dur : 0} size="min(72vw,38dvh,320px)" tone={rest ? "var(--good)" : "var(--acc)"}>{T.ended ? <Check size={56} strokeWidth={2.5} className="chk-pop text-[rgb(var(--good))]" /> : <><span className="num text-[clamp(30px,9vw,46px)] leading-none font-semibold tracking-tight" role="timer">{clock(left)}</span>{!run && <span className="mt-1.5 text-[13px] text-[rgb(var(--mute))]">{L("Paused", "Pausad")}</span>}</>}</Disc>
          <h2 className="mt-7 text-[26px] leading-tight font-semibold tracking-tight [text-wrap:balance] [overflow-wrap:anywhere]">{T.ended ? (rest ? L("Break's over", "Pausen är slut") : L(`${mins} ${mins === 1 ? "minute" : "minutes"} done`, `${mins} ${mins === 1 ? "minut" : "minuter"} klara`)) : rest ? L("Take a break", "Ta en paus") : task?.t || T.label || L("Just focus", "Bara fokusera")}</h2>
          {T.ended && <p className="mt-2 text-[16px] text-[rgb(var(--ink3))]">{rest ? L("Ready for another round?", "Redo för en runda till?") : task ? L(`You worked on "${task.t}". What now?`, `Du jobbade på "${task.t}". Vad nu?`) : L("Starting was the hard part. What now?", "Att börja var det svåra. Vad nu?")}</p>}
          {!T.ended && rest && <p className="mt-2 text-[16px] text-[rgb(var(--ink3))]">{L("Stand up, drink some water, look far away.", "Res dig, drick vatten, titta långt bort.")}</p>}
          {!T.ended && !rest && task?.steps.length > 0 && <ul className="mt-4 mx-auto w-full max-w-[340px] text-left">{task.steps.map((x) => <li key={x.id}><button aria-pressed={x.d} onClick={() => step(x)} className="w-full min-h-[44px] flex items-center gap-3 text-left"><span className={c("w-[22px] h-[22px] shrink-0 rounded-full border-2 flex items-center justify-center", x.d ? "bg-[rgb(var(--good))] border-[rgb(var(--good))] text-[rgb(var(--bg))]" : "border-[rgb(var(--faint))]")}>{x.d && <Check size={13} strokeWidth={3.5} />}</span><span className={c("text-[16px]", x.d && "line-through text-[rgb(var(--mute))]")}>{x.t}</span></button></li>)}</ul>}
        </div>
        {T.ended ? (
          <div className="space-y-2">
            {rest ? <Btn v="main" className="w-full !min-h-[54px]" onClick={() => start(task, s.len)}><Play size={18} fill="currentColor" /> {L(`Focus ${s.len} min`, `Fokusera ${s.len} min`)}</Btn> : <>
              {task && !task.done && <Btn v="main" className="w-full !min-h-[54px]" onClick={finishTask}><Check size={19} /> {L("It's done, tick it off", "Klart, bocka av")}</Btn>}
              <div className="grid grid-cols-2 gap-2"><Btn className="!min-h-[54px]" onClick={() => start(task, 10)}><Plus size={18} /> {L("10 more min", "10 min till")}</Btn><Btn className="!min-h-[54px]" onClick={brk}><Coffee size={18} /> {L("5 min break", "5 min paus")}</Btn></div>
            </>}
          </div>
        ) : <>
          <div className="flex items-center justify-center gap-6">
            <button onClick={add5} aria-label={L("Add 5 minutes", "Lägg till 5 minuter")} className="num w-14 h-14 rounded-full bg-[rgb(var(--card))] text-[16px] font-semibold active:scale-90 transition-transform">+5</button>
            <button onClick={run ? pause : resume} aria-label={run ? L("Pause", "Pausa") : L("Resume", "Fortsätt")} className="w-[76px] h-[76px] rounded-full bg-[rgb(var(--ink))] text-[rgb(var(--bg))] flex items-center justify-center active:scale-90 transition-transform">{run ? <Pause size={30} fill="currentColor" strokeWidth={0} /> : <Play size={30} fill="currentColor" className="ml-1" />}</button>
            {rest ? <span className="w-14" /> : <button onClick={task ? finishTask : stop} aria-label={L("Done", "Klart")} className="w-14 h-14 rounded-full bg-[rgb(var(--card))] flex items-center justify-center text-[rgb(var(--good))] active:scale-90 transition-transform"><Check size={24} strokeWidth={2.6} /></button>}
          </div>
          {!rest && <form onSubmit={park} className="mt-6"><div className="flex gap-2"><input aria-label={L("Park a thought", "Parkera en tanke")} value={th} onChange={(e) => setTh(e.target.value)} placeholder={L("Something popped up? Park it here", "Dök något upp? Parkera det här")} maxLength={100} enterKeyHint="done" className={c(input, "!bg-[rgb(var(--card))] flex-1")} />{th.trim() && <Btn type="submit" v="main" aria-label={L("Park", "Parkera")}><Plus size={19} /></Btn>}</div><p role="status" className="mt-2 h-5 text-center text-[13px] text-[rgb(var(--mute))]">{n > 0 && L(`${n} parked under Later. Back to it.`, `${n} parkerat under Senare. Tillbaka till det.`)}</p></form>}
        </>}
      </div>
    </div>
  );
}
