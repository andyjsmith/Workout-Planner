/* Tiny 3D renderer for the exercise pictures. Shapes are distance functions, drawn by ray marching with an
 * orthographic camera, then outlined where the shape, depth or surface direction changes.
 *
 * Scenes use the units of poses.js (x forward, y down with the floor at 114, z to the person's right).
 * Inside the engine everything is centimetres with y up. */
const S = 1.75;
const J = (x, y, z = 0) => [x * S, (114 - y) * S, z * S];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => add(a, mul(sub(b, a), t));

/* ---------- distance functions ---------- */
function cone(a, b, r1, r2) { // capsule with a different radius at each end
  const ba = sub(b, a), l2 = dot(ba, ba);
  if (l2 < (r1 - r2) ** 2 + 0.01) return (x, y, z) => Math.hypot(x - a[0], y - a[1], z - a[2]) - Math.max(r1, r2);
  const rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2, [bx, by, bz] = ba, [ax, ay, az] = a, k2 = Math.sign(rr) * rr * rr;
  return (x, y, z) => {
    const px = x - ax, py = y - ay, pz = z - az, yy = px * bx + py * by + pz * bz, zz = yy - l2;
    const ux = px * l2 - bx * yy, uy = py * l2 - by * yy, uz = pz * l2 - bz * yy, x2 = ux * ux + uy * uy + uz * uz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = k2 * x2;
    if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
    return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
  };
}
const ell = (c, r) => (x, y, z) => {
  const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = Math.sqrt(a * a + b * b + d * d), p = a / r[0], q = b / r[1], s = d / r[2];
  return k0 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / Math.sqrt(p * p + q * q + s * s);
};
function obox(c, ex, ey, h, r) { // box with axes ex, ey and their cross product
  const ez = cross(ex, ey);
  return (x, y, z) => {
    const p = x - c[0], q = y - c[1], s = z - c[2];
    const a = Math.abs(p * ex[0] + q * ex[1] + s * ex[2]) - h[0] + r, b = Math.abs(p * ey[0] + q * ey[1] + s * ey[2]) - h[1] + r, d = Math.abs(p * ez[0] + q * ez[1] + s * ez[2]) - h[2] + r;
    const A = a > 0 ? a : 0, B = b > 0 ? b : 0, D = d > 0 ? d : 0;
    return Math.sqrt(A * A + B * B + D * D) + Math.min(Math.max(a, b, d), 0) - r;
  };
}
function cyl(a, b, r, rd) {
  const ba = sub(b, a), L = len(ba), u = mul(ba, 1 / L);
  return (x, y, z) => {
    const p = x - a[0], q = y - a[1], s = z - a[2], t = p * u[0] + q * u[1] + s * u[2], e = Math.sqrt(Math.max(0, p * p + q * q + s * s - t * t)) - r + rd, h = Math.abs(t - L / 2) - L / 2 + rd;
    return Math.hypot(Math.max(e, 0), Math.max(h, 0)) + Math.min(Math.max(e, h), 0) - rd;
  };
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const blend = (list, k) => (x, y, z) => { let d = 1e9; for (let i = 0; i < list.length; i++) d = smin(d, list[i](x, y, z), k); return d; };

const COL = {
  skin: [238, 241, 242], hair: [62, 75, 82], shorts: [127, 142, 150], shoe: [62, 75, 82], sole: [250, 250, 250], steel: [128, 144, 153], light: [196, 206, 211],
  pad: [47, 111, 208], stack: [165, 178, 184], ink: [20, 33, 31], red: [226, 48, 30], pink: [244, 164, 151], pin: [240, 180, 41], cable: [38, 50, 58], iron: [72, 86, 94], dark: [52, 64, 71],
};
let next = 10;
// ext: [point, radius] pairs that bound the shape
const obj = (f, col, ext, o = {}) => {
  const c = mul(ext.reduce((s, [p]) => add(s, p), [0, 0, 0]), 1 / ext.length);
  return { f, col, ext, c, r: Math.max(...ext.map(([p, r]) => len(sub(p, c)) + r)), id: next++, ...o };
};

/* ---------- parts for building equipment (scene units) ---------- */
const X1 = [1, 0, 0], Y1 = [0, 1, 0];
const K = {
  // square tube through points in the side plane, repeated at every z in zs
  beam(zs, pts, w = 3.6, col = COL.steel) {
    const out = [];
    for (const z of [].concat(zs)) for (let i = 0; i + 3 < pts.length; i += 2) {
      const a = J(pts[i], pts[i + 1], z), b = J(pts[i + 2], pts[i + 3], z), u = nrm(sub(b, a)), h = w * S / 2;
      out.push(obj(obox(mix(a, b, 0.5), u, [-u[1], u[0], 0], [len(sub(b, a)) / 2 + h * 0.98, h, h + (i % 4) * 0.03], 0.7), col, [[a, h * 1.5], [b, h * 1.5]]));
    }
    return out;
  },
  cross(x, y, z = 12, w = 3.6, z1 = -z, col = COL.steel) { // tube across
    const a = J(x, y, z1), b = J(x, y, z), h = w * S / 2 + 0.12;
    return [obj(obox(mix(a, b, 0.5), X1, Y1, [h, h, len(sub(b, a)) / 2 + h], 0.7), col, [[a, h * 1.7], [b, h * 1.7]])];
  },
  rod(p, q, r = 1, col = COL.light) { const a = J(...p), b = J(...q); return [obj(cyl(a, b, r * S, Math.min(0.5, r * S * 0.4)), col, [[a, r * S * 1.1], [b, r * S * 1.1]])]; },
  rope(pts, r = 0.95, col = COL.pad) { // smooth chain of round segments
    const P = pts.map((p) => J(...p));
    return P.slice(1).map((b, i) => obj(cone(P[i], b, r * S, r * S), col, [[P[i], r * S], [b, r * S]], { id: -1 })).map((o, i, l) => { o.id = l[0].id === -1 ? (l[0].id = next++) : l[0].id; return o; });
  },
  cable(...pts) { return K.rope(pts, 0.42, COL.cable); },
  // upholstered slab along a segment of the side plane; hz half width across
  pad(x1, y1, x2, y2, hz = 8.5, w = 6.5, z = 0, col = COL.pad, rd = 3) {
    const a = J(x1, y1, z), b = J(x2, y2, z), u = nrm(sub(b, a)), L = len(sub(b, a)) / 2 + 3.5;
    return [obj(obox(mix(a, b, 0.5), u, [-u[1], u[0], 0], [L, w * S / 2, hz * S], Math.min(rd, w * S / 2.1)), col, [[J(x1, y1, z - hz), w * S / 2 + 2], [J(x1, y1, z + hz), w * S / 2 + 2], [J(x2, y2, z - hz), w * S / 2 + 2], [J(x2, y2, z + hz), w * S / 2 + 2]])];
  },
  slab(x1, y1, x2, y2, hz, w = 3, col = COL.steel, z = 0) { return K.pad(x1, y1, x2, y2, hz, w, z, col, 0.8); },
  roller(x, y, z1, z2, r = 4.2) { return [...[[z1, z2], [-z2, -z1]].flatMap(([p, q]) => { const a = J(x, y, p), b = J(x, y, q); return [obj(cyl(a, b, r * S, 2.2), COL.pad, [[a, r * S], [b, r * S]])]; }), ...K.rod([x, y, -z2 - 0.8], [x, y, z2 + 0.8], 1.1)]; },
  disc(x, y, z, r = 13, w = 2.6, col = COL.iron, o = {}) { // weight plate, axis across
    const a = J(x, y, z - w / 2), b = J(x, y, z + w / 2), R = r * S, c = J(x, y, z);
    const paint = (px, py) => { const q = Math.hypot(px - c[0], py - c[1]) / R; return q < 0.17 ? [COL.light, 3] : q > 0.66 && q < 0.84 ? [COL.dark, 2] : [col, 0]; };
    return [obj(cyl(a, b, R, 1.1), col, [[a, R * 0.78], [b, R * 0.78], ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [add(c, [i * R, j * R, 0]), 1])], { paint, z, ...o })];
  },
  bar(x, y, r = 13, half = 38, o = {}) { // barbell across the body
    return [...K.rod([x, y, -half], [x, y, half], 0.95), ...[-1, 1].flatMap((s) => [...K.disc(x, y, s * (half - 7), r, 2.8, COL.iron, o), ...(r > 11 ? K.disc(x, y, s * (half - 3.7), r * 0.72, 2.2, COL.iron, o) : [])])];
  },
  dumbbell(p, axis = [0, 0, 1], k = 1) {
    const c = J(...p), u = nrm(axis), at = (t) => add(c, mul(u, t * k)), side = Math.abs(u[1]) > 0.8 ? X1 : Y1, ey = nrm(sub(side, mul(u, dot(side, u))));
    const headOf = (s) => { const m = at(s * 13); const f1 = obox(m, u, ey, [4.4 * k, 7.6 * k, 4.6 * k], 1.4), ez = cross(u, ey), e2 = nrm(add(mul(ey, 0.5), mul(ez, 0.866))), e3 = nrm(add(mul(ey, -0.5), mul(ez, 0.866))), f2 = obox(m, u, e2, [4.4 * k, 7.6 * k, 4.6 * k], 1.4), f3 = obox(m, u, e3, [4.4 * k, 7.6 * k, 4.6 * k], 1.4); return obj((x, y, z) => Math.min(f1(x, y, z), f2(x, y, z), f3(x, y, z)), COL.iron, [[m, 9.5 * k]], { keep: 1 }); };
    return [obj(cyl(at(-12), at(12), 1.9 * k, 0.5), COL.light, [[at(-12), 2], [at(12), 2]], { keep: 1 }), headOf(-1), headOf(1)];
  },
  kettle(p, k = 1) { // held by the handle at p
    const c = J(...p), g = (x, y, z = 0) => add(c, [z * k, y * k, x * k]);
    const f = blend([ell(g(0, -16), [10.5 * k, 10 * k, 10.5 * k]), cone(g(-6, -7), g(-5, 0), 1.9 * k, 1.8 * k), cone(g(-5, 0), g(5, 0), 1.8 * k, 1.8 * k), cone(g(5, 0), g(6, -7), 1.8 * k, 1.9 * k)], 1.5);
    const floor = c[1] - 24.5 * k;
    return [obj((x, y, z) => smax(f(x, y, z), floor - y, 1), COL.iron, [[g(0, -15), 10.6 * k], [g(0, 0), 7 * k]], { keep: 1 })];
  },
  pulley(x, y, z = 0) { const a = J(x, y, z - 1.2), b = J(x, y, z + 1.2); return [obj(cyl(a, b, 7.4, 0.9), COL.iron, [[a, 7.4], [b, 7.4]]), obj(cyl(J(x, y, z - 1.9), J(x, y, z + 1.9), 2.6, 0.6), COL.light, [[a, 3], [b, 3]])]; },
  // weight stack in its frame, centred at x, z
  stack(x, { z = 0, hz = 10, top = 14, foot = 1, detail = true } = {}) {
    const out = [...K.beam(detail || z ? [z - hz - 1.5, z + hz + 1.5] : z - hz - 1.5, [x, 112, x, top], 3.4), ...K.cross(x, top, z + hz + 1.5, 3.4, z - hz - 1.5)];
    if (foot) out.push(...K.cross(x, 112, z + hz + 5, 3.8, z - hz - 5));
    const n = detail ? 11 : 5, h = 40 / n, hx = (detail || z ? 4.6 : 7.5) * S;
    for (let i = 0; i < n; i++) { const c = J(x, 109 - (i + 0.5) * h, z); out.push(obj(obox(c, X1, Y1, [hx, h * S / 2 - (detail ? 0.35 : 0.5), (hz - 1.6) * S], 0.7), COL.stack, [[add(c, [0, 0, -hz * S * 0.75]), 9.5], [add(c, [0, 0, hz * S * 0.75]), 9.5]])); }
    if (detail) out.push(...K.rod([x, 70, z - hz * 0.5], [x, top, z - hz * 0.5], 0.75), ...K.rod([x, 70, z + hz * 0.5], [x, top, z + hz * 0.5], 0.75), ...K.rod([x - 8, 88, z], [x + 8, 88, z], 1, COL.pin));
    out.push(...K.cable([x, 70, z], [x, top, z]));
    return out;
  },
  bench(x1 = 40, x2 = 102, y = 85) { const h = y + 3; return [...K.pad(x1, y, x2, y, 7.5), ...K.beam(0, [x1 + 8, h, x1 + 8, 112]), ...K.beam(0, [x2 - 8, h, x2 - 8, 112]), ...K.beam(0, [x1 + 8, 107, x2 - 8, 107], 3), ...K.cross(x1 + 8, 112, 9), ...K.cross(x2 - 8, 112, 9)]; },
  incline() { return [...K.pad(83, 99, 98, 99, 7.5), ...K.pad(80, 95, 50, 67, 7.5), ...K.beam(0, [90, 103, 90, 112]), ...K.beam(0, [62, 84, 68, 112]), ...K.beam(0, [66, 112, 92, 112]), ...K.cross(66, 112, 9), ...K.cross(92, 112, 9)]; },
  stool(x, y = 88, w = 11, hz = 9) { return [...K.pad(x - w, y, x + w, y, hz, 4.6), ...K.beam([-hz + 2, hz - 2], [x - w + 1, y + 2, x - w + 1, 113], 2.6), ...K.beam([-hz + 2, hz - 2], [x + w - 1, y + 2, x + w - 1, 113], 2.6)]; },
  block(x1, y1, x2, y2, hz = 10, col = COL.stack) { const a = J(x1, y1), b = J(x2, y2), c = mix(a, b, 0.5), h = [Math.abs(a[0] - b[0]) / 2, Math.abs(a[1] - b[1]) / 2, hz * S]; return [obj(obox(c, X1, Y1, h, 1), col, [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((k) => [add(c, [i * h[0], j * h[1], k * h[2]]), 1]))))]; },
  mat(x1 = 20, x2 = 140) { return K.block(x1, 113, x2, 115, 17, COL.pad); },
  ball(x, y, r, z = 0) { const c = J(x, y, z); return [obj(ell(c, [r * S, r * S, r * S]), COL.pad, [[c, r * S]])]; },
};

