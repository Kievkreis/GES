import {
  House, CalendarCheck, Compass, IdCard, MessageCircle, Map, ChevronRight, ChevronLeft, MapPin, Footprints,
  Sparkles, Megaphone, Info, Plus, Check, X, Clock, Navigation, AtSign, CalendarClock, Settings2, TriangleAlert, Mail, ArrowRight, EyeOff, Search, Bell, Users, Store, Lock, Camera, Globe, LogOut, ScanLine, UserRound, FlaskConical, CalendarPlus, Box,
} from 'lucide-preact';
import { html, TabBar, Avatar, BadgeCard, EventMark, WaveIn, PixelImage } from './ui.js';
import { THEMES } from './themes.js';
import { useState, useRef, useEffect } from 'preact/hooks';
import { Viewer3D } from './viewer3d.js';
import { set, toast } from './store.js';

const ME = { name: 'Daniel Weber', role: 'Supply Chain Manager', company: 'Kessler Logistik', code: 'MTS-22904' };
const key = (s) => (s.flow === 'arrive' ? 'meridian' : s.theme);
const go = (aScreen) => set({ aScreen });
const PHOTOS = ['men/75', 'men/46', 'men/22'];
const Me = ({ s, size }) => html`<${Avatar} name=${ME.name} size=${size} face=${PHOTOS[s.photo || 0]} />`;

const TABS = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'plan', label: 'Schedule', icon: CalendarCheck },
  { id: 'badge', label: 'Badge', icon: IdCard, primary: true },
  { id: 'floor', label: 'Floor plan', icon: Map },
  { id: 'recs', label: 'For you', icon: Compass },
];

const SESSIONS = [
  { id: 's1', time: '11:00', end: '11:45', title: 'Robots on the warehouse floor', long: 'Robots on the warehouse floor: what three years of mixed fleets taught us about uptime, safety and staffing', where: 'Main Stage', who: 'Ingrid Sørensen, Volta Works', why: 'Warehouse robotics', match: 91 },
  { id: 's2', time: '11:30', end: '12:15', title: 'Telemetry without the noise', long: 'Telemetry without the noise: what fleet data is actually worth keeping', where: 'Forum · Pod A', who: 'Rahul Menon, Kestrel Fleet', why: 'Fleet telemetry', match: 84 },
  { id: 's3', time: '14:00', end: '14:40', title: 'Cold chain, warm margins', long: 'Cold chain, warm margins: running temperature-controlled logistics profitably', where: 'Forum · Pod B', who: 'Marta Kowalczyk, Brava Foods', why: 'Similar attendees saved this', match: 76 },
];
const PEOPLE = [
  { id: 'p1', name: 'Sofia Lindgren', role: 'Head of Robotics', company: 'Northwind Robotics', why: 'Warehouse robotics', match: 88 },
  { id: 'p2', name: 'Kenji Arai', role: 'Fleet Data Lead', company: 'Kestrel Fleet', why: 'Fleet telemetry', match: 79 },
];

// ---- sign-in and first run ------------------------------------------------

function SignIn() {
  return html`<div class="screen onb">
    <div class="onb-art"><${EventMark} theme="meridian" size=56 /></div>
    <h1>Meridian Tech Summit</h1>
    <p class="lede">Fiera Milano, Pavilion 3</p>
    <ol class="days" aria-label="Event days">
      <li class="is-today"><small>Today</small><b>Tue 9</b><span>Doors 09:00</span></li>
      <li><small>Day 2</small><b>Wed 10</b><span>09:00</span></li>
      <li><small>Day 3</small><b>Thu 11</b><span>09:30</span></li>
    </ol>
    <div class="card glass onb-card">
      <span class="eyebrow">You’re registered as</span>
      <div class="person"><${Avatar} name=${ME.name} size=44 /><span><strong>${ME.name}</strong><small>d.weber@kessler-logistik.example</small></span></div>
      <button class="btn" onClick=${() => go('welcome')}><${Mail} size=18 />Continue with this email</button>
      <button class="btn-ghost" onClick=${() => go('welcome')}>Use a different registration</button>
    </div>
    <p class="foot"><${Lock} size=12 />Sign-in method is still being finalised. This step is a placeholder.</p>
  </div>`;
}

