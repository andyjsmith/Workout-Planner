/* One 3D scene per exercise, plus the loose equipment. Units as in poses.js, z to the person's right.
 * p: pose (added to the one in poses.js), e: equipment built around the solved figure f,
 * cam: isometric camera, fcam: camera for the flat picture, ar: arrows, far: arrows for the flat picture when they differ, az: depth of arrows from poses.js. */
const { K } = require('./engine.js');
const poses = require('./poses.js');
let flat = false;
const S = {}, LOOSE = {};
const sc = (id, o = {}) => { const b = poses[id] || {}; S[id] = { cam: 'f', fcam: 's', ar: b.ar || [], az: 0, ...o, p: { ...b.p, ...o.p } }; };
const { beam, cross, rod, rope, cable, pad, slab, roller, disc, bar, dumbbell, kettle, pulley, bench, incline, stool, block, mat, ball } = K;
const stack = (x, o = {}) => K.stack(x, { detail: !flat, ...o });
const keep = (l) => l.map((o) => ({ ...o, keep: 1 }));
const mid = (f) => [(f.R[0] + f.L[0]) / 2, (f.R[1] + f.L[1]) / 2, 0];
const flip = (p) => [p[0], p[1], -p[2]];
const both = (fn) => [...fn(1), ...fn(-1)];
const hand = (f, s) => (s > 0 ? f.R : f.L);

/* ---------- shared furniture ---------- */
const chairSeat = () => [...pad(54, 99, 74, 99, 8), ...beam(0, [62, 102, 62, 112])];
const back = () => pad(51, 91, 48, 58, 8.5);
const base = (x1, x2, w = 11) => [...beam(0, [x1, 112, x2, 112]), ...cross(x1, 112, w), ...cross(x2, 112, w)];
const grips = (f, d = [0, 5, 0]) => both((s) => { const h = hand(f, s); return keep(rod([h[0] - d[0], h[1] - d[1], h[2] - d[2] * s], [h[0] + d[0], h[1] + d[1], h[2] + d[2] * s], 1.15, K.dark)); });
const dbs = (f, ax = [0, 0, 1], k = 0.95) => [...dumbbell(f.R, ax, k), ...dumbbell(f.L, flip(ax), k)];
const barAt = (f, r = 13, o) => bar(mid(f)[0], mid(f)[1], r, 38, o);
const footBand = (f) => both((s) => { const h = hand(f, s), a = s > 0 ? f.aR : f.aL; return rope([h, [a[0] + 2, 112.5, a[2]]]); });
const tower = (x, z = 0) => stack(x, { z, hz: 9, top: 6 });
const post = (x, y = 8, z = 0) => [...beam(z, [x, 112, x, y]), ...cross(x, 112, z + 12, 3.6, z - 12), ...beam(z, [x - 10, 112, x + 10, 112])];
const cableTo = (from, to) => [...pulley(from[0], from[1], from[2] || 0), ...cable(from, to)];
const pullFrame = (x = 80, y = 9) => [...both((s) => [...beam(s * 32, [x, 112, x, y]), ...beam(s * 32, [x - 14, 112, x + 14, 112])]), ...rod([x, y, -32], [x, y, 32], 1.25)];
// one post and an arm, for side views where a full frame would hide the person
const hangBar = (x, y) => [...both((s) => [...beam(s * 30, [x + 34, 112, x + 34, y, x, y]), ...beam(s * 30, [x + 16, 112, x + 44, 112])]), ...cross(x + 34, y, 30), ...rod([x, y, -30], [x, y, 30], 1.25)];
const anchor = (x = 124, y = 8, to = 104) => [...beam(0, [x, 112, x, y, to, y]), ...cross(x, 112, 13), ...beam(0, [x - 14, 112, x + 8, 112])];
const straps = (f, x, y) => both((s) => { const h = hand(f, s); return [...rope([[x, y, 0], h], 0.7), ...keep(rod([h[0], h[1], h[2] - 4], [h[0], h[1], h[2] + 4], 1.2, K.dark))]; });
const smith = (x) => [...both((s) => [...beam(s * 29, [x - 16, 112, x - 16, 8, x + 2, 8]), ...beam(s * 29, [x - 26, 112, x + 22, 112]), ...rod([x, 9, s * 29], [x, 111, s * 29], 1.1)]), ...cross(x - 16, 8, 29), ...cross(x - 16, 60, 29, 3)];
const rackFrame = (x) => [...both((s) => [...beam(s * 25, [x, 112, x, 12]), ...beam(s * 25, [x - 15, 112, x + 15, 112])]), ...cross(x, 12, 25)];

const SIDE = [0.3, 0.72, 1]; // turned further side-on, for machines that would hide the legs

/* ---------- legs ---------- */
const sled = (y1, y2) => [...beam([-12, 12], [48, 112, 136, 28]), ...beam([-12, 12], [30, 112, 136, 112]), ...beam([-12, 12], [136, 28, 136, 112]), ...cross(30, 112, 12), ...cross(136, 112, 12), ...cross(136, 28, 12),
  ...pad(24, 71, 48, 101, 9), ...pad(50, 104, 64, 97, 9), ...beam(0, [40, 98, 40, 112]), ...slab(72 + y1, 54 - y1, 98 + y1, 80 - y1, 13, 3), ...beam([-8, 8], [87 + y1, 67 - y1, 106 + y1, 48 - y1]), ...rod([106 + y1, 48 - y1, -24], [106 + y1, 48 - y1, 24], 1.2), ...both((s) => disc(106 + y1, 48 - y1, s * 19, 12))];
