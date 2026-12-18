import { Robot as PhRobot, Truck as PhTruck, ChartDonut as PhDonut, Cube as PhCube, TrendUp as PhTrend, Package as PhPackage } from '@phosphor-icons/react';
import { h } from 'preact';
import htm from 'htm';
import qrcode from 'qrcode-generator';
import { useEffect, useRef, useState } from 'preact/hooks';
import { BorderBeam } from 'border-beam';
import { DistortionWave } from 'distortion-waves';
import { ImageGeneration } from 'img-fx';
import { Wifi, WifiOff, Check, CloudOff, RefreshCw, TriangleAlert, Smartphone, CloudCheck, CloudX, Linkedin, XTwitter, Instagram } from './icons.js';
import { THEMES } from './themes.js';

export const html = htm.bind(h);

export function Qr({ text, size = 148 }) {
  size = Number(size);
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return html`<svg class="qr" width=${size} height=${size} viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-label="QR code"><path d=${d} fill="currentColor" /></svg>`;
}

export function StatusBar({ time, offline }) {
  return html`<div class="statusbar">
    <span class="sb-time">${time}</span>
    <span class="sb-island"></span>
    <span class="sb-right">
      ${offline ? html`<${WifiOff} size=15 stroke-width=2.4 />` : html`<${Wifi} size=15 stroke-width=2.4 />`}
      <span class="sb-batt"><i></i></span>
    </span>
  </div>`;
}