function Welcome() {
  return html`<div class="screen onb">
    <h1>Good morning, Daniel.<br />Your badge is ready.</h1>
    <p class="lede">Show it at the entrance. Doors are open.</p>
    <div class="mini-badge glass">
      <${BadgeCard} theme="meridian" person=${ME.name} role=${ME.role} company=${ME.company} code=${ME.code} />
    </div>
    <ul class="ticks">
      <li><${Check} size=16 stroke-width=2.8 />Attendee pass, all three days</li>
      <li><${Check} size=16 stroke-width=2.8 />Badge works without a connection</li>
    </ul>
    <button class="btn" onClick=${() => go('interests')}>Next<${ArrowRight} size=18 /></button>
  </div>`;
}

const TOPICS = ['Warehouse robotics', 'Fleet telemetry', 'Cold chain', 'Customs & trade', 'Sustainability reporting', 'Last-mile delivery', 'Procurement'];
function Interests({ s }) {
  const flip = (t) => set({ interests: s.interests.includes(t) ? s.interests.filter((x) => x !== t) : [...s.interests, t] });
  return html`<div class="screen onb">
    <button class="round glass back" aria-label="Back" onClick=${() => go('welcome')}><${ChevronLeft} size=20 /></button>
    <h1>Still what you’re here for?</h1>
    <p class="lede">You chose these when you registered. We use them to suggest sessions and people, and you can change them any time.</p>
    <div class="topics">
      ${TOPICS.map((t) => html`<button key=${t} class=${`topic ${s.interests.includes(t) ? 'is-on' : ''}`} aria-pressed=${s.interests.includes(t)} onClick=${() => flip(t)}>
        ${s.interests.includes(t) ? html`<${Check} size=14 stroke-width=3 />` : html`<${Plus} size=14 />`}${t}</button>`)}
    </div>
    <div class="spacer"></div>
    <button class="btn" disabled=${!s.interests.length} onClick=${() => go('home')}>Show my day<${ArrowRight} size=18 /></button>
    <button class="btn-ghost" onClick=${() => go('home')}>Skip for now</button>
  </div>`;
}

// ---- dashboard widgets ----------------------------------------------------

function NextUp({ s }) {
  const x = SESSIONS[0];
  if (s.emptyPlan && s.flow === 'arrive') {
    return html`<section class="w w-next glass is-empty">
      <h2>Nothing booked yet</h2>
      <p>Start with one session. ${x.title} begins at ${x.time} in ${x.where.split(' · ')[0]} and matches ${x.why.toLowerCase()}.</p>
      <div class="w-actions"><button class="btn" onClick=${() => { set({ planAdded: ['s1'], emptyPlan: false }); toast('Added to your schedule.'); }}><${CalendarPlus} size=18 />Add to schedule</button>
      <button class="btn-ghost" onClick=${() => go('recs')}>See more for you</button></div>
    </section>`;
  }
  return html`<section class="w w-next">
    <div class="next-art"><${PixelImage} src="/img/stage.jpg" delay=${700} /></div>
    <div class="next-glass">
    <h2>${s.longText ? x.long : x.title}</h2>
    <p class="meta"><b class="soon">Starts in 25 min</b><span class="live"><${Check} size=11 stroke-width=3 />Booked</span></p>
    <p class="meta"><${MapPin} size=14 />${x.where}<i></i><${Footprints} size=14 />6 min walk</p>
    <div class="w-actions">
      <button class="btn" onClick=${() => set({ route: true })}><${Map} size=18 />Take me there</button>
    </div>
    </div>
  </section>`;
}

function Quick() {
  const items = [[IdCard, 'Badge', () => go('badge')], [CalendarCheck, 'Schedule', () => go('plan')], [Map, 'Floor plan', null], [MessageCircle, 'Messages', () => go('inbox')]];
  return html`<section class="w w-quick">
    ${items.map(([I, label, fn]) => html`<button key=${label} class="quick glass" onClick=${fn || (() => toast(`${label} is outside this concept.`, 'warn'))}><${I} size=20 /><span>${label}</span></button>`)}
  </section>`;
}

