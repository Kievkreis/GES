// 3D view of the venue: a white architectural model you fly through, stop by stop.
// The scene is built in code (no imported models), so it follows the event theme.
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, Mesh, SphereGeometry, ConeGeometry, RingGeometry, CircleGeometry, PlaneGeometry,
  MeshBasicMaterial, Vector3, CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace, Group, DoubleSide, BufferGeometry, BufferAttribute, TextureLoader, LinearFilter,
} from 'three';
import { ChevronLeft, ChevronRight, X, Footprints, Move3d } from 'lucide-preact';
import { html } from './ui.js';

export const STOPS = [
  { id: 'all', name: 'Whole show floor', sub: 'Fiera Milano · Pavilion 3', pos: [118, 78, 104], at: [42, 0, 32] },
  { id: 'entry', name: 'Registration', sub: 'You are here', pos: [60, 5.5, 42.5], at: [66.5, 1.5, 52], walk: 0 },
  { id: 'avenue', name: 'Innovation Avenue', sub: 'Twelve launches under the arches', pos: [44, 2.6, 60], at: [44, 3, 30], walk: 2 },
  { id: 'cafe', name: 'Lounge & Café', sub: 'Open until 18:00', pos: [52, 6.5, 45.5], at: [66, 1.5, 35], walk: 2 },
  { id: 'robotics', name: 'Northwind Robotics', sub: 'Stand B-214 · your 13:30 meeting', pos: [62, 6, 25.5], at: [69.6, 2.4, 12.5], walk: 4 },
  { id: 'forum', name: 'Forum', sub: 'Telemetry without the noise · 11:30, Pod A', pos: [45, 9.5, 24.5], at: [45, 1, 7.5], walk: 5 },
  { id: 'stage', name: 'Main Stage', sub: 'Robots on the warehouse floor · 11:00', pos: [17, 9, 33.5], at: [17, 3.6, 4], walk: 6 },
  { id: 'lounge', name: 'Meeting Lounge', sub: 'Pods you can book with an exhibitor', pos: [17, 11, 26.5], at: [17, 1, 37], walk: 6 },
  { id: 'gallery', name: 'Gallery', sub: 'Poster sessions along the curved wall', pos: [38.5, 6, 49.5], at: [18, 1.2, 46], walk: 5 },
];

const rnd = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function label(text, bg, fg, size = 5) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = 54;
  x.font = `600 ${f}px Geist, system-ui, sans-serif`;
  const w = Math.ceil(x.measureText(text).width) + 72; c.width = w; c.height = 104;
  x.font = `600 ${f}px Geist, system-ui, sans-serif`;
  x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, 104, 52); x.fill();
  x.fillStyle = fg; x.textBaseline = 'middle'; x.fillText(text, 36, 55);
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace;
  const s = new Sprite(new SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false })); s.scale.set((size * 0.0125 * w) / 104, size * 0.0125, 1); s.renderOrder = 10;
  return s;
}