// Rubber island: the highlight's two edges ride separate springs. The edge that leads the move is
// stiff, the one behind lags, so the pill stretches on the way and snaps back when it lands.
export function RubberPill({ dep, cls = 'tab-ind', on = '.is-on' }) {
  const el = useRef(null), st = useRef(null);
  useEffect(() => {
    const pill = el.current, host = pill?.parentElement, to = host?.querySelector(`:scope > ${on}`);
    if (!pill) return undefined;
    if (!to) { pill.style.opacity = 0; st.current = null; return undefined; }
    const L = to.offsetLeft, R = L + to.offsetWidth, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const put = (a, b) => { pill.style.left = `${a}px`; pill.style.width = `${Math.max(8, b - a)}px`; };
    pill.style.opacity = 1;
    if (!st.current || calm) { st.current = { a: L, b: R, av: 0, bv: 0 }; put(L, R); return undefined; }
    const s = st.current, right = (L + R) / 2 > (s.a + s.b) / 2;
    const lead = [460, 34], lag = [150, 19], ka = right ? lag : lead, kb = right ? lead : lag;
    let raf = 0, last = performance.now();
    const tick = (now) => {
      let dt = Math.min(0.032, (now - last) / 1000); last = now;
      for (let k = 0; k < 2; k++) { const h = dt / 2;
        s.av += ((L - s.a) * ka[0] - s.av * ka[1]) * h; s.a += s.av * h;
        s.bv += ((R - s.b) * kb[0] - s.bv * kb[1]) * h; s.b += s.bv * h; }
      put(s.a, s.b);
      if (Math.abs(L - s.a) + Math.abs(R - s.b) + Math.abs(s.av) + Math.abs(s.bv) < 0.4) { s.a = L; s.b = R; s.av = s.bv = 0; put(L, R); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dep]);
  return html`<i class=${cls} ref=${el} aria-hidden="true"></i>`;
}

// Stretch switch: a position spring carries the knob, and its speed stretches it, so it grows long on
// the way and lands with a small bounce.
export function Sw({ on }) {
  const track = useRef(null), knob = useRef(null), st = useRef(null);
  useEffect(() => {
    const t = track.current, k = knob.current; if (!t || !k) return undefined;
    const size = t.clientHeight - 4, travel = t.clientWidth - size - 4, goal = on ? 1 : 0;
    const put = (x, e) => { const w = size + e, l = Math.max(2, Math.min(2 + travel + size - w, 2 + x * travel - e / 2)); k.style.width = `${w}px`; k.style.transform = `translateX(${l - 2}px)`; };
    if (!st.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { st.current = { x: goal, v: 0 }; put(goal, 0); return undefined; }
    const s = st.current; let raf = 0, last = performance.now();
    const tick = (now) => { const dt = Math.min(0.032, (now - last) / 1000); last = now;
      for (let i = 0; i < 2; i++) { s.v += ((goal - s.x) * 380 - s.v * 21) * (dt / 2); s.x += s.v * (dt / 2); }
      put(s.x, Math.min(size * 0.75, Math.abs(s.v) * travel * 0.085));
      if (Math.abs(goal - s.x) < 0.002 && Math.abs(s.v) < 0.02) { s.x = goal; s.v = 0; put(goal, 0); return; }
      raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  return html`<i class="sw" ref=${track}><b ref=${knob}></b></i>`;
}

// Social profiles as a row of icon buttons. `links` is { linkedin, x, instagram } with handles; empty ones are skipped.
const SOCIAL = { linkedin: [Linkedin, 'LinkedIn'], x: [XTwitter, 'X'], instagram: [Instagram, 'Instagram'] };
export function Socials({ links = {}, onOpen }) {
  const on = Object.keys(SOCIAL).filter((k) => links[k]);
  return html`<span class="socials">${on.map((k) => { const [I, name] = SOCIAL[k]; return html`<button key=${k} type="button" aria-label=${`${name}: ${links[k]}`} title=${`${name} · ${links[k]}`} onClick=${(e) => { e.stopPropagation(); onOpen?.(name, links[k]); }}><${I} size=18 /></button>`; })}</span>`;
}

// Squish button: pressing flattens it, letting go throws it past its shape and back.
// Any element with the class "squish" gets it; one listener serves them all.
if (typeof document !== 'undefined' && !window.__squish) {
  window.__squish = true;
  const live = new Map(); let raf = 0, last = 0;
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick = (now) => { const dt = Math.min(0.032, (now - last) / 1000); last = now;
    live.forEach((y, el) => { for (let i = 0; i < 2; i++) { y.v += ((y.t - y.x) * 520 - y.v * 11) * (dt / 2); y.x += y.v * (dt / 2); }
      if (!el.isConnected || (y.t === 1 && Math.abs(1 - y.x) < 0.002 && Math.abs(y.v) < 0.02)) { el.style.transform = ''; live.delete(el); return; }
      el.style.transform = `scale(${(2 - y.x).toFixed(4)},${y.x.toFixed(4)})`; });
    raf = live.size ? requestAnimationFrame(tick) : 0; };
  const get = (el) => { let y = live.get(el); if (!y) { y = { x: 1, v: 0, t: 1 }; live.set(el, y); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } return y; };
  const hit = (e) => (e.target instanceof Element ? e.target.closest('.squish') : null);
  document.addEventListener('pointerdown', (e) => { const el = hit(e); if (el && !calm()) get(el).t = 0.8; });
  document.addEventListener('pointerup', (e) => { live.forEach((y) => { if (y.t !== 1) { y.t = 1; y.v += 4; } }); });
  document.addEventListener('pointercancel', () => live.forEach((y) => { y.t = 1; }));
  // a button that is swapped for its "done" twin lands with the same throw
  document.addEventListener('click', (e) => { const el = hit(e), host = el?.parentElement; if (!host || calm()) return; setTimeout(() => { const next = host.querySelector('.squish'); if (next && next !== el) { const y = get(next); y.x = 0.86; y.v = 4; } }, 30); });
}

// Makes a horizontal row scroll by mouse drag and by the mouse wheel, as it already does by finger.
// Use as ref=${dragScroll}. A drag does not count as a click on the chip under the pointer.
export function dragScroll(el) {
  if (!el || el.__drag) return; el.__drag = true; let d = null, moved = 0;
  el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; d = { x: e.clientX, left: el.scrollLeft }; moved = 0; });
  window.addEventListener('pointermove', (e) => { if (!d) return; const dx = e.clientX - d.x; moved = Math.max(moved, Math.abs(dx)); if (moved > 4) { el.classList.add('is-drag'); el.scrollLeft = d.left - dx; } });
  window.addEventListener('pointerup', () => { if (!d) return; d = null; setTimeout(() => el.classList.remove('is-drag'), 0); });
  el.addEventListener('click', (e) => { if (moved > 4) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
  el.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) { el.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
}

// A sideways card slider: swipe with a finger, drag with the mouse, dots show where you are.
export function Slider({ cls = '', label, children }) {
  const rail = useRef(null), [at, setAt] = useState(0), n = children.length, drag = useRef(null);
  const near = () => { const r = rail.current; if (!r) return 0; const c = r.scrollLeft + r.clientWidth / 2; let best = 0, bd = 1e9; [...r.children].forEach((ch, i) => { const d = Math.abs(ch.offsetLeft + ch.offsetWidth / 2 - c); if (d < bd) { bd = d; best = i; } }); return best; };
  const to = (i) => { const r = rail.current, ch = r?.children[Math.max(0, Math.min(n - 1, i))]; if (ch) r.scrollTo({ left: ch.offsetLeft - (r.clientWidth - ch.offsetWidth) / 2, behavior: 'smooth' }); };
  const down = (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag.current = { x: e.clientX, left: rail.current.scrollLeft, from: near(), moved: 0 }; };
  const move = (e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; d.moved = Math.max(d.moved, Math.abs(dx)); if (d.moved > 4) { rail.current.classList.add('is-drag'); rail.current.scrollLeft = d.left - dx; } };
  const up = (e) => { const d = drag.current; if (!d) return; drag.current = null; const r = rail.current; r.classList.remove('is-drag'); if (d.moved > 4) { const dx = e.clientX - d.x; to(Math.abs(dx) > 40 ? d.from + (dx < 0 ? 1 : -1) : near()); } };
  useEffect(() => { if (at > n - 1) setAt(Math.max(0, n - 1)); }, [n]);
  return html`<div class="slider">
    <div class=${`slider-rail ${cls}`} ref=${rail} role="list" aria-label=${label} onScroll=${() => setAt(near())} onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerLeave=${up}
      onClickCapture=${(e) => { if (rail.current?.dataset.block) { e.stopPropagation(); e.preventDefault(); } }}>${children}</div>
    ${n > 1 ? html`<div class="slider-dots" role="tablist" aria-label="Cards">${children.map((_, i) => html`<button key=${i} role="tab" aria-selected=${i === at} aria-label=${`Card ${i + 1} of ${n}`} class=${i === at ? 'is-on' : ''} onClick=${() => to(i)}></button>`)}</div>` : null}
  </div>`;
}

// Small bottom sheets for settings: pick one of a list, confirm an action, or edit a few fields.
export const LANGS = [['English', 'English'], ['Deutsch', 'German'], ['Italiano', 'Italian'], ['Français', 'French'], ['Español', 'Spanish']];
export function PickSheet({ title, sub, options, value, onPick, onClose }) {
  return html`<div class="scrim" onClick=${onClose}></div><div class="sheet glass-strong setsheet" role="dialog" aria-label=${title}>
    <${Grab} onClose=${onClose} />
    <div class="setsheet-head"><h2>${title}</h2>${sub ? html`<p>${sub}</p>` : null}</div>
    <div class="picklist" role="radiogroup">${options.map(([v, hint]) => html`<button key=${v} role="radio" aria-checked=${v === value} class=${v === value ? 'is-on' : ''} onClick=${() => onPick(v)}>
      <span><strong>${v}</strong>${hint && hint !== v ? html`<small>${hint}</small>` : null}</span><i>${v === value ? html`<${Check} size=14 stroke-width=3 />` : null}</i></button>`)}</div>
  </div>`;
}
export function ConfirmSheet({ title, text, cta, onYes, onClose }) {
  return html`<div class="scrim" onClick=${onClose}></div><div class="sheet glass-strong setsheet" role="alertdialog" aria-label=${title}>
    <${Grab} onClose=${onClose} />
    <div class="setsheet-head"><h2>${title}</h2><p>${text}</p></div>
    <div class="sheet-cta"><button class="btn-ghost" onClick=${onClose}>Cancel</button><button class="btn is-danger" onClick=${onYes}>${cta}</button></div>
  </div>`;
}
export function FormSheet({ title, sub, fields, onSave, onClose, optional = false }) {
  const [v, setV] = useState(Object.fromEntries(fields.map((f) => [f.k, f.value])));
  const ok = optional || fields.every((f) => (v[f.k] || '').trim());
  return html`<div class="scrim" onClick=${onClose}></div><form class="sheet glass-strong setsheet" role="dialog" aria-label=${title} onSubmit=${(e) => { e.preventDefault(); if (ok) onSave(v); }}>
    <${Grab} onClose=${onClose} />
    <div class="setsheet-head"><h2>${title}</h2>${sub ? html`<p>${sub}</p>` : null}</div>
    ${fields.map((f) => html`<label key=${f.k} class="fld"><span>${f.label}</span><input value=${v[f.k]} maxlength="40" placeholder=${optional ? 'Not added' : null} onInput=${(e) => setV({ ...v, [f.k]: e.target.value })} /></label>`)}
    <div class="sheet-cta"><button type="button" class="btn-ghost" onClick=${onClose}>Cancel</button><button type="submit" class="btn" disabled=${!ok}>Save</button></div>
  </form>`;
}

// Pendulum bell: bell and clapper are two pendulums on one pivot, coupled only when the clapper hits the lip.
export function RingBell({ size = 24, dot = false, label = 'Notifications', onClick }) {
  const bell = useRef(null), clap = useRef(null), sim = useRef({ b: 0, bv: 0, c: 0, cv: 0, raf: 0 });
  const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run = () => { const s = sim.current; if (s.raf) return; let last = performance.now(); const LIP = 13;
    const sub = (dt) => { s.bv += (-s.b * 380 - s.bv * 5) * dt; s.b += s.bv * dt; s.cv += (-s.c * 150 - s.cv * 4) * dt; s.c += s.cv * dt;
      const rel = s.c - s.b; if (Math.abs(rel) <= LIP) return; const side = rel > 0 ? 1 : -1, hit = (s.cv - s.bv) * side; s.c = s.b + side * LIP; if (hit <= 0) return; s.cv -= side * hit * 1.45; s.bv += side * hit * 0.18; };
    const tick = (now) => { const dt = Math.min(0.032, (now - last) / 1000); last = now; sub(dt / 2); sub(dt / 2);
      bell.current?.setAttribute('transform', `rotate(${s.b.toFixed(2)} 12 2.5)`); clap.current?.setAttribute('transform', `rotate(${s.c.toFixed(2)} 12 2.5)`);
      if (Math.abs(s.b) + Math.abs(s.c) < 0.08 && Math.abs(s.bv) + Math.abs(s.cv) < 0.8) { s.b = s.c = s.bv = s.cv = 0; s.raf = 0; bell.current?.removeAttribute('transform'); clap.current?.removeAttribute('transform'); return; }
      s.raf = requestAnimationFrame(tick); };
    s.raf = requestAnimationFrame(tick); };
  const kick = (v) => { if (calm) return; const s = sim.current; s.bv += s.bv >= 0 ? v : -v; run(); };
  // one ring shortly after it appears when something is unread
  useEffect(() => { const t = dot ? setTimeout(() => kick(420), 1100) : 0; return () => { clearTimeout(t); cancelAnimationFrame(sim.current.raf); sim.current.raf = 0; }; }, []);
  return html`<button class="bell ringbell" type="button" aria-label=${label} onPointerEnter=${() => kick(160)} onClick=${() => { kick(600); setTimeout(() => onClick?.(), calm ? 0 : 420); }}>
    <svg viewBox="0 0 24 24" width=${size} height=${size} aria-hidden="true"><g ref=${bell}><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z" /></g><g ref=${clap}><path d="M10.5 21a1.5 1.5 0 0 0 3 0" /></g></svg>
    ${dot ? html`<i></i>` : null}</button>`;
}

export function TabBar({ items, active, onGo, icons = 'line' }) {
  const equal = !items.some((it) => it.primary), glass = false, ph = true, thin = icons === 'regular' ? 'regular' : 'light';
  return html`<nav class=${`tabbar ${equal ? 'is-equal' : ''}`} aria-label="Focus menu">
    <div class="tabbar-pill glass-strong">
      <${RubberPill} dep=${`${active}|${items.map((it) => it.id).join()}`} />
      ${items.map((it) => it.primary ? html`<span key=${it.id} class="tab-gap"></span>` : html`
        <button key=${it.id} class=${`tab ${active === it.id ? 'is-on' : ''}`} aria-current=${active === it.id ? 'page' : null} onClick=${() => onGo(it.id)}>
          ${glass && it.glass ? html`<img class="tab-glass" src=${`/icons/glass/${it.glass}.svg`} alt="" />` : ph && it.ph ? html`<${it.ph} size=23 weight=${active === it.id ? 'fill' : thin} />` : html`<${it.icon} size=21 stroke-width=${active === it.id ? 2.2 : 1.8} />`}
          <span>${it.label}</span>
          ${it.dot ? html`<em class="tab-dot">${it.dot}</em>` : null}
        </button>`)}
    </div>
    ${items.filter((it) => it.primary).map((it) => html`
      <${BorderBeam} key=${it.id} size="md" colorVariant="colorful" theme="dark" strength=${1} brightness=${2} saturation=${1.6} borderRadius=${38} className="tab-main-wrap">
        <i class="tab-arc" aria-hidden="true"></i>
        <button class="tab-main" aria-label=${it.label} onClick=${() => onGo(it.id)}>
          ${ph && it.ph ? html`<${it.ph} size=${it.label.includes(' & ') ? 24 : 28} weight=${thin} />` : html`<${it.icon} size=26 stroke-width=2.1 />`}<span class=${it.label.includes(' & ') ? 'is-two' : ''}>${it.label.includes(' & ') ? html`${it.label.split(' & ')[0]}<br />& ${it.label.split(' & ')[1]}` : it.label}</span>
        </button>
      <//>`)}
  </nav>`;
}

// One chip per lead. The label always says where the record is, never just a colour.
const SYNC = {
  synced: { icon: CloudCheck, text: 'Synced', cls: 'ok' },
  syncing: { icon: RefreshCw, text: 'Syncing', cls: 'busy' },
  queued: { icon: CloudX, text: 'Not synced', cls: 'wait' },
  error: { icon: TriangleAlert, text: 'Retry sync', cls: 'warn' },
};
export function SyncChip({ sync }) {
  const s = SYNC[sync];
  // Synced is the normal state, so it is a quiet icon. Only exceptions get words.
  return html`<span class=${`chip chip-${s.cls}`} title=${s.text} aria-label=${s.text}><${s.icon} size=${s.cls === 'ok' || s.cls === 'wait' ? 17 : 12} stroke-width=${s.cls === 'ok' ? 1.9 : 2.6} /><em>${s.text}</em></span>`;
}

// The handle on a bottom sheet. Drag it down (mouse or finger) to put the sheet away.
export function Grab({ onClose }) {
  const down = (e) => {
    const sheet = e.currentTarget.closest('.sheet'); if (!sheet || !onClose) return;
    const y0 = e.clientY; let dy = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    sheet.style.transition = 'none'; sheet.style.animation = 'none';
    const move = (ev) => { dy = Math.max(0, ev.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      sheet.style.transition = 'transform .32s cubic-bezier(.3, 1, .4, 1)';
      if (dy > 80) { sheet.style.transform = 'translateY(110%)'; setTimeout(onClose, 240); }
      else sheet.style.transform = '';
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };
  return html`<span class=${`grab ${onClose ? 'is-drag' : ''}`} onPointerDown=${down} role=${onClose ? 'button' : null} aria-label=${onClose ? 'Drag down to close' : null}></span>`;
}

export function Toast({ toast }) {
  if (!toast) return null;
  return html`<div class=${`toast glass-strong toast-${toast.tone}`} role="status">
    ${toast.tone === 'warn' ? html`<${CloudOff} size=16 />` : html`<${Check} size=16 stroke-width=2.6 />`}
    <span>${toast.text}</span>
  </div>`;
}

// Logo marks: filled, drawn on a 24 grid, one per brand.
const GLYPH = {
  // a sphere with its meridian cut out
  meridian: html`<path d="M3.500 19v-8a4.250 4.250 0 0 1 8.500 0 4.250 4.250 0 0 1 8.500 0v8h-3.200v-8a1.050 1.050 0 0 0-2.100 0v8h-3.200v-8a1.050 1.050 0 0 0-2.100 0v8z" /><circle cx="12" cy="4.200" r="1.500" opacity=".6" />`,
  // N as a quay wall over two water lines
  nordhavn: html`<path d="M5 4h3.200l7.600 9V4H19v11.500h-3.200L8.200 6.500v9H5z" /><path d="M5 18h14v1.500H5zM8 20.700h8v1.300H8z" opacity=".6" />`,
  // a sun rising in bars
  solara: html`<path d="M4 15.500a8 8 0 0 1 16 0z" /><path d="M4 17.200h16v1.600H4zM7 20.200h10v1.500H7z" opacity=".6" /><path d="M11.200 2.500h1.600v3h-1.600zM4.300 6.200l1.200-1.100 2 2.200-1.200 1.100zM19.700 6.200l-1.200-1.100-2 2.200 1.200 1.100z" />`,
  // compass needle pointing north-west
  northwind: html`<path d="M12 2.500 18.500 21 12 16.800z" /><path d="M12 2.500 5.500 21 12 16.800z" opacity=".55" />`,
  // V with the tick of a completed scan
  engage: html`<path d="M3.500 5.500h3.700L11 15.800l1.500-4 1.900 4.900-1.900 3.800h-3z" /><path d="M14.300 5.500h3.200l-2.300 6-1.700-4.300z" opacity=".6" /><circle cx="19.200" cy="17.500" r="2.300" />`,
};
export function EventMark({ theme, size = 30, glyph }) {
  size = Number(size);
  const g = glyph || theme;
  if (g === 'meridian') return html`<span class="mark mark-art" style=${{ width: `${size}px`, height: `${size}px` }}><img src="/icons/logo-meridian.svg" alt="" /></span>`;
  return html`<span class=${`mark mark-${g}`} style=${{ width: `${size}px`, height: `${size}px` }}>
    <svg viewBox="0 0 24 24" width=${size * 0.62} height=${size * 0.62} fill="currentColor">${GLYPH[g]}</svg>
  </span>`;
}

// Portrait photos for people, loaded from randomuser.me (stock portraits meant for mockups).
// If a photo cannot load, or the name is an organisation, a tinted monogram is shown instead.
const FACES = { 'Maya Okafor': 'women/44', 'Tomás Rivera': 'men/32', 'Priya Nair': 'women/68', 'Elena Marchetti': 'women/65', 'Daniel Weber': 'men/75', 'Sofia Lindgren': 'women/17', 'Kenji Arai': 'men/52', 'Jonas Lindqvist': 'men/11' };
export function Avatar({ name, size = 40, ring, face }) {
  size = Number(size);
  const ini = name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const hue = [...name].reduce((n, c) => n + c.charCodeAt(0), name.length * 3) % 5;
  const style = { width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.36}px` };
  return html`<span class=${`avatar av-${hue} ${ring ? `ring-${ring}` : ''}`} style=${style} role="img" aria-label=${ring ? `${name}, rated ${ring}` : name}>${ini}
    ${face || FACES[name] ? html`<img key=${face || name} src=${`https://randomuser.me/api/portraits/${face || FACES[name]}.jpg`} alt="" loading="lazy" onError=${(e) => e.target.remove()} />` : null}
  </span>`;
}

// Plays one distortion wave across its content when it appears.
export function WaveIn({ children, palette = 'green', radius = 36 }) {
  const wave = useRef(null), core = useRef(null);
  useEffect(() => { const t = setTimeout(() => { try { wave.current?.play?.(); } catch (e) { /* decoration only */ } }, 320); return () => clearTimeout(t); }, []);
  return html`<${DistortionWave} ref=${wave} source=${core} type="center" palette=${palette} style=${{ borderRadius: `${radius}px`, overflow: 'hidden' }}><div ref=${core}>${children}</div><//>`;
}

export function BadgeCard({ theme, person, role, company, code, kind = 'Attendee' }) {
  const t = THEMES[theme];
  return html`<div class="badgecard">
    <div class="bc-top">
      <${EventMark} theme=${theme} size=26 />
      <span class="bc-event">${t.name}</span>
      <span class="bc-kind">${kind}</span>
    </div>
    <div class="bc-qr"><${Qr} text=${`visit:${code}`} size=164 /></div>
    <div class="bc-who">
      <strong>${person}</strong>
      <span>${role} · ${company}</span>
    </div>
    <div class="bc-foot"><span class="mono">${code}</span><span>Works without a connection</span></div>
  </div>`;
}

// A picture that resolves out of a pixel mosaic, then stays.
const SEEN = new Set();
export function PixelImage({ src, className = '', delay = 500, preset = 'pixels-organic' }) {
  const fx = useRef(null), [done, setDone] = useState(false), [plain, setPlain] = useState(SEEN.has(src));
  useEffect(() => { if (plain) return; const t = setTimeout(() => { try { fx.current?.triggerReveal?.({ hold: 'manual' }); } catch (e) { setPlain(true); } }, delay); return () => clearTimeout(t); }, [src, plain]);
  const still = html`<div class=${`pximg ${className}`} style=${{ backgroundImage: `url(${src})` }}></div>`;
  // The reveal plays once per picture. After that the picture is simply there, and the shader is gone.
  if (plain) return still;
  return html`<${ImageGeneration} ref=${fx} preset=${preset} images=${[src]} theme="dark" paused=${done} onCycle=${(p) => { if ((p?.phase || p) === 'visible') { SEEN.add(src); setTimeout(() => setDone(true), 400); setTimeout(() => setPlain(true), 1200); } }}>${still}<//>`;
}

// Company logos: a filled glyph on the company's colour.
const LOGOS = { 'Northwind Robotics': 'bot-green', 'Kestrel Fleet': 'rover', 'Haldane Group': 'donut', 'Fabbrica Nove': 'cubes', 'Kessler Logistik': 'growth', 'Cargo Limite': 'pin', 'Cargo Límite': 'pin' };
export function Logo({ company, size = 38 }) {
  const f = LOGOS[company], px = `${Number(size)}px`;
  return html`<span class=${`logo ${f ? 'is-art' : ''}`} style=${{ width: px, height: px }} aria-hidden="true">${f ? html`<img src=${`/icons/logo-${f}.svg`} alt="" />` : (company || '?').slice(0, 1)}</span>`;
}
