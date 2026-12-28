// Run with: node --test tests/
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
require('../js/data.js'); require('../js/plan.js');
const { Data, Planner } = globalThis;
const ids = (w) => Data.EQUIPMENT.filter((e) => e.w.includes(w)).map((e) => e.id);
const state = (o) => ({ days: 'grgrrhr'.split('').map((l) => ({ l, m: 60 })), gym: ids('g'), home: ['dbjoin', 'pullbar'], goal: 'muscle', exp: 2, prio: {}, split: 'auto', avoid: [], cardio: 'auto', swaps: {}, ban: [], ...o });
const week = (str, m) => str.split('').map((l) => ({ l, m }));

test('every picture file exists', () => {
  const has = (f) => assert.ok(fs.existsSync(path.join(__dirname, '../img', f)), f), flat = fs.readFileSync(path.join(__dirname, '../img/flat.js'), 'utf8');
  for (const x of Data.EXERCISES) { has(`iso/${x.id}.webp`); has(`flat/${x.id}.webp`); assert.ok(flat.includes(`\n${x.id}: '`), x.id); }
  for (const e of Data.EQUIPMENT) has(`iso/${e.art}.webp`);
});

test('plans fit the time, never repeat within a day, and only use owned equipment', () => {
  const kits = [[], ['dbjoin', 'pullbar'], ids('h')], gyms = [[], ['legpress', 'pulldown', 'chestpress'], ids('g')];
  let count = 0;
  for (const w of ['grrrrrr', 'grgrrhr', 'gghrrrr', 'ghrghrr', 'gghgghr', 'gggghhh', 'hrhrhrr'])
    for (const m of [15, 30, 45, 60, 120]) for (const goal in Planner.GOALS) for (const exp of [1, 2, 3])
      for (let k = 0; k < 3; k++) for (const avoid of [[], ['knees', 'back', 'shoulders', 'wrists']]) {
        const s = state({ days: week(w, m), goal, exp, avoid, gym: gyms[k], home: kits[k], split: ['auto', 'full', 'ul', 'ppl'][count % 4], prio: Object.values(Planner.LOOKS)[count % 5][1] });
        const p = Planner.build(s); count++;
        for (const d of p.days) {
          const tag = [w, m, goal, exp, k, avoid.length, d.type].join(' ');
          assert.ok(d.est <= m + 2, `${tag}: ${d.est} min`);
          assert.ok(d.items.length + (d.cardio ? 1 : 0) > 0, tag + ' empty');
          assert.equal(new Set(d.items.map((i) => i.ex)).size, d.items.length, tag);
          const caps = new Set(Data.EQUIPMENT.filter((e) => (d.loc === 'g' ? s.gym : s.home).includes(e.id)).flatMap((e) => e.caps));
          for (const i of d.items) {
            const x = Data.byId[i.ex];
            assert.ok(!x.need || x.need.split('|').some((o) => o.split('+').every((c) => caps.has(c))), tag + x.id);
            assert.ok(!x.av.some((a) => avoid.includes(a)), tag + x.id);
          }
        }
      }
});

test('a normal three-day week covers every major muscle with at least 4 sets', () => {
  for (const exp of [1, 2, 3]) {
    const p = Planner.build(state({ exp }));
    for (const m of Planner.MAJOR) assert.ok(p.week[m] >= 4, `exp ${exp} ${m} ${p.week[m]}`);
  }
});

test('full body with an upper-body look: legs every day, upper body gets most of the work', () => {
  for (const w of ['grgrrhr', 'grgrgrr', 'grgrgrg']) {
    const p = Planner.build(state({ days: week(w, 60), split: 'full', prio: Planner.LOOKS.upper[1] })), even = Planner.build(state({ days: week(w, 60), split: 'full' }));
    const sum = (q, l) => l.reduce((t, m) => t + (q.week[m] || 0), 0), up = ['chest', 'delts', 'lats', 'upperback', 'biceps', 'triceps'], low = ['quads', 'hams', 'glutes', 'calves'];
    assert.ok(sum(p, up) > sum(even, up) && sum(p, low) < sum(even, low), w);
    for (const d of p.days) {
      assert.match(d.type, /Full body/);
      assert.ok(d.items.some((i) => ['squat', 'hinge', 'glute', 'lunge'].includes(i.slot)), 'legs missing on ' + d.i);
    }
  }
});

test('buying advice only suggests things that are not owned and that help', () => {
  const s = state(), ups = Planner.upgrades(s);
  assert.ok(ups.length > 0);
  for (const u of ups) { assert.ok(!s.home.includes(u.id)); assert.ok(u.adds.length > 0); }
  assert.deepEqual(Planner.upgrades(state({ home: ids('h') })), []);
});

test('two or more days train each big area at least twice', () => {
  for (const w of ['grrgrrr', 'grgrgrr', 'ggrggrr', 'gggggrr', 'ggggggr']) {
    const p = Planner.build(state({ days: week(w, 60) }));
    for (const m of ['chest', 'lats', 'quads', 'hams'])
      assert.ok(p.days.filter((d) => d.items.some((i) => { const x = Data.byId[i.ex]; return x.prim.includes(m) || x.sec.includes(m); })).length >= 2, w + m);
  }
});

test('same input gives the same plan, and swaps stick', () => {
  const s = state(), p = Planner.build(s), d = p.days[0], it = d.items[1];
  assert.deepEqual(Planner.build(s), p);
  const alt = Planner.alternatives(s, d, it)[0];
  const q = Planner.build({ ...s, swaps: { [it.key]: alt.id } });
  assert.equal(q.days[0].items.find((i) => i.key === it.key).ex, alt.id);
  assert.equal(q.swapped, 1);
  assert.deepEqual(q.days[1], p.days[1]);
});

test('a chosen split that trains muscles only once a week says so, and the automatic one does not need to', () => {
  const once = (o) => Planner.build(state({ days: week('grgrgrr', 60), ...o })).notes.filter((n) => n.includes('only once a week'));
  assert.equal(once({ split: 'ppl' }).length, 1);
  assert.match(once({ split: 'ul' })[0], /quads/);
  assert.equal(once({ split: 'auto' }).length, 0);
  assert.equal(once({ split: 'full' }).length, 0);
});

test('doing your own cardio leaves it out of the plan and gives the time to lifting', () => {
  for (const goal in Planner.GOALS) for (const w of ['grgrgrr', 'ggggggg']) {
    const p = Planner.build(state({ days: week(w, 45), goal, cardio: 'own' }));
    assert.ok(p.days.every((d) => !d.cardio && d.items.length && d.est <= 47), goal + w);
    assert.ok(!Planner.reasons(state({ goal, cardio: 'own' }), p).some((r) => ['cardio', 'concurrent'].includes(r.id)));
  }
});
