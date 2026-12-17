import { House as PhHouse, Users as PhUsers, Scan as PhScan, CalendarDots as PhCal, SquaresFour as PhGrid } from '@phosphor-icons/react';
import { useState, useEffect, useRef } from 'preact/hooks';
import { DistortionWave } from 'distortion-waves';
import {
  House, Users, ScanLine, IdCard, X, Zap, ChevronRight, ChevronLeft, Bell, BellRing, Flame, ThermometerSun, Snowflake,
  CameraOff, RotateCw, LayoutGrid, Map, CalendarCheck, Settings2, CalendarClock, CloudOff, Smartphone, Check, CircleAlert, StickyNote, Mic, Camera, Lock, Clock,
} from './icons.js';
import { html, Logo, TabBar, SyncChip, Avatar, BadgeCard, Qr, EventMark, WaveIn } from './ui.js';
import { BADGES, set, scan, patchLead, retrySync, pending, now, toast } from './store.js';

const TABS = (s) => [
  { id: 'home', label: 'Home', icon: House, glass: 'atomic-orbits', ph: PhHouse },
  { id: 'leads', label: 'Leads', icon: Users, glass: 'users-1', ph: PhUsers, dot: pending(s) || null },
  { id: 'scan', label: 'Scan', icon: ScanLine, ph: PhScan, primary: true },
  { id: 'meet', label: 'Meetings', icon: CalendarClock, glass: 'calendar-2', ph: PhCal },
  { id: 'more', label: 'More', icon: LayoutGrid, glass: 'circle-dots', ph: PhGrid },
];
const go = (lScreen) => set({ lScreen, result: null, openLead: null, armed: lScreen === 'scan' });

const RATING = [
  { id: 'hot', label: 'Hot', icon: Flame },
  { id: 'warm', label: 'Warm', icon: ThermometerSun },
  { id: 'cold', label: 'Cold', icon: Snowflake },
];

function NetStrip({ s }) {
  const n = pending(s);
  if (s.net === 'online' && !n && !s.syncing) return null;
  if (s.syncing) return html`<div class="netstrip is-busy"><${RotateCw} size=13 class="spin" />Syncing with your team</div>`;
  if (s.net === 'offline') return html`<div class="netstrip is-off"><${CloudOff} size=13 />Offline. ${n ? `${n} saved on this phone` : 'Scans are saved on this phone'}</div>`;
  return html`<button class="netstrip is-warn" onClick=${retrySync}><${CircleAlert} size=13 />${n} not synced yet. Tap to retry</button>`;
}

function Home({ s }) {
  const n = pending(s);
  const follow = s.leads.filter((l) => l.followUp);
  return html`<div class="screen scroll">
    <header class="top">
      <${Logo} company="Northwind Robotics" size=40 />
      <div class="top-txt"><small>Stand B-214 · Robotics</small><strong>Northwind Robotics</strong></div>
      <button class="avatar-btn" aria-label="Your profile and more" onClick=${() => go('more')}><${Avatar} name="Maya Okafor" size=34 /></button>
    </header>

    ${s.homeVar === 'scan' ? html`<button class="hero" onClick=${() => go('scan')}>
      <span class="hero-txt"><strong>Scan a badge</strong><small>${s.net === 'offline' ? 'Works offline. Saved on this phone first.' : 'Ready. Camera opens straight away.'}</small></span>
      <span class="hero-ico"><${ScanLine} size=24 stroke-width=2.2 /></span>
    </button>
    <button class=${`tally ${n ? 'is-wait' : ''}`} onClick=${() => go('leads')}>
      <span><b>${s.leads.length}</b> leads today, <b>${follow.length}</b> to follow up</span>
      <em>${n ? `${n} on this phone` : 'All with your team'}</em>
    </button>
    <${Hours} s=${s} />` : html`<${Today} s=${s} follow=${follow.length} n=${n} />`}

    <h3 class="sec">Latest</h3>
    <div class="list glass">
      ${s.leads.slice(0, 3).map((l) => html`<${LeadRow} key=${l.id} l=${l} />`)}
    </div>

    <h3 class="sec">Next for you</h3>
    <button class="row glass" onClick=${() => go('meet')}>
      <span class="row-ico"><${Clock} size=18 /></span>
      <span class="row-txt"><strong>Meeting with Haldane Group</strong><small>11:30 · Stand B-214 · confirmed</small></span>
      <${ChevronRight} size=18 class="row-go" />
    </button>
  </div>`;
}

