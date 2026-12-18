import { render } from 'preact';
import { useEffect } from 'preact/hooks';
import { RotateCcw, Wifi, WifiOff, Smartphone, Monitor, Power, Globe, X } from './icons.js';
import { html, StatusBar, Toast, EventMark, Avatar } from './ui.js';
import { useStore, set, setNet, relaunch, resetFlow, now, BADGES } from './store.js';
import { THEMES, themeVars, resolveAction } from './themes.js';
import { LeadsFlow } from './flow-leads.js';
import { AttendeeFlow } from './flow-attendee.js';
import { NOTES } from './notes.js';
import { Controls, BrandControls, nextMoment, STORY } from './controls.js';

const FLOWS = [
  { id: 'leads', n: '1', label: 'Lead capture onsite', who: 'Exhibitor staff at the stand' },
  { id: 'brand', n: '2', label: 'Branding and layout', who: 'Organiser sets it, attendee sees it' },
];

const pickFlow = (flow) => set({ flow, step: -1, aScreen: flow === 'brand' ? 'home' : 'signin', lScreen: flow === 'leads' ? 'home' : 'home', result: null, device: 'phone', toast: null, route: false, drawer: null });

// Who is holding the phone in this journey.
const ROLES = {
  leads: ['Maya Okafor', 'Exhibitor staff', 'Works the Northwind Robotics stand. Scans visitors, never needs the map.'],
  brand: ['Daniel Weber', 'Attendee', 'Walks the show. The organiser’s theme, set in the panel on the left, is what he sees.'],
};
function Shell({ s }) {
  const r = ROLES[s.flow]; if (!r) return null;
  return html`<div class="shell rolebar"><${Avatar} name=${r[0]} size=34 /><span><strong>${r[1]} · ${r[0]}</strong><small>${r[2]}</small></span></div>`;
}

function Device({ s }) {
  const theme = s.flow === 'brand' ? s.theme : 'meridian';
  const fix = s.flow === 'brand' ? s.fix : 'configured';
  const vars = { ...themeVars(theme, fix, s.flow === 'brand' ? s.tint : null), ...(s.flow === 'brand' ? { '--text': `'${s.face}', system-ui, sans-serif`, '--display': `'${s.face}', system-ui, sans-serif`, '--btn-r': { rounded: '16px', pill: '99px', square: '6px' }[s.shape] } : {}) };
  const scheme = THEMES[theme].scheme;
  const desktop = s.flow === 'brand' && s.device === 'desktop';
  const scanning = s.flow === 'leads' && s.lScreen === 'scan';
  const body = s.flow === 'leads' ? html`<${LeadsFlow} s=${s} />` : html`<${AttendeeFlow} s=${s} />`;
  if (desktop) {
    return html`<div class="browser" data-scheme=${scheme} style=${vars}>
      <div class="browser-bar"><i></i><i></i><i></i><span>${THEMES[theme].short.toLowerCase()}.visit.events</span></div>
      <div class="app">${body}<${Toast} toast=${s.toast} /></div>
    </div>`;
  }
  return html`<div class="phone">
    <div class=${`app ${scanning ? 'is-dark' : ''}`} data-scheme=${scanning ? 'dark' : scheme} style=${vars}>
      <div class="wash"></div>
      <${StatusBar} time=${s.flow === 'leads' ? now() : '10:35'} offline=${s.flow === 'leads' && s.net === 'offline'} />
      ${s.flow === 'brand' && s.shell === 'web' ? html`<div class="urlbar"><${Globe} size=12 />${THEMES[theme].short.toLowerCase()}.visit.events</div>` : null}
      ${body}
      <${Toast} toast=${s.toast} />
      <span class="homebar"></span>
    </div>
  </div>`;
}

function Notes({ s }) {
  const k = s.flow === 'leads' ? (s.result ? `result-${s.result.kind}` : s.lScreen) : s.flow === 'brand' ? (s.device === 'desktop' ? 'desktop' : s.aScreen) : s.aScreen;
  const n = NOTES[s.flow][k] || NOTES[s.flow].default;
  return html`<aside class=${`rail rail-r ${s.drawer === 'r' ? 'is-open' : ''}`}>
    <h2>${n.title}</h2>
    <p class="why-text">${n.why}</p>
    ${n.say && n.say.length ? html`<div class="pt pt-say" key=${`say-${k}`}><span>Points to make</span><ul>${n.say.map((t) => html`<li key=${t}>${t}</li>`)}</ul></div>` : null}
    ${n.show ? html`<div class="pt pt-show" key=${`show-${k}`}><span>Show next</span><p>${n.show}</p></div>` : null}
    ${n.brief ? html`<div class="pt pt-brief" key=${`brief-${k}`}><span>From the brief</span><p>${n.brief}</p></div>` : null}
    ${n.ask ? html`<div class="ask" key=${`ask-${k}`}><span>Open question for GES</span><p>${n.ask}</p></div>` : null}
  </aside>`;
}

