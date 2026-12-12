import { h } from 'preact';
import htm from 'htm';
import qrcode from 'qrcode-generator';
import { Wifi, WifiOff, Check, CloudOff, RefreshCw, TriangleAlert, Smartphone } from 'lucide-preact';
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

export function TabBar({ items, active, onGo }) {
  return html`<nav class="tabbar glass-strong" aria-label="Focus menu">
    ${items.map((it) => html`
      <button key=${it.id} class=${`tab ${it.primary ? 'tab-primary' : ''} ${active === it.id ? 'is-on' : ''}`}
        aria-current=${active === it.id ? 'page' : null} onClick=${() => onGo(it.id)}>
        <${it.icon} size=${it.primary ? 22 : 20} stroke-width=${active === it.id || it.primary ? 2.3 : 1.9} />
        <span>${it.label}</span>
        ${it.dot ? html`<em class="tab-dot">${it.dot}</em>` : null}
      </button>`)}
  </nav>`;
}

// One chip per lead. The label always says where the record is, never just a colour.
const SYNC = {
  synced: { icon: Check, text: 'Synced', cls: 'ok' },
  syncing: { icon: RefreshCw, text: 'Syncing', cls: 'busy' },
  queued: { icon: Smartphone, text: 'On this phone', cls: 'wait' },
  error: { icon: TriangleAlert, text: 'Retry sync', cls: 'warn' },
};
export function SyncChip({ sync }) {
  const s = SYNC[sync];
  return html`<span class=${`chip chip-${s.cls}`}><${s.icon} size=12 stroke-width=2.6 />${s.text}</span>`;
}

export function Toast({ toast }) {
  if (!toast) return null;
  return html`<div class=${`toast glass-strong toast-${toast.tone}`} role="status">
    ${toast.tone === 'warn' ? html`<${CloudOff} size=16 />` : html`<${Check} size=16 stroke-width=2.6 />`}
    <span>${toast.text}</span>
  </div>`;
}

export function EventMark({ theme, size = 30 }) {
  size = Number(size);
  const t = THEMES[theme];
  return html`<span class="mark" style=${{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.5}px` }}>${t.mark}</span>`;
}

export function Avatar({ name, size = 40 }) {
  size = Number(size);
  const ini = name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return html`<span class="avatar" style=${{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.36}px` }}>${ini}</span>`;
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
