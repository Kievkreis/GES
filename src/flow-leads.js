import { House as PhHouse, Users as PhUsers, Scan as PhScan, CalendarDots as PhCal, SquaresFour as PhGrid } from '@phosphor-icons/react';
import { useState, useEffect, useRef } from 'preact/hooks';
import { DistortionWave } from 'distortion-waves';
import {
  House, Users, ScanLine, IdCard, X, Zap, ChevronRight, ChevronLeft, Bell, BellRing, Flame, ThermometerSun, Snowflake,
  CameraOff, RotateCw, QrCode, ZapOff, Trophy, UserPlus, Vibrate, Volume, Languages, ShieldCheck, Share, Wifi, LogOut, FlaskConical, RefreshCw, LayoutGrid, Map, CalendarCheck, Settings2, CalendarClock, CloudOff, Smartphone, Check, CircleAlert, StickyNote, Mic, Camera, Lock, Clock,
} from './icons.js';
import { BadgeMini } from './flow-attendee.js';
import { html, Logo, TabBar, SyncChip, Avatar, BadgeCard, Qr, EventMark, WaveIn, Grab, Sw, PickSheet, ConfirmSheet, LANGS, Socials } from './ui.js';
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
      <em>${n ? `${n} not synced` : 'All with your team'}</em>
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
    <p class="today-foot"><span><b>${vals[i]}</b> ${vals[i] === 1 ? 'scan' : 'scans'} at ${String(hours[i]).padStart(2, '0')}:00${i === nowI ? ', so far' : ''}</span><button onClick=${() => go('leads')}>${n ? html`<b>${n}</b> not synced` : html`<b>${follow}</b> to follow up`}<${ChevronRight} size=14 /></button></p>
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
    ${l.email ? (l.socials ? html`<div class="is-socials"><dt>Socials</dt><dd><${Socials} links=${l.socials} onOpen=${(n, h) => toast(`Opens ${n} · ${h}`)} /></dd></div>` : null) : html`<div><dt>Socials</dt><dd class="pending"><i></i>after sync</dd></div>`}
  </dl>`;
}

function Enrich({ l, compact, onRate }) {
  return html`<div class="enrich">
    <div class="rate" role="group" aria-label="Lead rating">
      ${RATING.map((r) => html`<button key=${r.id} class=${`rate-${r.id} ${l.rating === r.id ? 'is-on' : ''}`} aria-pressed=${l.rating === r.id}
        onClick=${(e) => { if (l.rating !== r.id) onRate?.(r.id, e.currentTarget); patchLead(l.id, { rating: l.rating === r.id ? null : r.id }); }}><${r.icon} size=15 />${r.label}</button>`)}
    </div>
    <button class=${`toggle ${l.followUp ? 'is-on' : ''}`} aria-pressed=${l.followUp} onClick=${() => patchLead(l.id, { followUp: !l.followUp })}>
      <${l.followUp ? BellRing : Bell} size=16 /><span>Follow up<small>${l.followUp ? 'Reminder set. You own the next step' : 'Remind me so it isn’t lost in the list'}</small></span><${Sw} on=${!!l.followUp} />
    </button>
    ${compact ? null : html`<${LeadQs} l=${l} />`}
    <${NoteBox} l=${l} />
  </div>`;
}

// Qualifying questions set by the exhibitor admin. One tap each; the sheet shows the first, the lead page all.
const QS = [['timeline', 'Buying timeline', ['Now', '3–6 months', 'Just looking']], ['say', 'Role in the decision', ['Decides', 'Influences', 'Researching']]];
function LeadQs({ l, compact }) {
  const q = l.q || {};
  return html`<div class="qs">${(compact ? QS.slice(0, 1) : QS).map(([k, label, opts]) => html`<div key=${k} class="q" role="group" aria-label=${label}>
    <span>${label}</span>
    <div class="q-opts">${opts.map((o) => html`<button key=${o} type="button" class=${q[k] === o ? 'is-on' : ''} aria-pressed=${q[k] === o} onClick=${() => patchLead(l.id, { q: { ...q, [k]: q[k] === o ? null : o } })}>${o}</button>`)}</div>
  </div>`)}</div>`;
}

// The note field. The microphone records a voice note, the camera adds a photo; both land as chips under the field.
const mmss = (n) => `0:${String(n).padStart(2, '0')}`;
function NoteBox({ l }) {
  const [rec, setRec] = useState(0), [play, setPlay] = useState(-1), [flash, setFlash] = useState(false), t = useRef(null);
  const voice = l.voice || [], photos = l.photos || 0;
  const stop = (n) => { clearInterval(t.current); t.current = null; setRec(0); if (n > 0) { patchLead(l.id, { voice: [...voice, n] }); toast('Voice note added to this lead.'); } };
  const mic = () => { if (rec) { stop(rec); return; } let n = 1; setRec(1); t.current = setInterval(() => { n += 1; if (n > 12) stop(12); else setRec(n); }, 1000); };
  const cam = () => { if (photos >= 3) { toast('Three photos per lead in this concept.', 'warn'); return; } setFlash(true); setTimeout(() => { setFlash(false); patchLead(l.id, { photos: photos + 1 }); toast('Photo added to this lead.'); }, 320); };
  useEffect(() => () => clearInterval(t.current), []);
  useEffect(() => { if (play < 0) return undefined; const x = setTimeout(() => setPlay(-1), voice[play] * 1000); return () => clearTimeout(x); }, [play]);
  return html`<div class="notebox">
    <div class=${`note ${rec ? 'is-rec' : ''}`}>
      ${rec ? html`<i class="rec-dot"></i><span class="rec-wave" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => html`<i key=${i} style=${{ animationDelay: `${(i * 0.09) % 0.7}s` }}></i>`)}</span><b class="rec-time" aria-live="polite">${mmss(rec)}</b>`
        : html`<${StickyNote} size=16 /><input value=${l.note} placeholder="Quick note while you remember" aria-label="Note" onInput=${(e) => patchLead(l.id, { note: e.target.value })} />`}
      ${html`<span class="note-more">
        <button type="button" class=${rec ? 'is-on' : ''} aria-label=${rec ? 'Stop recording' : 'Record a voice note'} aria-pressed=${!!rec} onClick=${mic}>${rec ? html`<i class="rec-stop"></i>` : html`<${Mic} size=17 />`}</button>
        ${rec ? null : html`<button type="button" aria-label="Add a photo" onClick=${cam}><${Camera} size=17 /></button>`}
      </span>`}
    </div>
    ${voice.length || photos ? html`<div class="attach">
      ${voice.map((n, i) => html`<span key=${`v${i}`} class=${`att att-voice ${play === i ? 'is-play' : ''}`}>
        <button type="button" aria-label=${play === i ? 'Stop' : 'Play voice note'} onClick=${() => setPlay(play === i ? -1 : i)}>${play === i ? html`<i class="rec-stop"></i>` : html`<i class="tri"></i>`}</button>
        <span class="att-bar"><i style=${play === i ? { animationDuration: `${n}s` } : null}></i></span><b>${mmss(n)}</b>
        <button type="button" class="att-x" aria-label="Remove voice note" onClick=${() => { setPlay(-1); patchLead(l.id, { voice: voice.filter((_, k) => k !== i) }); }}><${X} size=11 /></button></span>`)}
      ${Array.from({ length: photos }).map((_, i) => html`<span key=${`p${i}`} class=${`att att-photo ph-${i % 3}`}><i></i><b>${['Business card', 'Stand demo', 'Spec sheet'][i % 3]}</b>
        <button type="button" class="att-x" aria-label="Remove photo" onClick=${() => patchLead(l.id, { photos: photos - 1 })}><${X} size=11 /></button></span>`)}
    </div>` : null}
    ${flash ? html`<i class="shutter"></i>` : null}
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
    ${b.kind === 'damaged' ? html`<i class="fold"></i><i class="crease"></i>` : null}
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
      <${Grab} onClose=${close} />
      <div class="err-ico"><${r.kind === 'notsaved' ? Smartphone : QrCode} size=30 /><b><${X} size=11 /></b></div>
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
    <${Grab} onClose=${close} />
    <div class="sheet-head">
      <div class=${`state ${l.sync === 'synced' ? 'state-ok' : 'state-local'}`}>${l.sync === 'synced' ? html`<${Check} size=18 stroke-width=3 />` : html`<${Smartphone} size=17 stroke-width=2.4 />`}</div>
      <div class="sheet-title">
        <h2 key=${l.sync}>${repeat ? 'You’ve met before' : l.sync === 'synced' ? 'Saved and synced' : 'Saved, not synced yet'}</h2>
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
  const [torch, setTorch] = useState(false);
  // The photo follows who is being scanned. A creased badge is always a printed one.
  const phone = s.medium === 'phone' && s.aim !== 'damaged';
  const who = BADGES[s.aim].kind === 'ok' ? BADGES[s.aim] : BADGES.elena;
  // On a phone the frame sits on the code of the badge screen, wherever that lands.
  useEffect(() => { const f = frame.current; if (!f) return undefined; if (!phone) { f.style.cssText = ''; return undefined; }
    const t = setTimeout(() => { const q = f.parentElement.querySelector('.pscreen .bc-qr svg'), host = f.offsetParent; if (!q || !host) return;
      const r = q.getBoundingClientRect(), h = host.getBoundingClientRect(), k = host.offsetWidth / h.width, pad = 11, side = r.width * k + pad * 2;
      f.style.cssText = `left:${(r.left - h.left) * k - pad}px;top:${(r.top - h.top) * k - pad}px;width:${side}px;height:${side}px;margin:0;`; }, 60);
    return () => clearTimeout(t); }, [phone, s.aim]);
  // The camera finds the code on its own: lock on, read, then save.
  useEffect(() => { if (!reading) return; const t = setTimeout(scan, 1900); return () => clearTimeout(t); }, [reading, s.aim]);
  // When a badge is saved, a wave opens from the frame and bends the camera view.
  const wave = useRef(null), frame = useRef(null);
  const saved = s.result && (s.result.kind === 'saved' || s.result.kind === 'repeat');
  useEffect(() => { if (saved) { try { wave.current?.play?.(); } catch (e) { /* the scan result never depends on the effect */ } } }, [saved, s.result?.leadId]);
  return html`<div class=${`screen scanner ${torch ? 'is-torch' : ''} ${phone ? 'is-phone' : ''}`}>
    <${DistortionWave} ref=${wave} source=${frame} type="center" palette="green" className="wave" style=${{ position: 'absolute', inset: 0 }}>
    <div class="wave-view">
    ${phone ? html`<div class="feed"><div class="feed-hand" key="hand">
      <img src="/img/phone-hand.jpg" alt="" />
      <div class="pscreen"><${BadgeMini} person=${who} /><i class="pscreen-cam"></i></div>
    </div></div>` : html`<div class="feed"><img class="feed-photo" key=${s.aim === 'tomas' ? 'm' : 'w'} src=${s.aim === 'tomas' ? '/img/torso.jpg' : '/img/woman.jpg'} alt="" /></div>
    <svg class="lanyard" viewBox="0 0 390 200" aria-hidden="true"><path d="M112 -10 L186 176" /><path d="M278 -10 L204 176" /><rect x="183" y="168" width="24" height="16" rx="4" /></svg>`}
    <button ref=${frame} class=${`finder ${s.result ? 'is-locked' : ''} ${reading ? 'is-reading' : ''}`} onClick=${() => !s.result && scan()} aria-label="Scan the badge in view">
      ${phone ? null : html`<${AimedBadge} aim=${s.aim} />`}
      <i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
      ${s.result ? null : html`<span class="sweep"></span>`}
    </button>
    </div>
    <//>
    <header class="scan-top">
      <button class="round dark" aria-label="Close scanner" onClick=${() => go('home')}><${X} size=20 /></button>
      <span>${s.net === 'offline' ? html`<${CloudOff} size=14 />Offline · saving to phone` : 'Scan a badge'}</span>
      <button class=${`round dark torch ${torch ? 'is-on' : ''}`} aria-label="Torch" aria-pressed=${torch} onClick=${() => setTorch(!torch)}><${torch ? Zap : ZapOff} size=18 /></button>
    </header>

    <p class="scan-hint">${s.result ? ' ' : reading ? html`<span class="reading"><i></i>Reading badge</span>` : phone ? 'Tap the frame to scan the next phone' : 'Tap the frame to scan the next badge'}</p>

    <div class="scan-foot">
      <span class="scan-count"><b>${s.leads.length}</b> today${pending(s) ? html` · <em>${pending(s)} not synced</em>` : null}</span>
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

// Everything a stand worker needs only now and then: her own badge, the team, settings.
function More({ s }) {
  const soon = () => toast('Same screen attendees get. See it in the second journey.');
  const Row = ({ icon: I, title, sub, onClick }) => html`<button class="lead" onClick=${onClick}>
    <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${title}</strong><small>${sub}</small></span><${ChevronRight} size=18 /></button>`;
  return html`<div class="screen scroll">
    <header class="title"><h1>More</h1></header>
    <div class="who"><${Avatar} name="Maya Okafor" size=84 /><h1>Maya Okafor</h1><span>Solutions Engineer · Northwind Robotics</span></div>
    <h3 class="sec">Stand</h3>
    <div class="list glass">
      <${Row} icon=${Users} title="Stand team" sub=${`4 people scanning · ${TEAM.reduce((n, m) => n + m.n, 0) + s.leads.length} leads today`} onClick=${() => go('team')} />
      <${Row} icon=${IdCard} title="My badge" sub="Exhibitor staff · MTS-70391 · works offline" onClick=${() => go('badge')} />
    </div>
    <h3 class="sec">Around the show</h3>
    <div class="list glass">
      <${Row} icon=${CalendarCheck} title="Event agenda" sub="Talks and sessions at the show" onClick=${soon} />
      <${Row} icon=${Map} title="Floor plan" sub="You are at stand B-214, Robotics" onClick=${soon} />
    </div>
    <h3 class="sec">App</h3>
    <div class="list glass">
      <${Row} icon=${Settings2} title="Settings" sub="Scanning, sync, notifications" onClick=${() => go('settings')} />
    </div>
  </div>`;
}

// Colleagues on the same stand. Counts for "You" come from the real list on this phone.
const TEAM = [
  { name: 'Jonas Lindqvist', role: 'Account Executive', n: 14, hot: 5, state: 'off', note: 'Offline · 3 on his phone' },
  { name: 'Priya Nair', role: 'Sales Lead', n: 11, hot: 4, state: 'on', note: 'Scanning now' },
  { name: 'Daniel Osei', role: 'Field Engineer', n: 6, hot: 1, state: 'idle', note: 'Last scan 09:52' },
];
function Team({ s }) {
  const me = { name: 'Maya Okafor', role: 'You', n: s.leads.length, hot: s.leads.filter((l) => l.rating === 'hot').length, state: s.net === 'online' ? 'on' : 'off', note: s.net === 'online' ? (pending(s) ? `${pending(s)} waiting to sync` : 'All synced') : `Offline · ${pending(s)} not synced`, me: true };
  const rows = [...TEAM, me].sort((a, b) => b.n - a.n);
  const total = rows.reduce((n, m) => n + m.n, 0), hot = rows.reduce((n, m) => n + m.hot, 0), top = rows[0].n || 1;
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('more')}><${ChevronLeft} size=20 /></button><button class="round glass" aria-label="Invite a colleague" onClick=${() => toast('Invite link copied. Not wired in this concept.', 'warn')}><${UserPlus} size=19 /></button></header>
    <header class="title"><h1>Stand team</h1><p class="title-sub">Northwind Robotics · stand B-214</p></header>
    <div class="team-sum glass">
      <div><b>${total}</b><span>leads today</span></div>
      <div><b>${hot}</b><span>rated hot</span></div>
      <div><b>${rows.length}</b><span>scanning</span></div>
    </div>
    <h3 class="sec">Today, by person</h3>
    <div class="list glass team">
      ${rows.map((m, i) => html`<div key=${m.name} class=${`team-row ${m.me ? 'is-me' : ''}`}>
        <span class="team-av"><${Avatar} name=${m.name} size=44 /><i class=${`dot dot-${m.state}`}></i></span>
        <span class="lead-txt"><strong>${m.name}${i === 0 ? html`<${Trophy} size=14 />` : null}</strong><small>${m.role} · ${m.note}</small>
          <span class="team-bar"><i style=${{ width: `${Math.max(6, (m.n / top) * 100)}%` }}></i></span></span>
        <span class="team-n"><b>${m.n}</b><small>${m.hot} hot</small></span>
      </div>`)}
    </div>
    <h3 class="sec">Who sees what</h3>
    <div class="list glass">
      <div class="lead is-static"><span class="row-ico"><${ShieldCheck} size=18 /></span><span class="lead-txt"><strong>Everyone here sees all stand leads</strong><small>Set by the stand admin. Notes and ratings are shared too.</small></span></div>
      <button class="lead" onClick=${() => toast('Export is for the stand admin. Not wired in this concept.', 'warn')}><span class="row-ico"><${Share} size=18 /></span><span class="lead-txt"><strong>Export leads</strong><small>Stand admin only</small></span><${Lock} size=16 /></button>
    </div>
  </div>`;
}

