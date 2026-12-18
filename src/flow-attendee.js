import {
  House, CalendarCheck, Compass, IdCard, MessageCircle, Map, ChevronRight, ChevronLeft, MapPin, Footprints,
  Sparkles, Megaphone, Info, Plus, Check, X, Clock, Navigation, AtSign, CalendarClock, Settings2, TriangleAlert, Mail, ArrowRight, EyeOff, Search, Bell, Users, Store, Lock, Camera, Globe, LogOut, ScanLine, UserRound, FlaskConical, CalendarPlus, Box, LayoutGrid, QrCode, ShieldCheck, Languages, Share, Bookmark, FileText, Presentation } from './icons.js';
import { html, Logo, TabBar, Avatar, BadgeCard, EventMark, WaveIn, PixelImage, Grab, Qr, RingBell, Sw, PickSheet, ConfirmSheet, FormSheet, LANGS, Slider, Socials, dragScroll } from './ui.js';
import { BorderBeam } from 'border-beam';
import { THEMES } from './themes.js';
import { useState, useRef, useEffect } from 'preact/hooks';
import { Viewer3D } from './viewer3d.js';
import { DistortionWave } from 'distortion-waves';
import { House as PhHouse, CalendarCheck as PhCal, IdentificationBadge as PhBadge, MapTrifold as PhMap, Sparkle as PhSpark, Scan as PhScan, SquaresFour as PhGrid } from '@phosphor-icons/react';
import { VenueMap, zone, ZONES } from './venue.js';
import { set, toast } from './store.js';

const ME = { name: 'Daniel Weber', role: 'Supply Chain Manager', company: 'Kessler Logistik', code: 'MTS-22904', socials: { linkedin: 'daniel-weber', x: '@danielweber', instagram: '' } };
const key = (s) => (s.flow === 'arrive' ? 'meridian' : s.theme);
const go = (aScreen) => set({ aScreen });
const PHOTOS = ['men/75', 'men/46', 'men/22'];
const Me = ({ s, size }) => html`<${Avatar} name=${ME.name} size=${size} face=${PHOTOS[s.photo || 0]} />`;

const TABS = [
  { id: 'home', label: 'Home', icon: House, glass: 'atomic-orbits', ph: PhHouse },
  { id: 'plan', label: 'Schedule', icon: CalendarCheck, glass: 'calendar-2', ph: PhCal },
  { id: 'badge', label: 'Badge & Scan', icon: IdCard, ph: PhBadge, primary: true },
  { id: 'floor', label: 'Floor plan', icon: Map, glass: 'location', ph: PhMap },
  { id: 'recs', label: 'For you', icon: Compass, glass: 'sparkle-3', ph: PhSpark },
];
// Three ways to lay out the attendee's focus menu, to compare side by side.
const NAVS = {
  raised: TABS,
  equal: TABS.map((t) => ({ ...t, primary: false })),
  scan: [TABS[0], TABS[1], { id: 'ascan', label: 'Scan', icon: ScanLine, ph: PhScan }, { ...TABS[2], label: 'Badge', primary: false }, { id: 'menu', label: 'More', icon: LayoutGrid, ph: PhGrid }],
};