sc('leg_press', { cam: SIDE, p: { az: 13 }, e: () => sled(0), az: 14 });
sc('press_calf', { cam: SIDE, p: { az: 13 }, e: () => sled(5), az: 14 });
sc('back_squat', { p: { az: 17, gz: 9 }, e: (f) => [...bar(f.sh[0] - 5.5, f.sh[1] - 1.5, 15), ...(flat ? [] : rackFrame(30))] });
sc('front_squat', { p: { az: 12, gz: 9, eh: [1, 0.15, 0.2] }, e: (f) => bar(f.sh[0] + 5, f.sh[1] - 2, 15) });
sc('smith_squat', { p: { az: 17, gz: 9 }, e: (f) => [...smith(f.sh[0] - 5.5), ...bar(f.sh[0] - 5.5, f.sh[1] - 1.5, 13)] });
sc('hack_squat', { p: { az: 13, gz: 8 }, e: () => [...beam([-13, 13], [34, 20, 92, 112]), ...beam([-13, 13], [20, 112, 120, 112]), ...beam([-13, 13], [34, 20, 26, 112]), ...cross(20, 112, 13), ...cross(120, 112, 13), ...cross(34, 20, 13), ...pad(41, 42, 63, 87, 8.5), ...both((s) => pad(54, 48, 64, 44, 3.4, 5.5, s * 11)), ...rod([40, 60, -26], [40, 60, 26], 1.2), ...both((s) => disc(40, 60, s * 21, 12)), ...slab(86, 111, 114, 96, 15, 3)] });
sc('goblet', { p: { az: 3.5, gz: 10, a: [77, 68], fl: 0.7 }, e: (f) => dumbbell([mid(f)[0] + 2, mid(f)[1] + 1, 0], [0, 1, 0], 1.15) });
sc('heel_squat', { p: { az: 3.5, gz: 7, a: [76, 66], fl: 0.7 }, e: (f) => [...block(60, 110, 69, 114, 13), ...dumbbell([mid(f)[0] + 2, mid(f)[1] + 1, 0], [0, 1, 0], 1.15)] });
sc('band_squat', { p: { az: 11, gz: 9 }, e: footBand });
sc('air_squat', { p: { gz: 9, az: 9 } });
sc('wall_sit', { p: { az: 7, gz: 7 }, e: () => [...block(44, 20, 50, 114, 24)] });
sc('bulgarian', { p: { az: 14, gz: 5 }, e: (f) => [...stool(38, 88, 9, 14), ...dbs(f, [1, 0, 0])] });
sc('reverse_lunge', { az: 26, p: { az: 14, gz: 5 }, e: (f) => dbs(f, [1, 0, 0]) });
sc('bw_lunge', { p: { a: [73, 68], az: 15, eh: [-0.3, 0, 1] } });
sc('step_up', { p: { az: 13, gz: 5 }, e: () => stool(94, 88, 13, 14) });
sc('rdl', { cam: 'b', p: { az: 13 }, e: (f) => barAt(f) });
sc('deadlift', { az: -34, p: { az: 13.5 }, e: (f) => barAt(f, 15) });
sc('trap_dl', { az: -34, p: { az: 14 }, e: (f) => { const y = mid(f)[1], x = mid(f)[0]; return [...both((s) => [...rod([x - 9, y, s * 14], [x + 9, y, s * 14], 1.1), ...rod([x - 9, y, s * 14], [x - 20, y, s * 5], 1.2), ...rod([x + 9, y, s * 14], [x + 20, y, s * 5], 1.2), ...rod([x - 9, y, s * 14], [x, y, s * 24], 1.2), ...rod([x + 9, y, s * 14], [x, y, s * 24], 1.2), ...rod([x, y, s * 24], [x, y, s * 38], 1), ...disc(x, y, s * 29, 15), ...disc(x, y, s * 32.5, 11)]), ...rod([x - 20, y, -5], [x - 20, y, 5], 1.2), ...rod([x + 20, y, -5], [x + 20, y, 5], 1.2)]; } });
sc('db_rdl', { cam: 'b', p: { az: 11 }, e: (f) => dbs(f) });
sc('back_ext', { cam: 'f', p: { az: 5, a: [94, 93], e: undefined, eh: [0.2, 0.2, 1] }, e: () => [...base(38, 104, 12), ...beam(0, [46, 112, 80, 84]), ...beam(0, [88, 112, 80, 86]), ...pad(75, 88, 85, 79, 9), ...slab(40, 98, 50, 107, 10, 2.5), ...roller(41, 93, 3, 12, 3.6)] });
sc('pull_through', { cam: 'b', p: { az: 2.5, gz: 9 }, e: (f) => [...tower(14), ...cableTo([25, 102], mid(f))] });
sc('kb_swing', { p: { az: 3, gz: 9 }, e: (f) => { const m = mid(f); return kettleOut([m[0] + 2, m[1], 0]); } });
const kettleOut = (p) => { // kettlebell swung out level with the arms
  const { ell, cone, obj, blend, COL, J } = K; const c = J(...p), at = (x, y, z) => [c[0] + x, c[1] + y, c[2] + z];
  return [obj(blend([ell(at(16, 0, 0), [10, 10.5, 10.5]), cone(at(7, 0, -6), at(0, 0, -5), 1.9, 1.8), cone(at(0, 0, -5), at(0, 0, 5), 1.8, 1.8), cone(at(0, 0, 5), at(7, 0, 6), 1.8, 1.9)], 1.5), COL.iron, [[at(15, 0, 0), 11], [at(0, 0, 0), 7]], { keep: 1 })];
};
sc('band_gm', { cam: 'b', p: { az: 11, a: [86, 58] }, e: (f) => rope([[f.aR[0] + 2, 112.5, 7], [f.R[0] - 3, f.R[1] + 2, 9], [f.sh[0] - 5, f.sh[1] - 5, 5], [f.sh[0] - 5, f.sh[1] - 5, -5], [f.L[0] - 3, f.L[1] + 2, -9], [f.aL[0] + 2, 112.5, -7]]) });
sc('sl_rdl', { cam: 'b', p: { az: 9, gz: 4 } });
const hipBench = () => [...pad(32, 91, 50, 91, 22, 6), ...beam([-16, 16], [35, 95, 35, 112]), ...beam([-16, 16], [47, 95, 47, 112])];
sc('hip_thrust', { p: { az: 15, gz: 9, a: [75, 74], e: undefined, eh: [-0.6, 0.6, 0.5] }, e: () => [...hipBench(), ...bar(77, 73, 14), ...pad(76.5, 73, 77.5, 73, 9, 6, 0, K.COL.hair, 2)] });
sc('db_thrust', { p: { az: 9, gz: 9, a: [75, 74], e: undefined, eh: [-0.6, 0.6, 0.5] }, e: () => [...hipBench(), ...dumbbell([77, 73, 0], [0, 0, 1], 1.3)] });
sc('thrust_machine', { p: { az: 15, gz: 9, a: [75, 74], e: undefined, eh: [-0.6, 0.6, 0.5] }, e: () => [...pad(32, 93, 48, 80, 14), ...beam([-10, 10], [38, 94, 38, 112]), ...beam([-22, 22], [18, 112, 122, 112]), ...cross(18, 112, 22), ...slab(90, 113, 122, 113, 20, 2.5), ...beam([-22, 22], [24, 112, 26, 66, 78, 70]), ...cross(26, 66, 22), ...both((s) => disc(26, 66, s * 27, 13)), ...cross(78, 70, 22, 2.4), ...pad(77.5, 71, 78.5, 71, 13, 7, 0, K.COL.pad, 3)] });
sc('kick_machine', { cam: 'b', p: { az: 9, gz: 6 }, e: () => [...base(22, 128, 13), ...beam(0, [104, 112, 104, 42]), ...pad(97, 46, 90, 69, 8), ...stack(126, { hz: 8, top: 30 }), ...beam(16, [104, 92, 44, 104]), ...cross(104, 92, 16, 3.6, 0), ...slab(35, 95, 47, 104, 5, 2.5, K.COL.steel, 6.5), ...cross(44, 104, 16, 3, 4), ...cross(103, 50, 12, 2.4)] });
sc('cable_kick', { cam: 'b', p: { az: 7, gz: 5 }, e: (f) => [...tower(126), ...cableTo([115, 104], [f.aR[0], f.aR[1] - 1, f.aR[2]]), ...keep(rod([f.aR[0] - 1, f.aR[1] - 4, f.aR[2]], [f.aR[0] + 1, f.aR[1] - 1, f.aR[2]], 3.4, K.COL.pad)), ...beam([-9, 9], [126, 50, 112, 50])] });
sc('sl_bridge', { p: { az: 13, gz: 5 }, e: () => mat() });
sc('leg_ext', { p: { az: 12 }, e: (f) => [...stack(14), ...pad(47, 87, 40, 50, 8.5), ...pad(47, 92, 72, 92, 9), ...base(14, 88), ...beam(0, [60, 95, 60, 112]), ...beam(14, [76, 92, f.aR[0] - 5, f.aR[1] - 1]), ...cross(76, 92, 14, 3, 0), ...cross(f.aR[0] - 1, f.aR[1] - 6.5, 14, 2, 0), ...roller(f.aR[0] - 1, f.aR[1] - 6.5, 1.5, 11, 4), ...both((s) => rod([54, 90, s * 12], [58, 92, s * 12], 1.2))] });
sc('seated_curl', { p: { az: 9, a: [80, 72] }, e: (f) => [...stack(14), ...pad(47, 87, 40, 50, 8.5), ...pad(47, 92, 70, 92, 9), ...base(14, 100), ...beam(0, [60, 95, 60, 112]), ...beam(14, [77, 90, f.aR[0] - 2, 107]), ...cross(77, 90, 14, 3, 0), ...cross(f.aR[0] - 5, 106, 14, 2, 0), ...roller(f.aR[0] - 5, 105, 1.5, 11, 4), ...pad(72, 75, 82, 76, 10, 6), ...beam(-14, [77, 90, 77, 72]), ...cross(77, 72, -4, 3, -14)] });
sc('lying_curl', { cam: 'b', p: { az: 11, a: [110, 92], eh: [-0.2, 0, 1] }, e: (f) => [...stack(138, { top: 44 }), ...pad(46, 84, 108, 84, 9), ...beam(0, [56, 87, 56, 112]), ...beam(0, [98, 87, 98, 112]), ...base(44, 138), ...beam(14, [46, 87, f.aR[0], f.aR[1] + 4]), ...cross(46, 87, 14, 3, 0), ...roller(f.aR[0] - 4.5, f.aR[1] - 1, 1.5, 11, 4)] });
sc('ball_curl', { p: { az: 13 }, e: () => [...mat(), ...ball(116, 97.5, 15)] });
sc('band_curl_leg', { cam: 'b', p: { gz: 6, g2: [30, 107], az: 7, a: [104, 109], e: undefined, eh: [0.2, 0.1, 1] }, e: (f) => [...mat(), ...rope([[4, 108, 4], [f.aR[0], f.aR[1], f.aR[2] - 2]]), ...rope([[4, 108, 9], [f.aR[0], f.aR[1], f.aR[2] + 3]]), ...rod([4, 112, 6], [4, 92, 6], 2.2, K.COL.steel)] });
sc('slide_curl', { p: { az: 13 }, e: (f) => [...mat(), ...both((s) => slab(f.aR[0] - 3, 112, f.aR[0] + 5, 112, 4, 1.4, K.COL.light, s * 6.5))] });
sc('calf_stand', { cam: 'b', p: { az: 13 }, e: () => [...stack(118), ...beam([-10, 10], [118, 24, 62, 24]), ...base(42, 118, 14), ...block(66, 105, 86, 111, 13), ...both((s) => pad(60, 25.5, 74, 25.5, 4, 5, s * 11)), ...both((s) => rod([84, 24, s * 10], [84, 34, s * 13], 1.1))] });
sc('calf_seat', { cam: 'b', p: { az: 10 }, e: () => [...pad(44, 97, 66, 97, 9), ...beam(0, [54, 100, 54, 112]), ...base(40, 116, 13), ...block(80, 106, 97, 112, 13), ...beam([-14, 14], [110, 112, 108, 76, 76, 74]), ...cross(108, 76, 14), ...both((s) => disc(116, 70, s * 19, 11)), ...rod([116, 70, -24], [116, 70, 24], 1.1), ...beam([-14, 14], [108, 76, 116, 70]), ...cross(76, 74, 14, 2.6), ...pad(71, 76, 81, 78, 11, 5.5)] });
sc('db_calf', { cam: 'b', p: { az: 13 }, e: (f) => [...block(66, 106, 88, 114, 13), ...dbs(f, [1, 0, 0])] });
sc('bw_calf', { cam: 'b', p: { az: 8, gz: 4 }, e: () => [...block(66, 106, 88, 114, 13), ...block(101, 16, 107, 114, 22)] });
const hipSeat = () => [...(flat ? [] : stack(14, { hz: 9, top: 40 })), ...pad(48, 91, 44, 50, 9.5), ...pad(50, 98, 74, 98, 9.5), ...base(flat ? 40 : 14, 84), ...beam(0, [60, 101, 60, 112])];
sc('abductor_m', { fcam: 'front', p: { h: [62, 90], l: -6, a: [66, 92], az: 14, g: [88, 109, 17], k: undefined, kh: [0.6, -1, 0.9], toe: [1, 0, 0.5] }, e: (f) => [...hipSeat(), ...both((s) => [...pad(f.kR[0] - 6, f.kR[1] + 3, f.kR[0] + 5, f.kR[1] + 3, 1.8, 11, s * (f.kR[2] + 6.2)), ...beam(s * (f.kR[2] + 9.6), [f.kR[0], f.kR[1] + 3, f.kR[0], 112])]), ...cross(84, 112, 26)], ar: [[88, 74, 26, 88, 74, 36, 88, 74, 46], [88, 74, -26, 88, 74, -36, 88, 74, -46]] });
sc('adductor_m', { fcam: 'front', p: { h: [62, 90], l: -6, a: [66, 92], az: 14, g: [88, 109, 17], kh: [0.6, -1, 1.1], toe: [1, 0, 0.5] }, e: (f) => [...hipSeat(), ...both((s) => [...pad(f.kR[0] - 6, f.kR[1] + 3, f.kR[0] + 5, f.kR[1] + 3, 1.8, 11, s * (f.kR[2] - 6)), ...beam(s * 6, [84, 112, 84, 97])]), ...cross(84, 97, f0(f)), ...cross(84, 112, 14)], ar: [[88, 74, 46, 88, 74, 36, 88, 74, 26], [88, 74, -46, 88, 74, -36, 88, 74, -26]] });
const f0 = (f) => f.kR[2] - 6;
sc('band_walk', { fcam: 'front', p: { h: [66, 74], l: 28, a: [82, 58], az: 5, eh: [0, 0.4, 1], g: [70, 109, 20], hd: -18, kh: [1, 0, 0.35] }, e: (f) => { const q = (s) => [(s > 0 ? f.kR : f.kL)[0], f.kR[1] + 7, s * (f.kR[2] + 1)]; const [a, b] = [q(1), q(-1)]; return [...rope([[a[0] + 6, a[1], a[2] - 2], [b[0] + 6, b[1], b[2] + 2]], 1.4), ...rope([[a[0] - 2, a[1], a[2] + 4], [a[0] + 6, a[1], a[2] - 2]], 1.4), ...rope([[b[0] - 2, b[1], b[2] - 4], [b[0] + 6, b[1], b[2] + 2]], 1.4)]; }, ar: [[76, 92, -30, 76, 92, -40, 76, 92, -52]] });
sc('side_leg', { p: { T: [1, 0.06, 0], F: [0, 0, 1], world: 1, h: [76, 103, 0], l: 0, e: undefined, k: undefined, a: [97, 108, 16], a2: [128, 104, 3], eh: [0.2, -0.3, 1], eh2: [1, 0.3, 0.4], g: [38, 78, 0], g2: [34, 108, 0], kh: [0, 0, 1], toe: [-0.25, 0.25, 1], toe2: [-0.25, 0, -1], hd: 0 }, e: () => mat(), ar: [[26, 100, 0, 18, 86, 0, 26, 70, 0]] });

