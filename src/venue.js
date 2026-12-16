// One description of the show floor, shared by the schematic plan, the minimap and the 3D view.
import { Presentation, MessagesSquare, Bot, Lightbulb, Armchair, Frame, Coffee, Ticket } from 'lucide-preact';
import { html } from './ui.js';

export const W = 84, D = 58;            // plan size in metres: x runs east, z runs south
export const HERE = [65, 54.5];
const SPINE = [[65, 54.5], [65, 44.6], [47.6, 44.6], [47.6, 26.4]];
export const ZONES = [
  { id: 'stage', name: 'Main Stage', short: 'Main Stage', icon: Presentation, sub: 'Robots on the warehouse floor · 11:00', walk: 6, box: [2, 2, 30, 21.5], path: [...SPINE, [17, 26.4], [17, 23.5]] },
  { id: 'forum', name: 'Forum', short: 'Forum', icon: MessagesSquare, sub: 'Telemetry without the noise · 11:30, Pod A', walk: 5, box: [34, 2, 20.5, 14], path: [...SPINE, [47.6, 16]] },
  { id: 'robotics', name: 'Northwind Robotics', short: 'Robotics', icon: Bot, sub: 'Stand B-214 · your 13:30 meeting', walk: 4, box: [56.5, 2, 25.5, 21.5], path: [...SPINE, [69.6, 26.4], [69.6, 23.5]] },
  { id: 'lounge', name: 'Meeting Lounge', short: 'Meeting Lounge', icon: Armchair, sub: 'Pods you can book with an exhibitor', walk: 6, box: [2, 29, 36, 12.5], path: [...SPINE, [20, 26.4], [20, 29]] },
  { id: 'avenue', name: 'Innovation Avenue', short: 'Avenue', icon: Lightbulb, sub: 'Twelve launches under the arches', walk: 2, box: [40, 29, 8, 27], tall: true, path: [...SPINE.slice(0, 3), [48, 44.6]] },
  { id: 'gallery', name: 'Gallery', short: 'Gallery', icon: Frame, sub: 'Poster sessions along the curved wall', walk: 5, box: [2, 43.5, 36, 12.5], path: [...SPINE.slice(0, 3), [38, 44.6]] },
  { id: 'cafe', name: 'Lounge & Café', short: 'Café', icon: Coffee, sub: 'Open until 18:00', walk: 2, box: [50, 29.5, 32, 13], path: [[65, 54.5], [65, 42.5]] },
  { id: 'entry', name: 'Registration', short: 'Registration', icon: Ticket, sub: 'You are here', walk: 0, box: [50, 44.5, 32, 11.5], path: null },
];
export const zone = (id) => ZONES.find((z) => z.id === id);
const px = (x) => `${((x / W) * 100).toFixed(2)}%`, pz = (z) => `${((z / D) * 100).toFixed(2)}%`;

// Flat, schematic plan. `mini` drops the labels; `meRef` receives an element the 3D view moves to show the camera.
export function Plan({ sel, onPick, mini = false, route = true, meRef }) {
  const cur = zone(sel), pts = route && cur && cur.path ? cur.path.map(([x, z]) => `${x},${z}`).join(' ') : null;
  return html`<div class=${`plan2 ${mini ? 'is-mini' : ''}`} role="group" aria-label="Show floor plan">
    <svg class="p2-lines" viewBox=${`0 0 ${W} ${D}`} preserveAspectRatio="none" aria-hidden="true">
      <path class="p2-aisle" d="M65 57V44.6H47.6V26.4H4M47.6 26.4H80" />
      ${pts ? html`<polyline key=${sel} class="p2-route" points=${pts} />` : null}
    </svg>
    ${ZONES.map((z) => { const I = z.icon; return html`<button key=${z.id} class=${`p2-zone ${sel === z.id ? 'is-on' : ''} ${z.tall ? 'is-tall' : ''} ${z.id === 'entry' ? 'is-top' : ''}`} aria-pressed=${sel === z.id} aria-label=${z.name}
      style=${{ left: px(z.box[0]), top: pz(z.box[1]), width: px(z.box[2]), height: pz(z.box[3]) }} onClick=${() => onPick?.(z.id)}>
      ${mini ? null : html`<${I} size=15 /><span>${z.short}</span>`}</button>`; })}
    <span class="p2-here" style=${{ left: px(HERE[0]), top: pz(HERE[1]) }} aria-label="You are here"><i></i></span>
    ${meRef ? html`<span class="p2-me" ref=${meRef}><i></i></span>` : null}
  </div>`;
}