const SESSIONS = [
  { id: 's1', time: '11:00', end: '11:45', title: 'Robots on the warehouse floor', long: 'Robots on the warehouse floor: what three years of mixed fleets taught us about uptime, safety and staffing', where: 'Main Stage', who: 'Ingrid Sørensen, Volta Works', why: 'Warehouse robotics', match: 91 },
  { id: 's2', time: '11:30', end: '12:15', title: 'Telemetry without the noise', long: 'Telemetry without the noise: what fleet data is actually worth keeping', where: 'Forum · Pod A', who: 'Rahul Menon, Kestrel Fleet', why: 'Fleet telemetry', match: 84 },
  { id: 's3', time: '14:00', end: '14:40', title: 'Cold chain, warm margins', long: 'Cold chain, warm margins: running temperature-controlled logistics profitably', where: 'Forum · Pod B', who: 'Marta Kowalczyk, Brava Foods', why: 'Similar attendees saved this', match: 76 },
];
const PEOPLE = [
  { id: 'p1', name: 'Sofia Lindgren', role: 'Head of Robotics', company: 'Northwind Robotics', why: 'Warehouse robotics', match: 88 },
  { id: 'p2', name: 'Kenji Arai', role: 'Fleet Data Lead', company: 'Kestrel Fleet', why: 'Fleet telemetry', match: 79 },
];
const PEOPLE_MORE = [
  { id: 'p3', name: 'Elena Marchetti', role: 'Head of Automation', company: 'Fabbrica Nove', why: 'Warehouse robotics', match: 74 },
  { id: 'p4', name: 'Priya Nair', role: 'Procurement Lead', company: 'Haldane Group', why: 'Similar attendees connected', match: 71 },
  { id: 'p5', name: 'Tomás Rivera', role: 'Operations Director', company: 'Cargo Límite', why: 'Fleet telemetry', match: 68 },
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
    <button class="round glass back" aria-label="Back" onClick=${() => go('profile')}><${ChevronLeft} size=20 /></button>
    <h1>Your interests</h1>
    <p class="lede">You chose these when you registered. We use them to suggest sessions and people, and you can change them any time.</p>
    <div class="topics">
      ${TOPICS.map((t) => html`<button key=${t} class=${`topic ${s.interests.includes(t) ? 'is-on' : ''}`} aria-pressed=${s.interests.includes(t)} onClick=${() => flip(t)}>
        ${s.interests.includes(t) ? html`<${Check} size=14 stroke-width=3 />` : html`<${Plus} size=14 />`}${t}</button>`)}
    </div>
    <div class="spacer"></div>
    <button class="btn" disabled=${!s.interests.length} onClick=${() => { go('profile'); toast('Interests saved.'); }}>Save</button>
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
    <div class="spot-img"><img src="/img/northwind-stand.jpg" alt="The Northwind Robotics stand" loading="lazy" /><span class="tag"><${Megaphone} size=11 />Promoted</span></div>
    <div class="spot-who"><${Logo} company="Northwind Robotics" size=44 /><span><strong>${s.longText ? 'Northwind Robotics presents the Atlas pallet-handling system, live every hour' : 'Northwind Robotics'}</strong><small>Stand B-214 · Robotics · live demo every hour</small></span></div>
    <button class="btn-quiet spot-go" onClick=${() => go('floor')}><${MapPin} size=15 />Show on the floor plan</button>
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
      <${RingBell} dot label="2 notifications" onClick=${() => go('notifs')} />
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
          <button class="face face-more" onClick=${() => go('recs')}><span class="stack">${['Elena Marchetti', 'Tomás Rivera', 'Priya Nair'].map((n) => html`<${Avatar} key=${n} name=${n} size=27 />`)}<b>+6</b></span><strong>6 more</strong><small>matched for you</small></button></div>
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
  const asked = s.requested || [];
  const people = [...PEOPLE, ...PEOPLE_MORE].filter((p) => !s.dismissed.includes(p.id));
  const sessions = SESSIONS.slice(1).filter((x) => !s.dismissed.includes(x.id));
  const Why = ({ why }) => html`<p class="why"><${Sparkles} size=13 /><span>${why.startsWith('Similar') ? why : html`You picked <b>${why}</b> at registration`}</span></p>`;
  return html`<div class="screen scroll">
    <header class="title"><h1>For you</h1></header>
    <h3 class="sec">People to meet <span class="tag">${people.length}</span></h3>
    ${people.length ? html`<${Slider} cls="pslide" label="People to meet, swipe sideways">
      ${people.map((p) => { const sent = asked.includes(p.id); return html`<article key=${p.id} role="listitem" class=${`pcard glass ${sent ? 'is-sent' : ''}`}>
        <span class="pct">${p.match}%</span>
        <${Avatar} name=${p.name} size=76 />
        <strong>${p.name}</strong><small>${p.role}</small><small class="pcard-co">${p.company}</small>
        <${Socials} links=${{ linkedin: p.name.toLowerCase().replace(' ', '-'), x: p.match > 72 ? '@' + p.name.split(' ')[0].toLowerCase() : '' }} onOpen=${(n, h) => toast(`Opens ${n} · ${h}`)} />
        <${Why} why=${p.why} />
        ${sent ? html`<button class="btn-quiet is-done squish" onClick=${() => set({ requested: asked.filter((x) => x !== p.id) })}><${Check} size=15 />Request sent</button><span class="pcard-foot">Tap to withdraw</span>`
          : html`<button class="btn-quiet is-go squish" onClick=${() => { set({ requested: [...asked, p.id] }); toast(`Request sent to ${p.name.split(' ')[0]}.`); }}><${Users} size=16 />Connect</button><button class="link" onClick=${() => hide(p.id, p.why)}>Not interested</button>`}
      </article>`; })}
    <//>` : html`<div class="empty"><strong>No more people for now</strong><span>New matches appear as you meet people.</span></div>`}
    <h3 class="sec">Sessions for you</h3>
    ${sessions.map((x) => { const inPlan = s.planAdded.includes(x.id); return html`<article key=${x.id} class="rec glass">
      <div class="rec-cover"><img class="rec-img" src=${COVERS[x.id] || COVERS.s2} alt="" loading="lazy" />
        <span class="rec-when"><${Clock} size=13 /><b>${x.time}</b>–${x.end}</span><span class="rec-room"><${MapPin} size=12 />${x.where}</span></div>
      <div class="rec-head is-session"><span class="rec-txt"><strong>${x.title}</strong><small>${x.who}</small></span><span class="pct">${x.match}%</span></div>
      <${Why} why=${x.why} />
      <div class="rec-act" key=${inPlan}>
        ${inPlan ? html`<button class="in-plan squish" aria-pressed="true" aria-label=${`${x.title} is in your schedule. Tap to remove`} onClick=${() => { set({ planAdded: s.planAdded.filter((id) => id !== x.id) }); toast(`${x.title} removed from your schedule.`); }}><${Check} size=15 />In your schedule</button><button class="btn-quiet squish" onClick=${() => go('plan')}><${CalendarCheck} size=16 />View schedule</button>`
          : html`<button class="btn-quiet squish" onClick=${() => { set({ planAdded: [...s.planAdded, x.id] }); toast(`${x.title} added for ${x.time}.`); }}><${CalendarPlus} size=16 />Add to schedule</button><button class="link" onClick=${() => hide(x.id, x.why)}>Not interested</button>`}
      </div>
    </article>`; })}
    ${sessions.length ? null : html`<div class="empty"><strong>That’s everything for now</strong><span>New suggestions appear as you save sessions and meet people.</span></div>`}
    <h3 class="sec">From exhibitors</h3>
    <${Spotlight} s=${s} />
  </div>`;
}

// The attendee's camera. It reads the code on a stand: a read connects you with that company and its contact.
function Camera2({ onClose, title = 'Scan a stand' }) {
  const [got, setGot] = useState(false), wave = useRef(null), frame = useRef(null);
  useEffect(() => { if (got) return undefined; const t = setTimeout(() => setGot(true), 1900); return () => clearTimeout(t); }, [got]);
  useEffect(() => { if (got) { try { wave.current?.play?.(); } catch (e) { /* decoration only */ } } }, [got]);
  return html`<div class="screen scanner is-stand">
    <${DistortionWave} ref=${wave} source=${frame} type="center" palette="green" className="wave" style=${{ position: 'absolute', inset: 0 }}>
    <div class="wave-view">
      <div class="feed"><img class="feed-photo" src="/img/northwind-stand.jpg" alt="" /></div>
      <button ref=${frame} class=${`finder ${got ? 'is-locked' : 'is-reading'}`} onClick=${() => setGot(true)} aria-label="Scan the code in view">
        <div class="standsign">
          <div class="ss-head"><${Logo} company="Northwind Robotics" size=30 /><span><strong>Northwind Robotics</strong><small>Stand B-214</small></span></div>
          <div class="ss-qr"><${Qr} text="visit:stand:B-214" size=104 /></div>
          <span class="ss-cta"><${QrCode} size=12 />Scan to connect</span>
          <i class="ss-foot"></i>
        </div>
        <i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
        ${got ? null : html`<span class="sweep"></span>`}
      </button>
    </div>
    <//>
    <header class="scan-top">
      <button class="round dark" aria-label="Close scanner" onClick=${onClose}><${X} size=20 /></button><span>${title}</span><i></i>
    </header>
    <p class="scan-hint">${got ? ' ' : html`<span class="reading"><i></i>Reading code</span>`}</p>
    ${got ? html`<div class="sheet glass-strong" role="dialog" aria-label="Scan result">
      <${Grab} onClose=${() => setGot(false)} />
      <div class="sheet-head"><div class="state state-ok"><${Check} size=18 /></div><div class="sheet-title"><h2>Connected</h2><p>Northwind Robotics has your details. Their brochure is in your collected items.</p></div>
        <button class="round" aria-label="Close" onClick=${() => setGot(false)}><${X} size=16 /></button></div>
      <button class="person glass" onClick=${() => set({ aScreen: 'portfolio', pfTab: 'items', pfBack: 'badge', aBack: null })}><${Logo} company="Northwind Robotics" size=52 /><span><strong>Northwind Robotics</strong><small>Stand B-214 · Robotics</small><small>Atlas brochure saved · see in Portfolio</small></span><${ChevronRight} size=18 /></button>
      <div class="person glass is-contact"><${Avatar} name="Sofia Lindgren" size=44 /><span><strong>Sofia Lindgren</strong><small>Head of Robotics · your contact here</small></span></div>
      <div class="sheet-cta"><button class="btn-ghost" onClick=${() => set({ aScreen: 'chat', chatWith: 'sofia', chatBack: 'badge', aBack: null })}><${MessageCircle} size=17 />Message</button><button class="btn" onClick=${() => setGot(false)}><${ScanLine} size=18 />Scan next</button></div>
    </div>` : null}
  </div>`;
}

// The attendee's badge screen as it looks on their own phone, drawn small. The stand scanner shows it
// in the visitor's hand so both journeys show the same screen.
export function BadgeMini({ person }) {
  return html`<div class="mini" ref=${(el) => { if (el) el.style.transform = `scale(${el.parentElement.clientWidth / 390})`; }}>
    <div class="mini-sb"><b>10:30</b><i></i></div>
    <div class="screen scroll badge-scr">
      <header class="title"><h1>Badge & Scan</h1></header>
      <div class="dual"><i class="dual-ind"></i><button class="is-on"><${IdCard} size=17 />My badge</button><button><${ScanLine} size=17 />Scan</button></div>
      <${BadgeCard} theme="meridian" person=${person.name} role=${person.role} company=${person.company} code=${person.badgeId} />
    </div>
    <${TabBar} items=${TABS} active="badge" onGo=${() => {}} />
  </div>`;
}

// One place for both directions: show my code to be scanned, or scan someone else's.
function Badge({ s }) {
  return html`<div class="screen scroll badge-scr">
    <header class="title"><h1>Badge & Scan</h1></header>
    <div class="dual" role="tablist" aria-label="Badge or scan">
      <i class="dual-ind"></i>
      <button role="tab" aria-selected="true" class="is-on"><${IdCard} size=17 />My badge</button>
      <button role="tab" aria-selected="false" onClick=${() => set({ aScreen: 'ascan', aBack: 'badge' })}><${ScanLine} size=17 />Scan</button>
    </div>
    <${WaveIn} key=${key(s)}><${BadgeCard} theme=${key(s)} person=${ME.name} role=${ME.role} company=${ME.company} code=${ME.code} /><//>
    <p class="dual-note">Hold it up at a stand or at the door. Works without a connection. Switch to Scan to read a stand’s code.</p>
  </div>`;
}

const THREADS = {
  sofia: { name: 'Sofia Lindgren', sub: 'Head of Robotics · Northwind Robotics', at: '09:58', unread: 1,
    msgs: [['them', 'Hi Daniel, thanks for the request. Are you around today?', '09:41'], ['me', 'Yes. Could we look at Atlas on mixed pallets?', '09:50'], ['them', 'Happy to meet at 13:30. Stand B-214.', '09:58']],
    quick: ['See you at 13:30', 'Can we do 14:00 instead?', 'I’ll bring the pallet specs'],
    reply: ['Perfect. I’ll have the demo cell free for you.', 'Works for me. See you at the stand.'] },
  org: { name: 'Meridian Tech Summit', sub: 'Organiser announcements', at: '08:40', unread: 0, readOnly: true,
    msgs: [['them', 'Welcome to day 1. Your badge is in the app and works offline.', '08:02'], ['them', 'Doors are open. Coat check is by Registration.', '08:40']], quick: [], reply: [] },
};
const sent = {};   // what was typed in this visit, per thread
// Requests other people sent me. They live in the same inbox as chats; answering one changes it in place.
const REQS = [
  { id: 'kenji', kind: 'Connection request', name: 'Kenji Arai', sub: 'Fleet Data Lead · Kestrel Fleet', line: 'Wants to connect · you both picked Fleet telemetry', yes: 'Connected', icon: Users },
  { id: 'elena', kind: 'Meeting request', name: 'Elena Marchetti', sub: 'Head of Automation · Fabbrica Nove', line: 'Proposes today 15:00 · Meeting Lounge · 20 min', yes: 'Meeting accepted · 15:00', icon: CalendarClock },
];
function Requests({ s, only }) {
  const st = s.reqs || {}, list = REQS.filter((r) => !only || only(st[r.id]));
  const answer = (r, v) => { set({ reqs: { ...st, [r.id]: v } }); toast(v === 'yes' ? (r.id === 'kenji' ? 'You and Kenji are connected.' : 'Meeting accepted. Elena has been told.') : 'Declined. They are not told why.'); };
  if (!list.length) return null;
  return html`<h3 class="sec">Requests <span class="tag">${REQS.filter((r) => !st[r.id]).length}</span></h3>
    <div class="list glass">${list.map((r) => html`<div key=${r.id} class=${`req ${st[r.id] ? 'is-done' : ''}`}>
      <${Avatar} name=${r.name} />
      <span class="lead-txt"><small class="req-kind"><${r.icon} size=12 />${r.kind}</small><strong>${r.name}</strong><small>${st[r.id] === 'yes' ? r.yes : st[r.id] === 'no' ? 'Declined' : r.line}</small>
        ${st[r.id] ? html`<button class="link" onClick=${() => set({ reqs: { ...st, [r.id]: null } })}>Undo</button>`
          : html`<span class="req-act"><button class="btn-quiet is-go squish" onClick=${() => answer(r, 'yes')}><${Check} size=14 />Accept</button><button class="btn-quiet squish" onClick=${() => answer(r, 'no')}>Decline</button></span>`}</span>
    </div>`)}</div>`;
}

// One place for what I gathered at the show. The final name of this area is still open in the brief.
function Portfolio({ s }) {
  const [tab, setTab] = useState(s.pfTab || 'people'), st = s.reqs || {}, asked = s.requested || [];
  const people = [{ name: 'Sofia Lindgren', sub: 'Head of Robotics · Northwind Robotics', how: 'Scanned at stand B-214', chat: 'sofia' }, ...(st.kenji === 'yes' ? [{ name: 'Kenji Arai', sub: 'Fleet Data Lead · Kestrel Fleet', how: 'Accepted today' }] : [])];
  const items = [['Atlas pallet-handling system', 'Brochure · Northwind Robotics · PDF', FileText], ['Robots on the warehouse floor', 'Slides · Main Stage · after the session', Presentation], ['Kestrel Fleet price list', 'Document · scanned at stand C-118', FileText]];
  const sent = [...PEOPLE, ...PEOPLE_MORE].filter((p) => asked.includes(p.id));
  const marks = [...SESSIONS.filter((x) => s.planAdded.includes(x.id)).map((x) => [x.title, `Session · ${x.time} · ${x.where}`, CalendarCheck]), ['Northwind Robotics', 'Exhibitor · Stand B-214', Store], ['Haldane Group', 'Exhibitor · Stand A-031', Store]];
  const tabs = [['people', 'Connections', people.length], ['items', 'Collected', items.length], ['reqs', 'Requests', sent.length + REQS.filter((r) => !st[r.id]).length], ['marks', 'Bookmarks', marks.length]];
  const Item = ([t, d, I]) => html`<button key=${t} class="lead" onClick=${() => toast('Opens the item. Not wired in this concept.', 'warn')}><span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${t}</strong><small>${d}</small></span><${ChevronRight} size=18 /></button>`;
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => set({ aScreen: s.pfBack || 'profile', pfBack: null, pfTab: null })}><${ChevronLeft} size=20 /></button><span class="tag test"><${FlaskConical} size=11 />Working name</span></header>
    <header class="title"><h1>Portfolio</h1></header>
    <div class="seg pf-seg" role="tablist">${tabs.map(([id, label, n]) => html`<button key=${id} role="tab" aria-selected=${tab === id} class=${tab === id ? 'is-on' : ''} onClick=${() => setTab(id)}>${label}<i>${n}</i></button>`)}</div>
    ${tab === 'people' ? html`<div class="list glass">${people.map((p) => html`<button key=${p.name} class="lead" onClick=${() => (p.chat ? set({ aScreen: 'chat', chatWith: p.chat, chatBack: 'portfolio' }) : toast('Say hello first. Chat opens after your first message.'))}><${Avatar} name=${p.name} /><span class="lead-txt"><strong>${p.name}</strong><small>${p.sub}</small><small class="pf-how">${p.how}</small></span><${MessageCircle} size=18 /></button>`)}</div>` : null}
    ${tab === 'items' ? html`<div class="list glass">${items.map(Item)}</div><p class="foot">Collected when you scan a stand or attend a session.</p>` : null}
    ${tab === 'reqs' ? html`<${Requests} s=${s} />
      <h3 class="sec">Sent by you</h3>
      ${sent.length ? html`<div class="list glass">${sent.map((p) => html`<div key=${p.id} class="lead is-static"><${Avatar} name=${p.name} /><span class="lead-txt"><strong>${p.name}</strong><small>${p.role} · ${p.company}</small><small class="pf-how">Waiting for an answer</small></span><button class="link" onClick=${() => set({ requested: asked.filter((x) => x !== p.id) })}>Withdraw</button></div>`)}</div>`
        : html`<div class="empty"><strong>Nothing sent yet</strong><span>Connect with someone in For you and it shows here.</span></div>`}` : null}
    ${tab === 'marks' ? html`<div class="list glass">${marks.map(Item)}</div>` : null}
  </div>`;
}