function Matches({ s }) {
  if (s.matchOff && !s.reflow) {
    return html`<section class="w w-hole"><${EyeOff} size=18 /><strong>People to meet</strong><span>Configured by the organiser, not included in this pass</span></section>`;
  }
  if (s.matchOff) return null;
  return html`<section class="w glass w-matches">
    <header><h3><${Sparkles} size=15 />People to meet</h3><button class="link" onClick=${() => go('recs')}>See all</button></header>
    ${PEOPLE.map((p) => html`<div key=${p.id} class="lead"><${Avatar} name=${p.name} /><span class="lead-txt"><strong>${p.name}</strong><small>${p.role} · ${p.company}</small></span><span class="pct">${p.match}%</span></div>`)}
  </section>`;
}

function ForYou({ s }) {
  return html`<section class="w glass w-sessions">
    <header><h3><${Compass} size=15 />Sessions for you</h3><button class="link" onClick=${() => go('recs')}>See all</button></header>
    ${SESSIONS.slice(1).map((x) => html`<div key=${x.id} class="sess"><time>${x.time}</time><span><strong>${s.longText ? x.long : x.title}</strong><small>${x.where}</small></span></div>`)}
  </section>`;
}

function Spotlight({ s }) {
  return html`<section class="w w-spot">
    <span class="tag"><${Megaphone} size=11 />Promoted</span>
    <strong>${s.longText ? 'Northwind Robotics presents the Atlas pallet-handling system, live every hour' : 'Northwind Robotics'}</strong>
    <small>Stand B-214 · Robotics</small>
  </section>`;
}

function InfoCard() {
  return html`<section class="w glass w-info"><${Info} size=18 /><span><strong>Doors, Wi-Fi and coats</strong><small>Everything practical for today</small></span><${ChevronRight} size=18 /></section>`;
}

function Dashboard({ s }) {
  const t = THEMES[key(s)];
  const name = s.longText ? 'Meridian International Technology & Industrial Automation Summit 2027' : t.name;
  const desktop = s.device === 'desktop' && s.flow === 'brand';
  const widgets = html`<${NextUp} s=${s} /><${Quick} /><${Matches} s=${s} /><${ForYou} s=${s} /><${Spotlight} s=${s} /><${InfoCard} />`;
  if (desktop) {
    const nav = [[House, 'Home'], [CalendarCheck, 'Schedule'], [Compass, 'For you'], [Store, 'Exhibitors'], [Users, 'People'], [MessageCircle, 'Messages'], [Map, 'Floor plan'], [IdCard, 'Badge']];
    return html`<div class="desk">
      <aside class="desk-nav">
        <div class="desk-brand"><${EventMark} theme=${key(s)} /><strong>${name}</strong></div>
        ${nav.map(([I, l], i) => html`<a key=${l} class=${i === 0 ? 'is-on' : ''}><${I} size=17 />${l}</a>`)}
      </aside>
      <main class="desk-main">
        <header class="desk-top"><div><small>Tuesday 9 March · Day 1</small><h1>Morning, Daniel</h1></div>
          <span class="desk-search"><${Search} size=15 />Search sessions, people, exhibitors</span><${Bell} size=18 /><${Avatar} name=${ME.name} size=32 /></header>
        <div class=${`grid ${s.matchOff && s.reflow ? 'is-reflowed' : ''}`}>${widgets}</div>
      </main>
    </div>`;
  }
  const later = [['13:30', 'Meeting · Northwind Robotics', 'Stand B-214', 'Sofia Lindgren'], ['14:00', 'Cold chain, warm margins', 'Forum · Pod B · suggested', null]];
  return html`<div class="screen scroll">
    <header class="top">
      <${EventMark} theme=${key(s)} />
      <div class="top-txt"><small>Tuesday 9 March · Day 1</small><strong>${name}</strong></div>
      <button class="bell" aria-label="2 notifications" onClick=${() => go('profile')}><${Bell} size=19 /><i></i></button>
      <button class="me" aria-label="Your profile" onClick=${() => go('profile')}><${Me} s=${s} size=38 /></button>
    </header>
    <div class="stack">
      <${NextUp} s=${s} />
      <section class="w glass w-later">
        <header><h3>Later today</h3><button class="link" onClick=${() => go('plan')}>Schedule</button></header>
        ${(s.emptyPlan && s.flow === 'arrive' ? later.slice(1) : later).map(([t, title, where, who]) => html`<button key=${t} class="later" onClick=${() => go('plan')}>
          <time>${t}</time><span><strong>${title}</strong><small>${where}</small></span>${who ? html`<${Avatar} name=${who} size=34 />` : html`<span class="tag is-soft">Draft</span>`}</button>`)}
      </section>
      ${s.matchOff ? (s.reflow ? null : html`<section class="w w-hole"><${EyeOff} size=18 /><strong>People to meet</strong><span>Configured by the organiser, not included in this pass</span></section>`) : html`<section class="w glass w-meet">
        <header><h3>People to meet</h3><button class="link" onClick=${() => go('recs')}>See all</button></header>
        <div class="faces-row">${PEOPLE.map((p) => html`<button key=${p.id} class="face" onClick=${() => go('recs')}><${Avatar} name=${p.name} size=56 /><strong>${p.name.split(' ')[0]}</strong><small>${p.match}% match</small></button>`)}
          <button class="face face-more" onClick=${() => go('recs')}><span>+6</span><strong>More</strong><small>for you</small></button></div>
      </section>`}
      <${Spotlight} s=${s} />
    </div>
  </div>`;
}

