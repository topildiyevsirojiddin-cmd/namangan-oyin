// Odamlar: Microsoft Rocketbox modellari (MIT), skelet animatsiyasi
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SK from 'three/addons/utils/SkeletonUtils.js';
import * as T from './tex.js';
const buf = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++)u[i] = b.charCodeAt(i); return u.buffer; };
export class People {
  constructor(scene) { this.scene = scene; this.list = []; this.src = {}; this.clips = { m: {}, f: {} }; this.pool = {}; this.n = 0; }
  async load(J, tex) {
    const L = new GLTFLoader(), P = s => L.parseAsync(buf(s), ''); await Promise.all([...Object.entries(J.av).map(async ([k, s]) => { const g = (await P(s)).scene, t = tex[k]; const mat = new THREE.MeshStandardMaterial({ map: t, roughness: .82, alphaTest: .45, side: 2, envMapIntensity: .8 }); g.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } }); this.src[k] = g; }), ...Object.entries(J.an).map(async ([k, s]) => { const c = (await P(s)).animations[0]; this.clips[k[0]][k.slice(2)] = c; })]);
    for (const g of 'mf') for (const k in this.clips[g]) { const c = this.clips[g][k]; c.name = k; if (k === 'walk' || k === 'run') { let S = 0; for (const t of c.tracks) if (/\.position$/.test(t.name)) { const V = t.values, T = t.times, n = T.length - 1, T0 = T[0], D = T[n] - T0 || 1, d = [0, 1, 2].map(q => V[n * 3 + q] - V[q]), l = Math.hypot(...d); if (l < .5) continue; S = l; for (let i = 0; i <= n; i++) for (let q = 0; q < 3; q++) V[i * 3 + q] -= d[q] * (T[i] - T0) / D; c.t0 = T0; } c.stride = S || (k === 'walk' ? 1.3 : 2.1); } }
    const dt = T.tex(T.canvas(256, 128, g => { g.fillStyle = '#101010'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#f4f4ee'; g.fillStyle = '#f4f4ee'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(32 + i * 64, 58, 13, 32, .5, 0, 7); g.fill(); g.fillStyle = '#101010'; g.beginPath(); g.ellipse(35 + i * 64, 52, 6, 20, .5, 0, 7); g.fill(); g.fillStyle = '#f4f4ee'; } g.fillRect(0, 112, 256, 5); })); this.hatM = new THREE.MeshStandardMaterial({ map: dt, roughness: .9 }); this.hatG = new THREE.CylinderGeometry(.078, .108, .085, 4, 1).rotateY(Math.PI / 4);
  }
  heroes(H) { // haykal: uch polvon (hero.json), o'z kompozitsiyamiz
    fetch('./a/hero.json').then(r => r.json()).then(j => { const g = new THREE.BufferGeometry(), P = new Int16Array(buf(j.p)), n = P.length, F = new Float32Array(n); for (let i = 0; i < n; i++) F[i] = P[i] / 10000; g.setAttribute('position', new THREE.BufferAttribute(F, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf(j.n)), 3, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf(j.i)), 1)); const m = new THREE.Mesh(g, H.m); m.castShadow = m.receiveShadow = true; m.scale.setScalar(H.s || 3.1); m.position.set(H.x, H.y, H.z); m.rotation.y = H.ry; this.scene.add(m); this.hero = m; }).catch(() => { });
  }
  add(o = {}) { const f = o.f ?? Math.random() < .5, kinds = f ? ['f0', 'f1', 'f2', 'f3', 'f4', 'f0'] : ['m1', 'm2', 'm3', 'm4', 'm0']; const p = { f, kind: o.kind || kinds[Math.random() * kinds.length | 0], x: 0, z: 0, y: .2, h: 0, v: 0, ph: Math.random() * 3, hat: !f && Math.random() < .4, sc: .97 + Math.random() * .06, sit: 0, wave: 0, down: 0, mode: 'walk', ...o }; this.list.push(p); return p; }
  remove(p) { this.free(p); this.list.splice(this.list.indexOf(p), 1); }
  free(p) { if (p.m) { p.m.g.visible = false; this.scene.remove(p.m.g); (this.pool[p.kind] ||= []).push(p.m); p.m = null; } }
  body(p) {
    let m = this.pool[p.kind]?.pop(); if (!m) { const g = new THREE.Group(), s = SK.clone(this.src[p.kind]); g.add(s); const mx = new THREE.AnimationMixer(s), a = {}, C = this.clips[p.kind[0] === 'f' ? 'f' : 'm']; for (const k in C) { a[k] = mx.clipAction(C[k]); a[k].play(); a[k].setEffectiveWeight(0); } let hd; s.traverse(o => { if (/Head$/.test(o.name) && o.isBone) hd = o; }); m = { g, s, mx, a, hd, w: { idle: 1, walk: 0, run: 0, wave: 0, sit: 0 } }; if (hd) { const h = new THREE.Mesh(this.hatG, this.hatM); h.castShadow = true; hd.add(h); m.hat = h; } }
    if (m.hat) m.hat.visible = !!p.hat; m.g.visible = true; m.mx.setTime(p.ph); this.scene.add(m.g); p.m = m; m.fresh = 1; if (m.hat && !m.hatDone) this.fitHat(m); return m;
  }
  fitHat(m) { // do'ppini boshning ustiga dunyo koordinatasida o'rnatish
    m.g.position.set(0, 0, 0); m.g.rotation.set(0, 0, 0); m.g.scale.setScalar(1); m.g.updateMatrixWorld(true); const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(); m.hd.matrixWorld.decompose(p, q, s); const w = new THREE.Matrix4().makeRotationX(-.12).setPosition(p.x, p.y + .2, p.z + .015), l = new THREE.Matrix4().copy(m.hd.matrixWorld).invert().multiply(w); l.decompose(m.hat.position, m.hat.quaternion, m.hat.scale); m.hatDone = 1; }
  sync(cam, dt, look, far = 130) {
    const fx = Math.sin(look), fz = Math.cos(look); this.fr = (this.fr || 0) + 1; let i = 0;
    for (const p of this.list) {
      i++; const dx = p.x - cam.x, dz = p.z - cam.z, d = Math.hypot(dx, dz), vis = !p.hidden && d < far && (d < 12 || dx * fx + dz * fz > -6); if (!vis) { if (p.m) { if (d > far + 20 || p.hidden) this.free(p); else p.m.g.visible = false; } continue; }
      const m = p.m || this.body(p); m.g.visible = true; m.g.position.set(p.x, p.y, p.z); m.g.rotation.set(0, p.h, 0); m.g.scale.setScalar(p.sc); if (p.down) { m.g.rotation.order = 'YXZ'; m.g.rotation.x = -1.45 * p.down; m.g.position.y += .14 * p.down; }
      const v = p.down ? 0 : p.v, run = Math.min(1, Math.max(0, (v - 2) / 1.1)), mv = Math.min(1, v / .5), W = { idle: 0, walk: 0, run: 0, wave: 0, sit: 0 }; if (p.sit) W.sit = 1; else if (p.wave && v < .3) W.wave = 1; else { W.idle = 1 - mv; W.walk = mv * (1 - run); W.run = mv * run; } const k = m.fresh ? 1 : 1 - Math.exp(-9 * dt); m.fresh = 0; for (const q in W) { m.w[q] += (W[q] - m.w[q]) * k; m.a[q].setEffectiveWeight(m.w[q]); } { // qadam fazasi umumiy: oyoq tezligi yurish tezligiga teng, yurish va yugurish bir oyoqdan boshlanadi
        const cw = m.a.walk.getClip(), cr = m.a.run.getClip(), R = m.w.run / Math.max(.001, m.w.run + m.w.walk), L = (cw.stride * (1 - R) + cr.stride * R) * p.sc * (1 + Math.max(0, v - 2.8) * .2); p.gp = ((p.gp ?? p.ph % 1) + v / L * dt) % 1; m.a.walk.timeScale = m.a.run.timeScale = 0; const at = (c, g) => { const a = c.t0 || 0; return a + g * (c.duration - a) * .9999; }; m.a.walk.time = at(cw, p.gp); m.a.run.time = at(cr, (p.gp + (p.f ? .04 : .065)) % 1); }
      p.acc = (p.acc || 0) + dt; const st = d < 55 ? 1 : d < 95 ? 2 : 3; if ((this.fr + i) % st === 0) { m.mx.update(p.acc); p.acc = 0; }
    }
  }
}