// Scans per hour, counted from the interactions actually on this phone.
function Hours({ s }) {
  const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17];
  const nowH = Math.floor(s.clock / 60);
  const count = (h) => s.leads.reduce((n, l) => n + l.interactions.filter((i) => i.by === 'You' && Number(i.at.slice(0, 2)) === h).length, 0);
  const vals = hours.map(count);
  const max = Math.max(3, ...vals);
  return html`<div class="hours glass" role="img" aria-label=${`Scans by hour. ${vals[1]} so far this hour.`}>
    <div class="hours-head"><strong>Scans by hour</strong><span>${vals[nowH - 9] || 0} this hour</span></div>
    <div class="bars">
      ${hours.map((h, i) => html`<div key=${h} class=${`bar ${h === nowH ? 'is-now' : ''} ${h > nowH ? 'is-later' : ''}`}>
        <i style=${{ height: h > nowH ? '3px' : `${Math.max(3, (vals[i] / max) * 44)}px` }}></i><span>${String(h).padStart(2, '0')}</span></div>`)}
    </div>
  </div>`;
}

// The stand's day as one chart. Scan lives in the navigation, so Home shows
// what the scanning has produced instead of repeating the button.
function Today({ s, follow, n }) {
  const [sel, setSel] = useState(null);
  const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17];
  const nowI = Math.min(8, Math.max(0, Math.floor(s.clock / 60) - 9));
  const vals = hours.map((h) => s.leads.reduce((k, l) => k + l.interactions.filter((i) => i.by === 'You' && Number(i.at.slice(0, 2)) === h).length, 0));
  const i = Math.min(sel ?? nowI, nowI);
  const max = Math.max(3, ...vals);
  const X = (k) => 18 + k * 35.25, Y = (v) => 104 - (v / max) * 78;
  const pts = vals.slice(0, nowI + 1).map((v, k) => [X(k), Y(v)]);
  const line = pts.map(([x, y], k) => { if (!k) return `M${X(0) - 18} ${Y(0)}L${x} ${y}`; const [px, py] = pts[k - 1]; const m = (px + x) / 2; return `C${m} ${py} ${m} ${y} ${x} ${y}`; }).join('');
  const [mx, my] = pts[i];
  return html`<section class=${`today ${s.homeVar === 'glass' ? 'is-glass' : ''}`} aria-label="Today at the stand">
    <header>
      <h2><b>${s.leads.length}</b> leads today</h2>
      <button class="today-state" onClick=${() => go('leads')}>View all</button>
    </header>
    <svg class="curve" viewBox="0 0 318 124" role="img" aria-label=${`Scans by hour, ${vals[i]} at ${hours[i]}:00`}>
      <path class="curve-base" d="M0 104H318" />
      <path class="curve-area" d=${`${line}L${pts[pts.length - 1][0]} 104L0 104Z`} />
      <path class="curve-line" d=${line} />
      <path class="curve-later" d=${`M${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}C${pts[pts.length - 1][0] + 30} ${pts[pts.length - 1][1]} ${pts[pts.length - 1][0] + 40} 104 318 104`} />
      <g class="curve-mark" style=${{ transform: `translate(${mx}px, ${my}px)` }}><path d=${`M0 0V${104 - my}`} /><circle r="11" class="halo" /><circle r="5.500" /></g>
    </svg>
    <div class="today-hours" role="group" aria-label="Hour">
      ${hours.map((h, k) => html`<button key=${h} class=${`${k === i ? 'is-on' : ''} ${k > nowI ? 'is-later' : ''}`} disabled=${k > nowI} aria-pressed=${k === i} onClick=${() => setSel(k)}>${String(h).padStart(2, '0')}</button>`)}
    </div>
    <p class="today-foot"><span><b>${vals[i]}</b> ${vals[i] === 1 ? 'scan' : 'scans'} at ${String(hours[i]).padStart(2, '0')}:00${i === nowI ? ', so far' : ''}</span><button onClick=${() => go('leads')}>${n ? html`<b>${n}</b> on this phone` : html`<b>${follow}</b> to follow up`}<${ChevronRight} size=14 /></button></p>
  </section>`;
}