// ---- my event plan ---------------------------------------------------------

const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const LATER = [
  [{ id: 'w1', time: '11:15', end: '12:00', title: 'Picking with mixed fleets', where: 'Forum · Pod A', ok: true },
   { id: 'w2', time: '12:30', end: '13:00', title: 'Kestrel Fleet', where: 'Stand C-108 · meeting', who: 'Kenji Arai', ok: true },
   { id: 'w3', time: '14:00', end: '14:45', title: 'Customs after 2027', where: 'Forum · Pod A', ok: false }],
  [{ id: 't1', time: '11:00', end: '11:40', title: 'Closing keynote', where: 'Main Stage', ok: true },
   { id: 't2', time: '13:00', end: '13:45', title: 'Buyers’ roundtable: cold chain', where: 'Forum · Pod B', ok: false }],
];

function Plan({ s }) {
  const booked = s.emptyPlan ? [] : [SESSIONS[0]];
  const added = SESSIONS.filter((x) => s.planAdded.includes(x.id) && !booked.includes(x));
  const confirmed = [...booked, ...added];
  const draft = SESSIONS.filter((x) => !confirmed.includes(x) && !s.dismissed.includes(x.id));
  const add = (x) => { set({ planAdded: [...s.planAdded, x.id] }); toast(`${x.title} is now in your schedule.`); };
  const [day, setDay] = useState(0);
  const START = 630, PX = 2.3, Y = (m) => (m - START) * PX;
  const items = [...confirmed.map((x) => ({ ...x, ok: true })), ...(s.emptyPlan ? [] : [{ id: 'mt', time: '13:30', end: '14:00', title: 'Northwind Robotics', where: 'Stand B-214 · meeting', who: 'Sofia Lindgren', ok: true }]), ...draft.map((x) => ({ ...x, ok: false }))];
  const later = day ? LATER[day - 1] : null, shown = later || items;
  const clash = (x) => !x.ok && confirmed.some((c) => mins(c.time) < mins(x.end) && mins(x.time) < mins(c.end));
  return html`<div class="screen scroll">
    <header class="title"><h1>Schedule</h1></header>
    <div class="daystrip" role="group" aria-label="Event day">
      ${[['Today', 9, `${confirmed.length + (s.emptyPlan ? 0 : 1)} booked`], ['Wed', 10, '2 booked'], ['Thu', 11, '1 booked']].map(([d, n, c], k) => html`<button key=${d} class=${k === day ? 'is-on' : ''} aria-pressed=${k === day} onClick=${() => setDay(k)}><small>${d}</small><b>${n}</b><span>${c}</span></button>`)}
    </div>
    <p class="legend"><span><i class="lg-ok"></i>Booked</span><span><i class="lg-draft"></i>Suggested, not booked</span></p>
    <div class="timerail" key=${day} style=${{ height: `${Y(900)}px` }}>
      ${[11, 12, 13, 14, 15].map((h) => html`<span key=${h} class="rail-h" style=${{ top: `${Y(h * 60)}px` }}>${h}:00</span>`)}
      ${day ? null : html`<i class="rail-now" style=${{ top: `${Y(635)}px` }}><em>10:35</em></i>`}
      ${shown.map((x) => html`<div key=${x.id} class=${`slot ${x.ok ? '' : 'is-pending'} ${clash(x) ? 'is-clash' : ''}`} style=${{ top: `${Y(mins(x.time))}px`, minHeight: `${(mins(x.end) - mins(x.time)) * PX}px`, ...(clash(x) ? { left: '96px' } : {}) }}>
        ${x.who ? html`<${Avatar} name=${x.who.split(',')[0]} size=34 />` : html`<span class="slot-ico"><${x.ok ? Check : Sparkles} size=15 stroke-width=${x.ok ? 2.8 : 2} /></span>`}
        <span class="slot-txt"><strong>${x.title}</strong><small>${x.time}–${x.end} · ${x.where}</small>${clash(x) ? html`<em class="clash"><${TriangleAlert} size=12 />Overlaps your booking</em>` : null}</span>
        ${x.ok ? null : html`<button class="round add" aria-label=${`Add ${x.title} to schedule`} onClick=${() => (later ? toast(`${x.title} is now in your schedule.`) : add(x))}><${Plus} size=17 /></button>`}
      </div>`)}
    </div>
    ${day || confirmed.length || !s.emptyPlan ? null : html`<p class="foot">Nothing booked yet. Tap + on a suggestion to add it.</p>`}
    <p class="foot">Suggestions never hold a seat for you. Only booked items are confirmed.</p>
  </div>`;
}