function Inbox({ s }) {
  const open = (id) => set({ aScreen: 'chat', chatWith: id, chatBack: 'inbox' });
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('home')}><${ChevronLeft} size=20 /></button><i></i></header>
    <header class="title"><h1>Messages</h1></header>
    <${Requests} s=${s} />
    <h3 class="sec">Chats</h3>
    <div class="list glass">
      ${Object.entries(THREADS).map(([id, t]) => { const all = [...t.msgs, ...(sent[id] || [])], last = all[all.length - 1], unread = t.unread && !(sent[id] || []).length;
        return html`<button key=${id} class="lead" onClick=${() => open(id)}>${id === 'org' ? html`<span class="row-ico"><${Megaphone} size=18 /></span>` : html`<${Avatar} name=${t.name} />`}
          <span class="lead-txt"><strong>${t.name}${unread ? html`<i class="unread"></i>` : null}</strong><small>${last[0] === 'me' ? 'You: ' : ''}${last[1]}</small></span><span class="pct">${last[2]}</span></button>`; })}
    </div>
    <p class="foot">Chats, connection requests and meeting requests share this one inbox.</p>
  </div>`;
}

function Chat({ s }) {
  const id = THREADS[s.chatWith] ? s.chatWith : 'sofia', t = THREADS[id];
  const [mine, setMine] = useState(sent[id] || []), [text, setText] = useState(''), [typing, setTyping] = useState(false), end = useRef(null), n = useRef(0);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: mine.length ? 'smooth' : 'auto' }); }, [mine.length, typing]);
  const push = (m) => { sent[id] = [...(sent[id] || []), m]; setMine(sent[id]); };
  const send = (body) => { const b = (body ?? text).trim(); if (!b) return; push(['me', b, '10:36']); setText('');
    if (t.reply.length) { setTyping(true); setTimeout(() => { setTyping(false); push(['them', t.reply[n.current++ % t.reply.length], '10:37']); }, 1700); } };
  return html`<div class="screen chat">
    <header class="chat-top">
      <button class="round glass" aria-label="Back" onClick=${() => set({ aScreen: s.chatBack || 'inbox' })}><${ChevronLeft} size=20 /></button>
      ${id === 'org' ? html`<span class="row-ico"><${Megaphone} size=18 /></span>` : html`<${Avatar} name=${t.name} size=40 />`}
      <span class="chat-who"><strong>${t.name}</strong><small>${t.sub}</small></span>
    </header>
    <div class="chat-body">
      <span class="chat-day">Today</span>
      ${id === 'sofia' ? html`<button class="chat-card" onClick=${() => go('plan')}><${CalendarClock} size=17 /><span><strong>Meeting · 13:30</strong><small>Stand B-214 · in your schedule</small></span><${ChevronRight} size=16 /></button>` : null}
      ${[...t.msgs, ...mine].map(([who, body, at], k) => html`<div key=${k} class=${`bub bub-${who}`}><p>${body}</p><time>${at}</time></div>`)}
      ${typing ? html`<div class="bub bub-them is-typing"><i></i><i></i><i></i></div>` : null}
      <i ref=${end}></i>
    </div>
    ${t.readOnly ? html`<p class="chat-ro"><${Lock} size=12 />Announcements can’t be replied to.</p>` : html`
      ${mine.length ? null : html`<div class="chat-quick" ref=${dragScroll}>${t.quick.map((q) => html`<button key=${q} onClick=${() => send(q)}>${q}</button>`)}</div>`}
      <form class="chat-in" onSubmit=${(e) => { e.preventDefault(); send(); }}>
        <input value=${text} onInput=${(e) => setText(e.target.value)} placeholder=${`Message ${t.name.split(' ')[0]}`} aria-label="Message" />
        <button class="round" type="submit" aria-label="Send" disabled=${!text.trim()}><${ArrowRight} size=18 /></button>
      </form>`}
  </div>`;
}

// Route preview. The floor plan itself stays the existing map engine; this only
// shows where the next booked thing is and how long the walk takes.
function Route() {
  return html`<div class="sheet glass-strong mapsheet" role="dialog" aria-label="Route to the Main Stage">
    <${Grab} onClose=${() => set({ route: false })} />
    <div class="sheet-head"><div class="sheet-title"><h2>Main Stage</h2><p>6 min walk from registration, along the lit line. Starts in 25 min.</p></div>
      <button class="round" aria-label="Close" onClick=${() => set({ route: false })}><${X} size=18 /></button></div>
    <div class="plan-card is-map"><${VenueMap} sel="stage" /></div>
    <div class="sheet-cta"><button class="btn-ghost" onClick=${() => set({ route: false })}>Close</button><button class="btn" onClick=${() => { set({ route: false }); go('floor'); }}><${Map} size=18 />Open floor plan</button></div>
  </div>`;
}

function Floor({ s }) {
  const [sel, setSel] = useState('stage');
  const cur = zone(sel), I = cur.icon;
  return html`<div class="screen scroll">
    <header class="title"><h1>Floor plan</h1><span class="count">Pavilion 3</span></header>
    <div class="plan-card glass is-map">
      <div class="plan-head"><span class="plan-key"><i class="k-here"></i>You<i class="k-route"></i>Route</span>
        <span class="plan-3d-wrap"><button class="plan-3d" aria-label="Open the 3D view" onClick=${() => set({ aScreen: 'tour', tourStart: sel })}><${Box} size=16 />3D view</button></span></div>
      <${VenueMap} sel=${sel} onPick=${setSel} />
    </div>
    <div class="hallchips" role="group" aria-label="Areas" ref=${dragScroll}>${ZONES.map((z) => { const ZI = z.icon; return html`<button key=${z.id} class=${z.id === sel ? 'is-on' : ''} aria-pressed=${z.id === sel} onClick=${() => setSel(z.id)}><${ZI} size=15 />${z.short}</button>`; })}</div>
    <div class="row glass hallinfo" key=${sel}>
      <span class="row-ico"><${I} size=18 /></span>
      <span class="row-txt"><strong>${cur.name}</strong><small>${cur.sub}</small></span>
      ${cur.walk ? html`<span class="walk"><${Footprints} size=13 /><b>${cur.walk}</b> min</span>` : html`<span class="walk is-here"><${MapPin} size=13 />Here</span>`}
    </div>
    <p class="foot">A concept view on top of the existing map. The map engine itself is not being redesigned.</p>
  </div>`;
}

// The bell: only what happened. Nothing about the account lives here.
function Notifs() {
  const notes = [[AtSign, 'Sofia Lindgren mentioned you', '“Daniel, bring the pallet specs to 13:30.”', '09:58', 'Sofia Lindgren', () => set({ aScreen: 'chat', chatWith: 'sofia', chatBack: 'notifs' })],
    [CalendarClock, 'Meeting accepted', 'Northwind Robotics · 13:30 at stand B-214', '09:41', null, () => go('plan')],
    [Megaphone, 'From the organiser', 'Doors are open. Coat check is by Registration.', '08:40', null, () => set({ aScreen: 'chat', chatWith: 'org', chatBack: 'notifs' })]];
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('home')}><${ChevronLeft} size=20 /></button><button class="link" onClick=${() => toast('All marked as read.')}>Mark all read</button></header>
    <header class="title"><h1>Notifications</h1></header>
    <h3 class="sec">New <span class="tag">2</span></h3>
    <div class="list glass">${notes.slice(0, 2).map(([I, t, d, at, who, fn]) => html`<button key=${t} class="lead" onClick=${fn}>
      ${who ? html`<${Avatar} name=${who} />` : html`<span class="row-ico"><${I} size=18 /></span>`}
      <span class="lead-txt"><strong>${t}<i class="unread"></i></strong><small>${d}</small></span><span class="pct">${at}</span></button>`)}</div>
    <h3 class="sec">Earlier</h3>
    <div class="list glass">${notes.slice(2).map(([I, t, d, at, who, fn]) => html`<button key=${t} class="lead" onClick=${fn}>
      <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${t}</strong><small>${d}</small></span><span class="pct">${at}</span></button>`)}
      <button class="lead" onClick=${() => go('inbox')}><span class="row-ico"><${MessageCircle} size=18 /></span><span class="lead-txt"><strong>Messages</strong><small>1 unread</small></span><${ChevronRight} size=18 /></button></div>
  </div>`;
}