// Meetings as a day on a time rail: event-day switcher, blocks sized by duration,
// a live "now" line, free gaps, and replies to pending requests in place.
const DAYS = [['Tue', 9], ['Wed', 10], ['Thu', 11]];
const MEETS = [
  { id: 'm1', day: 0, at: 690, len: 30, org: 'Haldane Group', who: 'Priya Nair', ok: true },
  { id: 'm2', day: 0, at: 855, len: 30, org: 'Cargo Límite', who: 'Tomás Rivera', ok: false },
  { id: 'm3', day: 0, at: 960, len: 45, org: 'Kessler Logistik', who: 'Daniel Weber', ok: true },
  { id: 'm4', day: 1, at: 630, len: 30, org: 'Fabbrica Nove', who: 'Elena Marchetti', ok: true },
  { id: 'm5', day: 1, at: 900, len: 30, org: 'Kestrel Fleet', who: 'Kenji Arai', ok: false },
];
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
function Meet({ s }) {
  const [day, setDay] = useState(0);
  const [open, setOpen] = useState(null);
  const [done, setDone] = useState({});
  const list = MEETS.filter((m) => m.day === day).map((m) => ({ ...m, ok: m.ok || done[m.id] === 'ok', moved: done[m.id] === 'moved' }));
  const START = 600, PX = 1.9, Y = (m) => (m - START) * PX;
  const now = day === 0 ? s.clock : null;
  const next = now == null ? null : list.find((m) => m.at > now);
  const wait = next ? next.at - now : 0;
  const reply = (m, kind) => { setDone({ ...done, [m.id]: kind }); setOpen(null); toast(kind === 'ok' ? `Confirmed with ${m.who.split(' ')[0]}.` : `New time sent to ${m.who.split(' ')[0]}.`); };
  return html`<div class="screen scroll">
    <header class="title"><h1>Meetings</h1></header>
    <div class="daystrip" role="group" aria-label="Event day">
      ${DAYS.map(([d, n], k) => { const c = MEETS.filter((m) => m.day === k).length; return html`<button key=${d} class=${day === k ? 'is-on' : ''} aria-pressed=${day === k} onClick=${() => { setDay(k); setOpen(null); }}>
        <small>${k === 0 ? 'Today' : d}</small><b>${n}</b><span>${c ? `${c} ${c === 1 ? 'meeting' : 'meetings'}` : 'Free'}</span></button>`; })}
    </div>
    ${list.length ? html`<div class="timerail" style=${{ height: `${Y(1050)}px` }}>
      ${[10, 11, 12, 13, 14, 15, 16, 17].map((h) => html`<span key=${h} class="rail-h" style=${{ top: `${Y(h * 60)}px` }}>${h}:00</span>`)}
      ${now != null && now >= START ? html`<i class="rail-now" style=${{ top: `${Y(now)}px` }}><em>${hm(now)}</em></i>` : null}
      ${list.map((m) => html`<button key=${m.id} class=${`slot ${m.ok ? '' : 'is-pending'} ${now != null && m.at + m.len < now ? 'is-past' : ''} ${open === m.id ? 'is-open' : ''}`} style=${{ top: `${Y(m.at)}px`, minHeight: `${m.len * PX}px` }} aria-expanded=${open === m.id} onClick=${() => setOpen(open === m.id ? null : m.id)}>
        <${Avatar} name=${m.who} size=38 />
        <span class="slot-txt"><strong>${m.org}</strong><small>${hm(m.at)}–${hm(m.at + m.len)} · ${m.who}</small></span>
        <span class="slot-state">${m.moved ? 'New time sent' : m.ok ? 'Confirmed' : 'Awaiting you'}</span>
        ${open === m.id ? html`<span class="slot-more" onClick=${(e) => e.stopPropagation()}>
          <small><${Clock} size=13 />Stand B-214 · ${m.len} min</small>
          ${m.ok || m.moved ? html`<span class="slot-act"><button class="btn-quiet" onClick=${() => { const l = s.leads.find((x) => x.name === m.who); l ? set({ lScreen: 'lead', openLead: l.id }) : toast('Not in your leads yet. Scan their badge when they arrive.', 'warn'); }}>Open lead</button></span>`
            : html`<span class="slot-act"><button class="btn-quiet is-solid" onClick=${() => reply(m, 'ok')}>Accept</button><button class="btn-quiet" onClick=${() => reply(m, 'moved')}>Propose another time</button></span>`}
        </span>` : null}
      </button>`)}
    </div>` : html`<div class="empty"><strong>Nothing on Thursday yet</strong><span>Requests from visitors appear here as soon as they come in.</span></div>`}
  </div>`;
}