const COVERS = { s2: '/img/telemetry.jpg', s3: '/img/coldchain.jpg' };

// ---- recommendations --------------------------------------------------------

function Recs({ s }) {
  const hide = (id, label) => { set({ dismissed: [...s.dismissed, id] }); toast(`Hidden. We’ll show fewer like “${label}”.`); };
  const items = [...SESSIONS.slice(1).map((x) => ({ ...x, kind: 'Session', sub: `${x.time} · ${x.where}` })), ...PEOPLE.map((p) => ({ ...p, title: p.name, kind: 'Person', sub: `${p.role} · ${p.company}` }))]
    .filter((x) => !s.dismissed.includes(x.id)).sort((a, b) => b.match - a.match);
  return html`<div class="screen scroll">
    <header class="title"><h1>For you</h1></header>
    <section class="w w-spot"><span class="tag"><${Megaphone} size=11 />Promoted</span><strong>Northwind Robotics</strong><small>Paid placement by the exhibitor · Stand B-214</small></section>
    <h3 class="sec">Recommended</h3>
    ${items.map((x) => html`<article key=${x.id} class="rec glass">
      ${x.kind === 'Session' ? html`<div class="rec-cover"><img class="rec-img" src=${COVERS[x.id] || COVERS.s2} alt="" loading="lazy" />
        <span class="rec-when"><${Clock} size=13 /><b>${x.time}</b>–${x.end}</span><span class="rec-room"><${MapPin} size=12 />${x.where}</span></div>` : null}
      <div class=${`rec-head ${x.kind === 'Session' ? 'is-session' : ''}`}>${x.kind === 'Person' ? html`<${Avatar} name=${x.title} size=52 />` : null}
        <span class="rec-txt"><strong>${x.title}</strong><small>${x.kind === 'Person' ? x.sub : x.who}</small></span><span class="pct">${x.match}%</span></div>
      <p class="why"><${Sparkles} size=13 /><span>${x.why.startsWith('Similar') ? x.why : html`You picked <b>${x.why}</b> at registration`}</span></p>
      <div class="rec-act">
        <button class="btn-quiet" onClick=${() => toast(x.kind === 'Session' ? 'Added to your schedule as a draft.' : 'Connection request sent.')}>${x.kind === 'Session' ? html`<${CalendarPlus} size=16 />Add to schedule` : html`<${Users} size=16 />Connect`}</button>
        <button class="link" onClick=${() => hide(x.id, x.why)}>Not interested</button>
      </div>
    </article>`)}
    ${items.length ? null : html`<div class="empty"><strong>That’s everything for now</strong><span>New suggestions appear as you save sessions and meet people.</span></div>`}
  </div>`;
}

