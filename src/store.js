// Tiny global store. Every screen reads from one state object so the
// presenter controls (left rail) and the phone always agree.
import { useEffect, useState } from 'preact/hooks';

export const BADGES = {
  elena: { badgeId: 'MTS-48213', name: 'Elena Marchetti', role: 'Head of Automation', company: 'Fabbrica Nove', email: 'e.marchetti@fabbricanove.example', socials: { linkedin: 'elena-marchetti', x: '@emarchetti' }, interest: 'Warehouse robotics', kind: 'ok' },
  tomas: { badgeId: 'MTS-51877', name: 'Tomás Rivera', role: 'Operations Director', company: 'Cargo Límite', email: 't.rivera@cargolimite.example', socials: { linkedin: 'tomas-rivera' }, interest: 'Fleet telemetry', kind: 'ok' },
  damaged: { badgeId: null, name: 'Creased badge', kind: 'damaged' },
  foreign: { badgeId: 'NEW-00417', name: 'Badge from another event', kind: 'foreign' },
};

const seedLeads = () => [
  {
    id: 'l-tomas', badgeId: 'MTS-51877', name: 'Tomás Rivera', role: 'Operations Director', company: 'Cargo Límite',
    email: 't.rivera@cargolimite.example', socials: { linkedin: 'tomas-rivera' }, interest: 'Fleet telemetry',
    details: 'full', sync: 'synced', rating: 'warm', followUp: false, note: 'Asked about the pilot pricing.',
    interactions: [{ at: '09:48', by: 'You', what: 'Badge scan at stand B-214' }],
  },
  {
    id: 'l-priya', badgeId: 'MTS-40022', name: 'Priya Nair', role: 'Procurement Lead', company: 'Haldane Group',
    email: 'p.nair@haldane.example', socials: { linkedin: 'priya-nair', x: '@priyanair' }, interest: 'Service contracts',
    details: 'full', sync: 'synced', rating: 'hot', followUp: true, note: 'Wants a call next week. Budget approved.',
    interactions: [{ at: '09:12', by: 'You', what: 'Badge scan at stand B-214' }],
  },
];

const initial = () => ({
  authed: false,
  flow: 'leads',            // leads | brand | arrive
  // ---- flow 1: lead capture
  lScreen: 'home',          // home | scan | leads | lead | badge
  net: 'online',            // online | offline
  camera: 'granted',        // granted | denied
  aim: 'elena',             // which test badge is in front of the camera
  medium: 'lanyard',        // lanyard | phone (what the visitor holds up)
  failWrite: false,         // next scan cannot be written to the device
  failSync: false,          // next sync attempt fails
  colleague: false,         // Jonas scanned the same badge on his phone
  leads: seedLeads(),
  result: null,             // { kind: 'saved'|'repeat'|'notsaved'|'unreadable'|'foreign', leadId }
  openLead: null,
  syncing: false,
  booting: false,
  toast: null,
  clock: 10 * 60 + 24,
  // ---- flow 2: branding and layout
  theme: 'meridian',        // meridian | nordhavn | solara
  fix: 'configured',        // configured | flip | neutral  (how a failing action colour is resolved)
  aNav: 'raised',           // raised | equal | scan (attendee focus menu layout)
  navIcons: 'light',        // light | regular (Phosphor weight)
  shell: 'event',           // platform | client | event | web
  device: 'phone',          // phone | desktop
  matchOff: false,          // matchmaking widget not in this attendee's package
  reflow: true,             // close the gap left by an unavailable widget
  longText: false,
  drawer: null,
  step: -1, hue: null, armed: true, homeVar: 'glass',
  face: 'Geist', shape: 'rounded',
  tint: null,               // organiser tries a custom primary colour
  route: false,             // route preview sheet on the attendee home
  // ---- flow 3: first minutes onsite
  photo: 0,
  aScreen: 'signin',        // signin | welcome | interests | home | plan | recs | badge
  emptyPlan: false,
  interests: ['Warehouse robotics', 'Fleet telemetry'],
  dismissed: [],
  planAdded: [],
});

let state = initial();
const subs = new Set();

export const get = () => state;
export function set(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  subs.forEach((f) => f());
}
export function useStore() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    return () => subs.delete(f);
  }, []);
  return state;
}
export function resetFlow() {
  const keep = { authed: state.authed, flow: state.flow };
  state = { ...initial(), ...keep };
  subs.forEach((f) => f());
}

const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const now = () => hhmm(state.clock);
const tickClock = (s) => s.clock + 3;

let toastTimer;
export function toast(text, tone = 'ok') {
  clearTimeout(toastTimer);
  set({ toast: { text, tone } });
  toastTimer = setTimeout(() => set({ toast: null }), 3200);
}

// ---------- lead capture logic ------------------------------------------
// Three facts are tracked separately on purpose:
//   1. was the scan written to this phone        (result.kind)
//   2. do we have the person's contact details   (lead.details)
//   3. has the server confirmed it for the team  (lead.sync)

