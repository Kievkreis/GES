// 3D view of the venue: a white architectural model you fly through, stop by stop.
// The scene is built in code (no imported models), so it follows the event theme.
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, Mesh, SphereGeometry, ConeGeometry, RingGeometry, CircleGeometry, PlaneGeometry,
  MeshBasicMaterial, Vector3, CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace, Group, DoubleSide, Raycaster, Vector2, BufferGeometry, BufferAttribute, TextureLoader, LinearFilter,
} from 'three';
import { X, Footprints, Maximize2, LocateFixed, Play, Pause, Layers, Hand } from './icons.js';
import { Plan, zone, W, D } from './venue.js';
import { html } from './ui.js';

const CAMS = {
  all: [[126, 86, 112], [45, 0, 31]], entry: [[60, 5.5, 42.5], [66.5, 1.5, 52]], avenue: [[44, 2.6, 60], [44, 3, 30]], cafe: [[52, 6.5, 45.5], [66, 1.5, 35]], robotics: [[62, 6, 25.5], [69.6, 2.4, 12.5]],
  forum: [[45, 9.5, 24.5], [45, 1, 7.5]], stage: [[17, 9, 33.5], [17, 3.6, 4]], lounge: [[17, 11, 26.5], [17, 1, 37]], gallery: [[38.5, 6, 49.5], [18, 1.2, 46]],
};
export const STOPS = [{ id: 'all', name: 'Whole show floor', sub: 'Fiera Milano · Pavilion 3', icon: Layers }, ...['entry', 'avenue', 'cafe', 'robotics', 'forum', 'stage', 'lounge', 'gallery'].map((id) => zone(id))]
  .map((s) => ({ ...s, pos: CAMS[s.id][0], at: CAMS[s.id][1] }));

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

