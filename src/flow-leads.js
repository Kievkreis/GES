import { useState } from 'preact/hooks';
import {
  House, Users, ScanLine, IdCard, X, Zap, ChevronRight, ChevronLeft, Flag, Flame, ThermometerSun, Snowflake,
  CameraOff, RotateCw, CloudOff, Smartphone, Check, CircleAlert, StickyNote, Mic, Camera, Lock, Clock,
} from 'lucide-preact';
import { html, TabBar, SyncChip, Avatar, BadgeCard, Qr, EventMark } from './ui.js';
import { BADGES, set, scan, patchLead, retrySync, pending, now } from './store.js';

const TABS = (s) => [
  { id: 'home', label: 'Home', icon: House },
  { id: 'leads', label: 'Leads', icon: Users, dot: pending(s) || null },
  { id: 'scan', label: 'Scan', icon: ScanLine, primary: true },
  { id: 'badge', label: 'Badge', icon: IdCard },
];
const go = (lScreen) => set({ lScreen, result: null, openLead: null });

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
      <${EventMark} theme="meridian" />
      <div class="top-txt"><small>Stand B-214 · Hall 3</small><strong>Northwind Robotics</strong></div>
      <${Avatar} name="Maya Okafor" size=34 />
    </header>

    <button class="hero glass" onClick=${() => go('scan')}>
      <span class="hero-ico"><${ScanLine} size=26 stroke-width=2.2 /></span>
      <span class="hero-txt"><strong>Scan a badge</strong><small>${s.net === 'offline' ? 'Works offline. Saved on this phone first.' : 'Ready. Camera opens straight away.'}</small></span>
      <${ChevronRight} size=20 />
    </button>

    <div class="stats">
      <button class="stat glass" onClick=${() => go('leads')}><b>${s.leads.length}</b><span>Leads today</span></button>
      <button class="stat glass" onClick=${() => go('leads')}><b>${follow.length}</b><span>To follow up</span></button>
      <button class=${`stat glass ${n ? 'is-wait' : ''}`} onClick=${() => go('leads')}><b>${n}</b><span>${n ? 'Waiting to sync' : 'All synced'}</span></button>
    </div>

    <h3 class="sec">Latest</h3>
    <div class="list glass">
      ${s.leads.slice(0, 3).map((l) => html`<${LeadRow} key=${l.id} l=${l} />`)}
    </div>

    <h3 class="sec">Next for you</h3>
    <div class="row glass">
      <span class="row-ico"><${Clock} size=18 /></span>
      <span class="row-txt"><strong>Meeting with Haldane Group</strong><small>11:30 · Stand B-214 · confirmed</small></span>
    </div>
  </div>`;
}

function LeadRow({ l }) {
  return html`<button class="lead" onClick=${() => set({ lScreen: 'lead', openLead: l.id })}>
    <${Avatar} name=${l.name} />
    <span class="lead-txt">
      <strong>${l.name}${l.followUp ? html`<${Flag} size=12 class="flag" />` : null}</strong>
      <small>${l.details === 'pending' ? 'Contact details arrive after sync' : `${l.role} · ${l.company}`}</small>
    </span>
    <${SyncChip} sync=${l.sync} />
  </button>`;
}

function Leads({ s }) {
  const [f, setF] = useState('all');
  const list = s.leads.filter((l) => f === 'all' || (f === 'follow' ? l.followUp : l.sync !== 'synced'));
  const n = pending(s);
  return html`<div class="screen scroll">
    <header class="title"><h1>Leads</h1><span class="count">${s.leads.length}</span></header>
    <div class="seg">
      ${[['all', 'All'], ['follow', 'Follow up'], ['wait', `Not synced${n ? ` · ${n}` : ''}`]].map(([id, label]) => html`
        <button key=${id} class=${f === id ? 'is-on' : ''} onClick=${() => setF(id)}>${label}</button>`)}
    </div>
    ${list.length ? html`<div class="list glass">${list.map((l) => html`<${LeadRow} key=${l.id} l=${l} />`)}</div>`
      : html`<div class="empty">
          <strong>${f === 'wait' ? 'Everything is synced' : 'No follow-ups flagged yet'}</strong>
          <span>${f === 'wait' ? 'Your team can see every lead you’ve captured.' : 'Flag a lead right after scanning and it shows up here.'}</span>
        </div>`}
    <p class="foot"><${Lock} size=12 />Exports are handled by your exhibitor admin.</p>
  </div>`;
}

function Fields({ l }) {
  const rows = [['Role', l.role], ['Company', l.company], ['Email', l.email], ['Interested in', l.interest]];
  return html`<dl class="fields">
    ${rows.map(([k, v]) => html`<div key=${k}><dt>${k}</dt>${v ? html`<dd>${v}</dd>` : html`<dd class="pending"><i></i>after sync</dd>`}</div>`)}
  </dl>`;
}

function Enrich({ l, compact }) {
  return html`<div class="enrich">
    <div class="rate" role="group" aria-label="Lead rating">
      ${RATING.map((r) => html`<button key=${r.id} class=${`rate-${r.id} ${l.rating === r.id ? 'is-on' : ''}`} aria-pressed=${l.rating === r.id}
        onClick=${() => patchLead(l.id, { rating: l.rating === r.id ? null : r.id })}><${r.icon} size=15 />${r.label}</button>`)}
    </div>
    <button class=${`toggle ${l.followUp ? 'is-on' : ''}`} aria-pressed=${l.followUp} onClick=${() => patchLead(l.id, { followUp: !l.followUp })}>
      <${Flag} size=16 /><span>Follow up<small>${l.followUp ? 'You own the next step' : 'Flag it so it isn’t lost in the list'}</small></span><i class="sw"></i>
    </button>
    <label class="note">
      <${StickyNote} size=16 />
      <input value=${l.note} placeholder="Quick note while you remember" onInput=${(e) => patchLead(l.id, { note: e.target.value })} />
      ${compact ? null : html`<span class="note-more"><${Mic} size=16 /><${Camera} size=16 /></span>`}
    </label>
  </div>`;
}

function Lead({ s }) {
  const l = s.leads.find((x) => x.id === s.openLead);
  if (!l) return null;
  return html`<div class="screen scroll">
    <header class="nav"><button class="round glass" aria-label="Back" onClick=${() => go('leads')}><${ChevronLeft} size=20 /></button><${SyncChip} sync=${l.sync} /></header>
    <div class="who">
      <${Avatar} name=${l.name} size=64 />
      <h1>${l.name}</h1>
      <span class="mono">${l.badgeId}</span>
    </div>
    ${l.details === 'pending' ? html`<div class="callout"><${Smartphone} size=16 /><span><strong>Saved on this phone.</strong> The badge only carries a name and ID. Role, company and email fill in once you’re back online.</span></div>` : null}
    ${l.sync === 'error' ? html`<button class="callout is-warn" onClick=${retrySync}><${CircleAlert} size=16 /><span><strong>Not synced yet.</strong> Nothing is lost. Tap to try again.</span></button>` : null}
    <div class="card glass"><${Fields} l=${l} /></div>
    <div class="card glass"><${Enrich} l=${l} /></div>
    <h3 class="sec">Interactions <span class="count">${l.interactions.length}</span></h3>
    <ol class="timeline glass">
      ${l.interactions.map((i, k) => html`<li key=${k}><time>${i.at}</time><span><strong>${i.by}</strong>${i.what}</span></li>`)}
    </ol>
    ${l.merged ? html`<p class="foot">Two people scanned Elena. Both notes are kept under one connection.</p>` : null}
  </div>`;
}

// ---- scanner -------------------------------------------------------------

function AimedBadge({ aim }) {
  const b = BADGES[aim];
  return html`<div class=${`aimed aimed-${b.kind}`}>
    <div class="aimed-head"><i></i><span>${b.kind === 'foreign' ? 'NEXA WORLD EXPO' : 'MERIDIAN TECH SUMMIT'}</span></div>
    <div class="aimed-qr"><${Qr} text=${`visit:${b.badgeId || 'damaged'}`} size=96 /></div>
    <strong>${b.kind === 'ok' ? b.name : b.kind === 'foreign' ? 'Visitor' : 'Elena M…'}</strong>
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
  return html`<div class="sheet glass-strong" role="dialog" aria-label="Scan result">
    <span class="grab"></span>
    <div class="sheet-head">
      <div class=${`state ${l.sync === 'synced' ? 'state-ok' : 'state-local'}`}>${l.sync === 'synced' ? html`<${Check} size=18 stroke-width=3 />` : html`<${Smartphone} size=17 stroke-width=2.4 />`}</div>
      <div class="sheet-title">
        <h2>${repeat ? 'You’ve met before' : l.sync === 'synced' ? 'Saved and synced' : 'Saved on this phone'}</h2>
        <p>${repeat ? `New interaction added to ${l.name.split(' ')[0]}’s connection.`
          : l.sync === 'synced' ? 'Your team can see this lead now.'
          : l.sync === 'syncing' ? 'Sending to your team…'
          : 'Safe to move on. It syncs when you’re back online.'}</p>
      </div>
      <button class="round" aria-label="Close" onClick=${close}><${X} size=18 /></button>
    </div>

    <div class="person">
      <${Avatar} name=${l.name} size=44 />
      <span><strong>${l.name}</strong><small>${l.details === 'pending' ? html`<span class="mono">${l.badgeId}</span> · details after sync` : `${l.role} · ${l.company}`}</small></span>
      <${SyncChip} sync=${l.sync} />
    </div>

    <${Enrich} l=${l} compact />

    <div class="sheet-cta">
      <button class="btn-ghost" onClick=${() => set({ result: null, lScreen: 'lead', openLead: l.id })}>View connection</button>
      <button class="btn" onClick=${close}><${ScanLine} size=18 />Scan next</button>
    </div>
  </div>`;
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
  return html`<div class="screen scanner">
    <div class="feed"><div class="feed-blur"></div></div>
    <header class="scan-top">
      <button class="round dark" aria-label="Close scanner" onClick=${() => go('home')}><${X} size=20 /></button>
      <span>${s.net === 'offline' ? html`<${CloudOff} size=14 />Offline · saving to phone` : 'Scan a badge'}</span>
      <button class="round dark" aria-label="Torch"><${Zap} size=18 /></button>
    </header>

    <button class=${`finder ${s.result ? 'is-locked' : ''}`} onClick=${() => !s.result && scan()} aria-label="Scan the badge in view">
      <${AimedBadge} aim=${s.aim} />
      <i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
      ${s.result ? null : html`<span class="sweep"></span>`}
    </button>
    <p class="scan-hint">${s.result ? ' ' : 'Hold the badge inside the frame'}</p>

    <div class="scan-foot">
      <span class="scan-count"><b>${s.leads.length}</b> today${pending(s) ? html` · <em>${pending(s)} on this phone</em>` : null}</span>
      <button class="pill dark" onClick=${() => go('leads')}>Leads<${ChevronRight} size=15 /></button>
    </div>
    ${s.result ? html`<${ResultSheet} s=${s} />` : null}
  </div>`;
}

function Badge() {
  return html`<div class="screen scroll mid">
    <header class="title"><h1>Your badge</h1></header>
    <${BadgeCard} theme="meridian" person="Maya Okafor" role="Solutions Engineer" company="Northwind Robotics" code="MTS-70391" kind="Exhibitor staff" />
  </div>`;
}

export function LeadsFlow({ s }) {
  const scr = { home: Home, scan: Scan, leads: Leads, lead: Lead, badge: Badge }[s.lScreen];
  const bare = s.lScreen === 'scan';
  return html`
    ${bare ? null : html`<${NetStrip} s=${s} />`}
    <${scr} s=${s} />
    ${bare ? null : html`<${TabBar} items=${TABS(s)} active=${s.lScreen === 'lead' ? 'leads' : s.lScreen} onGo=${go} />`}
    ${s.booting ? html`<div class="boot"><${EventMark} theme="meridian" size=56 /><span>Visit Engage</span></div>` : null}
  `;
}

export const leadsTime = now;