/* ---------- push ---------- */
const bw = { az: 17, fl: 0.9, gz: 10 };
sc('bench', { p: bw, e: (f) => [...bench(), ...(flat ? [] : [...beam([-22, 22], [44, 112, 44, 46]), ...beam([-22, 22], [34, 112, 56, 112]), ...cross(44, 104, 22, 3)]), ...barAt(f, 15)] });
sc('smith_bench', { p: bw, e: (f) => [...smith(f.R[0]), ...bench(), ...barAt(f, 13)] });
sc('db_bench', { p: { ...bw, az: 15 }, e: (f) => [...bench(), ...dbs(f)] });
sc('bar_floor', { p: bw, e: (f) => [...mat(), ...barAt(f, 14)] });
sc('db_floor', { p: { ...bw, az: 15 }, e: (f) => [...mat(), ...dbs(f)] });
sc('chest_press', { p: { az: 13, fl: 1 }, e: (f) => [...stack(14, { top: 16 }), ...back(), ...chairSeat(), ...base(14, 92), ...beam(0, [44, 112, 44, 92]), ...beam(0, [14, 16, f.R[0] - 6, 16, f.R[0] + 6, 28, f.R[0] + 6, f.R[1]]), ...cross(f.R[0] + 6, f.R[1], 15, 2.8), ...both((s) => rod([f.R[0] + 6, f.R[1], s * 14], [f.R[0], f.R[1], s * 14], 1.3, K.COL.steel)), ...both((s) => keep(rod([f.R[0], f.R[1] - 6, s * f.R[2]], [f.R[0], f.R[1] + 6, s * f.R[2]], 1.3, K.COL.hair)))] });
sc('inc_press_m', { p: { az: 13, fl: 0.9 }, e: (f) => [...stack(14, { top: 16 }), ...pad(54, 94, 36, 60, 8.5), ...pad(56, 99, 76, 99, 8), ...base(14, 92), ...beam(0, [66, 102, 66, 112]), ...beam(0, [42, 78, 42, 112]), ...beam(0, [14, 16, f.R[0] - 4, 16, f.R[0] + 6, f.R[1] - 8]), ...cross(f.R[0] + 6, f.R[1] - 8, 16, 2.8), ...both((s) => rod([f.R[0] + 6, f.R[1] - 8, s * 15], [f.R[0], f.R[1], s * 15], 1.3, K.COL.steel)), ...both((s) => keep(cross(f.R[0], f.R[1], s * 18, 1.8, s * 8, K.COL.hair)))] });
sc('shoulder_press', { p: { az: 14, fl: 1 }, e: (f) => [...stack(14, { top: 16 }), ...back(), ...chairSeat(), ...base(14, 92), ...beam(0, [44, 112, 44, 92]), ...beam(0, [14, 16, f.R[0], 16, f.R[0], f.R[1]]), ...cross(f.R[0], f.R[1], 13, 2.4), ...both((s) => keep(cross(f.R[0], f.R[1], s * 21, 1.8, s * 9, K.COL.hair)))] });
sc('tricep_m', { p: { az: 13 }, e: (f) => [...stack(14, { top: 30 }), ...back(), ...chairSeat(), ...base(14, 92), ...beam(0, [44, 112, 44, 92]), ...beam([-17, 17], [44, 100, 68, 90, f.R[0] + 6, f.R[1] + 2]), ...cross(44, 100, 17), ...both((s) => keep(cross(f.R[0], f.R[1] + 1, s * 17, 2, s * 9, K.COL.hair)))] });
sc('pushup', { p: { az: 14, gz: 5 }, e: () => mat() });
sc('close_push', { cam: 'f', p: { az: 5, gz: 5, fl: 0.3 }, e: () => mat() });
sc('feet_pushup', { p: { az: 14, gz: 5 }, e: () => stool(28, 88, 11, 13) });
sc('pike', { p: { az: 13, gz: 7 }, e: () => mat() });
sc('band_press', { p: { az: 9, fl: 0.8 }, e: (f) => [...post(16, 16), ...both((s) => rope([[16, 46, 0], [f.sh[0] - 8, 44, s * 17], hand(f, s)]))] });
const parallel = (y, x1 = 48, x2 = 108, z = 15) => both((s) => [...beam(s * z, [x1, 112, x1, y, x2, y, x2, 112]), ...cross(x1, 112, s * z + 7, 3.4, s * z - 7), ...cross(x2, 112, s * z + 7, 3.4, s * z - 7)]);
sc('dip', { p: { az: 15, gz: 5, eh: [-1, 0, 0.25] }, e: (f) => keep(parallel(f.R[1] + 2)) });
sc('chair_dip', { cam: 'b', p: { az: 11, gz: 6, e: undefined, eh: [-1, 0, 0.1] }, e: () => stool(46, 88, 12, 15) });
sc('inc_db', { p: { az: 15, fl: 0.9, gz: 10 }, e: (f) => [...incline(), ...dbs(f)] });
sc('inc_bar', { p: { az: 17, fl: 0.9, gz: 10 }, e: (f) => [...incline(), ...barAt(f, 14), ...(flat ? [] : [...beam([-23, 23], [42, 112, 42, 26]), ...beam([-23, 23], [30, 112, 54, 112]), ...cross(42, 104, 23, 3)])] });
const twin = (y, x = 46) => (flat ? [] : [...stack(x, { z: 58, hz: 8, top: 8, foot: 1 }), ...stack(x, { z: -58, hz: 8, top: 8, foot: 1 }), ...cross(x, 8, 58)]).concat(both((s) => pulley(x + 7, y, s * (flat ? 50 : 54))));
const twinCable = (f, y, x = 46) => both((s) => [...cable([x + 7, y, s * (flat ? 50 : 54)], hand(f, s)), ...grips(f)]);
sc('cable_low_fly', { fcam: 'front', p: { a: [94, 36, 11], fl: 0.8, eh: [0, 0.7, 1] }, e: (f) => [...twin(104), ...twinCable(f, 104)], ar: [[86, 74, 38, 98, 62, 34, 100, 48, 22], [86, 74, -38, 98, 62, -34, 100, 48, -22]] });
sc('cable_fly', { fcam: 'front', p: { h: [70, 67], l: 8, a: [90, 50, 22], eh: [-0.3, 0, 1], g: [80, 109], g2: [56, 108] }, e: (f) => [...twin(24), ...twinCable(f, 24)], ar: [[92, 72, 40, 100, 78, 28, 102, 78, 14], [92, 72, -40, 100, 78, -28, 102, 78, -14]] });
const deckBase = (x = 14) => [...(flat ? [] : stack(x, { top: 14 })), ...pad(51, 91, 48, 56, 8.5), ...chairSeat(), ...base(flat ? 44 : x, 88)];
sc('pec_deck', { fcam: 'front', p: { h: [62, 90], l: -4, g: [86, 110], a: [82, 58, 21], eh: [-0.2, 0.25, 1] }, e: (f) => [...deckBase(), ...beam(0, [46, 60, 46, 20]), ...cross(46, 20, 30), ...both((s) => [...beam(s * 30, [46, 20, 70, 24]), ...cross(70, 24, s * 30, 3.2, s * 24), ...pad(f.R[0] + 4, f.R[1] - 8, f.R[0] + 4, f.R[1] + 6, 4.5, 4.5, s * 23), ...beam(s * 25, [70, 24, f.R[0] + 8, f.R[1] - 10, f.R[0] + 8, f.R[1] + 2])])], ar: [[92, 84, 38, 100, 88, 28, 102, 86, 14], [92, 84, -38, 100, 88, -28, 102, 86, -14]] });
sc('db_fly', { p: { ...bw, h: [92, 76], l: -90, g: [112, 109], a: [66, 58], az: 30, eh: [0, 1, 0.8] }, e: (f) => [...bench(), ...dbs(f, [1, 0, 0])], ar: [[64, 44, 36, 64, 30, 30, 64, 26, 16], [64, 44, -36, 64, 30, -30, 64, 26, -16]], fcam: 'q' });
sc('band_fly', { fcam: 'front', p: { h: [70, 67], l: 4, a: [92, 46, 20], eh: [-0.3, 0.2, 1], g: [78, 109], g2: [56, 108] }, e: (f) => [...(flat ? [] : post(28, 14)), ...both((s) => rope(flat ? [[40, 42, s * 40], hand(f, s)] : [[28, 40, 0], [58, 42, s * 26], hand(f, s)]))], ar: [[92, 70, 40, 100, 76, 28, 102, 76, 14], [92, 70, -40, 100, 76, -28, 102, 76, -14]] });
sc('db_press', { p: { az: 15, fl: 1.2, a: [68, 33] }, e: (f) => [...back(), ...chairSeat(), ...base(44, 88), ...dbs(f)] });
sc('ohp', { p: { az: 13, gz: 7 }, e: (f) => barAt(f, 11) });
sc('kb_press', { fcam: 'front', ar: [[78, 40, 40, 78, 27, 40, 78, 12, 40]], p: { az: 15, gz: 7, a: [73, 9], a2: [68, 66], eh: [0.4, 0, 1] }, e: (f) => kettle([f.R[0] + 1, f.R[1] + 1, f.R[2] + 6], 0.78) });
sc('band_ohp', { p: { az: 12, gz: 7 }, e: (f) => both((s) => rope([hand(f, s), [f.sh[0] + 8, f.sh[1] + 3, s * 14], [72, 112.5, s * 7]])) });