function build(el, look, onReady, onCam, onPick) {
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
    // exhibitor names on the booth fascias and along the gallery wall
    const plate = (text, x, y, z, ry, h = 0.27) => { const c = document.createElement('canvas'), q = c.getContext('2d'); q.font = '600 56px Geist, system-ui, sans-serif'; c.width = Math.ceil(q.measureText(text).width) + 8; c.height = 72;
      q.font = '600 56px Geist, system-ui, sans-serif'; q.fillStyle = '#2B2722'; q.textBaseline = 'middle'; q.fillText(text, 4, 38); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
      const m = new Mesh(new PlaneGeometry((h * c.width) / 72, h), new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); };
    const NAMES = ['Kestrel Fleet', 'Haldane', 'Orbit AMR', 'Lumen Cold', 'Baltic Pallet', 'Corvid', 'Atlas Freight', 'Nordlift', 'Tessel', 'Varo', 'Pallex', 'Fenwick', 'Sable', 'Helio', 'Quanta', 'Mistral'];
    for (let i = 0; i < 8; i++) plate(NAMES[i], 5.4 + i * 4.3 - 0.9, 2.71, 52.84, Math.PI);
    for (let i = 0; i < 4; i++) { plate(NAMES[8 + i], 60.66, 2.71, 4.4 + i * 4.2 + 0.9, Math.PI / 2); plate(NAMES[12 + i], 79.34, 2.71, 4.4 + i * 4.2 - 0.9, -Math.PI / 2); }
    const SUB = ['Meridian Labs', 'Fleet Academy', 'Cold Chain Lab', 'Robotics Hub', 'Startup Row', 'Meridian Ventures', 'Data Commons'];
    for (let k = 0; k < 13; k++) { const i = k * 3 + 1, t0 = i / 40, t1 = (i + 1) / 40, x0 = 5 + t0 * 30, z0 = 46 + Math.sin(t0 * Math.PI * 3) * 2.6, x1 = 5 + t1 * 30, z1 = 46 + Math.sin(t1 * Math.PI * 3) * 2.6, a = Math.atan2(z1 - z0, x1 - x0), nx = -Math.sin(a), nz = Math.cos(a);
      for (const sd of [-1, 1]) plate(SUB[(k + (sd > 0 ? 3 : 0)) % SUB.length], (x0 + x1) / 2 + nx * sd * 0.2, 2.2, (z0 + z1) / 2 + nz * sd * 0.2, Math.atan2(nx * sd, nz * sd), 0.2); }
    onReady?.();
  }).catch(() => onReady?.(true));
  // soft ground under the slab
  { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const gr = x.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(60,52,40,.30)'); gr.addColorStop(1, 'rgba(60,52,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const sh = new Mesh(new PlaneGeometry(150, 118), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(42, -0.4, 29); scene.add(sh); }

  const tags = [];
  for (const [id, t, x, z, y] of [['stage', 'Main Stage', 17, 5, 10.2], ['forum', 'Forum', 45, 8.5, 5], ['avenue', 'Innovation Avenue', 44, 41, 8], ['lounge', 'Meeting Lounge', 17, 35, 6.4], ['gallery', 'Gallery', 20, 46, 4.2], ['cafe', 'Lounge & Café', 64, 36.6, 6.6], ['entry', 'Registration', 66, 53, 5.4], ['robotics', 'Northwind · B-214', 69.6, 12.5, 8.2]]) {
    const sp = label(t, id === 'robotics' ? '#16181D' : '#FFFFFF', id === 'robotics' ? '#FFFFFF' : '#16181D', 3.0); sp.position.set(x, y, z); sp.userData.id = id; scene.add(sp); tags.push(sp); }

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
  let moved = 0; const ray = new Raycaster(), ndc = new Vector2();
  const down = (e) => { drag = [e.clientX, e.clientY]; moved = 0; dom.setPointerCapture?.(e.pointerId); onPick?.(null); };
  const move = (e) => { if (!drag) return; moved += Math.abs(e.clientX - drag[0]) + Math.abs(e.clientY - drag[1]); yaw = Math.max(-1.1, Math.min(1.1, yaw - (e.clientX - drag[0]) * 0.006)); pitch = Math.max(-0.45, Math.min(0.6, pitch + (e.clientY - drag[1]) * 0.004)); drag = [e.clientX, e.clientY]; };
  let lastTap = 0;
  // Double-click or double-tap: fly in to that spot on the floor; again, fly back out to the whole hall.
  const focus = (e) => {
    if (stopId === 'free') { onPick?.('__overview'); return; }
    const r = dom.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -0.02) return;
    const k = -o.y / d.y, px = Math.max(2, Math.min(W - 2, o.x + d.x * k)), pz = Math.max(2, Math.min(D - 2, o.z + d.z * k));
    let dx = camera.position.x - px, dz = camera.position.z - pz; const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
    onPick?.('__free'); goTo({ id: 'free', pos: [px + dx * 17, 12, pz + dz * 17], at: [px, 1.6, pz] }, 1200);
  };
  const up = (e) => { const was = drag; drag = null; if (!was || moved > 8 || !e) return;
    const now = performance.now(); if (e.pointerType !== 'mouse' && now - lastTap < 330) { lastTap = 0; focus(e); return; } lastTap = now;
    const r = dom.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(tags, false)[0]; if (hit) onPick?.(hit.object.userData.id); };
  const wheel = (e) => { e.preventDefault(); zoom = Math.max(0.55, Math.min(1.5, zoom * (e.deltaY > 0 ? 1.07 : 0.93))); };
  dom.addEventListener('dblclick', (e) => { e.preventDefault(); lastTap = 0; focus(e); }); dom.addEventListener('pointerdown', down); dom.addEventListener('pointermove', move); dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up); dom.addEventListener('wheel', wheel, { passive: false });
  const ro = new ResizeObserver(size); ro.observe(el); size(); raf = requestAnimationFrame(frame);
  return { goTo, destroy: () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); scene.traverse((n) => { n.geometry?.dispose?.(); if (n.material) { n.material.map?.dispose?.(); n.material.dispose?.(); } }); renderer.dispose(); renderer.forceContextLoss?.(); dom.remove(); } };
}