function App() {
  const s = useStore();
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === '1') pickFlow('leads');
      if (e.key === '2') pickFlow('brand');
      if (e.key === 'r') resetFlow();
      if (e.key === 'ArrowRight') nextMoment();
      if (e.key === 'o' && s.flow === 'leads') setNet(s.net === 'online' ? 'offline' : 'online');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  useEffect(() => {
    const fit = () => {
      const r = document.documentElement, c = document.querySelector('.center');
      if (!c) return;
      if (window.innerWidth <= 820) {
        const k = window.innerWidth / 390;
        r.style.setProperty('--k', k.toFixed(4));
        r.style.setProperty('--ah', `${(window.innerHeight / k).toFixed(1)}px`);
        r.style.setProperty('--kd', (window.innerWidth / 1080).toFixed(4));
        return;
      }
      r.style.removeProperty('--ah');
      const top = 70;
      r.style.setProperty('--k', Math.min(1, (c.clientHeight - top) / 864, c.clientWidth / 410).toFixed(3));
      r.style.setProperty('--kd', Math.min(1, (c.clientHeight - top) / 690, c.clientWidth / 1080).toFixed(3));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [s.flow]);
  return html`<div class="stage">
    <aside class=${`rail rail-l is-studio ${s.drawer === 'l' ? 'is-open' : ''}`}>
      <div class="brandline"><${EventMark} theme="meridian" glyph="engage" size=34 /><div><strong>Visit Engage</strong><small>Working concept · assumptions to validate</small></div></div>
      <nav class="flows" aria-label="Journeys">
        ${FLOWS.map((f) => html`<button key=${f.id} class=${s.flow === f.id ? 'is-on' : ''} aria-current=${s.flow === f.id ? 'true' : null} onClick=${() => pickFlow(f.id)}>
          <kbd>${f.n}</kbd><span><strong>${f.label}</strong><small>${f.who}</small></span></button>`)}
      </nav>
      <div class=${`controls ${s.flow === 'brand' ? '' : 'is-card'}`}><${Controls} s=${s} /></div>
      ${s.flow === 'brand' ? html`<div class="rail-opt"><span>Attendee navigation</span><div class="ctl-seg" role="group" aria-label="Attendee navigation">
        ${[['raised', 'Badge raised'], ['equal', 'All equal'], ['scan', 'Scan + More']].map(([id, x]) => html`<button key=${id} class=${s.aNav === id ? 'is-on' : ''} aria-pressed=${s.aNav === id} onClick=${() => set({ aNav: id, aScreen: ['ascan', 'menu'].includes(s.aScreen) && id !== 'scan' ? 'home' : s.aScreen })}>${x}</button>`)}</div></div>` : null}
      <div class="rail-opt"><span>Icon weight</span><div class="ctl-seg" role="group" aria-label="Icon set">
        ${[['light', 'Light'], ['regular', 'Regular']].map(([id, x]) => html`<button key=${id} class=${s.navIcons === id ? 'is-on' : ''} aria-pressed=${s.navIcons === id} onClick=${() => set({ navIcons: id })}>${x}</button>`)}</div></div>
      <button class="reset" onClick=${resetFlow}><${RotateCcw} size=14 />Reset this journey<kbd>R</kbd></button>
    </aside>
    <div class="mbar" role="toolbar" aria-label="Presenter">
      <button class=${s.drawer === 'l' ? 'is-on' : ''} onClick=${() => set({ drawer: s.drawer === 'l' ? null : 'l' })}>Journey</button>
      <button class=${s.drawer === 'r' ? 'is-on' : ''} onClick=${() => set({ drawer: s.drawer === 'r' ? null : 'r' })}>Notes</button>
      ${s.flow === 'brand' ? null : html`<button class="mbar-next" onClick=${() => { set({ drawer: null }); nextMoment(); }}>Next ›</button>`}
    </div>
    ${s.flow === 'brand' && s.drawer !== 'studio' && !s.route && s.aScreen !== 'tour' && s.aScreen !== 'ascan' ? html`<button class="fab-studio" aria-label="Change theme and layout" onClick=${() => set({ drawer: 'studio' })}><i></i><span>Theme</span></button>` : null}
    <aside class=${`rail studio-sheet ${s.flow === 'brand' && s.drawer === 'studio' ? 'is-open' : ''}`} aria-label="Theme and layout">
      <header class="studio-head"><strong>Make it theirs</strong><button class="round" aria-label="Close" onClick=${() => set({ drawer: null })}><${X} size=16 /></button></header>
      ${s.flow === 'brand' ? html`<${BrandControls} s=${s} compact />` : null}
    </aside>
    ${s.drawer ? html`<button class=${`scrim ${s.drawer === 'studio' ? 'is-clear' : ''}`} aria-label="Close panel" onClick=${() => set({ drawer: null })}></button>` : null}
    <main class="center">
      <${Shell} s=${s} />
      <${Device} s=${s} />
    </main>
    <${Notes} s=${s} />
  </div>`;
}

render(html`<${App} />`, document.getElementById('root'));