function build(el, look, onReady, onCam) {
  let alive = true;
  const scene = new Scene(); scene.background = new Color(look.bg); scene.fog = new Fog(look.bg, 200, 460);
  const camera = new PerspectiveCamera(42, 1, 0.5, 500);
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.outputColorSpace = SRGBColorSpace;
  el.appendChild(renderer.domElement);

  // the show floor is modelled in Blender; its clay shading and warm light are baked into one texture
  Promise.all([fetch('/model/expo.bin').then((r) => { if (!r.ok) throw new Error('model'); return r.arrayBuffer(); }), new TextureLoader().loadAsync('/model/expo-light.webp')]).then(([buf, tex]) => {
    if (!alive) return;
    const dv = new DataView(buf), nv = dv.getUint32(4, true), ni = dv.getUint32(8, true), mn = [dv.getFloat32(12, true), dv.getFloat32(16, true), dv.getFloat32(20, true)], ext = dv.getFloat32(24, true);
    let off = 28; const qp = new Uint16Array(buf, off, nv * 3); off += Math.ceil((nv * 6) / 4) * 4; const qu = new Uint16Array(buf, off, nv * 2); off += Math.ceil((nv * 4) / 4) * 4; const idx = new Uint32Array(buf, off, ni);
    const P = new Float32Array(nv * 3), U = new Float32Array(nv * 2);
    for (let i = 0; i < nv; i++) { P[i * 3] = mn[0] + (qp[i * 3] / 65535) * ext; P[i * 3 + 1] = mn[1] + (qp[i * 3 + 1] / 65535) * ext; P[i * 3 + 2] = mn[2] + (qp[i * 3 + 2] / 65535) * ext; U[i * 2] = qu[i * 2] / 65535; U[i * 2 + 1] = qu[i * 2 + 1] / 65535; }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setIndex(new BufferAttribute(idx, 1));
    tex.colorSpace = SRGBColorSpace; tex.flipY = false; tex.generateMipmaps = false; tex.minFilter = LinearFilter; tex.magFilter = LinearFilter;
    scene.add(new Mesh(g, new MeshBasicMaterial({ map: tex, side: DoubleSide })));
    // the stage screen carries the session title
    const c = document.createElement('canvas'); c.width = 1040; c.height = 432; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 1040, 432); gr.addColorStop(0, '#FFC64A'); gr.addColorStop(1, '#F29A1F'); x.fillStyle = gr; x.fillRect(0, 0, 1040, 432);
    x.fillStyle = '#16181D'; x.font = '500 34px Geist, system-ui, sans-serif'; x.fillText('11:00 · MAIN STAGE', 60, 110); x.font = '400 84px Outfit, Geist, system-ui, sans-serif'; x.fillText('Robots on the', 60, 250); x.fillText('warehouse floor', 60, 345);
    const st = new CanvasTexture(c); st.colorSpace = SRGBColorSpace; const scr = new Mesh(new PlaneGeometry(13.6, 5.6), new MeshBasicMaterial({ map: st })); scr.position.set(17, 4.1, 2.58); scene.add(scr);
    onReady?.();
  }).catch(() => onReady?.(true));
  // soft ground under the slab
  { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const gr = x.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(60,52,40,.30)'); gr.addColorStop(1, 'rgba(60,52,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const sh = new Mesh(new PlaneGeometry(150, 118), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(42, -0.4, 29); scene.add(sh); }

  const nwTag = label('Northwind Robotics · B-214', '#16181D', '#ffffff', 3.0); nwTag.position.set(69.6, 8.2, 12.5); scene.add(nwTag);
  for (const [t, x, z, y] of [['Main Stage', 17, 5, 10.2], ['Forum', 45, 8.5, 5], ['Innovation Avenue', 44, 41, 8], ['Meeting Lounge', 17, 35, 6.4], ['Gallery', 20, 46, 4.2], ['Lounge & Café', 64, 36.6, 6.6], ['Registration', 66, 53, 5.4]]) { const sp = label(t, '#FFFFFF', '#16181D', 3.0); sp.position.set(x, y, z); scene.add(sp); }

  // you are here
  const here = new Group(); here.position.set(65, 0.08, 54.5); scene.add(here);
  const dot = new Mesh(new CircleGeometry(0.9, 32), new MeshBasicMaterial({ color: '#1F6BFF' })); dot.rotation.x = -Math.PI / 2; dot.position.y = 0.04;
  const rim = new Mesh(new RingGeometry(0.9, 1.25, 40), new MeshBasicMaterial({ color: '#ffffff', side: DoubleSide })); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.03;
  const pulse = new Mesh(new RingGeometry(1.3, 1.6, 48), new MeshBasicMaterial({ color: '#1F6BFF', transparent: true, opacity: 0.5, side: DoubleSide })); pulse.rotation.x = -Math.PI / 2;
  const hereTag = label('You are here', '#16181D', '#ffffff', 2.2); hereTag.position.set(0, 4.6, 0);
  here.add(dot, rim, pulse, hereTag);

  // destination pin
  const pin = new Group(); const pm2 = new MeshBasicMaterial({ color: '#16181D' });
  const cone = new Mesh(new ConeGeometry(0.9, 2, 24), pm2); cone.rotation.x = Math.PI; cone.position.y = 1; const ball = new Mesh(new SphereGeometry(1.15, 24, 18), pm2); ball.position.y = 2.7;
  pin.add(cone, ball); pin.scale.setScalar(0.55); pin.visible = false; scene.add(pin);
  const pinAt = {};

  // camera rig: fly between stops, drag to look around the current one
  const cam = { pos: new Vector3(...STOPS[0].pos), at: new Vector3(...STOPS[0].at) }, from = { pos: new Vector3(), at: new Vector3() }, to = { pos: new Vector3(), at: new Vector3() };
  let t0 = 0, dur = 0, yaw = 0, pitch = 0, zoom = 1, raf = 0, stopId = 'all';
  const goTo = (s, ms = 1900) => { from.pos.copy(cam.pos); from.at.copy(cam.at); to.pos.set(...s.pos); to.at.set(...s.at); t0 = performance.now(); dur = ms; yaw = 0; pitch = 0; zoom = 1; stopId = s.id;
    const p = pinAt[s.id]; pin.visible = !!p; if (p) pin.position.set(p[0], p[1], p[2]); };
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 68 : 46; camera.updateProjectionMatrix(); };
  const v = new Vector3();
  const frame = (now) => {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (dur) { const t = Math.min(1, (now - t0) / dur), e = ease(t); cam.pos.lerpVectors(from.pos, to.pos, e); cam.at.lerpVectors(from.at, to.at, e); cam.pos.y += Math.sin(Math.PI * e) * Math.min(14, from.pos.distanceTo(to.pos) * 0.16); if (t === 1) dur = 0; }
    // orbit offset around the look-at point
    v.copy(cam.pos).sub(cam.at); const rad = v.length() * zoom, baseYaw = Math.atan2(v.x, v.z), basePitch = Math.asin(v.y / v.length());
    const drift = Math.sin(now / 5200) * 0.035, y = baseYaw + yaw + drift, p = Math.max(0.08, Math.min(1.35, basePitch + pitch));
    camera.position.set(cam.at.x + rad * Math.sin(y) * Math.cos(p), cam.at.y + rad * Math.sin(p), cam.at.z + rad * Math.cos(y) * Math.cos(p)); camera.lookAt(cam.at);
    const k2 = (now / 1600) % 1; pulse.scale.setScalar(1 + k2 * 1.6); pulse.material.opacity = 0.5 * (1 - k2);
    if (pin.visible && pinAt[stopId]) pin.position.y = pinAt[stopId][1] + Math.sin(now / 420) * 0.35;
    onCam?.(camera.position.x, camera.position.z, Math.atan2(cam.at.x - camera.position.x, cam.at.z - camera.position.z));
    renderer.render(scene, camera);
  };
  let drag = null;
  const dom = renderer.domElement; dom.style.touchAction = 'none';
  const down = (e) => { drag = [e.clientX, e.clientY]; dom.setPointerCapture?.(e.pointerId); };
  const move = (e) => { if (!drag) return; yaw = Math.max(-1.1, Math.min(1.1, yaw - (e.clientX - drag[0]) * 0.006)); pitch = Math.max(-0.45, Math.min(0.6, pitch + (e.clientY - drag[1]) * 0.004)); drag = [e.clientX, e.clientY]; };
  const up = () => { drag = null; };
  const wheel = (e) => { e.preventDefault(); zoom = Math.max(0.55, Math.min(1.5, zoom * (e.deltaY > 0 ? 1.07 : 0.93))); };
  dom.addEventListener('pointerdown', down); dom.addEventListener('pointermove', move); dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up); dom.addEventListener('wheel', wheel, { passive: false });
  const ro = new ResizeObserver(size); ro.observe(el); size(); raf = requestAnimationFrame(frame);
  return { goTo, destroy: () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); scene.traverse((n) => { n.geometry?.dispose?.(); if (n.material) { n.material.map?.dispose?.(); n.material.dispose?.(); } }); renderer.dispose(); renderer.forceContextLoss?.(); dom.remove(); } };
}