function LeadRow({ l }) {
  return html`<button class="lead" onClick=${() => set({ lScreen: 'lead', openLead: l.id })}>
    <${Avatar} name=${l.name} ring=${l.rating} />
    <span class="lead-txt">
      <strong>${l.name}${l.followUp ? html`<${BellRing} size=12 class="flag" />` : null}</strong>
      <small>${l.details === 'pending' ? 'Contact details arrive after sync' : html`${l.role} · <b>${l.company}</b>`}</small>
    </span>
    <${SyncChip} sync=${l.sync} />
  </button>`;
}

function Leads({ s }) {
  const [f, setF] = useState('all');
  const list = s.leads.filter((l) => f === 'all' || (f === 'follow' ? l.followUp : l.sync !== 'synced'));
  const n = pending(s);
  return html`<div class="screen scroll">
    <header class="title"><h1>Leads</h1></header>
    <div class="seg">
      ${[['all', 'All', s.leads.length], ['follow', 'Follow up', s.leads.filter((l) => l.followUp).length], ['wait', 'Not synced', n]].map(([id, label, k]) => html`
        <button key=${id} class=${f === id ? 'is-on' : ''} aria-pressed=${f === id} onClick=${() => setF(id)}>${label}<b>${k}</b></button>`)}
    </div>
    ${list.length ? html`<div class="list glass">${list.map((l) => html`<${LeadRow} key=${l.id} l=${l} />`)}</div>`
      : html`<div class="empty">
          <svg class="empty-art" viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="30" y="14" width="46" height="50" rx="8" transform="rotate(-8 53 39)" opacity=".35" /><rect x="44" y="10" width="46" height="52" rx="8" fill="var(--surface)" /><path d="M55 24h10M55 24v10M79 24v-0M79 48H69M79 48V38M58 38h18" /></svg>
          <strong>${f === 'wait' ? 'Everything is synced' : 'No follow-ups flagged yet'}</strong>
          <span>${f === 'wait' ? 'Your team can see every lead you’ve captured.' : 'Set a follow-up reminder right after scanning and the lead shows up here.'}</span>
        </div>`}
    <p class="foot"><${Lock} size=12 />Exports are handled by your exhibitor admin.</p>
  </div>`;
}