function Badge({ s }) {
  return html`<div class="screen scroll mid">
    <header class="title"><h1>Your badge</h1></header>
    <${WaveIn} key=${key(s)}><${BadgeCard} theme=${key(s)} person=${ME.name} role=${ME.role} company=${ME.company} code=${ME.code} /><//>
  </div>`;
}

function Inbox() {
  const rows = [['Sofia Lindgren', 'Northwind Robotics', 'Happy to meet at 13:30. Stand B-214.', '09:58', 1], ['Meridian Tech Summit', 'Organiser', 'Doors are open. Coat check is by Hall 1.', '08:40', 0]];
  return html`<div class="screen scroll">
    <header class="title"><h1>Messages</h1></header>
    <div class="list glass">
      ${rows.map(([n, org, txt, t, unread]) => html`<div key=${n} class="lead"><${Avatar} name=${n} /><span class="lead-txt"><strong>${n}${unread ? html`<i class="unread"></i>` : null}</strong><small>${txt}</small></span><span class="pct">${t}</span></div>`)}
    </div>
    <p class="foot">Requests and meeting proposals will share this inbox. Not part of this concept.</p>
  </div>`;
}

// Route preview. The floor plan itself stays the existing map engine; this only
// shows where the next booked thing is and how long the walk takes.
// One clay model of the show floor, rendered once; zones are tappable points on it.
const ZONES = [
  { id: 'stage', name: 'Main Stage', sub: 'Robots on the warehouse floor · 11:00', walk: 6, at: [46.3, 9.7] },
  { id: 'forum', name: 'Forum', sub: 'Telemetry without the noise · 11:30, Pod A', walk: 5, at: [64.7, 34] },
  { id: 'robotics', name: 'Northwind Robotics', sub: 'Stand B-214 · your 13:30 meeting', walk: 4, at: [79.8, 47.7] },
  { id: 'avenue', name: 'Innovation Avenue', sub: 'Twelve launches under the arches', walk: 2, at: [44.1, 52.8] },
  { id: 'lounge', name: 'Meeting Lounge', sub: 'Pods you can book with an exhibitor', walk: 6, at: [28.5, 34] },
  { id: 'gallery', name: 'Gallery', sub: 'Poster sessions along the curved wall', walk: 5, at: [23.9, 45.8] },
  { id: 'cafe', name: 'Lounge & Café', sub: 'Open until 18:00', walk: 2, at: [61.4, 62.5] },
  { id: 'entry', name: 'Registration', sub: 'You are here', walk: 0, at: [53.9, 76.7] },
];
const HERE = [50.7, 82], ROUTE = '50.74,82.15 56.81,75.22 44.42,64.71 55.58,51.96 33.79,33.48 35.87,31.1';
function ClayMap({ sel, onPick, route }) {
  const box = useRef(null);
  // keep the chosen area in view: the map is wider than the card
  useEffect(() => { const el = box.current, z = ZONES.find((q) => q.id === sel); if (!el) return; const x = ((z ? z.at[0] : 50) / 100) * el.scrollWidth - el.clientWidth / 2; el.scrollTo({ left: Math.max(0, Math.min(el.scrollWidth - el.clientWidth, x)), behavior: 'smooth' }); }, [sel]);
  return html`<div class="claymap" ref=${box}><div class="cm-in">
    <img src="/img/expo-map.jpg" alt="Model of the show floor" draggable="false" />
    ${route ? html`<svg class="cm-route" viewBox="0 0 100 64.47" preserveAspectRatio="none" aria-hidden="true"><polyline points=${ROUTE.split(' ').map((p) => { const [x, y] = p.split(','); return `${x},${(y * 0.6447).toFixed(2)}`; }).join(' ')} /></svg>` : null}
    ${ZONES.filter((z) => z.id !== 'entry').map((z) => html`<button key=${z.id} class=${`cm-pin ${sel === z.id ? 'is-on' : ''} ${z.at[1] < 22 ? 'is-low' : ''}`} style=${{ left: `${z.at[0]}%`, top: `${z.at[1]}%` }} aria-pressed=${sel === z.id} aria-label=${z.name} onClick=${() => onPick?.(z.id)}><i></i><span>${z.name}</span></button>`)}
    <span class="cm-here" style=${{ left: `${HERE[0]}%`, top: `${HERE[1]}%` }}><i></i><em>You are here</em></span>
  </div></div>`;
}