// The full floor plan is a drawing, not a control: areas are picked from the list under it.
const ART = {
  stage: html`<rect x="9" y="4.2" width="16" height="2.2" rx=".6" class="a-solid" />${[9.5, 12, 14.5, 17].map((y) => html`<path d=${`M8 ${y}h8M18 ${y}h8`} />`)}`,
  forum: html`<path d="M36.6 11.4a4.4 4.4 0 0 1 8.8 0M46.6 11.4a4.4 4.4 0 0 1 8.8 0" transform="translate(-1.6 .8)" /><path d="M38 8.4h3M48 8.4h3" transform="translate(-.1 -1.6)" class="a-solid-l" />`,
  robotics: html`<rect x="63.6" y="8.4" width="12" height="8.6" rx="1.4" class="a-solid" />${[4.6, 8.8, 13, 17.2].map((y) => html`<rect x="58" y=${y} width="2.6" height="3" rx=".5" /><rect x="78.6" y=${y} width="2.6" height="3" rx=".5" />`)}`,
  lounge: html`<rect x="6.4" y="32" width="6.4" height="6.4" rx="1" /><circle cx="25" cy="35.2" r="3.9" /><circle cx="25" cy="35.2" r="1" class="a-solid" />`,
  avenue: html`${[33, 36.4, 39.8, 43.2, 46.6, 50, 53.4].map((y) => html`<path d=${`M41.6 ${y}l2.4 -1.8l2.4 1.8`} />`)}`,
  gallery: html`<path d="M5 49.6c5 -5.4 5 5.4 10 0s5 5.4 10 0s5 5.4 10 0" />`,
  cafe: html`<rect x="72.6" y="31.4" width="7" height="1.8" rx=".6" class="a-solid" />${[[55, 35], [59.5, 38], [64, 35], [68.5, 38.5], [57, 40.6], [63.4, 40.8], [74, 39]].map(([x, y]) => html`<circle cx=${x} cy=${y} r=".9" />`)}`,
  entry: html`<path d="M61.6 50.4a5.4 5.4 0 0 1 8.8 0" />`,
};
export function PlanArt({ sel }) {
  const cur = zone(sel), pts = cur && cur.path ? cur.path.map(([x, z]) => `${x},${z}`).join(' ') : null;
  return html`<svg class="planart" viewBox=${`-2 -2 ${W + 4} ${D + 6}`} role="img" aria-label=${`Floor plan, ${cur ? cur.name : 'show floor'} highlighted`}>
    <rect class="pa-ground" x="-1" y="-1" width=${W + 2} height=${D + 2} rx="5" />
    <path class="pa-aisle" d="M65 57V44.6H47.6V26.4H4M47.6 26.4H80M47.6 26.4V17" />
    ${ZONES.map((z) => html`<g key=${z.id} class=${`pa-zone ${sel === z.id ? 'is-on' : ''}`}>
      <rect x=${z.box[0]} y=${z.box[1]} width=${z.box[2]} height=${z.box[3]} rx="2.6" />
      <g class="pa-art">${ART[z.id]}</g>
      ${z.tall ? html`<text transform=${`translate(${z.box[0] + 2.6} ${z.box[1] + z.box[3] - 2}) rotate(-90)`}>${z.short}</text>` : html`<text x=${z.box[0] + 2} y=${z.box[1] + z.box[3] - 2}>${z.short}</text>`}
    </g>`)}
    ${pts ? html`<polyline key=${sel} class="pa-route" points=${pts} pathLength="1" />` : null}
    <g class="pa-here" transform=${`translate(${HERE[0]} ${D + 1.2})`}><circle r="3.2" class="pa-halo" /><circle r="1.6" /><text x="4.4" y=".9">You are here</text></g>
  </svg>`;
}