// A wash of the rating's colour spreads across the card from the button that was pressed.
const TONE = { hot: '#FF6A3A', warm: '#F2B05A', cold: '#6FA2F5' };
const WASH = { hot: ['#FF9A4A', '#FF4D2E'], warm: ['#F8D58A', '#F0A04B'], cold: ['#9FD0FF', '#5B8DEF'] };
function wash(e, id) {
  const host = e.currentTarget.closest('.card');
  if (!host || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const h = host.getBoundingClientRect(), b = e.currentTarget.getBoundingClientRect(), k = h.width / host.offsetWidth || 1;
  const el = document.createElement('i');
  el.className = 'ratewash';
  el.style.setProperty('--wx', `${(b.left + b.width / 2 - h.left) / k}px`);
  el.style.setProperty('--wy', `${(b.top + b.height / 2 - h.top) / k}px`);
  el.style.setProperty('--w1', WASH[id][0]); el.style.setProperty('--w2', WASH[id][1]);
  el.addEventListener('animationend', () => el.remove());
  host.appendChild(el);
}

function Fields({ l }) {
  const rows = [['Role', l.role], ['Company', l.company], ['Email', l.email], ['Interested in', l.interest]];
  return html`<dl class="fields">
    ${rows.map(([k, v]) => html`<div key=${k}><dt>${k}</dt>${v ? html`<dd>${v}</dd>` : html`<dd class="pending"><i></i>after sync</dd>`}</div>`)}
  </dl>`;
}

function Enrich({ l, compact, onRate }) {
  return html`<div class="enrich">
    <div class="rate" role="group" aria-label="Lead rating">
      ${RATING.map((r) => html`<button key=${r.id} class=${`rate-${r.id} ${l.rating === r.id ? 'is-on' : ''}`} aria-pressed=${l.rating === r.id}
        onClick=${(e) => { if (l.rating !== r.id) onRate?.(r.id, e.currentTarget); patchLead(l.id, { rating: l.rating === r.id ? null : r.id }); }}><${r.icon} size=15 />${r.label}</button>`)}
    </div>
    <button class=${`toggle ${l.followUp ? 'is-on' : ''}`} aria-pressed=${l.followUp} onClick=${() => patchLead(l.id, { followUp: !l.followUp })}>
      <${l.followUp ? BellRing : Bell} size=16 /><span>Follow up<small>${l.followUp ? 'Reminder set. You own the next step' : 'Remind me so it isn’t lost in the list'}</small></span><i class="sw"></i>
    </button>
    <label class="note">
      <${StickyNote} size=16 />
      <input value=${l.note} placeholder="Quick note while you remember" onInput=${(e) => patchLead(l.id, { note: e.target.value })} />
      ${compact ? null : html`<span class="note-more"><${Mic} size=16 /><${Camera} size=16 /></span>`}
    </label>
  </div>`;
}

function RateCard({ l }) {
  const wave = useRef(null), [tone, setTone] = useState('hot');
  const rate = (id, el) => { setTone(id); setTimeout(() => { try { wave.current?.play?.({ source: el }); } catch (e) { /* decoration only */ } }, 60); };
  return html`<${DistortionWave} ref=${wave} type="center" palette=${TONE[tone]} cornerRadius=${26} className="card glass card-wave"><div class="card-in"><${Enrich} l=${l} onRate=${rate} /></div><//>`;
}

function Lead({ s }) {
  const l = s.leads.find((x) => x.id === s.openLead);
  if (!l) return null;
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('leads')}><${ChevronLeft} size=20 /></button><${SyncChip} sync=${l.sync} /></header>
    <div class="who">
      <${Avatar} name=${l.name} size=64 ring=${l.rating} />
      <h1>${l.name}</h1>
      <span class="mono">${l.badgeId}</span>
    </div>
    ${l.details === 'pending' ? html`<div class="callout"><${Smartphone} size=16 /><span><strong>Saved on this phone.</strong> The badge only carries a name and ID. Role, company and email fill in once you’re back online.</span></div>` : null}
    ${l.sync === 'error' ? html`<button class="callout is-warn" onClick=${retrySync}><${CircleAlert} size=16 /><span><strong>Not synced yet.</strong> Nothing is lost. Tap to try again.</span></button>` : null}
    <div class="card glass"><${Fields} l=${l} /></div>
    <${RateCard} l=${l} />
    <h3 class="sec">Interactions <span class="count">${l.interactions.length}</span></h3>
    <ol class="timeline glass">
      ${l.interactions.map((i, k) => html`<li key=${k}><time>${i.at}</time><span><strong>${i.by}</strong>${i.what}</span></li>`)}
    </ol>
    ${l.merged ? html`<p class="foot">Two people scanned ${l.name.split(' ')[0]}. Both notes are kept under one connection.</p>` : null}
  </div>`;
}

// ---- scanner -------------------------------------------------------------

// The printed badge the camera is looking at, hanging from a lanyard.
export function AimedBadge({ aim }) {
  const b = BADGES[aim];
  const ok = b.kind === 'ok';
  const co = ok ? b.company : b.kind === 'foreign' ? 'Orbital Freight' : 'Fabbrica Nove';
  return html`<div class=${`aimed aimed-${b.kind}`}>
    <i class="aimed-slot"></i>
    <div class="aimed-head"><i></i><span>${b.kind === 'foreign' ? 'NEXA WORLD EXPO' : 'MERIDIAN TECH SUMMIT'}</span></div>
    <strong>${ok ? b.name : b.kind === 'foreign' ? 'Lucas Brandt' : 'Elena Marchetti'}</strong>
    <span class="aimed-role">${ok ? b.role : b.kind === 'foreign' ? 'Logistics Manager' : 'Head of Automation'}</span>
    <div class="aimed-co"><b class="aimed-logo" aria-hidden="true">${co.split(' ').map((w) => w[0]).join('')}</b><span>${co}</span></div>
    <div class="aimed-qr"><${Qr} text=${`visit:${b.badgeId || 'damaged'}`} size=78 /></div>
  </div>`;
}

function ResultSheet({ s }) {
  const r = s.result;
  const close = () => set({ result: null });
  if (r.kind === 'unreadable' || r.kind === 'foreign' || r.kind === 'notsaved') {
    const copy = {
      unreadable: ['Couldn’t read that code', 'The QR looks creased or covered. Flatten the badge and hold it a little further away.', 'Try again'],
      foreign: ['This badge is from another event', 'It belongs to Nexa World Expo, so it can’t be added to your Meridian leads.', 'Scan a different badge'],
      notsaved: ['Not saved', 'The scan was read, but this phone couldn’t store it. Nothing was added to your leads. Scan the badge once more before they walk away.', 'Scan again'],
    }[r.kind];
    return html`<div class="sheet glass-strong is-error" role="alertdialog" aria-label=${copy[0]}>
      <span class="grab"></span>
      <div class="state state-bad"><${X} size=18 stroke-width=3 /></div>
      <h2>${copy[0]}</h2>
      <p>${copy[1]}</p>
      <button class="btn" onClick=${close}>${copy[2]}</button>
    </div>`;
  }
  const l = s.leads.find((x) => x.id === r.leadId);
  const repeat = r.kind === 'repeat';
  // Rating a lead sends a wave of that colour from the pressed button across the sheet.
  const wave = useRef(null), [tone, setTone] = useState('hot');
  const rate = (id, el) => { setTone(id); setTimeout(() => { try { wave.current?.play?.({ source: el }); } catch (e) { /* decoration only */ } }, 60); };
  return html`<${DistortionWave} ref=${wave} type="center" palette=${TONE[tone]} cornerRadius=${40} className="sheet sheet-wave" role="dialog" aria-label="Scan result"><div class="sheet-in">
    <span class="grab"></span>
    <div class="sheet-head">
      <div class=${`state ${l.sync === 'synced' ? 'state-ok' : 'state-local'}`}>${l.sync === 'synced' ? html`<${Check} size=18 stroke-width=3 />` : html`<${Smartphone} size=17 stroke-width=2.4 />`}</div>
      <div class="sheet-title">
        <h2 key=${l.sync}>${repeat ? 'You’ve met before' : l.sync === 'synced' ? 'Saved and synced' : 'Saved on this phone'}</h2>
        <p>${repeat ? `New interaction added to ${l.name.split(' ')[0]}’s connection.`
          : l.sync === 'synced' ? 'Your team can see this lead now.'
          : l.sync === 'syncing' ? 'Sending to your team…'
          : 'Safe to move on. It syncs when you’re back online.'}</p>
      </div>
      <button class="round" aria-label="Close" onClick=${close}><${X} size=18 /></button>
    </div>

    <div class="person">
      <${Avatar} name=${l.name} size=44 ring=${l.rating} />
      <span><strong>${l.name}</strong>${l.details === 'pending' ? html`<small><span class="mono">${l.badgeId}</span></small><small>Details after sync</small>` : html`<small>${l.role}</small><small>${l.company}</small>`}</span>
      <${SyncChip} sync=${l.sync} />
    </div>

    <${Enrich} l=${l} compact onRate=${rate} />

    <div class="sheet-cta">
      <button class="btn-ghost" onClick=${() => set({ result: null, lScreen: 'lead', openLead: l.id })}>View connection</button>
      <button class="btn" onClick=${close}><${ScanLine} size=18 />Scan next</button>
    </div>
  </div><//>`;
}

