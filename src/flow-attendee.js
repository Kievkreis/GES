import {
  House, CalendarCheck, Compass, IdCard, MessageCircle, Map, ChevronRight, ChevronLeft, MapPin, Footprints,
  Sparkles, Megaphone, Info, Plus, Check, X, TriangleAlert, Mail, ArrowRight, EyeOff, Search, Bell, Users, Store, Lock,
} from 'lucide-preact';
import { html, TabBar, Avatar, BadgeCard, EventMark, WaveIn } from './ui.js';
import { THEMES } from './themes.js';
import { set, toast } from './store.js';

const ME = { name: 'Daniel Weber', role: 'Supply Chain Manager', company: 'Kessler Logistik', code: 'MTS-22904' };
const key = (s) => (s.flow === 'arrive' ? 'meridian' : s.theme);
const go = (aScreen) => set({ aScreen });

const TABS = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'plan', label: 'My plan', icon: CalendarCheck },
  { id: 'badge', label: 'Badge', icon: IdCard, primary: true },
  { id: 'recs', label: 'For you', icon: Compass },
  { id: 'inbox', label: 'Messages', icon: MessageCircle },
];

const SESSIONS = [
  { id: 's1', time: '11:00', end: '11:45', title: 'Factories that fix themselves', long: 'Factories that fix themselves: predictive maintenance across multi-site operations in regulated industries', where: 'Hall 1 · Main stage', who: 'Ingrid Sørensen, Volta Works', why: 'Warehouse robotics', match: 91 },
  { id: 's2', time: '11:30', end: '12:15', title: 'Telemetry without the noise', long: 'Telemetry without the noise: what fleet data is actually worth keeping', where: 'Room 4B', who: 'Rahul Menon, Kestrel Fleet', why: 'Fleet telemetry', match: 84 },
  { id: 's3', time: '14:00', end: '14:40', title: 'Cold chain, warm margins', long: 'Cold chain, warm margins: running temperature-controlled logistics profitably', where: 'Room 2A', who: 'Marta Kowalczyk, Brava Foods', why: 'Similar attendees saved this', match: 76 },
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
    <p class="lede">Fiera Milano, Hall 1 to 4</p>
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
    <p class="lede">Show it at the Hall 1 entrance. Doors are open.</p>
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
      <div class="w-actions"><button class="btn" onClick=${() => { set({ planAdded: ['s1'], emptyPlan: false }); toast('Added to your plan.'); }}><${Plus} size=18 />Add to my plan</button>
      <button class="btn-ghost" onClick=${() => go('recs')}>See more for you</button></div>
    </section>`;
  }
  return html`<section class="w w-next">
    <h2>${s.longText ? x.long : x.title}</h2>
    <p class="meta"><b class="soon">Starts in 25 min</b><span class="live"><${Check} size=11 stroke-width=3 />Booked</span></p>
    <p class="meta"><${MapPin} size=14 />${x.where}<i></i><${Footprints} size=14 />6 min walk</p>
    <div class="w-actions">
      <button class="btn" onClick=${() => set({ route: true })}><${Map} size=18 />Take me there</button>
      <button class="btn-quiet" onClick=${() => go('plan')}>My plan</button>
    </div>
  </section>`;
}

function Quick() {
  const items = [[IdCard, 'Badge', () => go('badge')], [CalendarCheck, 'My plan', () => go('plan')], [Map, 'Floor plan', null], [MessageCircle, 'Messages', () => go('inbox')]];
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
    <small>Stand B-214 · Hall 3</small>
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
    const nav = [[House, 'Home'], [CalendarCheck, 'My plan'], [Compass, 'For you'], [Store, 'Exhibitors'], [Users, 'People'], [MessageCircle, 'Messages'], [Map, 'Floor plan'], [IdCard, 'Badge']];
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
  return html`<div class="screen scroll">
    <header class="top">
      <${EventMark} theme=${key(s)} />
      <div class="top-txt"><small>Tuesday 9 March · Day 1</small><strong>${name}</strong></div>
      <${Avatar} name=${ME.name} size=34 />
    </header>
    <div class="stack">${widgets}</div>
  </div>`;
}

// ---- my event plan ---------------------------------------------------------

function Plan({ s }) {
  const booked = s.emptyPlan ? [] : [SESSIONS[0]];
  const added = SESSIONS.filter((x) => s.planAdded.includes(x.id) && !booked.includes(x));
  const confirmed = [...booked, ...added];
  const draft = SESSIONS.filter((x) => !confirmed.includes(x) && !s.dismissed.includes(x.id));
  const add = (x) => { set({ planAdded: [...s.planAdded, x.id] }); toast(`${x.title} is now in your plan.`); };
  return html`<div class="screen scroll">
    <header class="title"><h1>My plan</h1><span class="count">Tue 9 Mar</span></header>
    <h3 class="sec">Booked</h3>
    ${confirmed.length ? html`<div class="list glass">
      ${confirmed.map((x) => html`<div key=${x.id} class="sess is-booked"><time>${x.time}<small>${x.end}</small></time><span><strong>${x.title}</strong><small>${x.where}</small></span><${Check} size=16 stroke-width=2.8 class="ok" /></div>`)}
      ${s.emptyPlan ? null : html`<div class="sess is-booked"><time>13:30<small>14:00</small></time><span><strong>Meeting · Northwind Robotics</strong><small>Stand B-214 · accepted by Sofia Lindgren</small></span><${Check} size=16 stroke-width=2.8 class="ok" /></div>`}
    </div>` : html`<div class="empty"><strong>Nothing booked yet</strong><span>Pick one session below. You can change your mind right up to the start.</span></div>`}

    <h3 class="sec">Suggested <span class="tag is-soft">Draft, not booked</span></h3>
    <div class="list glass">
      ${draft.map((x) => {
        const clash = x.id === 's2' && confirmed.some((c) => c.id === 's1');
        return html`<div key=${x.id} class="sess is-draft">
          <time>${x.time}<small>${x.end}</small></time>
          <span><strong>${x.title}</strong><small>${x.where}</small>
            ${clash ? html`<em class="clash"><${TriangleAlert} size=12 />Overlaps your 11:00 by 15 min</em>` : null}</span>
          <button class="round add" aria-label=${`Add ${x.title} to plan`} onClick=${() => add(x)}><${Plus} size=18 /></button>
        </div>`;
      })}
      ${draft.length ? null : html`<div class="empty in"><span>No more suggestions for today.</span></div>`}
    </div>
    <p class="foot">Suggestions never hold a seat for you. Only “Booked” items are confirmed.</p>
  </div>`;
}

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
      <div class="rec-top"><strong>${x.title}</strong><span class="pct">${x.match}% match</span></div>
      <small>${x.kind} · ${x.sub}</small>
      <p class="why"><${Sparkles} size=13 /><span>${x.why.startsWith('Similar') ? x.why : html`You picked <b>${x.why}</b> at registration`}</span></p>
      <div class="rec-act">
        <button class="btn-quiet" onClick=${() => toast(x.kind === 'Session' ? 'Added to your plan as a draft.' : 'Connection request sent.')}>${x.kind === 'Session' ? 'Add to plan' : 'Connect'}</button>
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
function Route() {
  return html`<div class="sheet glass-strong mapsheet" role="dialog" aria-label="Route to Hall 1">
    <span class="grab"></span>
    <div class="sheet-head"><div class="sheet-title"><h2>Hall 1 · Main stage</h2><p>6 min walk from the Hall 3 entrance. Starts in 25 min.</p></div>
      <button class="round" aria-label="Close" onClick=${() => set({ route: false })}><${X} size=18 /></button></div>
    <svg class="plan" viewBox="0 0 340 190" role="img" aria-label="Floor plan with the route from Hall 3 to Hall 1">
      <g class="halls"><rect x="8" y="12" width="120" height="76" rx="10" class="is-dest" /><rect x="140" y="12" width="88" height="76" rx="10" /><rect x="240" y="12" width="92" height="76" rx="10" /><rect x="8" y="112" width="150" height="66" rx="10" /><rect x="170" y="112" width="162" height="66" rx="10" /></g>
      <g class="labels"><text x="20" y="34">Hall 1</text><text x="152" y="34">Hall 2</text><text x="252" y="34">Hall 3</text><text x="20" y="134">Hall 4</text><text x="182" y="134">Registration</text></g>
      <path class="route" d="M286 70V100H68V62" /><circle class="here" cx="286" cy="70" r="6" /><g class="pin" transform="translate(68 50)"><path d="M0 12C-7 3-9-1-9-5a9 9 0 0 1 18 0c0 4-2 8-9 17z" /><circle r="3" cy="-5" /></g>
    </svg>
    <div class="sheet-cta"><button class="btn-ghost" onClick=${() => set({ route: false })}>Close</button><button class="btn" onClick=${() => { set({ route: false }); toast('Opens the full floor plan.'); }}><${Map} size=18 />Open floor plan</button></div>
  </div>`;
}

export function AttendeeFlow({ s }) {
  const first = s.flow === 'arrive' && ['signin', 'welcome', 'interests'].includes(s.aScreen);
  const scr = s.flow === 'brand' && s.device === 'desktop' ? Dashboard
    : { signin: SignIn, welcome: Welcome, interests: Interests, home: Dashboard, plan: Plan, recs: Recs, badge: Badge, inbox: Inbox }[s.aScreen];
  const desktop = s.flow === 'brand' && s.device === 'desktop';
  return html`
    <${scr} s=${s} />
    ${first || desktop ? null : html`<${TabBar} items=${TABS} active=${s.aScreen} onGo=${go} />`}
    ${s.route && !desktop ? html`<${Route} />` : null}
  `;
}
