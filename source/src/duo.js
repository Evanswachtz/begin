/* Fold / unfold support and motion, shared with My Bimax. */
export function readSegments() {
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

export const UNFOLD_CSS = `
:root{color-scheme:dark;
  --seg:78 78 78;--bg:20 20 20;--card:32 32 32;--hover:46 46 46;--line:52 52 52;--chat:21 21 21;
  --ink:242 242 242;--ink2:214 214 214;--ink3:176 176 176;--mute:150 150 150;--faint:104 104 104;
  --acc:96 165 250;--good:52 211 153;--warn:251 191 36;--bad:248 113 113}
${["@media (prefers-color-scheme: light){:root:not([data-theme=dark])", ":root[data-theme=light]"].map((sel) => `${sel}{color-scheme:light;
  --seg:255 255 255;--bg:246 245 241;--card:255 255 255;--hover:240 238 232;--line:230 228 221;
  --ink:31 30 29;--ink2:56 55 52;--ink3:84 82 78;--mute:108 106 100;--faint:168 165 158;--chat:255 255 255;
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

/* ---- Begin 2 ---- */
html{color-scheme:inherit}
.num{font-variant-numeric:tabular-nums}
.focus{--bg:17 19 26;--card:30 33 43;--hover:42 46 58;--line:48 52 66;--ink:246 247 250;--ink2:222 225 232;--ink3:176 181 194;--mute:150 156 171;--faint:98 104 120;--acc:96 165 250;--good:52 211 153;color-scheme:dark}
.focus-in{animation:focusIn .5s var(--spring-soft) both}@keyframes focusIn{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}
.ring-pop{animation:ringPop .4s var(--spring) both}@keyframes ringPop{0%{transform:scale(.9)}100%{transform:none}}
button:focus-visible,[role=slider]:focus-visible{outline:2px solid rgb(var(--acc));outline-offset:2px}
.sheet{animation-duration:.5s}
@media (prefers-reduced-motion:reduce){.focus-in,.ring-pop,.cal-grid,.relayout main,.relayout header{animation:none!important}}
`;