function Scan({ s }) {
  if (s.camera === 'denied') {
    return html`<div class="screen scanner">
      <header class="scan-top"><button class="round dark" aria-label="Close" onClick=${() => go('home')}><${X} size=20 /></button><span>Scan a badge</span><i></i></header>
      <div class="denied">
        <${CameraOff} size=30 />
        <h2>Camera is switched off for Visit Engage</h2>
        <p>Scanning needs the camera. Turn it on in Settings, then come straight back here.</p>
        <button class="btn light" onClick=${() => set({ camera: 'granted' })}>Open Settings</button>
        <span class="hint">Leads you already captured are still in your list.</span>
      </div>
    </div>`;
  }
  const reading = s.armed && !s.result;
  // The camera finds the code on its own: lock on, read, then save.
  useEffect(() => { if (!reading) return; const t = setTimeout(scan, 1900); return () => clearTimeout(t); }, [reading, s.aim]);
  // When a badge is saved, a wave opens from the frame and bends the camera view.
  const wave = useRef(null), frame = useRef(null);
  const saved = s.result && (s.result.kind === 'saved' || s.result.kind === 'repeat');
  useEffect(() => { if (saved) { try { wave.current?.play?.(); } catch (e) { /* the scan result never depends on the effect */ } } }, [saved, s.result?.leadId]);
  return html`<div class="screen scanner">
    <${DistortionWave} ref=${wave} source=${frame} type="center" palette="green" className="wave" style=${{ position: 'absolute', inset: 0 }}>
    <div class="wave-view">
    <div class="feed"><img class="feed-photo" src="/img/torso.jpg" alt="" /></div>
    <svg class="lanyard" viewBox="0 0 390 200" aria-hidden="true"><path d="M112 -10 L186 176" /><path d="M278 -10 L204 176" /><rect x="183" y="168" width="24" height="16" rx="4" /></svg>
    <button ref=${frame} class=${`finder ${s.result ? 'is-locked' : ''} ${reading ? 'is-reading' : ''}`} onClick=${() => !s.result && scan()} aria-label="Scan the badge in view">
      <${AimedBadge} aim=${s.aim} />
      <i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
      ${s.result ? null : html`<span class="sweep"></span>`}
    </button>
    </div>
    <//>
    <header class="scan-top">
      <button class="round dark" aria-label="Close scanner" onClick=${() => go('home')}><${X} size=20 /></button>
      <span>${s.net === 'offline' ? html`<${CloudOff} size=14 />Offline · saving to phone` : 'Scan a badge'}</span>
      <button class="round dark" aria-label="Torch"><${Zap} size=18 /></button>
    </header>

    <p class="scan-hint">${s.result ? ' ' : reading ? html`<span class="reading"><i></i>Reading badge</span>` : 'Tap the frame to scan the next badge'}</p>

    <div class="scan-foot">
      <span class="scan-count"><b>${s.leads.length}</b> today${pending(s) ? html` · <em>${pending(s)} on this phone</em>` : null}</span>
      <button class="pill dark" onClick=${() => go('leads')}>Leads<${ChevronRight} size=15 /></button>
    </div>
    ${s.result ? html`<${ResultSheet} s=${s} />` : null}
  </div>`;
}

