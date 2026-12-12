import { render } from 'preact';
import { useEffect } from 'preact/hooks';
import { RotateCcw, Wifi, WifiOff, Smartphone, Monitor, Power, Globe } from 'lucide-preact';
import { html, StatusBar, Toast, EventMark } from './ui.js';
import { useStore, set, setNet, relaunch, resetFlow, now, BADGES } from './store.js';
import { THEMES, themeVars, resolveAction } from './themes.js';
import { LeadsFlow } from './flow-leads.js';
import { AttendeeFlow } from './flow-attendee.js';
import { NOTES } from './notes.js';

const FLOWS = [
  { id: 'leads', n: '1', label: 'Lead capture onsite', who: 'Exhibitor staff' },
  { id: 'brand', n: '2', label: 'Branding and layout', who: 'Organiser rules, attendee view' },
  { id: 'arrive', n: '3', label: 'First minutes onsite', who: 'Attendee · reserve' },
];

const pickFlow = (flow) => set({ flow, aScreen: flow === 'brand' ? 'home' : 'signin', lScreen: 'home', result: null, device: 'phone', toast: null, route: false });

function Seg({ value, options, onPick, label }) {
  return html`<div class="ctl">
    ${label ? html`<span class="ctl-label">${label}</span>` : null}
    <div class="ctl-seg" role="group" aria-label=${label}>
      ${options.map(([id, text, Icon]) => html`<button key=${id} class=${value === id ? 'is-on' : ''} aria-pressed=${value === id} onClick=${() => onPick(id)}>${Icon ? html`<${Icon} size=14 />` : null}${text}</button>`)}
    </div>
  </div>`;
}
function Check({ on, onFlip, children, hint }) {
  return html`<button class=${`ctl-check ${on ? 'is-on' : ''}`} aria-pressed=${on} onClick=${onFlip}><i class="sw"></i><span>${children}${hint ? html`<small>${hint}</small>` : null}</span></button>`;
}

function Controls({ s }) {
  if (s.flow === 'leads') {
    return html`
      <${Seg} label="Connection" value=${s.net} onPick=${setNet} options=${[['online', 'Online', Wifi], ['offline', 'Offline', WifiOff]]} />
      <${Seg} label="Badge in front of the camera" value=${s.aim} onPick=${(aim) => set({ aim })}
        options=${[['elena', 'New visitor'], ['tomas', 'Met before'], ['damaged', 'Creased'], ['foreign', 'Other event']]} />
      <div class="ctl">
        <span class="ctl-label">What can go wrong</span>
        <${Check} on=${s.failWrite} onFlip=${() => set({ failWrite: !s.failWrite })} hint="The phone can’t store the next scan">Next scan isn’t saved<//>
        <${Check} on=${s.failSync} onFlip=${() => set({ failSync: !s.failSync })} hint="Record survives, upload fails once">Next sync fails<//>
        <${Check} on=${s.colleague} onFlip=${() => set({ colleague: !s.colleague })} hint="Jonas scanned the new visitor offline too">Colleague scans the same badge<//>
        <${Check} on=${s.camera === 'denied'} onFlip=${() => set({ camera: s.camera === 'denied' ? 'granted' : 'denied' })}>Camera access switched off<//>
      </div>
      <button class="ctl-btn" onClick=${relaunch}><${Power} size=14 />Close and reopen the app</button>`;
  }
  if (s.flow === 'brand') {
    const a = resolveAction(s.theme, s.fix, s.tint);
    const swatches = [null, '#2B4BD8', '#7CC24A', '#B14BE0', '#F2B8C6', '#111318'];
    return html`
      <${Seg} label="Event theme" value=${s.theme} onPick=${(theme) => set({ theme, tint: null })} options=${Object.entries(THEMES).map(([id, t]) => [id, t.short])} />
      <div class="ctl">
        <span class="ctl-label">Organiser’s primary colour</span>
        <div class="swatches" role="group" aria-label="Primary colour">
          ${swatches.map((c) => html`<button key=${c || 'theme'} class=${s.tint === c ? 'is-on' : ''} aria-pressed=${s.tint === c} aria-label=${c || 'Theme default'} style=${{ background: c || THEMES[s.theme].brand }} onClick=${() => set({ tint: c })}></button>`)}
        </div>
      </div>
      <div class="ctl">
        <span class="ctl-label">Primary action contrast</span>
        <div class=${`ratio ${a.pass ? 'is-pass' : 'is-fail'}`}>
          <span class="ratio-swatch" style=${{ background: a.fill, color: a.text }}>Aa</span>
          <span><b>${a.ratio.toFixed(2)} : 1</b><small>${a.pass ? 'Passes 4.5 : 1' : 'Fails 4.5 : 1'} · ${a.note}</small></span>
        </div>
        <div class="ctl-seg" role="group" aria-label="How a failing colour is resolved">
          ${[['configured', 'As set'], ['flip', 'Flip label'], ['neutral', 'Neutral']].map(([id, t]) => html`<button key=${id} class=${s.fix === id ? 'is-on' : ''} aria-pressed=${s.fix === id} onClick=${() => set({ fix: id })}>${t}</button>`)}
        </div>
      </div>
      <${Seg} label="Distributed as" value=${s.shell} onPick=${(shell) => set({ shell })} options=${[['platform', 'Platform'], ['client', 'Client'], ['event', 'Event'], ['web', 'Web']]} />
      <${Seg} label="Screen" value=${s.device} onPick=${(device) => set({ device, aScreen: 'home' })} options=${[['phone', 'Phone', Smartphone], ['desktop', 'Desktop', Monitor]]} />
      <div class="ctl">
        <span class="ctl-label">Stress the layout</span>
        <${Check} on=${s.matchOff} onFlip=${() => set({ matchOff: !s.matchOff })} hint="Widget is configured, pass doesn’t include it">Matchmaking not in this pass<//>
        <${Check} on=${s.reflow} onFlip=${() => set({ reflow: !s.reflow })} hint="Off shows the hole it would leave">Close the gap automatically<//>
        <${Check} on=${s.longText} onFlip=${() => set({ longText: !s.longText })}>Long event and session names<//>
      </div>`;
  }
  return html`
    <${Seg} label="Jump to" value=${s.aScreen} onPick=${(aScreen) => set({ aScreen })}
      options=${[['signin', 'Sign in'], ['welcome', 'Welcome'], ['interests', 'Interests'], ['home', 'Home'], ['plan', 'Plan'], ['recs', 'For you']]} />
    <div class="ctl">
      <span class="ctl-label">What they arrive with</span>
      <${Check} on=${s.emptyPlan} onFlip=${() => set({ emptyPlan: !s.emptyPlan, planAdded: [] })} hint="Registered, booked nothing in advance">Empty plan<//>
    </div>`;
}