function Route() {
  return html`<div class="sheet glass-strong mapsheet" role="dialog" aria-label="Route to the Main Stage">
    <span class="grab"></span>
    <div class="sheet-head"><div class="sheet-title"><h2>Main Stage</h2><p>6 min walk from registration, along the lit line. Starts in 25 min.</p></div>
      <button class="round" aria-label="Close" onClick=${() => set({ route: false })}><${X} size=18 /></button></div>
    <${ClayMap} sel="stage" route />
    <div class="sheet-cta"><button class="btn-ghost" onClick=${() => set({ route: false })}>Close</button><button class="btn" onClick=${() => { set({ route: false }); go('floor'); }}><${Map} size=18 />Open floor plan</button></div>
  </div>`;
}

function Floor({ s }) {
  const [sel, setSel] = useState('stage');
  const cur = ZONES.find((z) => z.id === sel);
  return html`<div class="screen scroll">
    <header class="title"><h1>Floor plan</h1><span class="count">Pavilion 3</span></header>
    <div class="floor glass is-clay">
      <button class="view3d" onClick=${() => set({ aScreen: 'tour', tourStart: sel })}><${Box} size=15 />3D view</button>
      <${ClayMap} sel=${sel} onPick=${setSel} route=${sel === 'stage'} />
    </div>
    <div class="hallchips" role="group" aria-label="Areas">${ZONES.map((z) => html`<button key=${z.id} class=${z.id === sel ? 'is-on' : ''} aria-pressed=${z.id === sel} onClick=${() => setSel(z.id)}>${z.name}</button>`)}</div>
    <div class="row glass hallinfo">
      <span class="row-ico"><${cur.walk ? Footprints : MapPin} size=18 /></span>
      <span class="row-txt"><strong>${cur.name}</strong><small>${cur.sub}</small></span>
      ${cur.walk ? html`<span class="walk"><b>${cur.walk}</b> min</span>` : null}
    </div>
    <p class="foot">A concept view on top of the existing map. The map engine itself is not being redesigned.</p>
  </div>`;
}