function Badge() {
  return html`<div class="screen scroll mid">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('more')}><${ChevronLeft} size=20 /></button><i></i></header>
    <header class="title"><h1>Your badge</h1></header>
    <${WaveIn}><${BadgeCard} theme="meridian" person="Maya Okafor" role="Solutions Engineer" company="Northwind Robotics" code="MTS-70391" kind="Exhibitor staff" /><//>
  </div>`;
}

// Everything a stand worker needs only now and then: her own badge, and what attendees have.
function More() {
  const soon = () => toast('Same screen attendees get. See it in the second journey.');
  const Row = ({ icon: I, title, sub, onClick }) => html`<button class="lead" onClick=${onClick}>
    <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${title}</strong><small>${sub}</small></span><${ChevronRight} size=18 /></button>`;
  return html`<div class="screen scroll">
    <header class="title"><h1>More</h1></header>
    <div class="who"><${Avatar} name="Maya Okafor" size=84 /><h1>Maya Okafor</h1><span>Solutions Engineer · Northwind Robotics</span></div>
    <h3 class="sec">Your pass</h3>
    <div class="list glass"><${Row} icon=${IdCard} title="My badge" sub="Exhibitor staff · MTS-70391 · works offline" onClick=${() => go('badge')} /></div>
    <h3 class="sec">Around the show</h3>
    <div class="list glass">
      <${Row} icon=${CalendarCheck} title="Schedule" sub="Sessions and your own bookings" onClick=${soon} />
      <${Row} icon=${Map} title="Floor plan" sub="You are at stand B-214, Robotics" onClick=${soon} />
    </div>
    <h3 class="sec">Stand</h3>
    <div class="list glass">
      <${Row} icon=${Users} title="Team at this stand" sub="Maya, Jonas and 2 others scanning today" onClick=${() => toast('Not wired in this concept.', 'warn')} />
      <${Row} icon=${Settings2} title="Settings" sub="Notifications, language, sign out" onClick=${() => toast('Not wired in this concept.', 'warn')} />
    </div>
  </div>`;
}

export function LeadsFlow({ s }) {
  const scr = { home: Home, scan: Scan, leads: Leads, lead: Lead, badge: Badge, meet: Meet, more: More }[s.lScreen];
  const bare = s.lScreen === 'scan';
  return html`
    ${bare ? null : html`<${NetStrip} s=${s} />`}
    <${scr} s=${s} />
    ${bare ? null : html`<${TabBar} items=${TABS(s)} active=${s.lScreen === 'lead' ? 'leads' : s.lScreen === 'badge' ? 'more' : s.lScreen} onGo=${go} icons=${s.navIcons} />`}
    ${s.booting ? html`<div class="boot"><${EventMark} theme="meridian" glyph="engage" size=56 /><span>Visit Engage</span></div>` : null}
  `;
}

export const leadsTime = now;
