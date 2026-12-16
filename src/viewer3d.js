// 3D view of the venue: a white architectural model you fly through, stop by stop.
// The scene is built in code (no imported models), so it follows the event theme.
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, HemisphereLight, DirectionalLight, Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, RingGeometry, CircleGeometry, PlaneGeometry,
  MeshStandardMaterial, MeshBasicMaterial, InstancedMesh, Object3D, Vector3, CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace, PCFSoftShadowMap, Group, DoubleSide,
} from 'three';
import { ChevronLeft, ChevronRight, X, Footprints, Move3d } from 'lucide-preact';
import { html } from './ui.js';

export const STOPS = [
  { id: 'all', name: 'Whole venue', sub: 'Fiera Milano · Level 0', pos: [132, 100, 112], at: [38, 0, 30] },
  { id: 'rg', name: 'Registration', sub: 'You are here', pos: [82, 17, 60], at: [58, 1, 27], walk: 0 },
  { id: 'h3', name: 'Hall 3 · Northwind Robotics', sub: 'Stand B-214 · your 13:30 meeting', pos: [55, 14, 31], at: [69.6, 2, 11], walk: 2 },
  { id: 'h1', name: 'Hall 1 · Main stage', sub: 'Robots on the warehouse floor · 11:00', pos: [16, 15, 38], at: [16, 2.5, 6], walk: 6 },
  { id: 'h2', name: 'Hall 2 · Rooms 2A and 4B', sub: 'Telemetry without the noise · 11:30', pos: [45.6, 22, 38], at: [45.6, 1, 9], walk: 4 },
  { id: 'h4', name: 'Hall 4 · Exhibitors A', sub: '86 exhibitors', pos: [-10, 21, 66], at: [20, 1, 41], walk: 5 },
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

function build(el, look) {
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

  const mat = (c, o = {}) => new MeshStandardMaterial({ color: c, roughness: 0.95, metalness: 0, ...o });
  const M = { wall: mat(look.surface), floor: mat(look.ground), slab: mat(look.slab), ink: mat(look.ink), brand: mat(look.brand), soft: mat(look.soft), green: mat('#2E9B45'), carpet: mat(look.carpet) };
  const tints = [look.ink, '#2E9B45', '#1F6BFF', '#F2B05A', '#8B5CF6', look.soft, look.soft, look.soft].map((c) => mat(c));
  const geo = new BoxGeometry(1, 1, 1);
  const box = (w, h, d, x, y, z, m, shadow = true) => { const b = new Mesh(geo, m); b.scale.set(w, h, d); b.position.set(x, y + h / 2, z); b.castShadow = shadow; b.receiveShadow = true; scene.add(b); return b; };

  // ground, corridor carpet and hall slabs
  box(150, 0.4, 120, 40, -0.6, 27, M.floor, false);
  box(84, 0.12, 58, 40, -0.12, 26.8, M.slab, false);
  box(84, 0.05, 5.6, 40, 0, 26.8, M.carpet, false);
  const halls = { h1: [0, 0, 32, 24], h2: [35.2, 0, 56, 24], h3: [59.2, 0, 80, 24], h4: [0, 29.6, 40, 53.6], rg: [43.2, 29.6, 80, 53.6] };
  const wall = (x0, z0, x1, z1, h = 2.6) => box(Math.max(0.3, x1 - x0), h, Math.max(0.3, z1 - z0), (x0 + x1) / 2, 0, (z0 + z1) / 2, M.wall);
  for (const [id, [x0, z0, x1, z1]] of Object.entries(halls)) {
    const north = z0 < 20;
    wall(x0, north ? z0 : z1, x1, north ? z0 : z1, 3.4); wall(x0, z0, x0, z1); wall(x1, z0, x1, z1);
    // the side facing the corridor stays open, with two door posts
    const zc = north ? z1 : z0; wall(x0, zc, x0 + 3, zc); wall(x1 - 3, zc, x1, zc);
  }

  const r = rnd(7);
  const booth = (x, z, w, d, face, tint, tall) => {
    const back = z - (face * d) / 2;
    box(w, 2.5, 0.12, x, 0, back, M.wall); box(0.12, 2.5, d, x - w / 2, 0, z, M.wall); box(0.12, 2.5, d, x + w / 2, 0, z, M.wall);
    box(w, 0.45, 0.14, x, 2.5, z + (face * d) / 2, tint, false);
    box(1.3, 1, 0.6, x - w / 4, 0, z + face * d * 0.22, r() > 0.5 ? tint : M.wall);
    if (tall) box(1.1, 4.6, 1.1, x + w / 3.4, 0, z - face * d * 0.2, tint);
  };
  const boothField = ([x0, z0, x1, z1], skip) => {
    const bw = 4, bd = 3.4, aisle = 3.4;
    for (let z = z0 + 2.2 + bd; z + bd < z1 - 1; z += bd * 2 + aisle) {
      let n = 0;
      for (let x = x0 + 2.4 + bw / 2; x + bw / 2 < x1 - 2; x += bw) {
        n += 1; if (n % 5 === 0) { continue; }
        for (const face of [-1, 1]) {
          const cz = z + (face * bd) / 2;
          if (skip && Math.abs(x - skip[0]) < skip[2] && Math.abs(cz - skip[1]) < skip[3]) continue;
          booth(x, cz, bw, bd, face, tints[Math.floor(r() * tints.length)], r() > 0.8);
        }
      }
    }
  };
  boothField(halls.h3, [69.6, 11.5, 8, 7.5]); boothField(halls.h4);

  // Northwind island stand: the destination
  const nw = new Group(); scene.add(nw);
  box(9, 0.22, 7, 69.6, 0, 11.5, M.ink, false);
  box(9, 3.6, 0.3, 69.6, 0, 8.2, M.wall); box(2.2, 6.2, 2.2, 66.4, 0, 9.6, M.brand); box(3.4, 1.05, 1, 71.6, 0, 13, M.wall); box(1.6, 1.3, 1.6, 68, 0, 13.2, M.soft);
  const arm = box(0.5, 0.5, 2.6, 68, 1.9, 12.6, M.brand); arm.rotation.x = -0.5;
  const nwTag = label('Northwind Robotics · B-214', look.ink, look.onInk, 2.6); nwTag.position.set(69.6, 8.6, 9.5); scene.add(nwTag);

  // Hall 1: stage, screen, seats
  box(16, 1, 5.5, 16, 0, 4.2, M.ink); box(13, 5.4, 0.4, 16, 1, 1.4, M.brand); box(0.5, 8, 0.5, 8.6, 0, 2.2, M.ink); box(0.5, 8, 0.5, 23.4, 0, 2.2, M.ink); box(15.4, 0.5, 0.5, 16, 8, 2.2, M.ink);
  box(1, 1.2, 0.7, 12, 1, 5.2, M.wall);
  { const c = document.createElement('canvas'); c.width = 1040; c.height = 432; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 1040, 432); g.addColorStop(0, look.brand); g.addColorStop(1, look.ink); x.fillStyle = g; x.fillRect(0, 0, 1040, 432);
    x.fillStyle = '#fff'; x.font = '500 34px Geist, system-ui, sans-serif'; x.fillText('11:00 · MAIN STAGE', 60, 110); x.font = '400 84px Outfit, Geist, system-ui, sans-serif'; x.fillText('Robots on the', 60, 250); x.fillText('warehouse floor', 60, 345);
    const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; const scr = new Mesh(new PlaneGeometry(12.6, 5.1), new MeshBasicMaterial({ map: tex })); scr.position.set(16, 3.7, 1.62); scene.add(scr); }
  const seats = new InstancedMesh(geo, M.soft, 9 * 18), o = new Object3D(); let k = 0;
  for (let row = 0; row < 9; row++) for (let c = 0; c < 18; c++) { if (c === 8 || c === 9) { o.scale.set(0, 0, 0); } else { o.scale.set(0.62, 0.9, 0.62); } o.position.set(7 + c * 1.05, 0.45, 9.4 + row * 1.3); o.updateMatrix(); seats.setMatrixAt(k++, o.matrix); }
  seats.castShadow = true; seats.receiveShadow = true; scene.add(seats);

  // Hall 2: two rooms
  wall(45.6, 0, 45.6, 17);
  for (const cx of [40.4, 50.8]) { box(5.4, 2.6, 0.2, cx, 1, 0.6, M.ink); for (let row = 0; row < 5; row++) for (let c = 0; c < 6; c++) box(0.6, 0.85, 0.6, cx - 2.9 + c * 1.15, 0, 5 + row * 1.5, M.soft); }

  // Registration: desks, backdrop, lounge
  for (let i = 0; i < 6; i++) box(3, 1.1, 1.1, 50 + i * 4.6, 0, 43, i % 2 ? M.wall : M.soft);
  box(26, 3.6, 0.3, 61.5, 0, 47.5, M.wall); box(26, 0.6, 0.34, 61.5, 3.6, 47.5, M.brand, false);
  const table = new CylinderGeometry(0.9, 0.9, 1.05, 24);
  for (const [x, z] of [[47, 34], [51, 36.5], [74, 34.5], [70.5, 37]]) { const t = new Mesh(table, M.wall); t.position.set(x, 0.52, z); t.castShadow = true; t.receiveShadow = true; scene.add(t); }

  // people, for scale
  const rp = rnd(21), N = 150, bodyG = new CylinderGeometry(0.22, 0.28, 1.25, 10), headG = new SphereGeometry(0.2, 12, 10);
  const pm = new MeshStandardMaterial({ roughness: 1 }), bodies = new InstancedMesh(bodyG, pm, N), heads = new InstancedMesh(headG, mat(look.dark ? '#D8C3B4' : '#E7D3C4'), N);
  const cols = [look.ink, look.ink, '#5B6270', '#8A909C', look.brand, '#2E9B45', '#C9CED8'].map((c) => new Color(c));
  const spots = [[0, 24.6, 80, 29], [60, 1, 79, 23], [1, 30.5, 39, 52.5], [44, 30.5, 79, 42], [6, 9, 26, 21], [62, 14.2, 77, 17.5]];
  for (let i = 0; i < N; i++) {
    const s = spots[i < 46 ? 0 : i < 70 ? 1 : i < 100 ? 2 : i < 122 ? 3 : i < 138 ? 5 : 4], x = s[0] + rp() * (s[2] - s[0]), z = s[1] + rp() * (s[3] - s[1]);
    o.scale.set(1, 1, 1); o.position.set(x, 0.63, z); o.updateMatrix(); bodies.setMatrixAt(i, o.matrix); bodies.setColorAt(i, cols[Math.floor(rp() * cols.length)]);
    o.position.set(x, 1.47, z); o.updateMatrix(); heads.setMatrixAt(i, o.matrix);
  }
  bodies.castShadow = true; heads.castShadow = true; scene.add(bodies, heads);

  // hall signs
  for (const [t, x, z, y] of [['Hall 1', 16, 12, 12], ['Hall 2', 45.6, 12, 8], ['Hall 3', 69.6, 20, 12.5], ['Hall 4', 20, 41.6, 9], ['Registration', 61.6, 41.6, 8]]) { const s = label(t, look.surface, look.ink, 2.8); s.position.set(x, y, z); scene.add(s); }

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
  const pinAt = { all: null, rg: null, h3: [69.6, 10.4, 11.5], h1: [16, 8.8, 4.2], h2: [45.6, 5, 4], h4: [20, 5.5, 41.6] };

  // camera rig: fly between stops, drag to look around the current one
  const cam = { pos: new Vector3(...STOPS[0].pos), at: new Vector3(...STOPS[0].at) }, from = { pos: new Vector3(), at: new Vector3() }, to = { pos: new Vector3(), at: new Vector3() };
  let t0 = 0, dur = 0, yaw = 0, pitch = 0, zoom = 1, raf = 0, alive = true, stopId = 'all';
  const goTo = (s, ms = 1900) => { from.pos.copy(cam.pos); from.at.copy(cam.at); to.pos.set(...s.pos); to.at.set(...s.at); t0 = performance.now(); dur = ms; yaw = 0; pitch = 0; zoom = 1; stopId = s.id; renderer.shadowMap.needsUpdate = true;
    const p = pinAt[s.id]; pin.visible = !!p; if (p) pin.position.set(p[0], p[1], p[2]); };
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 56 : 42; camera.updateProjectionMatrix(); };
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

