// Each journey is driven differently on purpose:
//   leads  -> a story you step through (the stand, minute by minute)
//   brand  -> a white-label studio: brand, colour, theme, type, layout cards
//   arrive -> a timeline of the attendee's first minutes
import { Wifi, WifiOff, Smartphone, Monitor, Power, Check as Tick, ChevronRight, Globe } from './icons.js';
import { html, EventMark, Sw } from './ui.js';
import { useRef } from 'preact/hooks';
import { set, get, setNet, relaunch } from './store.js';
import { THEMES, resolveAction } from './themes.js';

function Seg({ value, options, onPick, label }) {
  return html`<div class="ctl">
    ${label ? html`<span class="ctl-label">${label}</span>` : null}
    <div class="ctl-seg" role="group" aria-label=${label}>
      ${options.map(([id, text, Icon]) => html`<button key=${id} class=${value === id ? 'is-on' : ''} aria-pressed=${value === id} onClick=${() => onPick(id)}>${Icon ? html`<${Icon} size=14 />` : null}${text}</button>`)}
    </div>
  </div>`;
}
function Check({ on, onFlip, children, hint }) {
  return html`<button class=${`ctl-check ${on ? 'is-on' : ''}`} aria-pressed=${on} onClick=${onFlip}><${Sw} on=${on} /><span>${children}${hint ? html`<small>${hint}</small>` : null}</span></button>`;
}

// ---- 1. lead capture: a story ------------------------------------------
const scanWith = (patch) => set({ lScreen: 'scan', result: null, openLead: null, camera: 'granted', armed: true, ...patch });
export const STORY = [
  { t: 'A new visitor walks up', d: 'Online. The camera reads the badge by itself.', run: () => { setNet('online'); scanWith({ aim: 'elena' }); } },
  { t: 'The hall Wi-Fi drops', d: 'Someone you met earlier comes back.', run: () => { setNet('offline'); scanWith({ aim: 'tomas' }); } },
  { t: 'A creased badge', d: 'The code can’t be read.', run: () => scanWith({ aim: 'damaged' }) },
  { t: 'The phone can’t store it', d: 'A read that never became a save.', run: () => scanWith({ aim: 'elena', failWrite: true }) },
  { t: 'What’s still on this phone', d: 'The list says where every record lives.', run: () => set({ lScreen: 'leads', result: null }) },
  { t: 'Back online', d: 'Jonas scanned the same person on his phone.', run: () => { set({ colleague: true, lScreen: 'leads', result: null }); setNet('online'); } },
  { t: 'Close and reopen the app', d: 'What survives a restart.', run: relaunch },
];
function Steps({ items, at, onPick }) {
  return html`<ol class="steps">
    ${items.map((it, i) => html`<li key=${it.t} class=${i === at ? 'is-on' : i < at ? 'is-done' : ''}>
      <button onClick=${() => onPick(i)} aria-current=${i === at ? 'step' : null}>
        <i>${i < at ? html`<${Tick} size=11 stroke-width=3.2 />` : i + 1}</i>
        <span><strong>${it.t}</strong>${i === at && it.d ? html`<small>${it.d}</small>` : null}</span>
      </button></li>`)}
  </ol>`;
}
function LeadsControls({ s }) {
  const go = (i) => { set({ step: i }); STORY[i].run(); };
  return html`
    <${Steps} items=${STORY} at=${s.step} onPick=${go} />
    <button class="ctl-next" disabled=${s.step >= STORY.length - 1} onClick=${() => go(Math.min(STORY.length - 1, s.step + 1))}>${s.step < 0 ? 'Start the morning' : 'Next moment'}<${ChevronRight} size=16 /><kbd>→</kbd></button>
    <details class="manual" open>
      <summary>Manual controls</summary>
      <${Seg} label="Home screen" value=${s.homeVar} onPick=${(homeVar) => set({ homeVar, lScreen: 'home', result: null })} options=${[['glass', 'Glass chart'], ['chart', 'Plain chart']]} />
      <${Seg} label="Connection" value=${s.net} onPick=${setNet} options=${[['online', 'Online', Wifi], ['offline', 'Offline', WifiOff]]} />
      <${Seg} label="Badge in front of the camera" value=${s.aim} onPick=${(aim) => set({ aim })} options=${[['elena', 'New'], ['tomas', 'Met before'], ['damaged', 'Creased']]} />
      <${Seg} label="Visitor shows the code on" value=${s.aim === 'damaged' ? 'lanyard' : s.medium} onPick=${(medium) => set({ medium, aim: medium === 'phone' && s.aim === 'damaged' ? 'elena' : s.aim })} options=${[['lanyard', 'Printed badge'], ['phone', 'Phone screen']]} />
      <span class="ctl-rule"></span>
      <${Check} on=${s.failSync} onFlip=${() => set({ failSync: !s.failSync })} hint="Record survives, upload fails once">Next sync fails<//>
      <${Check} on=${s.camera === 'denied'} onFlip=${() => set({ camera: s.camera === 'denied' ? 'granted' : 'denied' })}>Camera access switched off<//>
      <span class="ctl-rule"></span>
      <button class="ctl-btn" onClick=${relaunch}><${Power} size=14 />Close and reopen the app</button>
    </details>`;
}

