import { Robot as PhRobot, Truck as PhTruck, ChartDonut as PhDonut, Cube as PhCube, TrendUp as PhTrend, Package as PhPackage } from '@phosphor-icons/react';
import { h } from 'preact';
import htm from 'htm';
import qrcode from 'qrcode-generator';
import { useEffect, useRef, useState } from 'preact/hooks';
import { BorderBeam } from 'border-beam';
import { DistortionWave } from 'distortion-waves';
import { ImageGeneration } from 'img-fx';
import { Wifi, WifiOff, Check, CloudOff, RefreshCw, TriangleAlert, Smartphone, CloudCheck } from './icons.js';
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

export function TabBar({ items, active, onGo, icons = 'line' }) {
  const equal = !items.some((it) => it.primary), glass = false, ph = true, thin = icons === 'regular' ? 'regular' : 'light';
  return html`<nav class=${`tabbar ${equal ? 'is-equal' : ''}`} aria-label="Focus menu">
    <div class="tabbar-pill glass-strong">
      ${(() => { const i = items.findIndex((it) => it.id === active); if (i < 0 || items[i].primary) return null;
        return equal ? html`<i class="tab-ind" style=${{ left: `calc(6px + ${i} * (100% - 12px) / ${items.length})`, width: `calc((100% - 12px) / ${items.length})` }}></i>`
          : html`<i class="tab-ind" style=${{ left: `${6 + (i < 2 ? i * 68.5 : 213 + (i - 3) * 68.5)}px` }}></i>`; })()}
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
  queued: { icon: Smartphone, text: 'On this phone', cls: 'wait' },
  error: { icon: TriangleAlert, text: 'Retry sync', cls: 'warn' },
};
export function SyncChip({ sync }) {
  const s = SYNC[sync];
  // Synced is the normal state, so it is a quiet icon. Only exceptions get words.
  return html`<span class=${`chip chip-${s.cls}`} title=${s.text} aria-label=${s.text}><${s.icon} size=${s.cls === 'ok' ? 17 : 12} stroke-width=${s.cls === 'ok' ? 1.9 : 2.6} /><em>${s.text}</em></span>`;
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
const LOGOS = { 'Northwind Robotics': [PhRobot, '#FF5A36'], 'Kestrel Fleet': [PhTruck, '#1F6BFF'], 'Haldane Group': [PhDonut, '#1E5A27'], 'Fabbrica Nove': [PhCube, '#16181D'], 'Kessler Logistik': [PhTrend, '#8B5CF6'], 'Cargo Limite': [PhPackage, '#F2A23A'] };
export function Logo({ company, size = 38 }) {
  const f = LOGOS[company], px = `${Number(size)}px`;
  return html`<span class="logo" style=${{ width: px, height: px, background: f ? f[1] : '#16181D' }} aria-hidden="true">${f ? html`<${f[0]} size=${Math.round(Number(size) * 0.58)} weight="fill" color="#fff" />` : (company || '?').slice(0, 1)}</span>`;
}
