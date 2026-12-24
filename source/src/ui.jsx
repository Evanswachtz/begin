import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, X, Plus, Minus } from "lucide-react";
import { L, clock } from "./lib.js";

export const c = (...a) => a.filter(Boolean).join(" ");
export const Card = ({ title, right, children, className = "" }) => (
  <section className={c("min-w-0 [overflow-wrap:anywhere] bg-[rgb(var(--card))] rounded-[24px] p-5", className)}>
    {(title || right) && <header className="flex items-center justify-between gap-3 mb-3 min-h-[28px]"><h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>{right}</header>}
    {children}
  </section>
);
export const Btn = ({ v = "soft", className = "", ...p }) => (
  <button type="button" {...p} className={c("min-h-[48px] px-4 rounded-2xl text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-[background-color,transform,opacity] duration-200 active:scale-[0.97] disabled:opacity-40",
    { soft: "bg-[rgb(var(--hover))] text-[rgb(var(--ink))]", main: "bg-[rgb(var(--ink))] text-[rgb(var(--bg))]", bad: "text-[rgb(var(--bad))] bg-[rgb(var(--bad)/0.1)]", plain: "text-[rgb(var(--ink3))]" }[v], className)} />
);
export const IconBtn = ({ label, className = "", ...p }) => (
  <button type="button" aria-label={label} title={label} {...p} className={c("w-11 h-11 shrink-0 rounded-full flex items-center justify-center active:scale-90 transition-transform", className)} />
);
export const input = "w-full min-h-[48px] bg-[rgb(var(--hover))] rounded-2xl px-4 text-[16px] text-[rgb(var(--ink))] placeholder:text-[rgb(var(--mute))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--acc))]";
export const Seg = ({ items, value, onChange, label }) => (
  <div role="radiogroup" aria-label={label} className="flex p-1 rounded-2xl bg-[rgb(var(--hover))]">
    {items.map(([k, l]) => (
      <button type="button" role="radio" aria-checked={value === k} key={k} onClick={() => onChange(k)} className={c("flex-1 min-h-[40px] px-1 rounded-xl text-[14px] whitespace-nowrap transition-colors", value === k ? "bg-[rgb(var(--seg))] font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.12)]" : "text-[rgb(var(--ink3))]")}>{l}</button>
    ))}
  </div>
);
export const Chips = ({ items, value, onChange, label }) => (
  <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
    {items.map(([k, l, dot]) => (
      <button type="button" role="radio" aria-checked={value === k} key={k} onClick={() => onChange(k)} className={c("min-h-[40px] px-4 rounded-full text-[14px] inline-flex items-center gap-2 transition-colors active:scale-95", value === k ? "bg-[rgb(var(--ink))] text-[rgb(var(--bg))]" : "bg-[rgb(var(--hover))] text-[rgb(var(--ink2))]")}>
        {dot && <span className="w-2 h-2 rounded-full" style={{ background: value === k ? "currentColor" : `rgb(${dot})` }} />}{l}
      </button>
    ))}
  </div>
);
export const Field = ({ label, children }) => <div className="mt-5"><div className="mb-2 text-[13px] text-[rgb(var(--mute))]">{label}</div>{children}</div>;
export const Stepper = ({ value, onChange, min = 1, by = 1, label }) => (
  <div className="flex items-center gap-1 rounded-2xl bg-[rgb(var(--hover))] p-1">
    <IconBtn label={`${label} −`} onClick={() => onChange(Math.max(min, (+value || min) - by))} className="!w-10 !h-10"><Minus size={17} /></IconBtn>
    <input aria-label={label} inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))} className="num flex-1 w-10 min-w-0 bg-transparent text-center text-[17px] font-semibold focus:outline-none" />
    <IconBtn label={`${label} +`} onClick={() => onChange((+value || 0) + by)} className="!w-10 !h-10"><Plus size={17} /></IconBtn>
  </div>
);
export const Tick = ({ on, onClick, label, size = 26 }) => (
  <button type="button" aria-label={label} aria-pressed={on} onClick={onClick} className="w-11 h-11 -m-2 shrink-0 flex items-center justify-center active:scale-90 transition-transform">
    <span style={{ width: size, height: size }} className={c("rounded-full flex items-center justify-center border-2 transition-colors", on ? "bg-[rgb(var(--good))] border-[rgb(var(--good))] text-[rgb(var(--card))]" : "border-[rgb(var(--faint))]")}>{on && <Check size={size * 0.58} strokeWidth={3.2} className="chk-pop" />}</span>
  </button>
);
export const Ring = ({ frac, size = 60, w = 6, tone = "var(--acc)", children }) => {
  const r = (size - w) / 2, C = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--hover))" strokeWidth={w} />
        {f > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`rgb(${tone})`} strokeWidth={w} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - f)} style={{ transition: "stroke-dashoffset .5s cubic-bezier(.32,.72,0,1)" }} />}
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
};

