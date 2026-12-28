/* node tools/pictures/render.js <out folder> [iso|flat|all] [size scale] [ids...]
 * Renders the pictures as PNG on several cores. See build.js for the final WebP files. */
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), os = require('os'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const { SCENES, LOOSE, setFlat } = require('./scenes.js'), { person, render, COL } = require('./engine.js');
const SIZE = { iso: [640, 560], flat: [320, 240] };

function draw(kind, id, scale = 1, ss = 2) {
  const flat = kind === 'flat'; setFlat(flat);
  const s = SCENES[id] || LOOSE[id], x = globalThis.Data.byId[id], objs = [];
  if (SCENES[id]) {
    const tone = (m) => x.prim.includes(m) ? COL.red : x.sec.includes(m) ? COL.pink : null;
    const f = person(s.p, tone, flat && s.fcam); objs.push(...f.parts, ...(s.e ? s.e(f) : []));
  } else objs.push(...s.e());
  const [w, h] = SIZE[kind].map((v) => Math.round(v * scale));
  return render(objs, { cam: flat ? s.fcam : s.cam, w, h, ss, flat, arrows: SCENES[id] ? (flat && s.far) || s.ar : [], arrowZ: s.az, min: s.min || (SCENES[id] ? 150 : 40) });
}
function png({ w, h, data }) {
  const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) data.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const ch = (t, d) => { const l = Buffer.alloc(4), b = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(zlib.crc32(b) >>> 0); return Buffer.concat([l, b, c]); };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', hd), ch('IDAT', zlib.deflateSync(raw, { level: 6 })), ch('IEND', Buffer.alloc(0))]);
}
const jobsFor = (kind, ids) => (kind === 'all' ? ['iso', 'flat'] : [kind]).flatMap((k) => [...Object.keys(SCENES), ...(k === 'iso' ? Object.keys(LOOSE) : [])].filter((i) => !ids.length || ids.includes(i)).map((i) => [k, i]));

function run(out, jobs, scale, ss) {
  for (const k of ['iso', 'flat']) fs.mkdirSync(path.join(out, k), { recursive: true });
  let next = 0; const n = Math.min(jobs.length, Math.max(1, os.cpus().length - 4)), failed = [];
  return Promise.all(Array.from({ length: n }, () => new Promise((ok) => {
    const w = new Worker(__filename, { workerData: { out, scale, ss } }), give = () => { if (next < jobs.length) w.postMessage(jobs[next++]); else { w.terminate(); ok(); } };
    w.on('message', (m) => { if (m) failed.push(m); give(); }); w.on('error', (e) => { failed.push(String(e)); ok(); }); give();
  }))).then(() => failed);
}
require('../../js/data.js');
if (!isMainThread) {
  const { out, scale, ss } = workerData;
  parentPort.on('message', ([k, id]) => { let err = null; try { fs.writeFileSync(path.join(out, k, id + '.png'), png(draw(k, id, scale, ss))); } catch (e) { err = k + ' ' + id + ': ' + e.stack.split('\n').slice(0, 3).join(' '); } parentPort.postMessage(err); });
} else if (require.main === module) {
  const [out, kind = 'all', scale = '1', ...ids] = process.argv.slice(2), t = Date.now(), jobs = jobsFor(kind, ids);
  run(out, jobs, +scale, +scale < 1 ? 1 : 2).then((f) => { console.log(jobs.length, 'pictures,', ((Date.now() - t) / 1000).toFixed(1), 's'); if (f.length) { console.log(f.join('\n')); process.exitCode = 1; } });
}
module.exports = { run, jobsFor };