function Shell({ s }) {
  if (s.flow !== 'brand') return null;
  const t = THEMES[s.theme];
  const shells = {
    platform: ['VE', 'Visit Engage', 'Platform app, event chosen after sign-in', '#16181D'],
    client: ['H', 'Halden Events', 'Client-branded app, one organiser, many events', '#2B4BD8'],
    event: [t.mark, t.short, 'Event-branded app', s.tint || t.brand],
    web: [null, `${t.short.toLowerCase()}.visit.events`, 'Web app, event-branded', null],
  }[s.shell];
  return html`<div class="shell">
    ${shells[0] ? html`<span class="shell-ico" style=${{ background: shells[3] }}>${shells[0]}</span>` : html`<span class="shell-ico is-web"><${Globe} size=16 /></span>`}
    <span><strong>${shells[1]}</strong><small>${shells[2]} · inside, always ${t.short}</small></span>
  </div>`;
}

function Device({ s }) {
  const theme = s.flow === 'brand' ? s.theme : 'meridian';
  const fix = s.flow === 'brand' ? s.fix : 'configured';
  const vars = themeVars(theme, fix, s.flow === 'brand' ? s.tint : null);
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
  return html`<aside class="rail rail-r">
    <h2>${n.title}</h2>
    <p class="why-text">${n.why}</p>
    ${(n.points || []).map(([kind, text]) => html`<div key=${text} class=${`pt pt-${kind}`}><span>${{ brief: 'From the brief', assume: 'Assumption', decide: 'Decision needed' }[kind]}</span><p>${text}</p></div>`)}
    ${n.ask ? html`<div class="ask"><span>Ask GES</span><p>“${n.ask}”</p></div>` : null}
  </aside>`;
}

function App() {
  const s = useStore();
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === '1') pickFlow('leads');
      if (e.key === '2') pickFlow('brand');
      if (e.key === '3') pickFlow('arrive');
      if (e.key === 'r') resetFlow();
      if (e.key === 'o' && s.flow === 'leads') setNet(s.net === 'online' ? 'offline' : 'online');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  useEffect(() => {
    const fit = () => {
      const r = document.documentElement, c = document.querySelector('.center');
      if (!c) return;
      const top = s.flow === 'brand' ? 70 : 0;
      r.style.setProperty('--k', Math.min(1, (c.clientHeight - top) / 864, c.clientWidth / 410).toFixed(3));
      r.style.setProperty('--kd', Math.min(1, (c.clientHeight - top) / 690, c.clientWidth / 1080).toFixed(3));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [s.flow]);
  return html`<div class="stage">
    <aside class="rail rail-l">
      <div class="brandline"><${EventMark} theme="meridian" glyph="engage" size=34 /><div><strong>Visit Engage</strong><small>Working concept · assumptions to validate</small></div></div>
      <nav class="flows" aria-label="Journeys">
        ${FLOWS.map((f) => html`<button key=${f.id} class=${s.flow === f.id ? 'is-on' : ''} aria-current=${s.flow === f.id ? 'true' : null} onClick=${() => pickFlow(f.id)}>
          <kbd>${f.n}</kbd><span><strong>${f.label}</strong><small>${f.who}</small></span></button>`)}
      </nav>
      <div class="controls"><${Controls} s=${s} /></div>
      <button class="reset" onClick=${resetFlow}><${RotateCcw} size=14 />Reset this journey<kbd>R</kbd></button>
    </aside>
    <main class="center">
      <${Shell} s=${s} />
      <${Device} s=${s} />
    </main>
    <${Notes} s=${s} />
  </div>`;
}

render(html`<${App} />`, document.getElementById('root'));