// The floor plan itself: a line drawing rendered from the same 3D model, with labelled flags.
const PIN = {
  stage: { at: [46.3, 8.6], foot: [46.3, 19.1], route: '50.74,82.19 56.81,75.25 44.42,64.75 55.58,51.99 33.79,33.52 35.57,31.49' },
  forum: { at: [64.7, 30.6], foot: [64.7, 37.8], route: '50.74,82.19 56.81,75.25 44.42,64.75 55.58,51.99 61.96,44.7' },
  robotics: { at: [79.8, 45.6], foot: [79.8, 55.4], route: '50.74,82.19 56.81,75.25 44.42,64.75 55.58,51.99 71.25,65.27 73.03,63.23' },
  lounge: { at: [28.5, 30.4], foot: [28.5, 39.4], route: '50.74,82.19 56.81,75.25 44.42,64.75 55.58,51.99 35.93,35.33 34.33,37.15' },
  avenue: { at: [44.1, 50.6], foot: [44.1, 59.9], route: '50.74,82.19 56.81,75.25 44.42,64.75 44.71,64.99' },
  gallery: { at: [20.6, 55.6], foot: [23.9, 49], route: '50.74,82.19 56.81,75.25 44.42,64.75 37.58,58.95' },
  cafe: { at: [63.4, 60.4], foot: [61, 68.9], route: '50.74,82.19 58.1,73.77' },
  entry: { at: [57.6, 88.6], foot: [52.4, 81.6], route: null },
};
const HERE_AT = [50.74, 82.07], AR = 1470 / 2280;
export function VenueMap({ sel, onPick, wide = 1.62 }) {
  const cur = PIN[sel];
  return html`<div class="vmap" ref=${(el) => { if (!el) return; const x = ((cur ? cur.at[0] : 50) / 100) * el.scrollWidth - el.clientWidth / 2; el.scrollTo({ left: Math.max(0, x), behavior: el.dataset.on ? 'smooth' : 'auto' }); el.dataset.on = 1; }}>
    <div class="vmap-in" style=${{ width: `${wide * 100}%` }}>
      <img src="/img/expo-plan.jpg" alt="Drawing of the show floor" draggable="false" />
      <svg viewBox=${`0 0 100 ${(100 * AR).toFixed(2)}`} preserveAspectRatio="none" aria-hidden="true">
        ${cur && cur.route ? html`<polyline key=${sel} class="vm-route" pathLength="1" points=${cur.route.split(' ').map((q) => { const [x, y] = q.split(','); return `${x},${(y * AR).toFixed(2)}`; }).join(' ')} />` : null}
        ${ZONES.map((z) => { const q = PIN[z.id]; return html`<line key=${z.id} class=${`vm-stem ${sel === z.id ? 'is-on' : ''}`} x1=${q.at[0]} y1=${q.at[1] * AR} x2=${q.foot[0]} y2=${q.foot[1] * AR} />`; })}
      </svg>
      ${ZONES.map((z) => { const q = PIN[z.id], I = z.icon; return html`<button key=${z.id} class=${`vm-flag ${sel === z.id ? 'is-on' : ''}`} style=${{ left: `${q.at[0]}%`, top: `${q.at[1]}%` }} aria-pressed=${sel === z.id} onClick=${() => onPick?.(z.id)}><${I} size=12 />${z.short}</button>`; })}
      <span class="vm-here" style=${{ left: `${HERE_AT[0]}%`, top: `${HERE_AT[1]}%` }}><i></i></span>
    </div>
  </div>`;
}
