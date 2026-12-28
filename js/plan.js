/* The planner. Pure functions: build(state) -> plan. No DOM, so it can be tested with node. */
(function (root) {
  const { EQUIPMENT, EXERCISES, byId, MUSCLES } = root.Data;
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  /* comp/iso: [reps text, average reps, rest seconds]. cardio: share of the session. */
  const GOALS = {
    muscle: { name: 'Build muscle', blurb: 'Look bigger and more defined', comp: ['6–12', 9, 105], iso: ['10–15', 12, 75], cardio: 0, target: 10 },
    strength: { name: 'Get stronger', blurb: 'Lift heavier on the big lifts', comp: ['4–6', 5, 165], iso: ['8–12', 10, 90], cardio: 0, target: 8 },
    fatloss: { name: 'Lose fat', blurb: 'Keep muscle while weight comes off', comp: ['8–12', 10, 90], iso: ['12–15', 13, 60], cardio: 0.25, target: 8 },
    fitness: { name: 'Feel fit and healthy', blurb: 'A bit of everything', comp: ['8–12', 10, 90], iso: ['10–15', 12, 60], cardio: 0.2, target: 6 },
    endurance: { name: 'Build stamina', blurb: 'Last longer, recover faster', comp: ['12–20', 16, 75], iso: ['15–20', 17, 60], cardio: 0.35, target: 6 },
  };
  const LEVELS = { 1: 'New to this', 2: 'Some experience', 3: 'Lifting for years' };
  const AVOID = { knees: 'Knees', back: 'Lower back', shoulders: 'Shoulders', wrists: 'Wrists' };

  // muscles a slot is there to train, main one first
  const SLOT = {
    squat: ['quads', 'glutes'], lunge: ['quads', 'glutes'], hinge: ['hams', 'glutes'], glute: ['glutes'], quad_iso: ['quads'], ham_iso: ['hams'], calf: ['calves'], hip: ['abductors', 'adductors'],
    hpush: ['chest'], ipush: ['chest', 'delts'], fly: ['chest'], vpush: ['delts'], sdelt: ['delts'], rdelt: ['rdelts'], vpull: ['lats'], hpull: ['upperback', 'lats'],
    biceps: ['biceps'], triceps: ['triceps'], core: ['abs', 'obliques'],
  };
  const BIG = new Set(['squat', 'lunge', 'hinge', 'glute', 'hpush', 'ipush', 'vpush', 'vpull', 'hpull']);
  const FOCUS = {
    chest: ['fly', 'ipush'], delts: ['sdelt', 'vpush'], rdelts: ['rdelt'], lats: ['vpull'], upperback: ['hpull'], biceps: ['biceps'], triceps: ['triceps'],
    abs: ['core'], obliques: ['core'], quads: ['quad_iso', 'lunge'], hams: ['ham_iso'], glutes: ['glute'], calves: ['calf'], adductors: ['hip'], lowback: ['hinge'],
  };
  // fix: always tried, in order. pool: filled by whichever muscle is furthest behind for the week.
  const UP = ['sdelt', 'triceps', 'biceps', 'rdelt', 'fly', 'core'], LOW = ['quad_iso', 'ham_iso', 'calf', 'glute', 'hip', 'core'];
  const ALL = ['core', 'sdelt', 'biceps', 'triceps', 'ham_iso', 'calf', 'rdelt', 'quad_iso', 'glute', 'fly', 'hip', 'vpush', 'ipush', 'hpull', 'vpull', 'hpush'];
  const TYPES = {
    fullA: { name: 'Full body A', fix: ['squat', 'hpush', 'hpull', 'hinge', 'vpull'], pool: ALL, areas: 'PLQ' },
    fullB: { name: 'Full body B', fix: ['hinge', 'vpull', 'vpush', 'lunge', 'hpush'], pool: ALL, areas: 'PLQ' },
    fullC: { name: 'Full body C', fix: ['squat', 'ipush', 'hpull', 'glute', 'vpull'], pool: ALL, areas: 'PLQ' },
    upperA: { name: 'Upper body A', fix: ['hpush', 'hpull', 'vpush', 'vpull'], pool: UP, areas: 'PL' },
    upperB: { name: 'Upper body B', fix: ['vpull', 'ipush', 'hpull', 'sdelt'], pool: [...UP, 'hpush'], areas: 'PL' },
    lowerA: { name: 'Lower body A', fix: ['squat', 'hinge', 'ham_iso', 'calf'], pool: [...LOW, 'lunge'], areas: 'Q' },
    lowerB: { name: 'Lower body B', fix: ['hinge', 'squat', 'glute', 'quad_iso'], pool: [...LOW, 'lunge'], areas: 'Q' },
    pushA: { name: 'Push', fix: ['hpush', 'vpush', 'sdelt', 'triceps'], pool: ['ipush', 'fly', 'triceps', 'core'], areas: 'P' },
    pushB: { name: 'Push B', fix: ['ipush', 'hpush', 'sdelt', 'triceps'], pool: ['vpush', 'fly', 'triceps', 'core'], areas: 'P' },
    pullA: { name: 'Pull', fix: ['vpull', 'hpull', 'rdelt', 'biceps'], pool: ['hpull', 'vpull', 'biceps', 'core'], areas: 'L' },
    pullB: { name: 'Pull B', fix: ['hpull', 'vpull', 'biceps', 'rdelt'], pool: ['hpull', 'vpull', 'biceps', 'core'], areas: 'L' },
    legsA: { name: 'Legs', fix: ['squat', 'hinge', 'ham_iso', 'calf'], pool: [...LOW, 'lunge'], areas: 'Q' },
    legsB: { name: 'Legs B', fix: ['hinge', 'squat', 'glute', 'quad_iso'], pool: [...LOW, 'lunge'], areas: 'Q' },
    engine: { name: 'Cardio and core', fix: ['core', 'hip', 'core'], pool: [], areas: '' },
  };
  const SPLITS = {
    1: ['fullA'], 2: ['fullA', 'fullB'], 3: ['fullA', 'fullB', 'fullC'], 4: ['upperA', 'lowerA', 'upperB', 'lowerB'],
    5: ['upperA', 'lowerA', 'pushA', 'pullA', 'legsB'], 6: ['pushA', 'pullA', 'legsA', 'pushB', 'pullB', 'legsB'],
    7: ['pushA', 'pullA', 'legsA', 'engine', 'pushB', 'pullB', 'legsB'],
  };
  const MAJOR = ['chest', 'upperback', 'lats', 'delts', 'biceps', 'triceps', 'abs', 'glutes', 'quads', 'hams', 'calves'];

  const MACHINES = new Set(EQUIPMENT.filter((e) => ['legs', 'push', 'pull'].includes(e.group)).map((e) => e.id));

  const capsOf = (ids) => new Set(EQUIPMENT.filter((e) => ids.includes(e.id)).flatMap((e) => e.caps));
  const canDo = (x, caps) => !x.need || x.need.split('|').some((set) => set.split('+').every((c) => caps.has(c)));
  const usesBar = (x) => /(^|[+|])(bar|rack|benchpress|trap)/.test(x.need);

  function allowed(s, loc) {
    const caps = capsOf(loc === 'g' ? s.gym : s.home);
    return EXERCISES.filter((x) => canDo(x, caps) && !s.ban.includes(x.id) && !x.av.some((a) => s.avoid.includes(a)) && !(s.exp === 1 && x.d === 3));
  }
  function worth(x, s) {
    let v = x.q;
    if (s.exp === 1) v += MACHINES.has(x.need) ? 0.5 : x.d === 2 ? -1 : 0;
    if (s.exp === 3 && usesBar(x)) v += 0.3;
    if (s.exp === 2 && x.d === 3) v -= 0.8;
    if (s.goal === 'strength') v += usesBar(x) ? 0.7 : x.kind === 'bw' ? -0.4 : 0;
    return v;
  }

  function dose(x, slot, s, min) {
    const g = GOALS[s.goal], big = BIG.has(slot) && x.kind !== 'time';
    let [reps, avg, rest] = big ? g.comp : g.iso;
    if (big && s.goal === 'strength' && s.exp === 1) { reps = '6–8'; avg = 7; } // learn the lifts before going really heavy
    if (x.kind === 'time') { reps = s.exp === 1 ? '20–40 s' : '30–60 s'; avg = s.exp === 1 ? 9 : 13; rest = 60; }
    else if (x.kind === 'bw') { if (x.reps) { reps = x.reps; avg = 6; } else { reps = s.goal === 'strength' ? '6–15' : '8–20'; avg = 13; } }
    else if (big && s.goal === 'strength' && !usesBar(x) && x.uni) { reps = '6–8'; avg = 7; }
    let sets = big ? (s.exp === 3 ? 4 : 3) : s.exp === 1 ? 2 : 3;
    if (min <= 30) sets = big ? 3 : 2;
    return { sets, reps, rest, work: Math.round(avg * 3.5 * (x.uni ? 2 : 1)) };
  }

  /* ---------- time ---------- */
  const SETUP = 75, PAIR_GAP = 40;
  const alone = (it) => it.sets * it.work + (it.sets - 1) * it.rest + SETUP;
  const paired = (a, b) => Math.max(a.sets, b.sets) * (a.work + b.work + PAIR_GAP) + SETUP + PAIR_GAP;
  function clash(a, b) {
    const x = byId[a.ex], y = byId[b.ex];
    return x.prim.some((m) => y.prim.includes(m) || y.sec.includes(m)) || y.prim.some((m) => x.sec.includes(m));
  }
  // Marks pairs (superset letters) when the session is short, and returns lifting seconds.
  function layout(items, pairUp) {
    items.forEach((i) => { i.pair = ''; });
    let sec = 0, letter = 0;
    const order = [], left = items.slice();
    while (left.length) {
      const a = left.shift(); order.push(a);
      const heavy = (i) => usesBar(byId[i.ex]) && byId[i.ex].d > 1;
      const k = pairUp && !heavy(a) ? left.findIndex((b) => !heavy(b) && b.sets === a.sets && !clash(a, b)) : -1;
      if (k < 0) { sec += alone(a); continue; }
      const b = left.splice(k, 1)[0]; order.push(b);
      a.pair = b.pair = 'ABCDEFG'[letter++];
      sec += Math.min(paired(a, b), alone(a) + alone(b));
    }
    return { sec, order };
  }

  /* ---------- priorities: what each muscle should get per week ---------- */
  const isLow = (s, m) => s.prio[m] === -1;
  function targetOf(s, m) {
    const base = MAJOR.includes(m) ? GOALS[s.goal].target : 3;
    return s.prio[m] === 1 ? (MAJOR.includes(m) ? Math.round(base * 1.5) : 8) : isLow(s, m) ? 4 : base;
  }
  // order big lifts so priority muscles are trained fresh and maintained ones come last
  const rank = (s, slot) => { const l = SLOT[slot].map((m) => s.prio[m] || 0); return l.includes(1) ? 1 : l[0]; };

  function typesFor(s, n) {
    const cycle = (l) => Array.from({ length: n }, (_, i) => l[i % l.length]);
    const legsLow = isLow(s, 'quads') && isLow(s, 'hams');
    if (s.split === 'full') return cycle(['fullA', 'fullB', 'fullC']);
    if (s.split === 'ul' && n > 1) return cycle(['upperA', 'lowerA', 'upperB', 'lowerB']);
    if (s.split === 'ppl' && n > 2) return cycle(['pushA', 'pullA', 'legsA', 'pushB', 'pullB', 'legsB']);
    const t = SPLITS[n].slice();
    // legs only need maintaining: spend the second leg day on something wanted more
    if (legsLow && n >= 4) t[t.lastIndexOf(n < 5 ? 'lowerB' : 'legsB')] = n < 6 ? 'fullC' : 'upperB';
    return t;
  }
  function splitName(types) {
    const kinds = new Set(types.map((t) => t.slice(0, -1)));
    if ([...kinds].every((k) => k === 'full')) return types.length === 1 ? 'Full body' : `Full body, ${types.length} days`;
    if (kinds.has('push')) return kinds.has('upper') || kinds.has('full') ? 'Push, pull, legs and extra upper body' : 'Push, pull, legs';
    return kinds.has('full') ? 'Upper, lower and full body' : 'Upper and lower';
  }

  /* ---------- which session goes on which day ---------- */
  function perms(list) {
    if (list.length < 2) return [list];
    return list.flatMap((x, i) => list.indexOf(x) < i ? [] : perms([...list.slice(0, i), ...list.slice(i + 1)]).map((p) => [x, ...p]));
  }
  function assign(days, s, pools) {
    const types = typesFor(s, days.length), memo = {};
    const fit = (t, loc) => memo[t + loc] ??= TYPES[t].fix.reduce((sum, slot) =>
      sum + Math.max(0, ...pools[loc].filter((x) => x.slot === slot).map((x) => worth(x, s))), 0) / TYPES[t].fix.length;
    let best = null, top = -Infinity;
    for (const p of perms(types)) {
      let v = 0;
      p.forEach((t, i) => {
        v += fit(t, days[i].loc) * 2;
        const j = (i + 1) % p.length;
        if (p.length > 1 && (days[j].i - days[i].i + 7) % 7 === 1) v -= [...TYPES[t].areas].filter((a) => TYPES[p[j]].areas.includes(a)).length * 6;
      });
      if (v > top + 1e-9) { top = v; best = p; }
    }
    return best;
  }

  /* ---------- build: no randomness, the same answers always give the same plan ---------- */
  function build(s) {
    const g = GOALS[s.goal];
    const days = s.days.map((d, i) => ({ i, loc: d.l, min: d.m })).filter((d) => d.loc !== 'r');
    const pools = { g: allowed(s, 'g'), h: allowed(s, 'h') };
    const used = {}, week = {}; // used: exercise id -> days it is on
    const add = (ex, sets) => { ex.prim.forEach((m) => { week[m] = (week[m] || 0) + sets; }); ex.sec.forEach((m) => { week[m] = (week[m] || 0) + sets / 2; }); };
    const noCardio = s.cardio === 'none' || s.cardio === 'own';
    const targets = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, targetOf(s, m)]));
    if (!days.length) return { days: [], week, targets, split: '', notes: [], swapped: 0 };
    const types = assign(days, s, pools);
    // how much of its weekly target a muscle has so far
    const filled = (m) => (week[m] || 0) / targets[m] + (MAJOR.includes(m) || s.prio[m] === 1 ? 0 : m === 'rdelts' ? 0.3 : 1.2); // small muscles wait their turn
    const slotFill = (slot) => Math.min(...SLOT[slot].filter((m, k) => !k || s.prio[m] === 1).map(filled));
    const value = (x) => worth(x, s) + x.prim.filter((m) => s.prio[m] === 1).length * 0.25;
    const repeat = s.goal === 'strength' ? 0.3 : 0.9; // strength is specific to the lift, so repeat it more

    days.forEach((d, n) => {
      const T = TYPES[types[n]], pool = pools[d.loc], lifting = types[n] !== 'engine', full = types[n].startsWith('full');
      Object.assign(d, { type: T.name, items: [], cardio: null, warm: s.cardio === 'own' ? 2 : d.min <= 30 ? 3 : 5 }); // own cardio: only the lighter set is on our clock
      const pairUp = d.min <= 40 && s.goal !== 'strength';
      let share = noCardio ? 0 : !lifting ? 0.6 : g.cardio + (s.cardio === 'more' ? 0.15 : 0);
      let cardioMin = share ? Math.max(5, Math.round((d.min * share) / 5) * 5) : 0;
      const room = () => (d.min - d.warm - cardioMin) * 60 + 25;
      const seen = {}, count = {}, cap = s.exp === 1 ? 3 : s.goal === 'strength' ? 5 : 4;

      const pick = (slot) => {
        const c = pool.filter((x) => x.slot === slot && !d.items.some((i) => i.ex === x.id)).map((x) => ({ x, v: value(x) })).sort((a, b) => b.v - a.v);
        if (!c.length) return null;
        const score = (o) => o.v - (used[o.x.id] || []).length * repeat, top = c[0];
        const got = c.reduce((a, b) => score(b) > score(a) + 1e-9 ? b : a);
        const job = MUSCLES[SLOT[slot][0]].toLowerCase(), ways = pool.filter((x) => x.slot === slot).length;
        const why = got !== top ? `${top.x.name} rates slightly higher, but you already do it on ${used[top.x.id]?.map((i) => DAYS[i]).join(' and ') || 'another day'}. This adds variety.`
          : ways === 1 ? `The only exercise of this kind for your ${job} that fits your equipment and settings.`
          : `The highest rated of ${ways} exercises of this kind for your ${job}, given your equipment, goal and experience.`;
        return { x: got.x, why, equal: c.filter((o) => o !== got && o.v >= got.v - 0.3).map((o) => o.x.id).slice(0, 7) };
      };
      const tryAdd = (slot, extra = 0) => {
        const p = pick(slot);
        if (!p) return false;
        const it = { slot, ex: p.x.id, auto: p.x.id, why: p.why, equal: p.equal, ...dose(p.x, slot, s, d.min) };
        it.sets = Math.min(it.sets + extra, cap);
        for (; it.sets >= 2; it.sets--) {
          if (layout([...d.items, it], pairUp).sec > room()) continue;
          it.key = `${d.i}:${slot}:${seen[slot] = (seen[slot] || 0) + 1}`;
          d.items.push(it); (used[p.x.id] ||= []).push(d.i); add(p.x, it.sets);
          count[SLOT[slot][0]] = (count[SLOT[slot][0]] || 0) + 1;
          return true;
        }
        return false;
      };

      // 1. big lifts, priority muscles first. On full-body days a maintained lower body gets one lift.
      const mine = new Set([...T.fix, ...T.pool]);
      let fix = T.fix.slice().sort((a, b) => rank(s, b) - rank(s, a));
      if (full) { let low = 0; fix = fix.filter((x) => rank(s, x) !== -1 || !['squat', 'lunge', 'hinge', 'glute'].includes(x) || low++ === 0); }
      // a short list of priorities also gets its own direct work, straight after the first two lifts
      const picked = Object.keys(s.prio).filter((m) => s.prio[m] === 1);
      if (picked.length <= 3) {
        const direct = [...new Set(picked.filter((m) => filled(m) < 1).map((m) => (FOCUS[m] || []).filter((x) => mine.has(x))).filter((l) => l.length).map((l) => l[n % l.length]))];
        direct.forEach((slot, k) => { const at = fix.indexOf(slot); if (at > 1) fix.splice(at, 1); if (at < 0 || at > 1) fix.splice(2 + k, 0, slot); });
      }
      const max = d.min <= 30 ? 6 : 9;
      fix.forEach((slot) => { if (d.items.length < max) tryAdd(slot, rank(s, slot) === 1 && s.exp > 1 && d.min > 40 && picked.length <= 3 ? 1 : 0); });
      // a maintained lower body must not fall off a full-body day entirely
      const legs = ['squat', 'hinge', 'glute', 'lunge'];
      if (full && !d.items.some((i) => legs.includes(i.slot))) {
        const last = d.items.pop();
        if (last) { add(byId[last.ex], -last.sets); used[last.ex].pop(); count[SLOT[last.slot][0]]--; seen[last.slot]--; }
        if (!fix.filter((x) => legs.includes(x)).some((x) => tryAdd(x)) && last) tryAdd(last.slot);
      }

      // 2. smaller lifts for whichever muscle is furthest from its weekly target
      const left = T.pool.filter((x) => !full || !fix.includes(x));
      while (left.length && d.items.length < max) {
        left.sort((a, b) => slotFill(a) - slotFill(b));
        const slot = left.shift(), m = SLOT[slot][0];
        if ((count[m] || 0) >= (full ? 2 : 3) || (isLow(s, m) && filled(m) >= 1)) continue;
        tryAdd(slot);
      }
      // 3. spare time: more sets, again for whatever is furthest behind
      const open = new Set(d.items);
      while (open.size) {
        const fillOf = (i) => Math.min(...byId[i.ex].prim.map(filled));
        const it = [...open].reduce((a, b) => fillOf(b) < fillOf(a) - 1e-9 ? b : a);
        if (it.sets >= cap || fillOf(it) >= 1.4 || (isLow(s, SLOT[it.slot][0]) && filled(SLOT[it.slot][0]) >= 1)) { open.delete(it); continue; }
        it.sets++;
        if (layout(d.items, pairUp).sec <= room()) add(byId[it.ex], 1); else { it.sets--; open.delete(it); }
      }
      // 4. whatever is still left becomes cardio
      const spare = Math.floor((room() - 25 - layout(d.items, pairUp).sec) / 60);
      if (!noCardio && (cardioMin || spare >= 8)) cardioMin += Math.max(0, spare);
      if (cardioMin >= 5) {
        const c = pool.filter((x) => x.slot === 'cardio').sort((a, b) => (b.q - (used[b.id] || []).length) - (a.q - (used[a.id] || []).length)), x = c[0];
        if (x) {
          (used[x.id] ||= []).push(d.i);
          d.cardio = { ex: x.id, auto: x.id, key: d.i + ':c', min: cardioMin, equal: c.slice(1).filter((o) => o.q >= x.q - 0.4).map((o) => o.id),
            why: 'Any cardio you will actually do works. This one is easy to pace with your equipment.',
            how: s.exp > 1 && cardioMin >= 10 && cardioMin <= 20 && n % 2 ? '1 min hard, 2 min easy, repeat' : 'Steady. You can talk but not sing' };
        }
      }
      d.pairUp = pairUp;
      d.items = layout(d.items, pairUp).order;
    });

    // your own choices, applied last so the rest of the plan stays put
    let swapped = 0;
    days.forEach((d) => {
      d.items.forEach((it) => {
        const x = byId[s.swaps[it.key]];
        if (!x || x.id === it.ex || x.slot === 'cardio' || !pools[d.loc].includes(x) || d.items.some((o) => o !== it && o.ex === x.id)) return;
        const sets = it.sets;
        add(byId[it.ex], -sets); add(x, sets); swapped++;
        Object.assign(it, dose(x, it.slot, s, d.min), { ex: x.id, sets });
      });
      const c = d.cardio && byId[s.swaps[d.cardio.key]];
      if (c && c.slot === 'cardio' && c.id !== d.cardio.ex && pools[d.loc].includes(c)) { d.cardio.ex = c.id; swapped++; }
      const L = layout(d.items, d.pairUp);
      d.items = L.order;
      d.items.forEach((it) => { it.options = [it.auto, ...it.equal].filter((id) => id === it.ex || !d.items.some((o) => o.ex === id)); if (!it.options.includes(it.ex)) it.options.unshift(it.ex); });
      if (d.cardio) d.cardio.options = [...new Set([d.cardio.ex, d.cardio.auto, ...d.cardio.equal])];
      d.est = Math.round(d.warm + (d.items.length ? L.sec / 60 : 0) + (d.cardio ? d.cardio.min : 0));
    });
    return { days, week, targets, swapped, split: splitName(types.filter((t) => t !== 'engine')), notes: notes(s, days, week, targets, types) };
  }

  function notes(s, days, week, targets, types) {
    const out = [], say = (l) => l.map((m) => MUSCLES[m].toLowerCase()).join(', ');
    const apart = days.length > 1 && days.some((d, i) => types[i].startsWith('full') && types[(i + 1) % days.length].startsWith('full') && (days[(i + 1) % days.length].i - d.i + 7) % 7 === 1);
    if (apart) out.push('Some of your full-body days are back to back. A day between them, where you can, would help you recover.');
    if (s.split === 'ul' && days.length < 2) out.push('An upper and lower split needs at least two days, so this uses full body.');
    if (s.split === 'ppl' && days.length < 3) out.push('Push, pull, legs needs at least three days, so this uses full body.');
    if (days.length > 1 && !types.every((t) => t.startsWith('full')) && s.split !== 'auto') {
      const times = (m) => days.filter((d) => d.items.some((i) => byId[i.ex].prim.includes(m) || byId[i.ex].sec.includes(m))).length;
      const once = MAJOR.filter((m) => !isLow(s, m) && times(m) === 1);
      if (once.length) out.push('With this split you train these only once a week: ' + say(once) + '. Twice is better for strength. More days, or switching the split to "Choose for me", would fix that.');
    }
    if (days.length === 1) out.push('One day is far better than none. A second day is the most useful thing you could add.');
    const missing = MAJOR.filter((m) => !(week[m] > 0)), low = MAJOR.filter((m) => week[m] > 0 && week[m] < 4);
    const behind = Object.keys(s.prio).filter((m) => s.prio[m] === 1 && week[m] >= 4 && week[m] < targets[m] * 0.75);
    if (missing.length) out.push('Nothing here trains: ' + say(missing) + '. More time or equipment would fix that.');
    if (low.length) out.push('Under 4 sets a week: ' + say(low) + '. Longer sessions or another day would help.');
    if (behind.length) out.push('Priority muscles still well short of their target: ' + say(behind) + '. More time, or fewer priorities, would close the gap.');
    ['g', 'h'].forEach((l) => {
      if (days.some((d) => d.loc === l) && !(l === 'g' ? s.gym : s.home).length) out.push(`No ${l === 'g' ? 'gym' : 'home'} equipment picked, so those days use bodyweight only.`);
    });
    const short = days.filter((d) => d.est < d.min - 10);
    if (short.length) out.push(short.map((d) => DAYS[d.i]).join(' and ') + ' will finish early. Either those muscles already have plenty of sets, or your equipment ran out of good options, so there is no filler.');
    return out;
  }

  /* ---------- what to buy for home ----------
   * Rates the best exercise available for every job, then finds the item that raises the total most for its price. */
  const PRICE = { band: 1, chair: 1, wheel: 1, ball: 1, pullbar: 1, trx: 2, kettle: 2, adjdb: 2, flatbench: 2, incbench: 2, dips: 2, ez: 2, barbell: 3, rack: 3 };
  const PRICE_NAME = { 1: 'Low cost', 2: 'Mid price', 3: 'Big buy' }, PRICE_DIV = { 1: 1, 2: 1.25, 3: 2 };
  function upgrades(s, limit = 3) {
    const bestFor = (home) => {
      const pool = allowed({ ...s, home }, 'h');
      return Object.fromEntries(Object.keys(SLOT).map((slot) => [slot, pool.filter((x) => x.slot === slot).reduce((a, x) => !a || worth(x, s) > worth(a, s) ? x : a, null)]));
    };
    const weight = (slot) => (BIG.has(slot) ? 1 : 0.6) * { 1: 1.6, 0: 1, '-1': 0.4 }[rank(s, slot)];
    const val = (x) => x ? worth(x, s) : 0, out = [];
    let home = s.home.slice();
    while (out.length < limit) {
      const now = bestFor(home);
      const top = Object.keys(PRICE).filter((id) => !home.includes(id)).map((id) => {
        const next = bestFor([...home, id]);
        const wins = Object.keys(SLOT).map((slot) => ({ slot, x: next[slot], gain: (val(next[slot]) - val(now[slot])) * weight(slot) })).filter((w) => w.gain > 0.25).sort((a, b) => b.gain - a.gain);
        return { id, wins, gain: wins.reduce((t, w) => t + w.gain, 0), score: wins.reduce((t, w) => t + w.gain, 0) / PRICE_DIV[PRICE[id]] };
      }).sort((a, b) => b.score - a.score)[0];
      if (!top || top.gain < 0.7) break;
      home = [...home, top.id];
      const uniq = top.wins.filter((w, i) => top.wins.findIndex((o) => o.x === w.x) === i);
      out.push({ id: top.id, price: PRICE_NAME[PRICE[top.id]], adds: uniq.slice(0, 3).map((w) => ({ ex: w.x, muscle: SLOT[w.slot][0] })) });
    }
    return out;
  }

  // other exercises for the same job, best first
  function alternatives(s, day, item) {
    const cardio = !item.slot, slot = cardio ? 'cardio' : item.slot, cur = byId[item.ex];
    const taken = day.items.map((i) => i.ex);
    return allowed(s, day.loc).filter((x) => x.id !== cur.id && !taken.includes(x.id) && (x.slot === slot || (!cardio && x.slot !== 'cardio' && x.prim[0] === cur.prim[0])))
      .sort((a, b) => (b.slot === slot) - (a.slot === slot) || worth(b, s) - worth(a, s));
  }

  // sources that actually shaped this plan
  function reasons(s, plan) {
    const ids = new Set(plan.days.flatMap((d) => d.items.map((i) => i.ex))), has = (...l) => l.some((i) => ids.has(i));
    const on = ['volume', 'effort', 'compound'];
    if (plan.days.length > 1) on.unshift('freq');
    if (Object.values(s.prio).includes(1)) on.push('order');
    if (Object.values(s.prio).includes(-1)) on.push('maintain');
    if (s.split !== 'auto') on.push('split');
    on.push('machine', 'rest');
    if (plan.days.some((d) => d.items.some((i) => i.pair))) on.push('superset');
    if (has('seated_curl', 'oh_cable', 'db_oh_ext')) on.push('curl');
    if (has('calf_stand')) on.push('calf');
    if (has('hip_thrust', 'thrust_machine', 'db_thrust')) on.push('glute');
    if (s.cardio !== 'own') on.push('cardio');
    if (plan.days.some((d) => d.cardio)) on.push('concurrent');
    return root.Data.EVIDENCE.filter((e) => on.includes(e.id));
  }

  const SPLIT_CHOICES = { auto: ['Choose for me', 'Picked to suit how many days you train'], full: ['Full body every time', 'Every session trains everything'], ul: ['Upper and lower days', 'Needs 2 days or more'], ppl: ['Push, pull, legs', 'Needs 3 days or more'] };
  const up = ['chest', 'delts', 'lats', 'upperback', 'biceps', 'triceps'], legsM = ['quads', 'hams', 'glutes', 'calves'];
  const mk = (more, less = []) => Object.fromEntries([...more.map((m) => [m, 1]), ...less.map((m) => [m, -1])]);
  const LOOKS = {
    even: ['Balanced', {}], upper: ['Upper body', mk(up, legsM)], vshape: ['V-shape', mk(['delts', 'lats', 'upperback'], legsM)],
    arms: ['Bigger arms', mk(['biceps', 'triceps', 'delts'])], lower: ['Legs and glutes', mk(['glutes', 'quads', 'hams'])],
  };
  root.Planner = { build, alternatives, reasons, upgrades, SPLIT_CHOICES, LOOKS, GOALS, LEVELS, AVOID, DAYS, MAJOR, FOCUS };
})(typeof window !== 'undefined' ? window : globalThis);