Object.assign(K, { ell, cone, obj, blend, COL, J, dark: COL.hair });

/* ---------- person ---------- */
const L = { torso: 52.5, upper: 28.5, fore: 27, thigh: 39, shank: 37 };
function solve(a, b, l1, l2, hint) {
  let d = sub(b, a), D = len(d); const max = l1 + l2 - 0.35;
  if (D > max) { b = add(a, mul(d, max / D)); d = sub(b, a); D = max; }
  const u = mul(d, 1 / (D || 1)), al = (D * D + l1 * l1 - l2 * l2) / (2 * (D || 1)), h = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const bd = nrm(sub(hint, mul(u, dot(hint, u))));
  return { mid: add(add(a, mul(u, al)), mul(bd, h)), end: b, bd };
}
const v3 = (p, z) => [p[0], p[1], p[2] === undefined ? z : p[2]];

/* pose (scene units): h hips, l lean, hd head tilt, a hand, g ankle, e elbow, k knee, eh and kh bend directions,
 * a2, g2 and so on for the left side when it differs, az and gz half widths of hands and feet. */
function person(o, tone, flat) {
  const rad = o.l * Math.PI / 180, hip = J(o.h[0], o.h[1], o.h[2] || 0);
  const T = o.T ? nrm(o.T) : [Math.sin(rad), Math.cos(rad), 0], F = o.F ? nrm(o.F) : [Math.cos(rad), -Math.sin(rad), 0], Z = cross(F, T);
  const toW = (x, y, z) => [hip[0] + F[0] * x + T[0] * (y - 60) + Z[0] * z, hip[1] + F[1] * x + T[1] * (y - 60) + Z[1] * z, hip[2] + F[2] * x + T[2] * (y - 60) + Z[2] * z];
  const local = (f) => (x, y, z) => { const p = x - hip[0], q = y - hip[1], s = z - hip[2]; return f(p * F[0] + q * F[1] + s * F[2], p * T[0] + q * T[1] + s * T[2] + 60, p * Z[0] + q * Z[1] + s * Z[2]); };
  const sides = [1, -1].map((s) => {
    const two = (k) => s < 0 && o[k + '2'] !== undefined ? o[k + '2'] : o[k];
    const shoulder = toW(0, 111.5, 18.3 * s), hj = toW(0, 60, 8.4 * s);
    const mir = (p, z) => { const q = v3(p, z); return J(q[0], q[1], s < 0 && !(o.world) ? -q[2] : q[2]); };
    const hand = mir(two('a'), o.az ?? 11), ankle = mir(two('g'), o.gz ?? 6.5);
    const dirv = (h) => [h[0], -h[1], (h[2] || 0) * (o.world ? 1 : s)];
    // default bends: elbows as in the side view with a little flare, knees forwards
    const flatPerp = (a, b, sg) => { const d = sub(b, a), q = Math.hypot(d[0], d[1]) || 1; return [d[1] / q * sg, -d[0] / q * sg, 0]; };
    const eh = two('eh') ? dirv(two('eh')) : add(flatPerp(shoulder, hand, two('eb') || 1), [0, 0, (o.fl ?? 0.45) * s]);
    const kh = two('kh') ? dirv(two('kh')) : add(flatPerp(hj, ankle, -(two('kb') || 1)), [0, 0, (o.kf ?? 0.12) * s]);
    const arm = solve(shoulder, hand, L.upper, L.fore, eh), leg = solve(hj, ankle, L.thigh, L.shank, kh);
    if (two('e')) { const e = mir(two('e'), o.ez ?? 12.5); arm.mid = e; arm.end = hand; }
    if (two('k')) { const k = mir(two('k'), o.kz ?? 6.5); leg.mid = k; leg.end = ankle; }
    let toe = two('toe'); const sd = nrm(sub(leg.end, leg.mid));
    toe = toe ? nrm([toe[0], -toe[1], (toe[2] || 0) * s]) : nrm(add(nrm(sub(leg.bd, mul(sd, dot(leg.bd, sd)))), [0, 0, 0.16 * s]));
    if (!two('toe') && ankle[1] < 11) toe = nrm([o.T ? toe[0] : 1, 0, 0.16 * s]);
    let down = nrm(sub(sd, mul(toe, dot(sd, toe)))); if (len(sub(sd, mul(toe, dot(sd, toe)))) < 0.2) down = nrm(cross(toe, [0, 0, 1]));
    return { s, shoulder, hj, arm, leg, toe, down };
  });

  // which way each glute points: between the back of the torso and the back of the thigh
  for (const q of sides) q.glute = nrm(add(mul(F, -1), mul(nrm(sub(q.leg.bd, mul(nrm(sub(q.leg.mid, q.hj)), dot(q.leg.bd, nrm(sub(q.leg.mid, q.hj)))))), -1)));

  const torsoL = [ell([0.2, 98, 0], [10.4, 20, 16]), ell([0.4, 78, 0], [9.6, 17, 12.6]), ell([-0.5, 62, 0], [9, 10.5, 12.8]), cone([-1.5, 114, 0], [0.6, 127, 0], 6, 5.4), cone([-0.5, 120.5, 0], [0, 113, 14], 4.4, 4.6), cone([-0.5, 120.5, 0], [0, 113, -14], 4.4, 4.6)];
  for (const s of [1, -1]) torsoL.push(cone([-2, 101, 12.5 * s], [-1, 80, 8 * s], 6.8, 4), cone([-4.6, 106, 8 * s], [-4, 96, 7 * s], 5, 3.5), obox([5.4, 104, 7.4 * s], nrm([1, -0.12, 0.2 * s]), nrm([0.12, 1, 0]), [4.6, 7, 8.6], 3.6));
  const tb = blend(torsoL, 4.5), groove = cone([-10.3, 113, 0], [-12, 76, 0], 1.5, 1.5);
  const torso = local((x, y, z) => smax(tb(x, y, z), -groove(x, y, z), 4));
  const upper = sides.map(({ shoulder: a, arm }) => {
    const b = arm.mid, fl = mul(arm.bd, -1), off = (t, k) => add(mix(a, b, t), mul(fl, k));
    return blend([cone(a, mix(a, b, 0.45), 7.3, 5.6), cone(mix(a, b, 0.1), b, 6, 4.3), cone(off(0.42, 1.8), off(0.75, 1.5), 4.4, 3.7), cone(off(0.3, -2), off(0.7, -1.4), 4.7, 3.8)], 3);
  });
  const fore = sides.map(({ arm }) => blend([cone(arm.mid, mix(arm.mid, arm.end, 0.92), 4.4, 2.9), cone(mix(arm.mid, arm.end, 0.12), mix(arm.mid, arm.end, 0.45), 5, 3.7)], 3));
  const legs = sides.map(({ hj, leg }) => { const k = leg.mid, a = leg.end, bk = mul(leg.bd, -1), o2 = (t, w) => add(mix(k, a, t), mul(bk, w)); return blend([cone(hj, k, 7.7, 5.5), cone(add(mix(hj, k, 0.25), mul(bk, -1.4)), add(mix(hj, k, 0.8), mul(bk, -0.8)), 6.6, 5), cone(k, mix(k, a, 0.96), 5.3, 3.5), cone(o2(0.2, 2.6), o2(0.5, 1.6), 4.8, 3.5)], 3); });

  /* muscles: returns [name] for a point on the skin */
  const torsoMuscle = (p) => {
    const q = sub(p, hip), x = dot(q, F), y = dot(q, T) + 60, az = Math.abs(dot(q, Z)), e = Math.max(1.7, (y - 83) * 0.5);
    // from the side the upper arm covers most of the chest, so the flat pictures colour a little further round and down
    if (flat === 's' && tone('chest') && x > -1.5 && az > 0.45 && az < 20 && y > 90 && y < 112) return 'chest';
    if (x > 2.5) {
      if (az > 0.45 && az < 17.5 && y > 95.5 + Math.max(0, az - 9) ** 2 * 0.09 && y < 112.5 - Math.max(0, az - 5) * 0.12) return 'chest';
      if (az < 6.3 && y > 63 && y < 91 && az > 0.35) return 'abs';
    }
    if (x > -4 && az >= 6.3 && y > 64 && y < 87 && x > (y - 60) * 0.12 - 3) return 'obliques';
    if (x < 1 && y > 84 && y < 121 && az <= Math.min(e, 12.5 - Math.max(0, y - 112) * 0.55)) return 'upperback';
    if (x < 3 && az > e && az < 22 && y > 73 + az * az * 0.045 && y < 108 - Math.max(0, az - 12) * 0.5) return 'lats';
    if (x < 0 && az > 1.2 && az < 8.5 && y > 63 && y < 84) return 'lowback';
    return '';
  };
  const armMuscle = (p, q) => {
    const a = q.shoulder, d = sub(q.arm.mid, a), l = len(d), u = mul(d, 1 / l), r = sub(p, a), t = dot(r, u) / l, s = -dot(sub(r, mul(u, t * l)), q.arm.bd);
    if (t > -0.3 && t < 0.52 - Math.abs(s) * 0.035) { if (tone('rdelts') && !tone('delts')) return s < 0.5 ? 'rdelts' : 'delts'; return 'delts'; }
    if (t > 0.34 && t < 0.93) return s > 0.9 ? 'biceps' : s < -0.5 ? 'triceps' : '';
    return '';
  };
  const legMuscle = (p, q) => {
    const { hj, leg } = q, k = leg.mid, d = sub(k, hj), l = len(d), u = mul(d, 1 / l), r = sub(p, hj), t = dot(r, u) / l;
    const ks = sub(leg.end, k), kl = len(ks), t2 = dot(sub(p, k), mul(ks, 1 / kl)) / kl;
    if (t2 > 0.05 && t2 < 0.6 && len(sub(p, add(k, mul(ks, t2)))) < 9.5 && (t > 0.93 || len(sub(p, add(k, mul(ks, t2)))) < len(sub(r, mul(d, t))))) return dot(sub(sub(p, k), mul(ks, t2)), leg.bd) < 0.3 ? 'calves' : '';
    if (t > 0.94 || t < -0.4) return '';
    const s = dot(sub(r, mul(d, t)), leg.bd), out = dot(sub(r, mul(d, t)), Z) * q.s;
    if (tone('abductors') && t > -0.2 && t < 0.36 && out > 3) return 'abductors';
    if (t > 0.05 && t < 0.7 && out < -3.4 && tone('adductors')) return 'adductors';
    if (dot(r, q.glute) > 1 && t < 0.24) return 'glutes';
    if (t > 0.13 && t < 0.9 && s > 1.2) return 'quads';
    if (t > 0.2 && s < -1) return 'hams';
    return '';
  };
  const REG = ['', 'chest', 'abs', 'obliques', 'upperback', 'lats', 'lowback', 'delts', 'rdelts', 'biceps', 'triceps', 'forearms', 'quads', 'hams', 'glutes', 'calves', 'adductors', 'abductors'];
  const show = new Set(flat ? [] : ['chest', 'lats', 'delts', 'abs', 'upperback', 'calves']);
  const dye = (base, m) => { const t = m && tone(m); return [t || base, t ? REG.indexOf(m) : show.has(m) && base === COL.skin ? REG.indexOf(m) + 40 : 0]; };

  const out = [], skinId = next++, e = (p, r) => [p, r];
  const put = (f, col, ext, paint, id, x = {}) => out.push({ ...obj(f, col, ext, { paint, body: 1, keep: 1, ...x }), ...(id ? { id } : {}) });
  const tw = (x, y, z, r) => e(toW(x, y, z), r);
  put(blendF(torso, upper), COL.skin, [tw(0, 62, 0, 16), tw(0, 100, 0, 18), tw(0, 125, 0, 7), ...sides.flatMap((q) => [e(q.shoulder, 8), e(q.arm.mid, 6)])], (x, y, z) => {
    const p = [x, y, z], dt = torso(x, y, z), du = [upper[0](x, y, z), upper[1](x, y, z)], i = du[0] < du[1] ? 0 : 1;
    return dye(COL.skin, du[i] < dt + 0.4 ? armMuscle(p, sides[i]) : torsoMuscle(p));
  }, skinId);
  sides.forEach((q, i) => {
    const { arm, leg } = q, fk = blend([upper[i], fore[i]], 2.5);
    put(fk, COL.skin, [e(q.shoulder, 7), e(arm.mid, 6), e(arm.end, 5)], (x, y, z) => {
      const p = [x, y, z], w = sub(arm.end, arm.mid), t = dot(sub(p, arm.mid), w) / dot(w, w);
      return dye(COL.skin, fore[i](x, y, z) < upper[i](x, y, z) ? (t > 0.05 && t < 0.62 ? 'forearms' : '') : armMuscle(p, q));
    }, skinId);
    const dir = nrm(sub(arm.end, arm.mid));
    if (arm.end[1] < 15 && arm.mid[1] > arm.end[1] + 8 && !o.fist) { // palm on the floor
      const c = [arm.end[0] + 4, Math.max(3, arm.end[1] - 4.5), arm.end[2]];
      put(blend([ell(c, [8.5, 3, 5]), cone(arm.end, [c[0] - 3, c[1] + 1, c[2]], 3.2, 3.4)], 3), COL.skin, [e(c, 8.5)], null, skinId);
    } else {
      const c = add(arm.end, mul(dir, 1.5)), g = o.grip ? nrm(o.grip) : [0, 0, 1];
      put(blend([ell(c, [5, 5, 5.1]), cone(mix(arm.mid, arm.end, 0.86), arm.end, 3.2, 3.8)], 2), COL.skin, [e(c, 5.2), e(arm.end, 5)], flat ? null : (x, y, z) => { const p = sub([x, y, z], c); return [COL.skin, dot(p, dir) > -0.5 ? 50 + Math.floor((dot(p, g) + 5.2) / 2.6) : 0]; }, skinId);
    }
    put(legs[i], COL.skin, [e(q.hj, 9), e(leg.mid, 8), e(leg.end, 5)], (x, y, z) => dye(COL.skin, legMuscle([x, y, z], q)), skinId);
    const { toe, down } = q, at = (a, b, c = 0) => { const sdv = cross(toe, down); return add(add(add(leg.end, mul(toe, a)), mul(down, b)), mul(sdv, c)); };
    const boot = blend([cone(at(-2.2, 2.8), at(12.5, 4.4), 5, 3.6), cone(at(-0.6, 1), at(-0.6, -3.5), 4.7, 4.5)], 3), solid = cone(at(-2.4, 5.4), at(13.2, 5.8), 5.3, 4.3);
    const plane = (x, y, z) => (x - leg.end[0]) * down[0] + (y - leg.end[1]) * down[1] + (z - leg.end[2]) * down[2];
    put((x, y, z) => smax(boot(x, y, z), plane(x, y, z) - 6, 0.8), COL.shoe, [e(at(-2, 2), 6), e(at(12.5, 4.4), 4.5), e(at(0, -3), 5)]);
    put((x, y, z) => smax(solid(x, y, z), Math.abs(plane(x, y, z) - 6.9) - 1.5, 0.6), COL.sole, [e(at(-2, 6.5), 5.5), e(at(13, 6.5), 4.5)]);
  });

  const pel = local(blend([ell([-0.3, 62, 0], [10, 10.4, 14])], 1));
  const cuffs = sides.map(({ hj, leg, glute }) => { const u = nrm(sub(leg.mid, hj)), cut = L.thigh * 0.5, f = blend([cone(hj, mix(hj, leg.mid, 0.55), 9, 8.5), ell(add(hj, mul(glute, 2.4)), [8, 8.2, 7.8])], 3); return (x, y, z) => smax(f(x, y, z), (x - hj[0]) * u[0] + (y - hj[1]) * u[1] + (z - hj[2]) * u[2] - cut, 1); });
  const waist = (x, y, z) => (x - hip[0]) * T[0] + (y - hip[1]) * T[1] + (z - hip[2]) * T[2] - 10.5;
  put((x, y, z) => smax(blend([pel, cuffs[0], cuffs[1]], 5)(x, y, z), waist(x, y, z), 1), COL.shorts, [tw(0, 62, 0, 16.5), ...sides.flatMap((q) => [e(q.hj, 13), e(mix(q.hj, q.leg.mid, 0.45), 10)])], (x, y, z) => { const i = cuffs[0](x, y, z) < cuffs[1](x, y, z) ? 0 : 1; return dye(COL.shorts, legMuscle([x, y, z], sides[i])); });

  // head
  const hr = (o.hd || 0) * Math.PI / 180, up = add(mul(T, Math.cos(hr)), mul(F, Math.sin(hr))), fw = sub(mul(F, Math.cos(hr)), mul(T, Math.sin(hr))), nb = toW(-0.5, 114, 0), hc = add(add(nb, mul(up, 22)), mul(fw, 1.8));
  const inHead = (f) => (x, y, z) => { const p = x - hc[0], q = y - hc[1], s = z - hc[2]; return f(p * fw[0] + q * fw[1] + s * fw[2], p * up[0] + q * up[1] + s * up[2], p * Z[0] + q * Z[1] + s * Z[2]); };
  const skull = blend([ell([-0.5, 2.5, 0], [9.4, 9.6, 7.8]), cone([2.6, -3.5, 0], [5, -7.2, 0], 6.2, 4.4)], 3), face = blend([skull, cone([8.6, 0.5, 0], [10.1, -2.4, 0], 0.8, 1.2)], 1.6);
  const ears = (x, y, z) => ell([0, -1.5, 8], [2.1, 3.1, 1.4])(x, y, Math.abs(z));
  const neck = cone(toW(-0.8, 116, 0), add(hc, mul(up, -6)), 5.6, 5.2);
  const hl = inHead((x, y, z) => Math.min(face(x, y, z), ears(x, y, z)));
  put((x, y, z) => smin(hl(x, y, z), neck(x, y, z), 2), COL.skin, [e(hc, 13), e(nb, 7)], (x, y, z) => {
    const p = sub([x, y, z], hc), a = dot(p, fw), b = dot(p, up), c = Math.abs(dot(p, Z));
    if (a > 5) {
      if (((c - 3.3) / (flat ? 0.8 : 1.05)) ** 2 + ((b - 0.2) / (flat ? 0.95 : 1.25)) ** 2 < 1) return [COL.dark, 60];
      if (!flat && Math.abs(b - 3.4 + c * 0.12) < 0.55 && c > 1.6 && c < 5.2) return [COL.hair, 61];
      if (!flat && Math.abs(b + 6.2) < 0.38 && c < 2.3) return [COL.hair, 62];
    }
    return [COL.skin, 0];
  }, skinId);
  put(inHead((x, y, z) => smax(skull(x, y, z) - 0.7, (1.6 + (x + 1.5) * 0.85 + Math.max(0, x - 4) * 0.2 - y) / 1.35, 1.1)), COL.hair, [e(add(hc, mul(up, 2)), 11.5)]);
  const u = (p) => [p[0] / S, 114 - p[1] / S, p[2] / S];
  return { parts: out, R: u(sides[0].arm.end), L: u(sides[1].arm.end), aR: u(sides[0].leg.end), aL: u(sides[1].leg.end), kR: u(sides[0].leg.mid), kL: u(sides[1].leg.mid), hip: u(hip), chest: u(toW(12, 100, 0)), sh: u(toW(0, 111.5, 0)) };
}
function blendF(torso, upper) { return (x, y, z) => smin(smin(torso(x, y, z), upper[0](x, y, z), 4.5), upper[1](x, y, z), 4.5); }