// ---- 2. branding: a white-label studio --------------------------------
const hsl = (h, sat, l) => { const a = sat * Math.min(l, 1 - l); const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`.toUpperCase(); };
const setHue = (hue) => set({ hue, tint: hsl(hue, 0.78, 0.55) });
const spin = (e) => { const r = e.currentTarget.getBoundingClientRect(); const ang = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); setHue((Math.round((ang * 180) / Math.PI) + 90 + 360) % 360); };
const FACES = [['Geist', 'Geist'], ['Outfit', 'Outfit'], ['Fraunces', 'Fraunces']];
const HUES = [12, 38, 150, 205, 262, 330];
// The same event experience can reach people in four packages. Inside, it always looks like the event.
function ShippedAs({ s, t }) {
  const org = `${t.short} Events`;
  const SH = {
    platform: ['Platform', 'Visit Engage', 'One GES app in the stores. People open it and pick their event.', 'engage'],
    client: ['Client', org, 'The organiser’s own app. It holds all of their events.', null],
    event: ['Event', t.short, 'An app for this one event, with its own name and icon.', null],
    web: ['Web', `${t.short.toLowerCase()}.visit.events`, 'Nothing to install. The same app opens in a browser.', null],
  };
  const cur = SH[s.shell] || SH.event;
  return html`<div class="ship">
    <div class="ctl-seg" role="group" aria-label="How the app is shipped">${Object.entries(SH).map(([id, v]) => html`<button key=${id} class=${s.shell === id ? 'is-on' : ''} aria-pressed=${s.shell === id} onClick=${() => set({ shell: id })}>${v[0]}</button>`)}</div>
    <div class="ship-prev" key=${s.shell}>
      ${s.shell === 'web' ? html`<span class="ship-ico is-web"><${Globe} size=20 /></span>` : html`<span class="ship-ico"><${EventMark} theme=${s.theme} glyph=${cur[3] || undefined} size=44 /></span>`}
      <span><strong>${cur[1]}</strong><small>${cur[2]}</small></span>
    </div>
    <p class="ship-note">Whichever one ships, the screens inside carry the event’s colours and logo.</p>
  </div>`;
}
// Themes as a fan of small phones in perspective: the chosen one faces you.
function ThemeDeck({ s }) {
  const ids = Object.keys(THEMES), at = ids.indexOf(s.theme);
  const pick = (id) => set({ theme: id, tint: null, hue: null });
  const step = (n) => { const j = Math.max(0, Math.min(ids.length - 1, at + n)); if (j !== at) pick(ids[j]); };
  // Drag sideways or scroll over the deck to turn it.
  const drag = useRef(null), moved = useRef(false), wheelAt = useRef(0);
  const down = (e) => { drag.current = e.clientX; moved.current = false; };
  const move = (e) => { if (drag.current == null) return; const dx = e.clientX - drag.current; if (Math.abs(dx) > 34) { step(dx < 0 ? 1 : -1); drag.current = e.clientX; moved.current = true; } };
  const wheel = (e) => { const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(d) < 6) return; e.preventDefault(); if (Date.now() - wheelAt.current > 320) { step(d > 0 ? 1 : -1); wheelAt.current = Date.now(); } };
  return html`<div class="deck" role="group" aria-label="Event theme" tabindex="0" onPointerDown=${down} onPointerMove=${move} onPointerUp=${() => { drag.current = null; }} onPointerLeave=${() => { drag.current = null; }} onWheel=${wheel}
    onKeyDown=${(e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.stopPropagation(); step(d); } }}>
    ${ids.map((id, i) => { const th = THEMES[id], d = i - at; return html`<button key=${id} class=${`deck-card ${d === 0 ? 'is-on' : ''}`} aria-pressed=${d === 0} aria-label=${`${th.name} theme`}
      style=${{ '--d': d, '--ad': Math.abs(d), zIndex: 5 - Math.abs(d) }} onClick=${() => { if (!moved.current) pick(id); }}>
      <span class="dk" style=${{ background: th.bg, color: th.scheme === 'dark' ? '#fff' : '#16181D', '--brand': th.brand, '--on-brand': '#fff', '--a': th.action }}>
        <span class="dk-top"><${EventMark} theme=${id} size=20 /><i></i></span>
        <span class="dk-hero"><i></i><i></i><b></b></span>
        <span class="dk-row"></span><span class="dk-row"></span>
        <span class="dk-nav"><i></i><i></i><b></b><i></i><i></i></span>
      </span>
      <em>${th.short}</em></button>`; })}
  </div>`;
}
export function BrandControls({ s, compact }) {
  const t = THEMES[s.theme];
  const a = resolveAction(s.theme, s.fix, s.tint);
  const colour = s.tint || t.brand;
  if (compact) return html`
    <${ThemeDeck} s=${s} />
    <div class="swatches" role="group" aria-label="Primary colour">
      <button class=${s.tint ? '' : 'is-on'} aria-pressed=${!s.tint} aria-label="Theme colour" style=${{ background: t.brand }} onClick=${() => set({ tint: null, hue: null })}></button>
      ${HUES.map((h) => html`<button key=${h} class=${s.hue === h ? 'is-on' : ''} aria-pressed=${s.hue === h} aria-label=${`Hue ${h}`} style=${{ background: hsl(h, 0.78, 0.55) }} onClick=${() => setHue(h)}></button>`)}
      <span class=${`verdict-line ${a.pass ? 'is-pass' : 'is-fail'}`}><b>${a.ratio.toFixed(1)} : 1</b>${a.pass ? 'readable' : 'fails'}</span>
    </div>
    ${a.pass && s.fix === 'configured' ? null : html`<div class="ctl-seg" role="group" aria-label="How a failing colour is resolved">
      ${[['configured', 'As set'], ['flip', 'Flip label'], ['neutral', 'Neutral button']].map(([id, x]) => html`<button key=${id} class=${s.fix === id ? 'is-on' : ''} aria-pressed=${s.fix === id} onClick=${() => set({ fix: id })}>${x}</button>`)}
    </div>`}
    <div class="faces">${FACES.map(([id, label]) => html`<button key=${id} class=${s.face === id ? 'is-on' : ''} aria-pressed=${s.face === id} style=${{ fontFamily: `'${id}', sans-serif` }} onClick=${() => set({ face: id })}><b>Aa</b>${label}</button>`)}</div>
    <div class="shapes">${[['rounded', '14px'], ['pill', '99px'], ['square', '5px']].map(([id, r]) => html`<button key=${id} class=${s.shape === id ? 'is-on' : ''} aria-pressed=${s.shape === id} aria-label=${`${id} buttons`} onClick=${() => set({ shape: id })}><i style=${{ borderRadius: r, background: a.fill }}></i></button>`)}</div>
    <${ShippedAs} s=${s} t=${t} />`;
  return html`
    <section class="studio-card brandcard">
      <span class="brand-tile" style=${{ '--brand': colour, '--on-brand': a.fill === colour ? a.text : '#fff' }}><${EventMark} theme=${s.theme} size=54 /></span>
      <div><strong>${t.name}</strong><small>${t.where}</small></div>
    </section>

    <section class="studio-card">
      <h3>Shipped as</h3>
      <${ShippedAs} s=${s} t=${t} />
    </section>

    <section class="studio-card">
      <h3>Theme</h3>
      <${ThemeDeck} s=${s} />
    </section>

    <section class="studio-card">
      <h3>Primary colour</h3>
      <div class="wheelrow">
        <div class="wheel" role="slider" tabindex="0" aria-label="Primary colour hue" aria-valuemin="0" aria-valuemax="359" aria-valuenow=${Math.round(s.hue ?? 0)}
          onPointerDown=${(e) => { e.currentTarget.setPointerCapture(e.pointerId); spin(e); }} onPointerMove=${(e) => e.buttons && spin(e)}
          onKeyDown=${(e) => { const d = { ArrowRight: 6, ArrowUp: 6, ArrowLeft: -6, ArrowDown: -6 }[e.key]; if (d) { e.stopPropagation(); e.preventDefault(); setHue(((s.hue ?? 12) + d + 360) % 360); } }}>
          ${s.hue == null ? null : html`<i class="knob" style=${{ transform: `rotate(${s.hue}deg) translateY(-51px)`, background: colour }}></i>`}
          <span class="wheel-core" style=${{ background: a.fill, color: a.text }}>Aa</span>
        </div>
        <div class=${`verdict ${a.pass ? 'is-pass' : 'is-fail'}`}>
          <b>${a.ratio.toFixed(2)} : 1</b>
          <small>${a.pass ? 'Readable label' : 'Label fails 4.5 : 1'}</small>
          <div class="ctl-seg" role="group" aria-label="How a failing colour is resolved">
            ${[['configured', 'As set'], ['flip', 'Flip'], ['neutral', 'Neutral']].map(([id, x]) => html`<button key=${id} class=${s.fix === id ? 'is-on' : ''} aria-pressed=${s.fix === id} onClick=${() => set({ fix: id })}>${x}</button>`)}
          </div>
        </div>
      </div>
    </section>

    <section class="studio-card">
      <h3>Typography and buttons</h3>
      <div class="faces">${FACES.map(([id, label]) => html`<button key=${id} class=${s.face === id ? 'is-on' : ''} aria-pressed=${s.face === id} style=${{ fontFamily: `'${id}', sans-serif` }} onClick=${() => set({ face: id })}><b>Aa</b>${label}</button>`)}</div>
      <div class="shapes">${[['rounded', '14px'], ['pill', '99px'], ['square', '5px']].map(([id, r]) => html`<button key=${id} class=${s.shape === id ? 'is-on' : ''} aria-pressed=${s.shape === id} aria-label=${`${id} buttons`} onClick=${() => set({ shape: id })}><i style=${{ borderRadius: r, background: a.fill }}></i></button>`)}</div>
    </section>`;
}

// ---- 3. first minutes: a timeline ----------------------------------------
const ARRIVE = [
  { id: 'signin', t: '08:52 · At the door', d: 'Recognised from registration.' },
  { id: 'welcome', t: '08:53 · Badge ready', d: 'Shown before any feature tour.' },
  { id: 'interests', t: '08:54 · Interests', d: 'Confirm, don’t re-ask.' },
  { id: 'home', t: '08:55 · Home', d: 'The next booked thing and the walk.' },
  { id: 'plan', t: '09:10 · My plan', d: 'Booked and draft kept apart.' },
  { id: 'recs', t: '09:20 · For you', d: 'One reason each, easy to decline.' },
];
function ArriveControls({ s }) {
  const at = Math.max(0, ARRIVE.findIndex((x) => x.id === s.aScreen));
  return html`
    <${Steps} items=${ARRIVE} at=${at} onPick=${(i) => set({ aScreen: ARRIVE[i].id, route: false, drawer: null })} />
    <button class="ctl-next" disabled=${at >= ARRIVE.length - 1} onClick=${() => set({ aScreen: ARRIVE[Math.min(ARRIVE.length - 1, at + 1)].id, drawer: null })}>Next moment<${ChevronRight} size=16 /><kbd>→</kbd></button>
    <div class="ctl"><${Check} on=${s.emptyPlan} onFlip=${() => set({ emptyPlan: !s.emptyPlan, planAdded: [] })} hint="Registered, booked nothing in advance">Arrives with an empty plan<//></div>`;
}

export function Controls({ s }) {
  return s.flow === 'leads' ? html`<${LeadsControls} s=${s} />` : s.flow === 'brand' ? html`<${BrandControls} s=${s} />` : html`<${ArriveControls} s=${s} />`;
}
export function nextMoment() {
  const s = get();
  if (s.flow === 'leads' && s.step < STORY.length - 1) { set({ step: s.step + 1 }); STORY[s.step + 1].run(); }
  if (s.flow === 'arrive') { const i = ARRIVE.findIndex((x) => x.id === s.aScreen); if (i < ARRIVE.length - 1) set({ aScreen: ARRIVE[i + 1].id }); }
}