const MX = (x) => 5 + x * 1.62, MZ = (z) => 5 + z * 1.62;
const MAP = { stage: [17, 12, 'Stage'], forum: [45, 9, 'Forum'], robotics: [69.6, 12.5, 'B-214'], avenue: [44, 41, 'Avenue'], lounge: [17, 35, 'Lounge'], gallery: [20, 47, 'Gallery'], cafe: [65, 36.5, 'Café'], entry: [66, 51.5, 'Entry'] };
export function Viewer3D({ start = 'entry', onClose }) {
  const host = useRef(null), api = useRef(null), me = useRef(null), [at, setAt] = useState(0), [state, setState] = useState('loading');
  useEffect(() => {
    const look = { bg: '#E7E4DE' };
    const i = Math.max(1, STOPS.findIndex((s) => s.id === start)); let t = 0;
    const cam = (x, z, a) => { if (me.current) me.current.setAttribute('transform', `translate(${MX(Math.max(-2, Math.min(86, x))).toFixed(1)} ${MZ(Math.max(-2, Math.min(62, z))).toFixed(1)}) rotate(${(-a * 180 / Math.PI + 180).toFixed(1)})`); };
    try { api.current = build(host.current, look, (err) => { setState(err ? 'failed' : 'ready'); if (!err) t = setTimeout(() => { api.current?.goTo(STOPS[i], 2800); setAt(i); }, 500); }, cam); } catch (e) { setState('failed'); return undefined; }
    return () => { clearTimeout(t); api.current?.destroy(); api.current = null; };
  }, []);
  const go = (i) => { const n = (i + STOPS.length) % STOPS.length; setAt(n); api.current?.goTo(STOPS[n]); };
  const s = STOPS[at];
  return html`<div class="screen tour">
    <div class="tour-gl" ref=${host}></div>
    ${state === 'loading' ? html`<p class="tour-fail"><span class="tour-spin"></span>Loading the show floor…</p>` : null}
    ${state === 'failed' ? html`<p class="tour-fail">The 3D view could not start in this browser.</p>` : null}
    <header class="tour-top"><button class="round glass" aria-label="Close 3D view" onClick=${onClose}><${X} size=18 /></button>
      <div class="tour-map" role="group" aria-label="Jump to an area">
        <svg viewBox="0 0 146 104">
          <rect class="tm-floor" x=${MX(0)} y=${MZ(0)} width=${84 * 1.62} height=${58 * 1.62} rx="6" />
          <path class="tm-line" d=${`M${MX(65)} ${MZ(56)}V${MZ(44.6)}H${MX(47.6)}V${MZ(26.4)}H${MX(17)}M${MX(47.6)} ${MZ(26.4)}H${MX(69.6)}`} />
          ${Object.entries(MAP).map(([id, [x, z, name]]) => { const i = STOPS.findIndex((p) => p.id === id); return html`<g key=${id} class=${`tm-dot ${s.id === id ? 'is-on' : ''}`} role="button" tabindex="0" aria-label=${STOPS[i].name} onClick=${() => go(i)} onKeyDown=${(e) => e.key === 'Enter' && go(i)}>
            <circle class="tm-hit" cx=${MX(x)} cy=${MZ(z)} r="11" /><circle class="tm-pt" cx=${MX(x)} cy=${MZ(z)} r="4.2" /><text x=${MX(x)} y=${MZ(z) + 12.5}>${name}</text></g>`; })}
          <g ref=${me} class="tm-me"><path d="M0 0 L-9 -17 A19 19 0 0 1 9 -17 Z" /><circle r="3.4" /></g>
        </svg>
        <button class="tm-all" onClick=${() => go(0)}>Whole show floor</button>
      </div></header>
    <div class="tour-card glass-strong">
      <div class="tour-stop"><button class="round" aria-label="Previous stop" onClick=${() => go(at - 1)}><${ChevronLeft} size=18 /></button>
        <span key=${s.id} class="tour-txt"><strong>${s.name}</strong><small>${s.sub}</small></span>
        ${s.walk ? html`<span class="walk"><${Footprints} size=13 /><b>${s.walk}</b> min</span>` : null}
        <button class="round" aria-label="Next stop" onClick=${() => go(at + 1)}><${ChevronRight} size=18 /></button></div>
      <p class="tour-tip"><${Move3d} size=13 />Tap a point on the map to fly there. Drag to look around.</p>
    </div>
  </div>`;
}