/* ---------- camera and rendering ---------- */
const CAMS = { f: [1, 1, 1], b: [-1, 1, 1], s: [0, 0, 1], front: [1, 0, 0], back: [-1, 0, 0], q: [1, 0.7, 1.2], qb: [-1, 0.7, 1.2], top: [0.25, 1, 0.9] };

// returns { w, h, data } with straight-alpha RGBA
function render(objs, { cam = 'f', w = 640, h = 560, ss = 2, flat = false, arrows = [], arrowZ = 0, min = 150, pad = flat ? 0.02 : 0.045 }) {
  const C = nrm(Array.isArray(cam) ? cam : CAMS[cam]), right = nrm(cross([0, 1, 0], C)), up = cross(C, right), pr = (p) => [dot(p, right), dot(p, up)];
  const flatOn = Math.abs(C[1]) < 0.05;
  if (flat && cam === 's') objs = objs.filter((o) => o.keep || o.c[2] < 13 * S);
  // arrows are drawn over the picture, following the movement plane
  const curves = arrows.map((a) => { const q = a.length === 6 ? [a[0], a[1], arrowZ, a[2], a[3], arrowZ, a[4], a[5], arrowZ] : a, P = [J(q[0], q[1], q[2]), J(q[3], q[4], q[5]), J(q[6], q[7], q[8])]; return Array.from({ length: 25 }, (_, i) => { const t = i / 24, m = 1 - t; return pr(add(add(mul(P[0], m * m), mul(P[1], 2 * m * t)), mul(P[2], t * t))); }); });
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  const grow = (u, v, r) => { u0 = Math.min(u0, u - r); u1 = Math.max(u1, u + r); v0 = Math.min(v0, v - r); v1 = Math.max(v1, v + r); };
  for (const o of objs) for (const [p, r] of o.ext) grow(...pr(p), r);
  for (const c of curves) for (const p of c) grow(p[0], p[1], 6);
  const span = Math.max((v1 - v0) / h, (u1 - u0) / w, min / Math.max(w, h)) * h * (1 + pad * 2), N = w * ss, M = h * ss, px = span / M;
  const uc = (u0 + u1) / 2, vc = flatOn ? Math.max((v0 + v1) / 2, v0 + span * (0.5 - pad)) : (v0 + v1) / 2;
  const vcc = flatOn ? v0 + span * (0.5 - pad) : vc; // side views stand on the bottom edge
  for (const o of objs) { [o.u, o.v] = pr(o.c); o.w = dot(o.c, C); }

  const light = nrm(flat ? [C[0] * 0.5 - right[0] * 0.55, C[1] * 0.5 + 0.8, C[2] * 0.5 - right[2] * 0.55] : [C[0] * 0.62 - right[0] * 0.5, 1.15, C[2] * 0.62 - right[2] * 0.5]);
  const ss2 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  // soft contact shadow on the floor, on a coarse grid
  let gx0 = 1e9, gx1 = -1e9, gz0 = 1e9, gz1 = -1e9; for (const o of objs) for (const [p, r] of o.ext) { gx0 = Math.min(gx0, p[0] - r); gx1 = Math.max(gx1, p[0] + r); gz0 = Math.min(gz0, p[2] - r); gz1 = Math.max(gz1, p[2] + r); }
  gx0 -= 15; gx1 += 15; gz0 -= 15; gz1 += 15; const G = 72, sh = new Float32Array((G + 1) * (G + 1));
  if (!flatOn) for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const x = gx0 + (gx1 - gx0) * i / G, z = gz0 + (gz1 - gz0) * j / G; let s = 0; for (const [y, k, r] of [[3, 0.2, 12], [22, 0.1, 22]]) { let d = 1e9; for (const o of objs) if (Math.hypot(o.c[0] - x, o.c[1] - y, o.c[2] - z) - o.r < Math.min(d, 30)) d = Math.min(d, o.f(x, y, z)); s += k * (1 - ss2(-2, r, d)); } sh[j * (G + 1) + i] = s; }
  const floorAt = (x, z) => { const a = (x - gx0) / (gx1 - gx0) * G, b = (z - gz0) / (gz1 - gz0) * G; if (!(a >= 0 && b >= 0 && a < G && b < G)) return 0; const i = a | 0, j = b | 0, p = a - i, q = b - j, k = j * (G + 1) + i; return (sh[k] * (1 - p) + sh[k + 1] * p) * (1 - q) + (sh[k + G + 1] * (1 - p) + sh[k + G + 2] * p) * q; };

  const col = new Float32Array(N * M * 4), ids = new Int32Array(N * M), dep = new Float32Array(N * M).fill(-1e4), nor = new Float32Array(N * M * 3), TILE = 16;
  for (let ty = 0; ty < M; ty += TILE) for (let tx = 0; tx < N; tx += TILE) {
    const cu = uc + (tx + TILE / 2 - N / 2) * px, cv = vcc + (M / 2 - ty - TILE / 2) * px, tr = TILE * px * 0.75, near = objs.filter((o) => (o.u - cu) ** 2 + (o.v - cv) ** 2 < (o.r + tr) ** 2);
    let t0 = -1e9, t1 = 1e9; for (const o of near) { t0 = Math.max(t0, o.w + o.r); t1 = Math.min(t1, o.w - o.r); }
    const n = near.length, fs = near.map((o) => o.f);
    for (let j = ty; j < Math.min(M, ty + TILE); j++) for (let i = tx; i < Math.min(N, tx + TILE); i++) {
      const u = uc + (i + 0.5 - N / 2) * px, v = vcc + (M / 2 - j - 0.5) * px, k = j * N + i, ox = right[0] * u + up[0] * v, oy = right[1] * u + up[1] * v, oz = right[2] * u + up[2] * v;
      let hit = null, x, y, z, t = t0;
      if (n) for (let s = 0; s < 260 && t > t1; s++) { x = ox + C[0] * t; y = oy + C[1] * t; z = oz + C[2] * t; let d = 1e9, b = 0; for (let q = 0; q < n; q++) { const o = near[q], m = d + o.r + 1.5, p0 = x - o.c[0], p1 = y - o.c[1], p2 = z - o.c[2]; if (p0 * p0 + p1 * p1 + p2 * p2 > m * m) continue; const e = fs[q](x, y, z); if (e < d) { d = e; b = q; } }
        if (d > 1e8) { for (const o of near) d = Math.min(d, Math.max(0.5, Math.hypot(x - o.c[0], y - o.c[1], z - o.c[2]) - o.r - 1.5)); } if (d < 0.04) { hit = near[b]; break; } t -= Math.max(0.04, d * 0.82); }
      if (hit) {
        const f = hit.f, e = 0.14, a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e), nn = nrm([a - b - c + d, -a - b + c + d, -a + b - c + d]);
        let base = hit.col, reg = 0; if (hit.paint) [base, reg] = hit.paint(x, y, z);
        const l = dot(nn, light); let s;
        if (flat) s = 0.84 + 0.16 * ss2(-0.05, 0.08, l);
        else { let ao = 0; for (const q of [3, 7]) { let m = q; const X = x + nn[0] * q, Y = y + nn[1] * q, Z = z + nn[2] * q; for (const o of near) { const r = m + o.r + 1.5, p0 = X - o.c[0], p1 = Y - o.c[1], p2 = Z - o.c[2]; if (p0 * p0 + p1 * p1 + p2 * p2 < r * r) m = Math.min(m, o.f(X, Y, Z)); } ao += Math.max(0, q - m) / q * 0.5; } s = (0.71 + 0.17 * ss2(-0.12, 0.06, l) + 0.12 * ss2(0.44, 0.62, l)) * (1 - 0.15 * ao); }
        const cool = (1 - s) * 18; let r = base[0] * s, gg = base[1] * s + cool * 0.3, bb = base[2] * s + cool;
        if (!flat && [COL.pad, COL.steel, COL.hair, COL.iron].includes(base)) { const hl = ss2(0.94, 0.975, l) * 0.15; r += (255 - r) * hl; gg += (255 - gg) * hl; bb += (255 - bb) * hl; }
        col[k * 4] = r; col[k * 4 + 1] = gg; col[k * 4 + 2] = bb; col[k * 4 + 3] = 1; ids[k] = hit.id * 100 + reg; dep[k] = t; nor[k * 3] = nn[0]; nor[k * 3 + 1] = nn[1]; nor[k * 3 + 2] = nn[2];
      } else if (!flatOn) { const q = -oy / C[1], m = floorAt(ox + C[0] * q, oz + C[2] * q); col[k * 4] = 20; col[k * 4 + 1] = 33; col[k * 4 + 2] = 31; col[k * 4 + 3] = m * ss2(0, 0.07, Math.min(i / N, 1 - i / N, j / M, 1 - j / M)); }
      else { const a = (u - uc) / ((u1 - u0) * 0.5), b = (v - v0) / (span * 0.012), m = a * a + b * b; col[k * 4] = 20; col[k * 4 + 1] = 33; col[k * 4 + 2] = 31; col[k * 4 + 3] = m < 1 ? 0.12 : 0; }
    }
  }

  /* outlines */
  const out = new Float32Array(col), unit = M / (flat ? 320 : 560), R = Math.max(1, Math.round(unit * (flat ? 1.2 : 0.62))), ink = [32, 44, 51], ring = [];
  for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) if ((a || b) && a * a + b * b <= R * R + 0.6) ring.push([a, b]);
  for (let j = R; j < M - R; j++) for (let i = R; i < N - R; i++) {
    const k = j * N + i, id = ids[k], big = (id / 100) | 0, reg = id % 100; let e = 0;
    for (const [a, b] of ring) {
      const q = k + b * N + a, d2 = ids[q]; if (d2 === id && !id) continue;
      const b2 = (d2 / 100) | 0;
      if (b2 !== big) { e = 1; break; }
      if (d2 !== id) { const r2 = d2 % 100, soft = (reg >= 40 || !reg) && (r2 >= 40 || !r2); e = Math.max(e, soft ? 0.24 : 0.6); }
      if (Math.abs(dep[k] - dep[q]) > (flat ? 5 : 4)) { e = 1; break; }
      if (nor[k * 3] * nor[q * 3] + nor[k * 3 + 1] * nor[q * 3 + 1] + nor[k * 3 + 2] * nor[q * 3 + 2] < (flat ? 0.35 : 0.52)) e = Math.max(e, flat ? 0.4 : 0.55);
    }
    if (e) { const al = col[k * 4 + 3]; for (let c = 0; c < 3; c++) out[k * 4 + c] = col[k * 4 + c] * (1 - e) + ink[c] * e; out[k * 4 + 3] = Math.max(al, e); }
  }

  /* arrows */
  const toP = ([u, v]) => [(u - uc) / px + N / 2, M / 2 - (v - vcc) / px], aw = unit * ss / ss * (flat ? 4.2 : 4);
  for (const c of curves) {
    const p = c.map(toP), tip = p[24]; let bi = 23; while (bi > 1 && Math.hypot(p[bi][0] - tip[0], p[bi][1] - tip[1]) < aw * 4.2) bi--;
    const an = Math.atan2(tip[1] - p[bi][1], tip[0] - p[bi][0]), hl = aw * 6.2, hw = aw * 2.9, ca = Math.cos(an), sa = Math.sin(an);
    const paint = (test, x0, x1, y0, y1) => { for (let y = Math.max(0, y0 | 0); y < Math.min(M, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(N, x1); x++) { const m = test(x + 0.5, y + 0.5); if (m) { const k = (y * N + x) * 4; if (m === 2 && out[k + 3] < 0.5) continue; const cc = m === 2 ? [255, 255, 255] : COL.ink; out[k] = cc[0]; out[k + 1] = cc[1]; out[k + 2] = cc[2]; out[k + 3] = 1; } } };
    const sd = (x, y) => { let d = 1e9; for (let i = 0; i < bi; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1], vx = bx - ax, vy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))); d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t)); } const qx = (tip[0] - x) * ca + (tip[1] - y) * sa, qy = Math.abs((x - tip[0]) * sa - (y - tip[1]) * ca); const head = Math.max(qx - hl, (qy - qx * hw / hl) * 0.9); return Math.min(d - aw / 2 * 1.1, head); };
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), g = hl + aw * 2, halo = unit * 1.5;
    paint((x, y) => { const d = sd(x, y); return d < halo ? (d < 0 ? 1 : 2) : 0; }, Math.min(...xs) - g, Math.max(...xs) + g, Math.min(...ys) - g, Math.max(...ys) + g);
  }

  const data = Buffer.alloc(w * h * 4), q2 = ss * ss;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, a = 0; for (let y = 0; y < ss; y++) for (let x = 0; x < ss; x++) { const k = ((j * ss + y) * N + i * ss + x) * 4, m = out[k + 3]; r += out[k] * m; g += out[k + 1] * m; b += out[k + 2] * m; a += m; } const k = (j * w + i) * 4; if (a > 0) { data[k] = Math.min(255, r / a); data[k + 1] = Math.min(255, g / a); data[k + 2] = Math.min(255, b / a); data[k + 3] = Math.round(a / q2 * 255); } }
  return { w, h, data };
}

module.exports = { K, COL, person, render, J, S };