/* ---------- pull ---------- */
sc('pulldown', { cam: 'b', p: { az: 24, fl: 0.7, eh: [-0.2, 1, 0.8] }, e: (f) => { const [x, y] = mid(f); return [...stack(126, { top: 8 }), ...beam(0, [126, 8, x, 8]), ...pulley(x, 13), ...cable([x, 14, 0], [x, y - 1, 0]), ...rod([x, y - 1, -26], [x, y - 1, 26], 1.1), ...both((s) => rod([x, y - 1, s * 26], [x, y + 4, s * 36], 1.2, K.COL.hair)), ...chairSeat(), ...base(40, 126, 13), ...beam(0, [96, 112, 96, 80, 84, 80]), ...roller(84, 80, 3, 14, 4.4)]; } });
const wide = { az: 21, eh: [-0.25, 1, 0.9] };
sc('assist_pullup', { cam: 'b', p: { ...wide, a: [78, 14], kz: 7, gz: 7 }, e: (f) => [...stack(128, { top: 8 }), ...beam([-20, 20], [118, 112, 118, 10, f.R[0], 10]), ...beam([-20, 20], [54, 112, 128, 112]), ...cross(118, 10, 20), ...cross(54, 112, 20), ...rod([f.R[0], f.R[1], -28], [f.R[0], f.R[1], 28], 1.25), ...beam(0, [118, 94, 84, 94]), ...pad(56, 93, 88, 93, 10)] });
const hang = { h: [74, 70], l: 6, a: [80, 12], ...wide, g: [62, 106], gz: 5, kh: [1, 0, 0.1] };
const upAr = [[66, 74, 40, 66, 60, 40, 66, 46, 40]], dnAr = [[66, 46, 40, 66, 60, 40, 66, 74, 40]];
sc('pullup', { cam: 'b', fcam: 'back', p: hang, e: (f) => pullFrame(f.R[0], f.R[1]), ar: [[80, 72, -44, 80, 58, -44, 80, 44, -44]] });
sc('neg_pullup', { cam: 'b', fcam: 'back', p: hang, e: (f) => pullFrame(f.R[0], f.R[1]), ar: [[80, 44, -44, 80, 58, -44, 80, 74, -44]] });
sc('band_pullup', { cam: 'b', fcam: 'back', p: { ...hang, g: [72, 109] }, e: (f) => [...pullFrame(f.R[0], f.R[1]), ...both((s) => rope([[f.R[0], f.R[1], s * 1.5], [84, 60, s * 3], [f.aR[0] + 8, 112, s * 7]], 1.1)), ...rope([[f.aR[0] + 3, 114, 8], [f.aR[0] + 3, 114, -8]], 1.1)], ar: [[80, 72, -44, 80, 58, -44, 80, 44, -44]] });
// crossbar in front, two handles sticking out towards the person
const handles = (f) => [...(flat ? hangBar : pullFrame)(f.R[0] + 8, f.R[1]), ...both((s) => { const h = hand(f, s); return keep([...rod([h[0] + 8, h[1], h[2]], [h[0] - 6, h[1], h[2]], 1.25), ...rod([h[0] + 3.5, h[1], h[2]], [h[0] - 6, h[1], h[2]], 1.6, K.dark)]); })];
sc('neutral_pullup', { cam: 'b', p: { h: [72, 70], l: -4, a: [84, 10], g: [60, 106], az: 9, gz: 8, eh: [0.8, 1, 0.1] }, e: handles, ar: [[46, 66, 46, 52, 46, 38]] });
sc('chinup', { cam: 'b', p: { az: 9, gz: 5, eh: [0.4, 1, 0.2], a: [84, 12] }, e: (f) => hangBar(f.R[0], f.R[1]) });
sc('band_pulldown', { cam: 'b', p: { az: 13, eh: [-0.5, 1, 0.5], gz: 7 }, e: (f) => [...anchor(124, 8, 116), ...both((s) => rope([[116, 12, 0], hand(f, s)]))] });
sc('straight_pull', { cam: 'b', p: { az: 12, gz: 7 }, e: (f) => [...tower(126), ...cableTo([114, 16], mid(f)), ...rod([f.R[0], f.R[1], -18], [f.R[0], f.R[1], 18], 1.15)] });
sc('low_row', { cam: 'b', p: { az: 4, gz: 8, fl: 0.2 }, e: (f) => [...stack(128), ...cableTo([117, 76], [f.R[0] + 5, f.R[1], 0]), ...both((s) => rod([f.R[0] + 6, f.R[1], 0], [f.R[0], f.R[1] - 3, s * 4], 0.9)), ...grips(f), ...pad(34, 102, 62, 102, 9), ...beam(0, [40, 105, 40, 112]), ...base(30, 128, 12), ...slab(94, 86, 98, 107, 14, 2.5), ...beam(0, [97, 100, 106, 112])] });
sc('row_machine', { ar: [[112, 22, 100, 22, 86, 22]], cam: 'b', p: { az: 14, fl: 0.4 }, e: (f) => [...stack(128), ...chairSeat(), ...base(40, 128), ...beam(0, [82, 112, 80, 82]), ...pad(77, 57, 77, 80, 8), ...beam(0, [128, 34, 104, 34]), ...beam([-19, 19], [104, 34, f.R[0] + 5, f.R[1]]), ...cross(104, 34, 19), ...both((s) => cross(f.R[0] + 5, f.R[1], s * 19, 2.2, s * 9)), ...grips(f)] });
sc('tbar_row', { cam: 'b', p: { az: 7, gz: 9, fl: 0.2 }, e: (f) => { const [x, y] = mid(f); return [...rod([18, 109, 0], [x + 24, y - 4, 0], 1.3), ...block(12, 105, 22, 114, 6, K.COL.steel), ...rod([x, y, -10], [x, y, 10], 1.2), ...disc(x + 14, y - 1, 0, 14, 4)]; } });
sc('bar_row', { cam: 'b', p: { az: 15, fl: 0.5 }, e: (f) => barAt(f, 13) });
sc('db_row2', { cam: 'b', p: { az: 12, fl: 0.3 }, e: (f) => dbs(f, [1, 0, 0]) });
sc('db_row', { cam: 'b', p: { az: 11, kz: 6, gz: 9 }, e: (f) => [...pad(56, 91, 116, 91, 7.5, 6, -7), ...beam(-7, [66, 94, 66, 112]), ...beam(-7, [108, 94, 108, 112]), ...cross(66, 112, 2, 3.4, -16), ...cross(108, 112, 2, 3.4, -16), ...dumbbell([f.R[0], f.R[1], f.R[2]], [1, 0, 0])] });
sc('inv_row', { az: 22, p: { az: 16, gz: 5, fl: 0.8 }, e: (f) => [...both((s) => [...beam(s * 26, [f.R[0], 112, f.R[0], 30]), ...beam(s * 26, [f.R[0] - 13, 112, f.R[0] + 13, 112])]), ...cross(f.R[0], 30, 26), ...rod([f.R[0], f.R[1], -36], [f.R[0], f.R[1], 36], 1.1)] });
sc('trx_row', { cam: 'b', p: { az: 11, fl: 0.4 }, e: (f) => [...anchor(), ...straps(f, 104, 10)] });
sc('trx_curl', { p: { az: 9, e: undefined, eh: [0.2, 1, 0.3] }, e: (f) => [...anchor(), ...straps(f, 104, 10)] });
sc('band_row', { cam: 'b', p: { az: 8, fl: 0.2 }, e: (f) => [...mat(), ...both((s) => rope([hand(f, s), [f.aR[0] + 6, 104, s * 6]]))] });
sc('prone_y', { cam: 'b', p: { az: 24, a: [120, 90], gz: 7, eh: [0, 0.5, 1] }, e: () => mat(14, 146) });
sc('db_lateral', { fcam: 'front', p: { h: [70, 66.6], l: 3, g: [70, 109], a: [76, 40, 40], eh: [-0.4, 0.5, 0] }, e: (f) => dbs(f, [1, 0, 0]), ar: [[80, 80, 34, 80, 74, 48, 80, 56, 50], [80, 80, -34, 80, 74, -48, 80, 56, -50]] });
sc('band_lateral', { fcam: 'front', p: { h: [70, 66.6], l: 3, g: [70, 109], a: [76, 42, 39], eh: [-0.4, 0.5, 0] }, e: footBand, ar: [[80, 76, 44, 80, 70, 52, 80, 58, 52], [80, 76, -44, 80, 70, -52, 80, 58, -52]] });
sc('cable_lateral', { fcam: 'front', p: { h: [70, 66.6], l: 3, g: [70, 109], a: [76, 42, 40], a2: [70, 66, 15], eh: [-0.4, 0.5, 0], eh2: [-0.3, 0, 1] }, e: (f) => [...stack(70, { z: -48, hz: 8, top: 8 }), ...pulley(77, 104, -44), ...cable([77, 104, -44], [80, 66, 0], f.R), ...keep(rod([f.R[0] - 4, f.R[1], f.R[2]], [f.R[0] + 4, f.R[1], f.R[2]], 1.2, K.COL.hair))], ar: [[80, 80, 34, 80, 74, 48, 80, 56, 50]] });
sc('lat_raise_m', { fcam: 'front', p: { h: [62, 90], l: 0, g: [86, 110], a: [76, 62, 25], eh: [-1, 0, 0.7] }, e: (f) => [...deckBase(), ...beam(0, [46, 60, 46, 30]), ...cross(46, 30, 26), ...both((s) => [...beam(s * 29, [46, 30, 60, 52]), ...cross(46, 30, s * 29, 3.2, s * 26), ...pad(56, 55.5, 72, 55.5, 3.6, 4.5, s * 24)])], ar: [[80, 92, 28, 80, 88, 42, 80, 72, 46], [80, 92, -28, 80, 88, -42, 80, 72, -46]] });
sc('rev_deck', { cam: 'b', fcam: 'back', p: { a: [82, 60, 31], az: 31, eh: [-0.6, 0.1, 0.6] }, e: (f) => [...(flat ? [] : stack(128, { top: 26 })), ...chairSeat(), ...base(44, flat ? 92 : 128), ...beam(0, [82, 112, 80, 82]), ...pad(77, 58, 77, 82, 8), ...beam(0, [106, 112, 106, 50]), ...cross(106, 50, 8), ...both((s) => [...rod([106, 50, s * 8], [f.R[0], f.R[1] - 8, s * f.R[2]], 1.7, K.COL.steel), ...keep(rod([f.R[0], f.R[1] - 8, s * f.R[2]], [f.R[0], f.R[1] + 6, s * f.R[2]], 1.2, K.COL.hair))])], ar: [[92, 76, 30, 88, 76, 44, 72, 76, 48], [92, 76, -30, 88, 76, -44, 72, 76, -48]] });
sc('face_pull', { cam: 'b', p: { az: 11, eb: undefined, eh: [-0.7, 0.1, 1] }, e: (f) => [...tower(128), ...cableTo([117, 30], [f.R[0] + 12, 31, 0]), ...both((s) => rope([[f.R[0] + 12, 31, 0], hand(f, s)], 1))] });
sc('db_rear', { cam: 'b', fcam: 'back', p: { h: [58, 72], l: 62, g: [66, 109], hd: -14, a: [80, 58, 38], eh: [-0.4, -0.6, 0.3] }, e: (f) => dbs(f, [1, 0, 0]), ar: [[70, 92, 22, 70, 90, 42, 70, 74, 48], [70, 92, -22, 70, 90, -42, 70, 74, -48]] });
sc('band_apart', { fcam: 'front', p: { h: [70, 66.6], l: 0, g: [70, 109], a: [82, 41, 35], eh: [-0.2, 0.8, 0.3] }, e: (f) => rope([f.R, [f.chest[0] + 1, 42, 9], [f.chest[0] + 1, 42, -9], f.L], 1.2), ar: [[84, 60, 26, 84, 60, 36, 84, 60, 50], [84, 60, -26, 84, 60, -36, 84, 60, -50]] });