function Settings({ s }) {
  const [on, setOn] = useState({ auto: true, haptic: true, sound: false, data: true, follow: true, meet: true });
  const SetRow = ({ icon: I, k, title, sub }) => html`<button class=${`lead set-row ${on[k] ? 'is-on' : ''}`} aria-pressed=${on[k]} onClick=${() => setOn({ ...on, [k]: !on[k] })}>
    <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${title}</strong><small>${sub}</small></span><${Sw} on=${on[k]} /></button>`;
  const Link = ({ icon: I, title, sub, onClick, tone }) => html`<button class=${`lead ${tone || ''}`} onClick=${onClick}>
    <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${title}</strong>${sub ? html`<small>${sub}</small>` : null}</span>${tone ? null : html`<${ChevronRight} size=18 />`}</button>`;
  const soon = () => toast('Not wired in this concept.', 'warn');
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('more')}><${ChevronLeft} size=20 /></button><span class="tag test"><${FlaskConical} size=11 />Concept · not final scope</span></header>
    <header class="title"><h1>Settings</h1></header>
    <h3 class="sec">Scanning</h3>
    <div class="list glass">
      ${SetRow({ icon: ScanLine, k: 'auto', title: "Scan as soon as a badge is in view", sub: "No button to press between visitors" })}
      ${SetRow({ icon: Vibrate, k: 'haptic', title: "Vibrate on a saved scan", sub: "You know it worked without looking" })}
      ${SetRow({ icon: Volume, k: 'sound', title: "Sound on a saved scan", sub: "Off by default on a loud floor" })}
    </div>
    <h3 class="sec">Sync</h3>
    <div class="list glass">
      ${SetRow({ icon: Wifi, k: 'data', title: "Sync on mobile data", sub: "Otherwise only on Wi-Fi" })}
      <${Link} icon=${RefreshCw} title="Sync now" sub=${s.net === 'online' ? (pending(s) ? `${pending(s)} waiting` : `Up to date · ${now()}`) : `Offline · ${pending(s)} kept on this phone`} onClick=${retrySync} />
    </div>
    <h3 class="sec">Notifications</h3>
    <div class="list glass">
      ${SetRow({ icon: Bell, k: 'follow', title: "Follow-up reminders", sub: "For leads you marked to follow up" })}
      ${SetRow({ icon: CalendarClock, k: 'meet', title: "Meeting reminders", sub: "10 minutes before each one" })}
    </div>
    <h3 class="sec">General</h3>
    <div class="list glass">
      <${Link} icon=${Languages} title="Language" sub=${s.lang || 'English'} onClick=${() => set({ sheet: 'lang' })} />
      <${Link} icon=${LogOut} title="Sign out" sub="Leads not synced yet stay on this phone" onClick=${() => set({ sheet: 'out' })} tone="is-danger" />
    </div>
  </div>`;
}

function LSheets({ s }) {
  const close = () => set({ sheet: null }), n = pending(s);
  if (s.sheet === 'lang') return html`<${PickSheet} title="Language" sub="The organiser decides which languages an event offers." options=${LANGS} value=${s.lang || 'English'}
    onPick=${(lang) => { set({ lang, sheet: null }); toast(lang === 'English' ? 'Language set to English.' : `Language set to ${lang}. This concept stays in English.`, lang === 'English' ? undefined : 'warn'); }} onClose=${close} />`;
  if (s.sheet === 'out') return html`<${ConfirmSheet} title="Sign out?" text=${n ? `${n} ${n === 1 ? 'lead is' : 'leads are'} not synced yet. They stay on this phone and sync when you sign back in here.` : 'All your leads are with your team. Nothing is lost.'} cta="Sign out"
    onYes=${() => { close(); toast('Signed out. The demo keeps you in so you can carry on.', 'warn'); }} onClose=${close} />`;
  return null;
}

export function LeadsFlow({ s }) {
  const scr = { home: Home, scan: Scan, leads: Leads, lead: Lead, badge: Badge, meet: Meet, more: More, team: Team, settings: Settings }[s.lScreen];
  const bare = s.lScreen === 'scan';
  return html`
    ${bare ? null : html`<${NetStrip} s=${s} />`}
    <${scr} s=${s} />
    ${bare ? null : html`<${TabBar} items=${TABS(s)} active=${s.lScreen === 'lead' ? 'leads' : ['badge', 'team', 'settings'].includes(s.lScreen) ? 'more' : s.lScreen} onGo=${go} icons=${s.navIcons} />`}
    <${LSheets} s=${s} />
    ${s.booting ? html`<div class="boot"><${EventMark} theme="meridian" glyph="engage" size=56 /><span>Visit Engage</span></div>` : null}
  `;
}

export const leadsTime = now;