export function Viewer3D({ start = 'rg', onClose }) {
  const host = useRef(null), api = useRef(null), [at, setAt] = useState(0), [failed, setFailed] = useState(false);
  useEffect(() => {
    const app = host.current.closest('.app') || document.body, cs = getComputedStyle(app), g = (n, d) => (cs.getPropertyValue(n).trim() || d);
    const dark = app.dataset.scheme === 'dark';
    const look = { dark, bg: dark ? '#0F1114' : '#E9EAEE', ground: dark ? '#14171B' : '#E3E4E9', slab: dark ? '#1C2026' : '#F4F4F2', surface: dark ? '#2A2F37' : '#FFFFFF', soft: dark ? '#3A404A' : '#D9DBE1', ink: dark ? '#E9EAEE' : '#16181D', onInk: dark ? '#16181D' : '#FFFFFF', brand: g('--brand', '#FF5A36'), carpet: dark ? '#22262D' : '#DCDDE3' };
    try { api.current = build(host.current, look); } catch (e) { setFailed(true); return undefined; }
    const i = Math.max(1, STOPS.findIndex((s) => s.id === start));
    const t = setTimeout(() => { api.current?.goTo(STOPS[i], 2600); setAt(i); }, 700);
    return () => { clearTimeout(t); api.current?.destroy(); api.current = null; };
  }, []);
  const go = (i) => { const n = (i + STOPS.length) % STOPS.length; setAt(n); api.current?.goTo(STOPS[n]); };
  const s = STOPS[at];
  return html`<div class="screen tour">
    <div class="tour-gl" ref=${host}></div>
    ${failed ? html`<p class="tour-fail">3D view needs WebGL, which this browser has switched off.</p>` : null}
    <header class="tour-top"><button class="round glass" aria-label="Close 3D view" onClick=${onClose}><${X} size=18 /></button><span class="tour-hint"><${Move3d} size=14 />Drag to look around</span></header>
    <div class="tour-card glass-strong">
      <div class="tour-stop"><button class="round" aria-label="Previous stop" onClick=${() => go(at - 1)}><${ChevronLeft} size=18 /></button>
        <span key=${s.id} class="tour-txt"><strong>${s.name}</strong><small>${s.sub}</small></span>
        ${s.walk ? html`<span class="walk"><${Footprints} size=13 /><b>${s.walk}</b> min</span>` : null}
        <button class="round" aria-label="Next stop" onClick=${() => go(at + 1)}><${ChevronRight} size=18 /></button></div>
      <div class="tour-dots" role="group" aria-label="Stops">${STOPS.map((x, i) => html`<button key=${x.id} class=${i === at ? 'is-on' : ''} aria-pressed=${i === at} aria-label=${x.name} onClick=${() => go(i)}></button>`)}</div>
    </div>
  </div>`;
}