/* ---------- arms ---------- */
sc('db_curl', { p: { az: 12, fl: 0.15 }, e: (f) => dbs(f) });
sc('hammer', { p: { az: 11, fl: 0.15 }, e: (f) => dbs(f, [0.35, 1, 0]) });
sc('bar_curl', { p: { az: 12, fl: 0.15 }, e: (f) => barAt(f, 11) });
sc('band_curl', { p: { az: 11, fl: 0.15 }, e: footBand });
sc('inc_curl', { ar: [[78, 102, 38, 88, 86, 38, 74, 66, 38]], far: [[101, 74, 106, 62, 96, 48]], az: 14, p: { az: 14, fl: 0.1 }, e: (f) => [...incline(), ...dbs(f)] });
sc('cable_curl', { ar: [[104, 64, 112, 50, 103, 34]], p: { az: 10, fl: 0.15 }, cam: 'f', e: (f) => [...tower(128), ...cableTo([117, 104], mid(f)), ...rod([f.R[0], f.R[1], -16], [f.R[0], f.R[1], 16], 1.15)] });
sc('curl_machine', { p: { az: 9, ez: 9 }, e: (f) => [...stack(14), ...chairSeat(), ...base(14, 100), ...beam(0, [92, 112, 86, 84]), ...pad(69, 68, 90, 84, 12, 5.5), ...beam([-15, 15], [84, 80, f.R[0] + 2, f.R[1]]), ...cross(84, 82, 15, 2.6), ...rod([f.R[0], f.R[1], -16], [f.R[0], f.R[1], 16], 1.4, K.COL.hair)] });
sc('oh_cable', { p: { az: 4, ez: 7 }, cam: 'f', e: (f) => [...tower(14), ...cableTo([25, 46], [f.R[0] - 5, f.R[1] + 3, 0]), ...both((s) => rope([[f.R[0] - 5, f.R[1] + 3, 0], hand(f, s)], 1))] });
sc('db_oh_ext', { cam: 'b', p: { az: 3, ez: 8 }, e: (f) => dumbbell([mid(f)[0] - 2, mid(f)[1] + 3, 0], [0.2, 1, 0], 1.1) });
sc('pushdown', { cam: 'b', p: { az: 7, fl: 0.15 }, e: (f) => [...tower(126), ...beam(0, [126, 9, 104, 9]), ...cableTo([102, 14], [f.R[0], f.R[1] - 1, 0]), ...rod([f.R[0], f.R[1], -12], [f.R[0], f.R[1], 12], 1.2)] });
sc('band_pushdown', { cam: 'b', p: { az: 5, fl: 0.15 }, e: (f) => [...anchor(124, 8, 112), ...both((s) => rope([[112, 11, 0], hand(f, s)]))] });
sc('skull', { p: { az: 9, ez: 9, gz: 10 }, e: (f) => [...bench(), ...barAt(f, 9.5)] });