export function Viewer3D({ start = 'entry', onClose }) {
  const host = useRef(null), api = useRef(null), me = useRef(null), rail = useRef(null), lock = useRef(0), timer = useRef(0), atRef = useRef(0), back = useRef(1);
  const [at, setAt] = useState(0), [state, setState] = useState('loading'), [tour, setTour] = useState(false), [hint, setHint] = useState(true);
  const go = (i, ms) => { const n = (i + STOPS.length) % STOPS.length; atRef.current = n; setAt(n); api.current?.goTo(STOPS[n], ms); };
  useEffect(() => {
    const i = Math.max(1, STOPS.findIndex((s) => s.id === start)); let t = 0;
    const cam = (x, z, a) => { const el = me.current; if (!el) return; el.style.left = `${(Math.max(-3, Math.min(W + 3, x)) / W) * 100}%`; el.style.top = `${(Math.max(-3, Math.min(D + 6, z)) / D) * 100}%`; el.style.transform = `translate(-50%, -50%) rotate(${(-a * 180 / Math.PI + 180).toFixed(1)}deg)`; };
    const pick = (id) => { setTour(false); setHint(false); if (id === '__free') return; if (id === '__overview') { go(0, 1300); return; } if (id === '__out') { if (atRef.current) { back.current = atRef.current; go(0); } else go(back.current || 1); } else if (id) go(STOPS.findIndex((s) => s.id === id)); };
    try { api.current = build(host.current, { bg: '#E7E4DE' }, (err) => { setState(err ? 'failed' : 'ready'); if (!err) t = setTimeout(() => go(i, 2800), 500); }, cam, pick); } catch (e) { setState('failed'); return undefined; }
    return () => { clearTimeout(t); api.current?.destroy(); api.current = null; };
  }, []);
  // the card rail follows the current stop, and scrolling the rail changes the stop
  useEffect(() => { const r = rail.current, el = r?.children[at]; if (!el) return; lock.current = Date.now(); r.scrollTo({ left: el.offsetLeft - (r.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' }); }, [at]);
  const onScroll = () => { if (Date.now() - lock.current < 800) return; clearTimeout(timer.current); timer.current = setTimeout(() => { const r = rail.current; if (!r) return; const c = r.scrollLeft + r.clientWidth / 2; let best = 0, bd = 1e9;
    [...r.children].forEach((ch, i) => { const d = Math.abs(ch.offsetLeft + ch.offsetWidth / 2 - c); if (d < bd) { bd = d; best = i; } }); if (best !== atRef.current) { setTour(false); go(best); } }, 130); };
  // guided tour: move on every few seconds until the visitor takes over
  useEffect(() => { if (!tour) return undefined; const t = setInterval(() => go(atRef.current + 1 >= STOPS.length ? 1 : atRef.current + 1), 6500); return () => clearInterval(t); }, [tour]);
  const s = STOPS[at];
  return html`<div class="screen tour">
    <div class="tour-gl" ref=${host}></div>
    ${state === 'loading' ? html`<p class="tour-fail"><span class="tour-spin"></span>Loading the show floor…</p>` : null}
    ${state === 'failed' ? html`<p class="tour-fail">The 3D view could not start in this browser.</p>` : null}
    <header class="tour-top">
      <button class="tour-btn" aria-label="Close 3D view" onClick=${onClose}><${X} size=18 /></button>
      <span class="tour-count"><b>${at === 0 ? 'Overview' : `${at} of ${STOPS.length - 1}`}</b></span>
      <div class="tour-map"><${Plan} mini sel=${s.id} route=${false} meRef=${me} onPick=${(id) => { setTour(false); go(STOPS.findIndex((p) => p.id === id)); }} /></div>
    </header>
    <div class="tour-tools" role="toolbar" aria-label="View">
      <button class=${`tour-btn ${at === 0 ? 'is-on' : ''}`} aria-label="Whole show floor" onClick=${() => { setTour(false); go(0); }}><${Maximize2} size=17 /></button>
      <button class="tour-btn" aria-label="Back to where you are" onClick=${() => { setTour(false); go(1); }}><${LocateFixed} size=18 /></button>
      <button class=${`tour-btn ${tour ? 'is-on' : ''}`} aria-label=${tour ? 'Pause the guided tour' : 'Play a guided tour'} aria-pressed=${tour} onClick=${() => { setHint(false); setTour(!tour); if (!tour && at === 0) go(1); }}><${tour ? Pause : Play} size=17 /></button>
    </div>
    ${hint && state === 'ready' ? html`<p class="tour-tip"><${Hand} size=13 />Drag to look. Double-tap a spot to zoom in or out.</p>` : null}
    <div class="tour-rail" ref=${rail} onScroll=${onScroll}>
      ${STOPS.map((x, i) => { const I = x.icon; return html`<button key=${x.id} class=${`tour-stopcard ${i === at ? 'is-on' : ''}`} aria-pressed=${i === at} onClick=${() => { setTour(false); go(i); }}>
        <span class="row-ico"><${I} size=18 /></span>
        <span class="tour-txt"><strong>${x.name}</strong><small>${x.sub}</small></span>
        ${x.walk ? html`<span class="walk"><${Footprints} size=12 /><b>${x.walk}</b> min</span>` : null}</button>`; })}
    </div>
  </div>`;
}
