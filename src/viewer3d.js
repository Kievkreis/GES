// 3D view of the venue: a white architectural model you fly through, stop by stop.
// The scene is built in code (no imported models), so it follows the event theme.
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, HemisphereLight, DirectionalLight, Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, RingGeometry, CircleGeometry, PlaneGeometry,
  MeshStandardMaterial, MeshBasicMaterial, InstancedMesh, Object3D, Vector3, CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace, PCFSoftShadowMap, Group, DoubleSide,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { ChevronLeft, ChevronRight, X, Footprints, Move3d } from 'lucide-preact';
import { html } from './ui.js';

export const STOPS = [
  { id: 'all', name: 'Whole venue', sub: 'Fiera Milano · Level 0', pos: [132, 100, 112], at: [38, 0, 30], map: [40, 27] },
  { id: 'rg', name: 'Registration', sub: 'You are here', pos: [45.5, 6.5, 31.2], at: [64, 1.2, 42], walk: 0, map: [61.6, 41.6] },
  { id: 'co', name: 'Main corridor', sub: 'Every hall opens onto it', pos: [77, 4.2, 26.8], at: [20, 2.2, 26.8], walk: 1, map: [50, 26.8] },
  { id: 'h3', name: 'Hall 3 · Northwind Robotics', sub: 'Stand B-214 · your 13:30 meeting', pos: [58.5, 6.5, 24], at: [69.6, 2.4, 11], walk: 2, map: [69.6, 12] },
  { id: 'h1', name: 'Hall 1 · Main stage', sub: 'Robots on the warehouse floor · 11:00', pos: [16, 5.2, 23.3], at: [16, 4.2, 3], walk: 6, map: [16, 12] },
  { id: 'h2', name: 'Hall 2 · Room 4B', sub: 'Telemetry without the noise · 11:30', pos: [40.4, 6, 22.5], at: [40.4, 2, 2], walk: 4, map: [45.6, 12] },
  { id: 'h4', name: 'Hall 4 · Exhibitors A', sub: '86 exhibitors', pos: [20.8, 7.2, 52.4], at: [20.8, 1.5, 36], walk: 5, map: [20, 41.6] },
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
  const scene = new Scene(); scene.background = new Color(look.bg); scene.fog = new Fog(look.bg, 170, 420);
  const camera = new PerspectiveCamera(42, 1, 0.5, 500);
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  el.appendChild(renderer.domElement);

  scene.add(new HemisphereLight(0xffffff, look.dark ? 0x20242b : 0xd6d8de, look.dark ? 1.0 : 1.3));
  const sun = new DirectionalLight(0xffffff, look.dark ? 1.6 : 1.95); sun.position.set(18, 80, 70); sun.target.position.set(40, 0, 27); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 50, bottom: -50, near: 10, far: 220 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05; sun.shadow.radius = 5;
  scene.add(sun, sun.target);

  // the venue itself is modelled in Blender and loaded as one compressed file
  const draco = new DRACOLoader(); draco.setDecoderPath('/draco/');
  const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
  loader.load('/model/venue.glb', (g) => {
    if (!alive) return;
    g.scene.traverse((n) => {
      if (!n.isMesh) return;
      if (n.name === 'Screen' || n.parent?.name === 'Screen') {
        const c = document.createElement('canvas'); c.width = 1040; c.height = 432; const x = c.getContext('2d');
        const gr = x.createLinearGradient(0, 0, 1040, 432); gr.addColorStop(0, look.brand); gr.addColorStop(1, '#16181D'); x.fillStyle = gr; x.fillRect(0, 0, 1040, 432);
        x.fillStyle = '#fff'; x.font = '500 34px Geist, system-ui, sans-serif'; x.fillText('11:00 · MAIN STAGE', 60, 110); x.font = '400 84px Outfit, Geist, system-ui, sans-serif'; x.fillText('Robots on the', 60, 250); x.fillText('warehouse floor', 60, 345);
        const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.flipY = false; n.material = new MeshBasicMaterial({ map: tex, side: DoubleSide }); return;
      }
      n.castShadow = true; n.receiveShadow = true; if (n.material) { n.material.roughness = 0.92; n.material.metalness = 0; }
    });
    scene.add(g.scene); renderer.shadowMap.needsUpdate = true; draco.dispose(); onReady?.();
  }, undefined, () => onReady?.(true));

  const nwTag = label('Northwind Robotics · B-214', '#16181D', '#ffffff', 2.6); nwTag.position.set(69.6, 9.4, 9.5); scene.add(nwTag);
  for (const [t, x, z, y] of [['Hall 1', 16, 14, 10.5], ['Hall 2', 45.6, 12, 7], ['Hall 3', 69.6, 20, 10.5], ['Hall 4', 20, 41.6, 10.5], ['Registration', 61.6, 41.6, 7]]) { const sp = label(t, '#FFFFFF', '#16181D', 2.6); sp.position.set(x, y, z); scene.add(sp); }

  // you are here
  const here = new Group(); here.position.set(60.8, 0.08, 26.8); scene.add(here);
  const dot = new Mesh(new CircleGeometry(0.9, 32), new MeshBasicMaterial({ color: '#1F6BFF' })); dot.rotation.x = -Math.PI / 2; dot.position.y = 0.04;
  const rim = new Mesh(new RingGeometry(0.9, 1.25, 40), new MeshBasicMaterial({ color: '#ffffff', side: DoubleSide })); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.03;
  const pulse = new Mesh(new RingGeometry(1.3, 1.6, 48), new MeshBasicMaterial({ color: '#1F6BFF', transparent: true, opacity: 0.5, side: DoubleSide })); pulse.rotation.x = -Math.PI / 2;
  const hereTag = label('You are here', '#16181D', '#ffffff', 2.2); hereTag.position.set(0, 4.6, 0);
  here.add(dot, rim, pulse, hereTag);

  // destination pin
  const pin = new Group(); const pm2 = new MeshBasicMaterial({ color: '#2E9B45' });
  const cone = new Mesh(new ConeGeometry(0.9, 2, 24), pm2); cone.rotation.x = Math.PI; cone.position.y = 1; const ball = new Mesh(new SphereGeometry(1.15, 24, 18), pm2); ball.position.y = 2.7;
  pin.add(cone, ball); pin.scale.setScalar(0.55); pin.visible = false; scene.add(pin);
  const pinAt = { all: null, rg: null, co: null, h3: [69.6, 9.2, 11.5], h1: [16, 9.6, 4.2], h2: [40.4, 5.2, 3], h4: [20, 8, 41.6] };

  // camera rig: fly between stops, drag to look around the current one
  const cam = { pos: new Vector3(...STOPS[0].pos), at: new Vector3(...STOPS[0].at) }, from = { pos: new Vector3(), at: new Vector3() }, to = { pos: new Vector3(), at: new Vector3() };
  let t0 = 0, dur = 0, yaw = 0, pitch = 0, zoom = 1, raf = 0, stopId = 'all';
  const goTo = (s, ms = 1900) => { from.pos.copy(cam.pos); from.at.copy(cam.at); to.pos.set(...s.pos); to.at.set(...s.at); t0 = performance.now(); dur = ms; yaw = 0; pitch = 0; zoom = 1; stopId = s.id; renderer.shadowMap.needsUpdate = true;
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

const MX = (x) => 6 + x * 1.7, MZ = (z) => 6 + z * 1.7;
export function Viewer3D({ start = 'rg', onClose }) {
  const host = useRef(null), api = useRef(null), me = useRef(null), [at, setAt] = useState(0), [state, setState] = useState('loading');
  useEffect(() => {
    const app = host.current.closest('.app') || document.body, cs = getComputedStyle(app);
    const look = { dark: false, bg: '#E9EAEE', brand: cs.getPropertyValue('--brand').trim() || '#FF5A36' };
    const i = Math.max(1, STOPS.findIndex((s) => s.id === start)); let t = 0;
    const cam = (x, z, a) => { if (me.current) me.current.setAttribute('transform', `translate(${MX(Math.max(-3, Math.min(83, x))).toFixed(1)} ${MZ(Math.max(-3, Math.min(57, z))).toFixed(1)}) rotate(${(-a * 180 / Math.PI + 180).toFixed(1)})`); };
    try { api.current = build(host.current, look, (err) => { setState(err ? 'failed' : 'ready'); if (!err) t = setTimeout(() => { api.current?.goTo(STOPS[i], 2600); setAt(i); }, 500); }, cam); } catch (e) { setState('failed'); return undefined; }
    return () => { clearTimeout(t); api.current?.destroy(); api.current = null; };
  }, []);
  const go = (i) => { const n = (i + STOPS.length) % STOPS.length; setAt(n); api.current?.goTo(STOPS[n]); };
  const s = STOPS[at];
  const HALLS = [['h1', 0, 0, 32, 24, 'Hall 1'], ['h2', 35.2, 0, 20.8, 24, 'Hall 2'], ['h3', 59.2, 0, 20.8, 24, 'Hall 3'], ['h4', 0, 29.6, 40, 24, 'Hall 4'], ['rg', 43.2, 29.6, 36.8, 24, 'Entry']];
  return html`<div class="screen tour">
    <div class="tour-gl" ref=${host}></div>
    ${state === 'loading' ? html`<p class="tour-fail"><span class="tour-spin"></span>Loading the venue…</p>` : null}
    ${state === 'failed' ? html`<p class="tour-fail">The 3D view could not start in this browser.</p>` : null}
    <header class="tour-top"><button class="round glass" aria-label="Close 3D view" onClick=${onClose}><${X} size=18 /></button>
      <div class="tour-map" role="group" aria-label="Jump to a hall">
        <svg viewBox="0 0 148 104" aria-hidden="false">
          ${HALLS.map(([id, x, z, w, d, name]) => { const i = STOPS.findIndex((p) => p.id === id); return html`<g key=${id} class=${`tm-hall ${s.id === id ? 'is-on' : ''}`} role="button" tabindex="0" aria-label=${STOPS[i].name} onClick=${() => go(i)} onKeyDown=${(e) => e.key === 'Enter' && go(i)}>
            <rect x=${MX(x)} y=${MZ(z)} width=${w * 1.7} height=${d * 1.7} rx="5" /><text x=${MX(x + w / 2)} y=${MZ(z + d / 2) + 3}>${name}</text></g>`; })}
          <rect class=${`tm-co ${s.id === 'co' ? 'is-on' : ''}`} x=${MX(0)} y=${MZ(24.8)} width=${80 * 1.7} height=${4 * 1.7} rx="3" role="button" aria-label="Main corridor" onClick=${() => go(2)} />
          <circle class="tm-here" cx=${MX(60.8)} cy=${MZ(26.8)} r="3" />
          <g ref=${me} class="tm-me"><path d="M0 0 L-9 -17 A19 19 0 0 1 9 -17 Z" /><circle r="4" /></g>
        </svg>
        <button class="tm-all" onClick=${() => go(0)}>Whole venue</button>
      </div></header>
    <div class="tour-card glass-strong">
      <div class="tour-stop"><button class="round" aria-label="Previous stop" onClick=${() => go(at - 1)}><${ChevronLeft} size=18 /></button>
        <span key=${s.id} class="tour-txt"><strong>${s.name}</strong><small>${s.sub}</small></span>
        ${s.walk ? html`<span class="walk"><${Footprints} size=13 /><b>${s.walk}</b> min</span>` : null}
        <button class="round" aria-label="Next stop" onClick=${() => go(at + 1)}><${ChevronRight} size=18 /></button></div>
      <p class="tour-tip"><${Move3d} size=13 />Tap a hall on the map to fly there. Drag to look around.</p>
    </div>
  </div>`;
}