/* ---------- core ---------- */
sc('cable_crunch', { p: { az: 4, kz: 6 }, cam: 'f', e: (f) => [...tower(128), ...beam(0, [128, 9, 108, 9]), ...cableTo([106, 14], [f.R[0] + 2, f.R[1] - 4, 0]), ...both((s) => rope([[f.R[0] + 2, f.R[1] - 4, 0], hand(f, s)], 1)), ...mat(30, 84)] });
sc('ab_machine', { p: { az: 9, e: undefined, eh: [0.5, 1, 0.4] }, e: (f) => [...stack(14, { top: 18 }), ...pad(50, 91, 46, 62, 8.5), ...chairSeat(), ...base(14, 92), ...beam(0, [14, 18, f.R[0] + 2, 18, f.R[0] + 2, f.R[1]]), ...keep(cross(f.R[0] + 1, f.R[1], 15, 2, -15, K.COL.hair))] });
sc('captain_raise', { p: { az: 13, ez: 13, gz: 5, kz: 5.5 }, e: () => [...beam([-13, 13], [48, 112, 48, 26]), ...beam([-20, 20], [40, 112, 104, 112]), ...cross(48, 112, 20), ...cross(48, 26, 13), ...cross(48, 66, 13), ...pad(57, 64, 57, 30, 7.5), ...beam([-12.8, 12.8], [48, 63, 86, 63]), ...both((s) => pad(66, 60, 82, 60, 3.6, 4, s * 12.8)), ...both((s) => rod([86, 63, s * 13], [86, 53, s * 13], 1.2, K.COL.hair))] });
sc('hang_raise', { p: { az: 13, gz: 5, kz: 5.5 }, e: (f) => pullFrame(f.R[0], f.R[1]) });
sc('wheel', { p: { az: 7, gz: 6, kz: 6 }, e: (f) => [...mat(20, 146), ...disc(f.R[0], Math.min(f.R[1], 104), 0, 10, 4), ...rod([f.R[0], f.R[1], -11], [f.R[0], f.R[1], 11], 1.5, K.COL.pad)] });
sc('pallof', { fcam: 'q', p: { h: [70, 68], l: 4, g: [72, 109, 10], a: [98, 50, 2], eh: [0, 1, 0.5] }, e: (f) => [...post(74, 14, -56), ...rope([[74, 50, -56], [f.R[0], f.R[1], 0]])], ar: [[102, 46, 10, 114, 46, 10, 128, 46, 10]] });
sc('twist_machine', { fcam: 'front', p: { h: [62, 90], l: 0, F: [0.8, 0, 0.6], T: [0, 1, 0], world: 1, g: [86, 110, 6.5], g2: [86, 110, -6.5], a: [72, 60, 24], a2: [86, 60, 1], eh: [0, 1, 0.6], eh2: [0.6, 1, -0.6] }, e: (f) => [...(flat ? [] : stack(14, { top: 40 })), ...chairSeat(), ...base(flat ? 40 : 14, 92), ...beam(0, [44, 112, 44, 60]), ...cross(44, 60, 8), ...both((s) => { const h = hand(f, s); return keep(rod([h[0], h[1] - 6, h[2]], [h[0], h[1] + 9, h[2]], 2.6, K.COL.pad)); }), ...rod([f.R[0], f.R[1] + 9, f.R[2]], [f.L[0], f.L[1] + 9, f.L[2]], 1.3, K.COL.steel)], ar: [[96, 12, -34, 114, 12, -8, 100, 12, 14]] });
sc('plank', { p: { az: 11, ez: 11, gz: 5 }, e: () => mat() });
sc('side_plank', { p: { T: [0.93, 0.36, 0], F: [0, 0, 1], world: 1, h: [72, 97, 0], l: 0, a: [100, 58, 2], a2: [104, 110, 17], eh: [0, 0, 1], eh2: [0.3, 1, -0.5], g: [31, 107, 2], g2: [31, 110, -2], kh: [0, 0, 1], toe: [-0.2, 0.1, 1], toe2: [-0.2, 0.1, -1] }, e: () => mat(), ar: [[72, 78, 0, 72, 68, 0, 72, 56, 0]] });
sc('dead_bug', { p: { az: 10, gz: 6, kz: 6 }, e: () => mat(14, 146) });
sc('bicycle', { p: { az: 7, ez: 16, gz: 6, kz: 6 }, e: () => mat() });
sc('ball_crunch', { p: { az: 7, ez: 17, gz: 9 }, e: () => ball(68, 93.5, 19.5) });