// The photo: everything about me and how the app treats me. A sketch of the rows an attendee would expect.
function Profile({ s }) {
  const [on, setOn] = useState({ share: true, find: true, remind: true, msg: true, org: false });
  const flip = (k) => setOn({ ...on, [k]: !on[k] });
  const Row = ({ icon: I, k, title, sub }) => html`<button class=${`lead set-row ${on[k] ? 'is-on' : ''}`} aria-pressed=${on[k]} onClick=${() => flip(k)}>
    <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${title}</strong><small>${sub}</small></span><${Sw} on=${on[k]} /></button>`;
  const Link = ({ icon: I, title, sub, onClick }) => html`<button class="lead" onClick=${onClick}>
    <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${title}</strong><small>${sub}</small></span><${ChevronRight} size=18 /></button>`;
  const soon = () => toast('Not wired in this concept.', 'warn');
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('home')}><${ChevronLeft} size=20 /></button><span class="tag test"><${FlaskConical} size=11 />Concept · not final scope</span></header>
    <div class="who">
      <button class="who-photo" aria-label="Change photo" onClick=${() => { set({ photo: ((s.photo || 0) + 1) % PHOTOS.length }); toast('Photo updated. It shows on your badge too.'); }}><${Me} s=${s} size=104 /><i><${Camera} size=15 /></i></button>
      <h1>${ME.name}</h1><span>${ME.role} · ${ME.company}</span>
      <${Socials} links=${ME.socials} onOpen=${() => set({ sheet: 'socials' })} />
    </div>
    <div class="list glass">
      <${Link} icon=${IdCard} title="My badge" sub=${`Attendee · ${ME.code} · works offline`} onClick=${() => go('badge')} />
      <${Link} icon=${Bookmark} title="Portfolio" sub="Connections, collected items, requests, bookmarks" onClick=${() => go('portfolio')} />
    </div>
    <h3 class="sec">Profile</h3>
    <div class="list glass">
      <${Link} icon=${UserRound} title="Name and role" sub=${`${ME.name} · ${ME.role}`} onClick=${() => set({ sheet: 'name' })} />
      <${Link} icon=${Sparkles} title="Interests" sub=${s.interests.join(', ') || 'None chosen'} onClick=${() => go('interests')} />
      <${Link} icon=${Share} title="Socials" sub=${['linkedin', 'x', 'instagram'].filter((k) => ME.socials[k]).map((k) => ({ linkedin: 'LinkedIn', x: 'X', instagram: 'Instagram' }[k])).join(', ') || 'None added'} onClick=${() => set({ sheet: 'socials' })} />
      <${Link} icon=${Languages} title="Language" sub=${s.lang || 'English'} onClick=${() => set({ sheet: 'lang' })} />
    </div>
    <h3 class="sec">Privacy</h3>
    <div class="list glass">
      ${Row({ icon: ScanLine, k: 'share', title: "Share details when scanned", sub: "Exhibitors who scan your badge get your role, company and email" })}
      ${Row({ icon: Users, k: 'find', title: "Appear in People to meet", sub: "Other attendees can find and message you" })}
    </div>
    <h3 class="sec">Notification settings</h3>
    <div class="list glass">
      ${Row({ icon: CalendarClock, k: 'remind', title: "Session reminders", sub: "15 minutes before anything you booked" })}
      ${Row({ icon: MessageCircle, k: 'msg', title: "Messages and mentions", sub: "From people you’ve connected with" })}
      ${Row({ icon: Megaphone, k: 'org', title: "Organiser announcements", sub: "Doors, schedule changes, promotions" })}
    </div>
    <button class="btn-ghost signout" onClick=${() => set({ sheet: 'out' })}><${LogOut} size=17 />Sign out</button>
  </div>`;
}

const Tour = ({ s }) => html`<${Viewer3D} key=${`${s.theme}-${s.tint}`} start=${s.tourStart || 'entry'} onClose=${() => go('floor')} />`;

// An attendee scans too: a person's badge to connect, a stand's code to collect what it offers.
function AScan({ s }) {
  return html`<${Camera2} onClose=${() => set({ aScreen: s.aBack || 'home', aBack: null })} />`;
}
// The full menu behind the short one.
function Menu({ s }) {
  const Row = ({ icon: I, title, sub, to }) => html`<button class="lead" onClick=${() => (to ? go(to) : toast('Not wired in this concept.', 'warn'))}>
    <span class="row-ico"><${I} size=18 /></span><span class="lead-txt"><strong>${title}</strong><small>${sub}</small></span><${ChevronRight} size=18 /></button>`;
  return html`<div class="screen scroll">
    <header class="title"><h1>More</h1></header>
    <h3 class="sec">Find your way</h3>
    <div class="list glass"><${Row} icon=${Map} title="Floor plan" sub="Areas, routes and the 3D view" to="floor" /><${Row} icon=${Sparkles} title="For you" sub="Sessions and people matched to you" to="recs" /><${Row} icon=${Store} title="Exhibitors and products" sub="Promoted, recommended, then the rest" /></div>
    <h3 class="sec">Your things</h3>
    <div class="list glass"><${Row} icon=${MessageCircle} title="Messages" sub="Chats, connection and meeting requests" to="inbox" /><${Row} icon=${Users} title="Portfolio" sub="Connections, collected items, requests, bookmarks" to="portfolio" /><${Row} icon=${UserRound} title="Profile and settings" sub=${ME.name} to="profile" /></div>
  </div>`;
}

const OptSheet = (p) => html`<${FormSheet} ...${p} optional />`;
function ASheets({ s }) {
  const close = () => set({ sheet: null });
  if (s.sheet === 'name') return html`<${FormSheet} title="Name and role" sub="Shown on your badge and to people you meet."
    fields=${[{ k: 'name', label: 'Name', value: ME.name }, { k: 'role', label: 'Role', value: ME.role }, { k: 'company', label: 'Company', value: ME.company }]}
    onSave=${(v) => { Object.assign(ME, { name: v.name.trim(), role: v.role.trim(), company: v.company.trim() }); close(); toast('Saved. Your badge shows the new details.'); }} onClose=${close} />`;
  if (s.sheet === 'socials') return html`<${OptSheet} title="Socials" sub="Shown as icons on your profile and to people you connect with. Leave one empty to hide it."
    fields=${[{ k: 'linkedin', label: 'LinkedIn', value: ME.socials.linkedin }, { k: 'x', label: 'X', value: ME.socials.x }, { k: 'instagram', label: 'Instagram', value: ME.socials.instagram }]}
    onSave=${(v) => { ME.socials = { linkedin: v.linkedin.trim(), x: v.x.trim(), instagram: v.instagram.trim() }; close(); toast('Socials saved.'); }} onClose=${close} />`;
  if (s.sheet === 'lang') return html`<${PickSheet} title="Language" sub="The organiser decides which languages an event offers." options=${LANGS} value=${s.lang || 'English'}
    onPick=${(lang) => { set({ lang, sheet: null }); toast(lang === 'English' ? 'Language set to English.' : `Language set to ${lang}. This concept stays in English.`, lang === 'English' ? undefined : 'warn'); }} onClose=${close} />`;
  if (s.sheet === 'out') return html`<${ConfirmSheet} title="Sign out?" text="Your badge, schedule and connections stay with your account. You’ll need your email link to come back in." cta="Sign out"
    onYes=${() => { close(); toast('Signed out. The demo keeps you in so you can carry on.', 'warn'); }} onClose=${close} />`;
  return null;
}

export function AttendeeFlow({ s }) {
  const first = s.flow === 'arrive' && ['signin', 'welcome', 'interests'].includes(s.aScreen);
  const scr = s.flow === 'brand' && s.device === 'desktop' ? Dashboard
    : { signin: SignIn, welcome: Welcome, interests: Interests, home: Dashboard, plan: Plan, recs: Recs, badge: Badge, inbox: Inbox, chat: Chat, portfolio: Portfolio, notifs: Notifs, floor: Floor, profile: Profile, settings: Profile, tour: Tour, ascan: AScan, menu: Menu }[s.aScreen];
  const desktop = s.flow === 'brand' && s.device === 'desktop';
  return html`
    <${scr} s=${s} />
    ${first || desktop || ['tour', 'ascan', 'chat', 'interests'].includes(s.aScreen) ? null : html`<${TabBar} items=${NAVS[s.aNav] || TABS} active=${s.aNav === 'scan' && ['floor', 'recs', 'inbox', 'profile', 'settings', 'notifs', 'portfolio'].includes(s.aScreen) ? 'menu' : s.aScreen} onGo=${go} icons=${s.navIcons} />`}
    ${s.route && !desktop ? html`<${Route} />` : null}
    ${desktop ? null : html`<${ASheets} s=${s} />`}
  `;
}