export function scan() {
  if (state.result) return;
  state = { ...state, armed: false };
  const s = state;
  const badge = BADGES[s.aim];
  if (badge.kind === 'damaged') return set({ result: { kind: 'unreadable' } });
  if (badge.kind === 'foreign') return set({ result: { kind: 'foreign' } });
  if (s.failWrite) return set({ result: { kind: 'notsaved' }, failWrite: false });

  const online = s.net === 'online';
  const existing = s.leads.find((l) => l.badgeId === badge.badgeId);
  const clock = tickClock(s);
  const at = hhmm(clock);

  if (existing) {
    const leads = s.leads.map((l) => l.id !== existing.id ? l : {
      ...l,
      sync: online ? 'syncing' : 'queued',
      interactions: [{ at, by: 'You', what: 'Badge scan at stand B-214' }, ...l.interactions],
    });
    set({ leads, clock, result: { kind: 'repeat', leadId: existing.id } });
    if (online) settle([existing.id]);
    return;
  }

  const lead = {
    id: `l-${badge.badgeId}`, badgeId: badge.badgeId,
    // Assumption: offline, the QR itself only yields the name and badge ID.
    name: badge.name,
    role: online ? badge.role : null, company: online ? badge.company : null,
    email: online ? badge.email : null, socials: online ? badge.socials : null, interest: online ? badge.interest : null,
    details: online ? 'full' : 'pending',
    sync: online ? 'syncing' : 'queued',
    rating: null, followUp: false, note: '',
    interactions: [{ at, by: 'You', what: 'Badge scan at stand B-214' }],
  };
  set({ leads: [lead, ...s.leads], clock, result: { kind: 'saved', leadId: lead.id } });
  if (online) settle([lead.id]);
}

function settle(ids, delay = 1100) {
  set({ syncing: true });
  setTimeout(() => {
    const s = state;
    if (s.net !== 'online') return set({ syncing: false });
    if (s.failSync) {
      set({
        syncing: false, failSync: false,
        leads: s.leads.map((l) => ids.includes(l.id) ? { ...l, sync: 'error' } : l),
      });
      return toast('Sync didn’t go through. Your leads are safe on this phone.', 'warn');
    }
    let merged = false;
    const leads = s.leads.map((l) => {
      if (!ids.includes(l.id)) return l;
      const full = Object.values(BADGES).find((b) => b.badgeId === l.badgeId) || {};
      const next = {
        ...l, sync: 'synced', details: 'full',
        role: l.role || full.role, company: l.company || full.company,
        email: l.email || full.email, socials: l.socials || full.socials, interest: l.interest || full.interest,
      };
      if (s.colleague && l.badgeId === BADGES.tomas.badgeId && !l.merged) {
        merged = true;
        next.merged = true;
        next.interactions = [...l.interactions, { at: '10:19', by: 'Jonas Lindqvist', what: 'Badge scan on another phone, offline' }];
      }
      return next;
    });
    set({ leads, syncing: false });
    toast(merged ? 'Synced. Jonas also met Tomás, so it’s kept as one connection.' : 'Synced with your team.');
  }, delay);
}

export function setNet(net) {
  set({ net });
  if (net === 'online') {
    const ids = state.leads.filter((l) => l.sync === 'queued' || l.sync === 'error').map((l) => l.id);
    if (ids.length) {
      set({ leads: state.leads.map((l) => ids.includes(l.id) ? { ...l, sync: 'syncing' } : l) });
      settle(ids, 1600);
    }
  } else {
    set({ syncing: false, leads: state.leads.map((l) => l.sync === 'syncing' ? { ...l, sync: 'queued' } : l) });
  }
}

export function retrySync() {
  if (state.net !== 'online') return toast('Still offline. We’ll sync as soon as you’re connected.', 'warn');
  const ids = state.leads.filter((l) => l.sync === 'error' || l.sync === 'queued').map((l) => l.id);
  set({ leads: state.leads.map((l) => ids.includes(l.id) ? { ...l, sync: 'syncing' } : l) });
  settle(ids);
}

export function patchLead(id, patch) {
  const online = state.net === 'online';
  set({
    leads: state.leads.map((l) => l.id !== id ? l : { ...l, ...patch, sync: online ? (l.sync === 'synced' ? 'synced' : l.sync) : 'queued' }),
  });
}

export function relaunch() {
  set({ booting: true, result: null });
  setTimeout(() => {
    set({ booting: false, lScreen: 'leads' });
    const waiting = state.leads.filter((l) => l.sync !== 'synced').length;
    toast(waiting ? `${state.leads.length} leads restored from this phone. ${waiting} still waiting to sync.` : `${state.leads.length} leads restored from this phone.`);
  }, 1400);
}

export const pending = (s) => s.leads.filter((l) => l.sync === 'queued' || l.sync === 'error').length;