function Profile({ s }) {
  const notes = [[AtSign, 'Sofia Lindgren mentioned you', '“Daniel, bring the pallet specs to 13:30.”', '09:58', 'Sofia Lindgren'], [CalendarClock, 'Meeting accepted', 'Northwind Robotics · 13:30 at stand B-214', '09:41', null], [Megaphone, 'From the organiser', 'Doors are open. Coat check is by Hall 1.', '08:40', null]];
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('home')}><${ChevronLeft} size=20 /></button><button class="round glass" aria-label="Settings" onClick=${() => go('settings')}><${Settings2} size=18 /></button></header>
    <div class="who"><${Me} s=${s} size=84 /><h1>${ME.name}</h1><span>${ME.role} · ${ME.company}</span></div>
    <h3 class="sec">Notifications <span class="tag">2 new</span></h3>
    <div class="list glass">${notes.map(([I, t, d, at, who], k) => html`<button key=${t} class="lead" onClick=${() => go(k === 1 ? 'plan' : 'inbox')}>
      ${who ? html`<${Avatar} name=${who} />` : html`<span class="row-ico"><${I} size=18 /></span>`}
      <span class="lead-txt"><strong>${t}${k < 2 ? html`<i class="unread"></i>` : null}</strong><small>${d}</small></span><span class="pct">${at}</span></button>`)}</div>
    <h3 class="sec">You</h3>
    <div class="list glass">
      <button class="lead" onClick=${() => go('inbox')}><span class="row-ico"><${MessageCircle} size=18 /></span><span class="lead-txt"><strong>Messages</strong><small>1 unread</small></span><${ChevronRight} size=18 /></button>
      <button class="lead" onClick=${() => go('interests')}><span class="row-ico"><${Sparkles} size=18 /></span><span class="lead-txt"><strong>Interests</strong><small>${s.interests.join(', ') || 'None chosen'}</small></span><${ChevronRight} size=18 /></button>
      <button class="lead" onClick=${() => go('badge')}><span class="row-ico"><${IdCard} size=18 /></span><span class="lead-txt"><strong>Badge</strong><small>${ME.code}</small></span><${ChevronRight} size=18 /></button>
    </div>
  </div>`;
}

// Settings are a sketch: the rows show what an attendee would expect to control.
function Settings({ s }) {
  const [on, setOn] = useState({ share: true, find: true, remind: true, msg: true, org: false });
  const flip = (k) => setOn({ ...on, [k]: !on[k] });
  const Row = ({ icon: I, k, title, sub }) => html`<button class=${`lead set-row ${on[k] ? 'is-on' : ''}`} aria-pressed=${on[k]} onClick=${() => flip(k)}>
    <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${title}</strong><small>${sub}</small></span><i class="sw"></i></button>`;
  const Link = ({ icon: I, title, sub, onClick }) => html`<button class="lead" onClick=${onClick}>
    <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${title}</strong><small>${sub}</small></span><${ChevronRight} size=18 /></button>`;
  const soon = () => toast('Not wired in this concept.', 'warn');
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('profile')}><${ChevronLeft} size=20 /></button><span class="tag test"><${FlaskConical} size=11 />Test · concept only</span></header>
    <header class="title"><h1>Settings</h1></header>
    <button class="set-photo glass" onClick=${() => { set({ photo: ((s.photo || 0) + 1) % PHOTOS.length }); toast('Photo updated.'); }}>
      <${Me} s=${s} size=64 /><span class="lead-txt"><strong>Change photo</strong><small>Shown on your badge and to people you meet</small></span><span class="row-ico"><${Camera} size=18 /></span>
    </button>
    <h3 class="sec">Profile</h3>
    <div class="list glass">
      <${Link} icon=${UserRound} title="Name and role" sub=${`${ME.name} · ${ME.role}`} onClick=${soon} />
      <${Link} icon=${Sparkles} title="Interests" sub=${s.interests.join(', ') || 'None chosen'} onClick=${() => go('interests')} />
      <${Link} icon=${Globe} title="Language" sub="English" onClick=${soon} />
    </div>
    <h3 class="sec">Privacy</h3>
    <div class="list glass">
      <${Row} icon=${ScanLine} k="share" title="Share details when scanned" sub="Exhibitors who scan your badge get your role, company and email" />
      <${Row} icon=${Users} k="find" title="Appear in People to meet" sub="Other attendees can find and message you" />
    </div>
    <h3 class="sec">Notifications</h3>
    <div class="list glass">
      <${Row} icon=${CalendarClock} k="remind" title="Session reminders" sub="15 minutes before anything you booked" />
      <${Row} icon=${MessageCircle} k="msg" title="Messages and mentions" sub="From people you’ve connected with" />
      <${Row} icon=${Megaphone} k="org" title="Organiser announcements" sub="Doors, schedule changes, promotions" />
    </div>
    <button class="btn-ghost signout" onClick=${soon}><${LogOut} size=17 />Sign out</button>
  </div>`;
}

const Tour = ({ s }) => html`<${Viewer3D} key=${`${s.theme}-${s.tint}`} start=${s.tourStart || 'entry'} onClose=${() => go('floor')} />`;

export function AttendeeFlow({ s }) {
  const first = s.flow === 'arrive' && ['signin', 'welcome', 'interests'].includes(s.aScreen);
  const scr = s.flow === 'brand' && s.device === 'desktop' ? Dashboard
    : { signin: SignIn, welcome: Welcome, interests: Interests, home: Dashboard, plan: Plan, recs: Recs, badge: Badge, inbox: Inbox, floor: Floor, profile: Profile, settings: Settings, tour: Tour }[s.aScreen];
  const desktop = s.flow === 'brand' && s.device === 'desktop';
  return html`
    <${scr} s=${s} />
    ${first || desktop || s.aScreen === 'tour' ? null : html`<${TabBar} items=${TABS} active=${s.aScreen} onGo=${go} />`}
    ${s.route && !desktop ? html`<${Route} />` : null}
  `;
}
