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