/* ---------- cardio ---------- */
sc('treadmill_c', { cam: 'b', p: { az: 13, gz: 5 }, e: () => [...slab(26, 110.5, 114, 105, 14, 6, K.COL.hair), ...both((s) => slab(26, 109, 114, 103.5, 2, 6.4, K.COL.steel, s * 16)), ...beam([-17, 17], [114, 108, 122, 46]), ...cross(122, 46, 17), ...slab(114, 36, 122, 46, 13, 4, K.COL.iron), ...beam([-17, 17], [121, 52, 104, 54])] });
sc('elliptical_c', { cam: 'b', p: { az: 13, gz: 6, eh: [-0.3, 1, 0.3], eh2: [-0.3, 1, -0.3] }, e: (f) => [...base(22, 134, 14), ...disc(120, 92, 0, 16, 8), ...beam(0, [120, 110, 116, 36]), ...slab(110, 30, 118, 40, 9, 3, K.COL.iron), ...both((s) => { const h = hand(f, s), a = s > 0 ? f.aR : f.aL; return [...beam(s * 7, [a[0] - 10, a[1] + 8, a[0] + 12, a[1] + 8, 118, s > 0 ? 100 : 84], 2.8), ...slab(a[0] - 4, a[1] + 6.3, a[0] + 11, a[1] + 6.3, 4, 2.2, K.COL.hair, s * 7), ...rod([h[0], h[1] - 7, h[2]], [112, 80, s * 12], 1.2, K.COL.steel), ...rod([112, 80, s * 12], [116, 94, s * 9], 1.3, K.COL.steel), ...keep(rod([h[0] - 1, h[1] - 8, h[2]], [h[0] + 1, h[1] + 4, h[2]], 1.6, K.COL.hair))]; })] });
sc('bike_c', { cam: 'b', p: { az: 11, gz: 6 }, e: (f) => [...base(30, 126, 12), ...disc(108, 94, 0, 16, 5), ...beam(0, [58, 112, 62, 72]), ...beam(0, [61, 92, 108, 94]), ...beam(0, [104, 94, 98, 46]), ...rod([98, 46, 0], [f.R[0], f.R[1] + 1, 0], 1.3, K.COL.steel), ...rod([f.R[0], f.R[1] + 1, -14], [f.R[0], f.R[1] + 1, 14], 1.3, K.COL.hair), ...pad(53, 67, 69, 66.5, 5.5, 5), ...disc(78, 94, 0, 5.5, 3), ...both((s) => { const a = s > 0 ? f.aR : f.aL; return [...rod([78, 94, s * 3], [a[0] + 2, a[1] + 5.5, s * 3], 1.1), ...slab(a[0], a[1] + 5.5, a[0] + 5, a[1] + 5.5, 3.6, 1.6, K.COL.hair, s * 7)]; })] });
sc('rower_c', { cam: 'b', p: { az: 7, gz: 6, fl: 0.2 }, e: (f) => [...beam(0, [16, 104, 128, 99], 4.4), ...beam(0, [24, 104, 24, 112]), ...cross(24, 112, 12), ...beam(0, [120, 100, 120, 112]), ...cross(120, 112, 12), ...disc(126, 84, 0, 17, 9), ...cable([112, 78, 0], [f.R[0], f.R[1], 0]), ...keep(rod([f.R[0], f.R[1], -12], [f.R[0], f.R[1], 12], 1.3, K.COL.hair)), ...pad(40, 98.5, 60, 97.5, 7.5, 4.5), ...slab(93, 88, 98, 104, 11, 2, K.COL.hair)] });
sc('stairs_c', { cam: 'b', p: { az: 14, gz: 6 }, e: () => [...block(48, 101, 68, 113, 13), ...block(68, 90, 88, 113, 13), ...block(88, 78, 108, 113, 13), ...beam([-16, 16], [40, 112, 118, 112]), ...beam([-16, 16], [116, 112, 116, 40]), ...cross(116, 40, 16), ...beam([-16, 16], [116, 48, 94, 48, 70, 82]), ...slab(110, 30, 118, 40, 12, 3, K.COL.iron)] });
sc('rope_c', { fcam: 'front', p: { h: [70, 62], l: 2, a: [76, 60, 22], eh: [-1, 0.3, 0.2], g: [68, 103, 4], toe: [1, 0.7, 0] }, e: (f) => { const pts = []; for (let i = 0; i <= 22; i++) { const t = i / 22 * Math.PI, z = Math.cos(t); pts.push([f.R[0] - Math.sin(t) * 16, f.R[1] - Math.sin(t) * 66, Math.sign(z) * Math.abs(z) ** 0.8 * (f.R[2] + 4) * (1 + 0.55 * Math.sin(t))]); } return [...rope(pts, 0.8), ...grips(f, [0, 0, 4])]; }, ar: [[70, 104, 34, 70, 92, 34, 70, 80, 34]] });
sc('walk_c', { p: { az: 12, gz: 5 } });
sc('jacks_c', { fcam: 'front', p: { h: [70, 68], l: 0, a: [72, 14, 26], eh: [0, 0.2, 1], g: [70, 109, 23], kh: [1, 0, 0.6] }, ar: [[72, 62, 40, 72, 46, 54, 72, 26, 46], [72, 62, -40, 72, 46, -54, 72, 26, -46]] });