/* The time disc: a solid wedge that shrinks. Give it onSet to let the edge be dragged. */
const pt = (deg, r) => { const a = (deg - 90) * Math.PI / 180; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; };
export function Disc({ frac, tone = "var(--acc)", onSet, minutes, children, size }) {
  const ref = useRef(null), drag = useRef(false);
  const deg = Math.max(0, Math.min(0.99999, frac)) * 360, [x, y] = pt(deg, 84), [kx, ky] = pt(deg, 84);
  const fromEvent = (e) => {
    const r = ref.current.getBoundingClientRect();
    let a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI + 90; if (a < 0) a += 360;
    let m = a / 6;
    if (drag.current && minutes > 45 && m < 15) m = 60;
    if (drag.current && minutes < 15 && m > 45) m = 1;
    m = m < 12 ? Math.round(m) : Math.round(m / 5) * 5;
    onSet(Math.max(1, Math.min(60, m)));
  };
  return (
    <div ref={ref} className="relative mx-auto aspect-square" style={{ width: size }}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full" aria-hidden="true" onClick={onSet ? fromEvent : undefined}>
        {Array.from({ length: 60 }, (_, i) => { const [a, b] = pt(i * 6, 97), [d, e] = pt(i * 6, i % 5 ? 94 : 91); return <line key={i} x1={a} y1={b} x2={d} y2={e} stroke={`rgb(var(${i % 5 ? "--line" : "--faint"}))`} strokeWidth={i % 5 ? 1 : 1.6} strokeLinecap="round" />; })}
        <circle cx="100" cy="100" r="84" fill="rgb(var(--hover))" />
        {deg > 359.5 ? <circle cx="100" cy="100" r="84" fill={`rgb(${tone})`} /> : deg > 0.1 && <path d={`M100 100 L100 16 A84 84 0 ${deg > 180 ? 1 : 0} 1 ${x} ${y} Z`} fill={`rgb(${tone})`} />}
        <circle cx="100" cy="100" r="54" fill="rgb(var(--disc,var(--card)))" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">{children}</div>
      {onSet && (
        <div role="slider" tabIndex={0} aria-label={L("Focus length", "Fokuslängd")} aria-valuemin={1} aria-valuemax={60} aria-valuenow={minutes} aria-valuetext={`${minutes} min`}
          className="absolute w-12 h-12 -ml-6 -mt-6 rounded-full flex items-center justify-center touch-none cursor-grab active:cursor-grabbing" style={{ left: `${kx / 2}%`, top: `${ky / 2}%` }}
          onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => drag.current && fromEvent(e)}
          onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }}
          onKeyDown={(e) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); onSet(Math.max(1, Math.min(60, minutes + k))); } }}>
          <span className="w-6 h-6 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.35)] border-[5px]" style={{ borderColor: `rgb(${tone})` }} />
        </div>
      )}
    </div>
  );
}

/* Bottom sheet on phones, centred dialog on wide screens. Drag down to close. */
export function Sheet({ title, onClose, children, footer }) {
  const [closing, setClosing] = useState(false), [dy, setDy] = useState(0), [kb, setKb] = useState(0);
  const drag = useRef(null), box = useRef(null);
  const close = (then) => { if (closing) return; setClosing(true); setTimeout(() => { onClose(); if (typeof then === "function") then(); }, 270); };
  useLayoutEffect(() => { const back = document.activeElement; const f = box.current.querySelector("[data-autofocus]"); (f || box.current).focus({ preventScroll: true }); return () => back?.focus?.({ preventScroll: true }); }, []);
  useEffect(() => {
    const vv = window.visualViewport, f = () => setKb(vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0);
    vv?.addEventListener("resize", f); vv?.addEventListener("scroll", f);
    return () => { vv?.removeEventListener("resize", f); vv?.removeEventListener("scroll", f); };
  }, []);
  const key = (e) => {
    if (e.key === "Escape") { e.stopPropagation(); close(); }
    if (e.key === "Tab") { const a = [...box.current.querySelectorAll("button,input,textarea,[tabindex='0']")].filter((x) => !x.disabled); const i = a.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === a.length - 1) { e.preventDefault(); a[e.shiftKey ? a.length - 1 : 0]?.focus(); } }
  };
  const end = (e) => { if (!drag.current) return; const d = e.clientY - drag.current.y, v = d / Math.max(1, Date.now() - drag.current.t); drag.current = null; d > 110 || v > 0.6 ? close() : setDy(0); };
  return (
    <div className={c("scrim fixed inset-0 z-50 bg-black/50 flex items-end md:items-center justify-center md:p-4", closing && "closing")} style={{ paddingBottom: kb || undefined }} onClick={() => close()}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} onKeyDown={key} onClick={(e) => e.stopPropagation()}
        className={c("sheet outline-none min-w-0 bg-[rgb(var(--card))] rounded-t-[28px] md:rounded-[28px] w-full max-w-md flex flex-col [overflow:clip]", closing && "closing")}
        style={{ maxHeight: `calc(92dvh - ${kb}px)`, "--dy": `${Math.max(0, dy)}px`, ...(dy && !closing ? { transform: `translateY(${dy}px)` } : {}), transition: dy ? "none" : "transform .4s cubic-bezier(.32,.72,0,1)" }}>
        <div className="shrink-0 px-5 pt-2 pb-2 touch-none select-none" onPointerDown={(e) => { if (e.target.closest("button")) return; drag.current = { y: e.clientY, t: Date.now() }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (drag.current) { const d = e.clientY - drag.current.y; setDy(d > 0 ? d : d / 6); } }} onPointerUp={end} onPointerCancel={end}>
          <div className="mx-auto mb-2 h-[5px] w-10 rounded-full bg-[rgb(var(--line))] md:invisible" />
          <div className="flex items-center justify-between"><h2 className="text-[20px] font-semibold tracking-tight">{title}</h2><IconBtn label={L("Close", "Stäng")} onClick={() => close()} className="-mr-2 text-[rgb(var(--ink3))]"><X size={20} /></IconBtn></div>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 pb-5">{typeof children === "function" ? children(close) : children}</div>
        {footer && <div className="shrink-0 px-5 pt-3 flex gap-2 border-t border-[rgb(var(--line))]" style={{ paddingBottom: kb ? 12 : "max(16px, env(safe-area-inset-bottom))" }}>{footer(close)}</div>}
      </div>
    </div>
  );
}
export { clock };
