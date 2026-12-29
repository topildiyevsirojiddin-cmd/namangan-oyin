// Mashina modellari (o'zimiz yasagan, a/cars.bin)
import * as THREE from 'three';
export function parseCars(ab) {
  const n = new DataView(ab).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), B = 4 + n, pad = x => (x + 3) & ~3;
  const geo = o => { if (!o) return null; let p = B + o.o; const g = new THREE.BufferGeometry(), N = o.n; const take = (T, k) => { const a = new T(ab, p, N * k); p = pad(p + a.byteLength); return a; }; const v = take(Int16Array, 4), P = new Float32Array(N * 3); for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = v[i * 4 + k] / 2500; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(take(Int8Array, 4), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(take(Uint8Array, 4), 4, true)); g.setAttribute('q', new THREE.BufferAttribute(take(Uint8Array, 4), 4, false)); g.setIndex(new THREE.BufferAttribute(new (N > 65535 ? Uint32Array : Uint16Array)(ab, p, o.t), 1)); g.computeBoundingSphere(); return g; };
  const R = {}; for (const k in H) { const e = H[k]; R[k] = { spec: e.spec, plates: e.plates, lod: e.lod.map(l => ({ paint: geo(l.paint), trim: geo(l.trim), glass: geo(l.glass) })), wheel: e.wheel.map(geo) }; } return R;
}