/* ---------- loose equipment ---------- */
const lo = (id, e, cam = 'f') => { LOOSE[id] = { cam, e, ar: [], min: { ball: 135, abwheel: 90 }[id] }; };
const floorDb = (x, z, k = 1, a = [0.5, 0, 1]) => dumbbell([x, 114 - 4.4 * k, z], a, k);
lo('dumbbells', () => [...both((s) => [...beam(s * 32, [66, 112, 96, 112]), ...beam(s * 32, [72, 112, 72, 56])]), ...[[82, 88, 102], [76, 62, 76]].flatMap(([x, y1]) => [...slab(x - 8, y1, x + 8, y1 + 4, 34, 2), ...[-24, -8, 8, 24].flatMap((z) => dumbbell([x, y1 - 3.2, z], [1, -0.25, 0], 0.95))])]);
lo('dbsingle', () => [...floorDb(66, -8, 2, [1, 0, 0.15]), ...floorDb(76, 26, 2, [1, 0, 0.15])]);
lo('dbjoin', () => [...floorDb(58, -26, 1.7, [0, 0, 1]), ...floorDb(58, 24, 1.7, [0, 0, 1]), ...rod([100, 103, -44], [100, 103, 44], 1.5), ...rod([100, 103, -12], [100, 103, 12], 2.4, K.COL.pad), ...both((s) => [...disc(100, 103, s * 25, 11, 3.6), ...disc(100, 103, s * 30, 9, 3.6), ...disc(100, 103, s * 35, 7, 3.6)])]);
lo('barbell', () => [...bar(92, 99, 15, 46), ...both((s) => [...disc(58, 101, s * 14 - 2, 13, 3), ...disc(58, 101, s * 14 + 2, 13, 3)])]);
lo('ezbar', () => { const P = [[-42, 0], [-17, 0], [-12, -4], [-6, 3], [0, -2], [6, 3], [12, -4], [17, 0], [42, 0]]; return [...P.slice(1).flatMap((p, i) => rope([[80 + P[i][1], 104, P[i][0]], [80 + p[1], 104, p[0]]], 1.35, K.COL.light)), ...both((s) => [...disc(80, 104, s * 24, 10, 3), ...disc(80, 104, s * 28.5, 10, 3)])]; });
lo('trapbar', () => { const y = 101, R = (a, b, r = 1.6) => rod([a[0], y, a[1]], [b[0], y, b[1]], r, K.COL.steel); return [...R([54, -12], [54, 12]), ...R([106, -12], [106, 12]), ...both((s) => [...R([54, s * 12], [80, s * 26]), ...R([106, s * 12], [80, s * 26]), ...R([80, s * 26], [80, s * 48], 1.2), ...R([63, s * 17], [97, s * 17], 1.3), ...disc(80, y, s * 34, 13, 3), ...disc(80, y, s * 38.5, 13, 3)])]; });
lo('rack', () => [...both((s) => [...beam(s * 25, [58, 112, 58, 10, 98, 10, 98, 112, 58, 112]), ...beam(s * 25, [98, 80, 58, 80], 2.6)]), ...cross(58, 10, 25), ...cross(98, 10, 25), ...cross(58, 106, 25), ...both((s) => block(98, 46, 105, 50, 0.1).slice(0, 0).concat(rod([98, 50, s * 25], [106, 50, s * 25], 1.6, K.COL.hair))), ...bar(104, 46.5, 14, 46)]);
lo('flat', () => bench());
lo('incline', () => incline());
lo('benchrack', () => [...bench(), ...beam([-22, 22], [44, 112, 44, 46]), ...beam([-22, 22], [32, 112, 56, 112]), ...cross(44, 100, 22, 3), ...both((s) => rod([44, 50, s * 22], [51, 50, s * 22], 1.5, K.COL.hair)), ...bar(50, 46.5, 14, 44)]);
lo('kettlebells', () => [...kettle([72, 114 - 14 * 1.25, -24], 1.25), ...kettle([84, 114 - 14 * 1.6, 4], 1.6), ...kettle([90, 114 - 14, 32], 1)]);
const loop = (x, y, z, a, b, r) => { const p = []; for (let i = 0; i <= 28; i++) { const t = i / 28 * Math.PI * 2; p.push([x + Math.sin(t) * 2.5, y - Math.cos(t) * b, z + Math.sin(t) * a * (1 + 0.25 * Math.cos(t + Math.PI))]); } return rope(p, r); };
lo('bands', () => [...loop(74, 82, -30, 13, 27, 3.2), ...loop(82, 85, 2, 11, 25, 2.2), ...loop(90, 88, 30, 9, 23, 1.4)], [1, 0.55, 0.45]);
lo('trx', () => [...pullFrame(80, 10), ...both((s) => [...rope([[80, 11, s * 1.5], [84, 34, s * 1.5], [84, 78, s * 12]], 1.1), ...rope([[84, 78, s * 12], [84, 88, s * 12 - 5]], 1), ...rope([[84, 78, s * 12], [84, 88, s * 12 + 5]], 1), ...rod([84, 88, s * 12 - 6], [84, 88, s * 12 + 6], 1.7, K.COL.hair)])]);
lo('abwheel', () => [...disc(80, 97, 0, 17, 9), ...disc(80, 97, 0, 15, 11), ...rod([80, 97, -26], [80, 97, 26], 1.6), ...both((s) => rod([80, 97, s * 11], [80, 97, s * 26], 3, K.COL.pad))]);
lo('ball', () => ball(80, 84, 30));
lo('chair', () => [...pad(62, 78, 92, 78, 15, 5), ...beam([-13, 13], [60, 113, 60, 30]), ...beam([-13, 13], [92, 81, 92, 113]), ...cross(60, 82, 13, 3), ...pad(60, 32, 60, 52, 14, 4.5)]);
lo('rope', () => { const p = []; for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * Math.PI * 4 + 0.6; p.push([80 + Math.cos(a) * (27 - t * 5), 113 - t * 1.6 , Math.sin(a) * (27 - t * 5)]); } const a = p[0], b = p[90], h = (q, d) => rod(q, [q[0] + d[0], 110.5, q[2] + d[1]], 2.6, K.COL.pad); return [...rope(p, 1.1, K.COL.hair), ...h(a, [22, 6]), ...h(b, [10, 24])]; });
lo('dipbars', () => parallel(62, 50, 110, 16));

module.exports = { SCENES: S, LOOSE, setFlat: (v) => { flat = v; } };
