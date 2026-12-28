/* Interface: five steps, one saved state object, everything re-rendered from it. */
(function () {
  const { EQUIPMENT, GROUPS, byId, MUSCLES } = Data;
  const { GOALS, LEVELS, AVOID, DAYS, MAJOR, FOCUS, LOOKS, SPLIT_CHOICES } = Planner;
  const $ = (s) => document.querySelector(s), KEY = 'placard.v1'; // the app's old name, kept so saved choices still load
  const kitFor = (w) => EQUIPMENT.filter((e) => e.w.includes(w));
  const CARDIO = { auto: ['Match my goal', ''], more: ['Extra', ''], own: ["I'll do my own", ''], none: ['None', ''] };
  const PRESETS = {
    big: kitFor('g').map((e) => e.id).filter((id) => !['hack', 'thrustm', 'kickm', 'trap', 'twistm', 'stairs', 'wheel', 'rope', 'barbell'].includes(id)),
    small: ['dbs', 'incbench', 'cable', 'pulldown', 'legpress', 'chestpress', 'treadmill', 'bike', 'elliptical', 'ball', 'band'],
  };

  /* ---------- state ---------- */
  const fresh = () => ({ days: 'grgrrhr'.split('').map((l) => ({ l, m: l === 'h' ? 40 : 60 })), gym: [], home: [], goal: 'muscle', exp: 1, prio: {}, split: 'auto', avoid: [], cardio: 'auto', swaps: {}, ban: [] });
  // Saved or shared data is untrusted: keep only values we know.
  function clean(o) {
    const s = fresh(), list = (v, ok) => Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && ok(x)))] : [];
    if (!o || typeof o !== 'object') return s;
    if (Array.isArray(o.days) && o.days.length === 7) s.days = o.days.map((d) => ({ l: ['r', 'g', 'h'].includes(d?.l) ? d.l : 'r', m: Math.min(120, Math.max(15, Math.round(+d?.m / 5) * 5 || 60)) }));
    s.gym = list(o.gym, (x) => kitFor('g').some((e) => e.id === x));
    s.home = list(o.home, (x) => kitFor('h').some((e) => e.id === x));
    if (Object.hasOwn(GOALS, o.goal)) s.goal = o.goal;
    if ([1, 2, 3].includes(o.exp)) s.exp = o.exp;
    for (const [k, v] of Object.entries(o.prio || {})) if (Object.hasOwn(FOCUS, k) && (v === 1 || v === -1)) s.prio[k] = v;
    list(o.focus, (x) => Object.hasOwn(FOCUS, x)).forEach((k) => { s.prio[k] = 1; }); // plans saved before priorities existed
    if (Object.hasOwn(SPLIT_CHOICES, o.split)) s.split = o.split;
    s.avoid = list(o.avoid, (x) => Object.hasOwn(AVOID, x));
    if (Object.hasOwn(CARDIO, o.cardio)) s.cardio = o.cardio;
    s.ban = list(o.ban, (x) => Object.hasOwn(byId, x));
    for (const [k, v] of Object.entries(o.swaps || {})) if (/^\d:(\w+:\d|c)$/.test(k) && Object.hasOwn(byId, v)) s.swaps[k] = v;
    return s;
  }
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const saved = read();
  let S = clean(saved?.s), step = saved?.step || 'week', view = 'week', plan = null, shared = false, open = '', all = false; // open: key of the exercise whose options are showing

  const m = location.hash.match(/^#p=([\w-]+)$/);
  if (m) {
    try {
      S = clean(JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))); step = 'plan'; shared = true;
      history.replaceState(null, '', location.pathname + location.search);
    } catch { /* bad link: carry on with the saved plan */ }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ s: S, step })); } catch { /* private mode */ } };
  // Your picks are kept when inputs change. Any that no longer fit are ignored by the planner.
  const change = (fn) => { fn(); shared = false; save(); };

  const steps = () => [['week', 'Week'], ...(S.days.some((d) => d.l === 'g') ? [['gym', 'Gym']] : []), ...(S.days.some((d) => d.l === 'h') ? [['home', 'Home']] : []), ['goals', 'Goals'], ['plan', 'Plan']];
  const active = () => S.days.filter((d) => d.l !== 'r');
  const hours = (n) => n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}`;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  // Two sets of pictures: detailed isometric ones, and simple flat ones that stay clear at plan size.
  const iso = (id) => `<img class="art" src="img/iso/${id}.webp" width="640" height="560" alt="" loading="lazy">`;
  const flat = (id, still) => `<img class="art" src="${still ? `data:image/webp;base64,${window.FLAT[id]}` : `img/flat/${id}.webp`}" width="320" height="240" alt="">`;

  /* ---------- pages ---------- */
  const intro = (h, p) => `<div class="intro"><h1>${h}</h1><p>${p}</p></div>`;
  const PAGES = {
    week: () => intro('Which days can you train?', 'Set each day to gym, home or rest, and say how long you have. The plan is built to fit.') +
      `<div class="week">${S.days.map((d, i) => `<section class="dayset ${d.l}" aria-label="${DAYS[i]}"><h2>${DAYS[i]}</h2>
        <div class="pickloc" role="radiogroup" aria-label="${DAYS[i]} location">${[['r', 'Rest'], ['g', 'Gym'], ['h', 'Home']].map(([l, t]) => `<button role="radio" aria-checked="${d.l === l}" data-act="loc" data-i="${i}" data-v="${l}">${t}</button>`).join('')}</div>
        ${d.l === 'r' ? '' : `<div class="mins"><button data-act="min" data-i="${i}" data-v="-5" aria-label="${DAYS[i]}: 5 minutes less">−</button><output>${d.m}<small>minutes</small></output><button data-act="min" data-i="${i}" data-v="5" aria-label="${DAYS[i]}: 5 minutes more">+</button></div>`}</section>`).join('')}</div>`,
    gym: () => kitPage('g', 'What does your gym have?', 'Tap every picture you recognise. You do not need the names. Red shows the muscle each machine works.',
      '<button class="btn" data-act="preset" data-v="big">Fill in a typical big gym</button><button class="btn" data-act="preset" data-v="small">Fill in a small or hotel gym</button><button class="btn" data-act="clear" data-w="g">Clear all</button>'),
    home: () => kitPage('h', 'What do you have at home?', 'Tap what you own. Bodyweight exercises are always available, so it is fine to pick nothing.',
      '<button class="btn" data-act="clear" data-w="h">Clear all</button>'),
    goals: () => {
      const radio = (key, map, cls = '') => `<div class="opts ${cls}" role="radiogroup">${map.map(([v, t, sub]) => `<button class="opt" role="radio" aria-checked="${String(S[key]) === String(v)}" data-act="set" data-k="${key}" data-v="${v}">${t}${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`;
      const word = (id) => ({ 1: 'extra focus', '-1': 'just maintain' })[S.prio[id]] || 'normal';
      const fill = (id) => FOCUS[id] ? { cls: 'pick ' + ({ 1: 'on', '-1': 'low' }[S.prio[id]] || ''), attrs: `role="button" tabindex="0" aria-label="${MUSCLES[id]}: ${word(id)}" data-act="prio" data-v="${id}"` } : { cls: 'pick', attrs: 'style="pointer-events:none"' };
      const group = (v) => Object.keys(FOCUS).filter((k) => S.prio[k] === v).map((k) => MUSCLES[k]).join(', ');
      const same = (a) => Object.keys(FOCUS).every((k) => (a[k] || 0) === (S.prio[k] || 0));
      return intro('What are you training for?', 'Your goal sets the reps and rest. Your priorities decide where the sets go. The two are separate, so you can train full body and still aim for a bigger upper body.') + `<div class="goals"><div>
        <section><h2>Main goal</h2>${radio('goal', Object.entries(GOALS).map(([k, g]) => [k, g.name, g.blurb]))}</section>
        <section><h2>How to split the week</h2>${radio('split', Object.entries(SPLIT_CHOICES).map(([k, v]) => [k, ...v]), 'two')}</section>
        <section><h2>Experience</h2>${radio('exp', Object.entries(LEVELS), 'row')}</section>
        <section><h2>Cardio</h2>${radio('cardio', Object.entries(CARDIO).map(([k, v]) => [k, v[0]]), 'row')}<p class="hint" style="margin-top:10px">${S.cardio === 'own' ? 'The plan leaves cardio to you. Your session minutes are all for lifting, so do not count your run in them.' : S.cardio === 'none' ? 'No cardio in the plan, apart from an easy warm-up.' : 'Goes after lifting, inside your session time.'}</p></section>
        <section><h2>Go easy on</h2><p class="hint">Leaves out exercises that ask a lot of these joints.</p><div class="opts row">${Object.entries(AVOID).map(([k, t]) => `<button class="opt" aria-pressed="${S.avoid.includes(k)}" data-act="avoid" data-v="${k}">${t}</button>`).join('')}</div></section></div>
        <section class="focusbox"><h2>What should stand out?</h2><div class="looks">${Object.entries(LOOKS).map(([k, [t, p]]) => `<button aria-pressed="${same(p)}" data-act="look" data-v="${k}">${t}</button>`).join('')}</div>
          <p class="hint">Every muscle starts on normal, which already trains it fully for your main goal. Tap a muscle to give it extra focus. Tap it again to just maintain it, which frees up time for the rest. A third tap puts it back to normal.</p>
          <div class="maps"><figure>${Art.bodyMap('front', fill)}Front</figure><figure>${Art.bodyMap('back', fill)}Back</figure></div>
          <dl class="picked"><div><dt><span class="key"></span>Extra focus</dt><dd>${group(1) || 'None'}<small>About ${Math.round(GOALS[S.goal].target * 1.5)} sets a week</small></dd></div><div><dt><span class="key mid"></span>Normal</dt><dd>Everything else<small>About ${GOALS[S.goal].target} sets a week, fewer for small muscles</small></dd></div><div><dt><span class="key low"></span>Just maintain</dt><dd>${group(-1) || 'None'}<small>About 4 sets a week, enough to keep what you have</small></dd></div></dl></section></div>`;
    },
    plan: planPage,
  };

  function kitPage(w, h, p, buttons) {
    const mine = w === 'g' ? S.gym : S.home;
    return `<div class="${w === 'h' ? 'home' : ''}">${intro(h, p)}<div class="btns">${buttons}</div>${GROUPS.map(([g, name]) => {
      const items = kitFor(w).filter((e) => e.group === g);
      return items.length ? `<section class="kit"><header><h2>${name}</h2><button class="link" data-act="all" data-w="${w}" data-v="${g}">Select all</button></header><div class="tiles">${items.map((e) =>
        `<button class="tile" aria-pressed="${mine.includes(e.id)}" data-act="kit" data-w="${w}" data-v="${e.id}">${iso(e.art)}<strong>${e.name}</strong><span>${e.hint}</span></button>`).join('')}</div></section>` : '';
    }).join('')}${w === 'h' ? `<section class="kit" id="recs">${recs()}</section>` : ''}</div>`;
  }
  function recs() {
    const ups = Planner.upgrades(S);
    return `<header><h2>Worth buying next</h2></header>` + (ups.length ? `<p class="hint">Ranked by how much each improves your home workouts for its price${S.home.length ? ', given what you already have' : ''}. Later items assume you bought the ones before.</p><ol class="buys">${ups.map((u, i) => {
      const e = EQUIPMENT.find((x) => x.id === u.id);
      return `<li>${iso(e.art)}<div><strong>${i + 1}. ${e.name}</strong><span class="price">${u.price}</span><p>Best new ${u.adds.length === 1 ? 'exercise' : 'exercises'}: ${u.adds.map((a) => `${a.ex.name.toLowerCase()} (${MUSCLES[a.muscle].toLowerCase()})`).join(', ')}.</p><button class="link" data-act="own" data-v="${u.id}">I have this</button></div></li>`;
    }).join('')}</ol>` : '<p class="hint">Nothing. Your home setup already covers every muscle well.</p>');
  }

  /* ---------- plan ---------- */
  const mmss = (s) => s % 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s / 60} min`;
  const cell = (v, label) => `<span><b>${v}</b>${label}</span>`;
  function dayCard(d, still) {
    const row = (x, cells, attrs, cls, extra = '') => `<button class="move ${cls}" ${attrs}>${flat(x.id, still)}<span class="what"><strong>${x.name}</strong><span class="cells">${cells}</span>${extra}</span></button>`;
    const choices = (it) => {
      const others = it.options.filter((id) => id !== it.ex);
      if (!others.length) return '';
      if (still) return all ? `<p class="or">Or: ${others.map((id) => byId[id].name).join(', ')}</p>` : '';
      const on = all || open === it.key;
      return `<div class="alts"><button class="more" aria-expanded="${on}" data-act="options" data-k="${it.key}">${plural(others.length, 'equally good alternative')}</button>
        ${on ? `<div class="choose">${it.options.map((id) => `<button aria-pressed="${id === it.ex}" data-act="swap" data-k="${it.key}" data-v="${id}">${flat(id)}<span>${byId[id].name}</span></button>`).join('')}</div>` : ''}</div>`;
    };
    const items = d.items.map((it, k) => {
      const x = byId[it.ex], tied = it.pair && d.items[k - 1]?.pair === it.pair, timed = x.kind === 'time';
      const rest = it.pair ? (tied ? '1:00' : 'none') : `${Math.floor(it.rest / 60)}:${String(it.rest % 60).padStart(2, '0')}`;
      const reps = cell(it.reps.replace(' s', ''), (timed ? 'seconds' : 'reps') + (x.uni ? ' a side' : ''));
      return `<li class="${tied ? 'tied' : ''} ${it.pair ? 'pair' : ''}">${row(x, cell(it.sets, 'sets') + reps + cell(rest, 'rest'), `data-act="open" data-d="${d.i}" data-k="${it.key}"`, '', `<span class="cue">${x.cue}</span>`)}${choices(it)}</li>`;
    }).join('');
    const c = d.cardio;
    return `<article class="day ${d.loc === 'h' ? 'home' : ''}"><header><div><h3>${DAYS[d.i]}</h3><p>${d.est} min</p></div><p>${d.type}, ${d.loc === 'h' ? 'at home' : 'at the gym'}</p></header><ol>
      <li class="warm">${S.cardio === 'own' ? 'Warm up: your own cardio if you do it first, then a lighter set of your first lift.' : `Warm up ${d.warm} min: easy cardio, then a lighter set of your first lift.`}${d.items.some((i) => i.pair) ? ' Alternate between exercises joined by a black bar.' : ''}</li>${items}
      ${c ? `<li>${row(byId[c.ex], cell(c.min, 'minutes'), `data-act="open" data-d="${d.i}" data-k="${c.key}"`, 'cardio', `<span class="how">${c.how}</span>`)}${choices(c)}</li>` : ''}</ol></article>`;
  }
  function summary() {
    const ratio = (id) => (plan.week[id] || 0) / plan.targets[id];
    const lvl = (id) => { const w = plan.week[id] || 0; return 'h' + (w <= 0 ? 0 : w < 5 ? 1 : w < 10 ? 2 : 3); };
    const top = Math.max(...MAJOR.map((k) => Math.max(plan.targets[k], plan.week[k] || 0)));
    const progress = S.goal === 'strength' ? 'When every set reaches the top of the rep range, add the smallest weight you can.' : 'When every set reaches the top of the rep range, go up to the next weight and start again at the bottom.';
    return `<aside class="sum"><div><h3>What you train</h3><div class="maps">${Art.bodyMap('front', (id) => ({ cls: lvl(id) }))}${Art.bodyMap('back', (id) => ({ cls: lvl(id) }))}</div></div>
      <div><h3>Sets per week</h3><ul class="sets">${MAJOR.map((k) => `<li><span>${MUSCLES[k]}</span><i><b style="width:${Math.min(100, (plan.week[k] || 0) / top * 100)}%"></b><u style="left:${plan.targets[k] / top * 100}%"></u></i><span>${Math.round(plan.week[k] || 0)}${ratio(k) < 0.75 ? ` of ${plan.targets[k]}` : ''}</span></li>`).join('')}</ul><p class="marker">The black mark is your target. Helper muscles count as half a set.</p></div>
      <div><h3>How to use it</h3><ul class="howto"><li>Pick a weight that leaves you 2 to 3 good reps short of failing.</li><li>Use the full range of movement you can control.</li><li>${progress}</li><li>Bodyweight too easy? Slow it down or pick a harder version.</li><li>Keep the same plan for 6 to 8 weeks.</li></ul></div></aside>`;
  }
  const COLS = { 1: 1, 2: 2, 3: 3, 4: 2, 5: 3, 6: 3, 7: 4 };
  const lookName = () => { const l = Object.entries(LOOKS).find(([k, [, p]]) => k !== 'even' && Object.keys(FOCUS).every((m) => (p[m] || 0) === (S.prio[m] || 0))); return l ? `, focus on ${l[1][0].toLowerCase()}` : ''; };
  function poster(v, still = false) {
    const n = plan.days.length;
    if (v !== 'week') return `<div class="poster one">${dayCard(plan.days.find((d) => d.i === +v), still)}</div>`;
    return `<div class="poster"><header class="phead"><div><h2>${plan.split}</h2><p>${GOALS[S.goal].name}${lookName()}. ${plural(n, 'session')}, ${hours(plan.days.reduce((t, d) => t + d.est, 0))} a week.</p></div>
      <ul class="strip">${S.days.map((d, i) => `<li class="${d.l}">${DAYS[i].slice(0, 2)}</li>`).join('')}</ul></header>
      <div class="days" style="--cols:${COLS[n]}">${plan.days.map((d) => dayCard(d, still)).join('')}</div>${summary()}</div>`;
  }
  function planPage() {
    plan = Planner.build(S);
    if (!plan.days.length) { view = 'week'; return intro('No training days yet', 'Set at least one day to gym or home and your plan will appear here.') + '<button class="btn main" data-act="go" data-v="week">Pick days</button>'; }
    if (view !== 'week' && !plan.days.some((d) => d.i === +view)) view = 'week';
    const buy = plan.days.some((d) => d.loc === 'h') && Planner.upgrades(S, 1)[0];
    const tab = (v, t) => `<button aria-pressed="${String(view) === String(v)}" data-act="view" data-v="${v}">${t}</button>`;
    return `<h1 class="sr">Your plan</h1><div class="tools"><div class="tabs">${tab('week', 'Whole week')}${plan.days.map((d) => tab(d.i, DAYS[d.i])).join('')}</div>
      <div class="btns"><button class="btn" aria-pressed="${all}" data-act="showall">${all ? 'Hide' : 'Show'} all options</button>${plan.swapped ? `<button class="btn" data-act="unswap">Undo my ${plural(plan.swapped, 'pick')}</button>` : ''}<button class="btn" data-act="share">Copy link</button><button class="btn main" data-act="png">Save image</button></div></div>
      ${poster(view)}
      <div class="below">${plan.notes.length || S.ban.length || buy ? `<section><h2>Worth knowing</h2><ul>${plan.notes.map((t) => `<li>${t}</li>`).join('')}${buy ? `<li>Best thing to buy for home: ${EQUIPMENT.find((e) => e.id === buy.id).name.toLowerCase()}. <button class="link" data-act="torecs">See why</button></li>` : ''}${S.ban.length ? `<li>${plural(S.ban.length, 'exercise')} hidden. <button class="link" data-act="unban">Bring back</button></li>` : ''}</ul></section>` : ''}
      <section><h2>Why it looks like this</h2><ul>${Planner.reasons(S, plan).map((e) => `<li>${e.rule}<small><a href="${e.url}" target="_blank" rel="noopener">${e.src}</a>${e.note ? `. ${e.note}` : ''}</small></li>`).join('')}</ul></section>
      <section><h2>Before you start</h2><ul><li>Nothing here is random. The same answers always give the same plan, and you choose between equally good options.</li><li>Tap any exercise to see how to do it, why it was picked, or to swap it.</li><li>Stop if something hurts sharply. If you have a heart condition, an injury or are pregnant, check with a doctor first.</li><li>Times are estimates and include rest and changing over.</li>${S.goal === 'fatloss' ? '<li>Weight loss comes mostly from what you eat. Lifting is what protects your muscle while it happens.</li>' : ''}</ul></section></div>`;
  }

  /* ---------- exercise sheet ---------- */
  const names = (l) => l.map((k) => MUSCLES[k]).join(', ');
  function openSheet(di, k) {
    const d = plan.days.find((x) => x.i === di), cardio = k.endsWith(':c'), it = cardio ? d.cardio : d.items.find((o) => o.key === k), x = byId[it.ex], key = it.key;
    const alts = Planner.alternatives(S, d, it).slice(0, 12);
    $('#sheet').innerHTML = `<div class="sheet ${d.loc === 'h' ? 'home' : ''}">${iso(x.id)}<h2 id="sheet-title">${x.name}</h2><p class="cueb">${x.cue}</p>
      ${cardio ? '' : `<p class="muscles"><span class="key"></span>${names(x.prim)}${x.sec.length ? ` &nbsp; <span class="key s"></span>${names(x.sec)}` : ''}</p>`}
      <p class="why"><strong>Why this one?</strong> ${it.ex === it.auto ? it.why : 'You picked it.'}</p>
      <div class="btns"><button class="btn main" data-act="close">Done</button><button class="btn" data-act="ban" data-v="${x.id}">Never give me this</button></div>
      ${alts.length ? `<h3>Swap it for</h3><div class="tiles">${alts.map((a) => `<button class="tile" data-act="swap" data-k="${key}" data-v="${a.id}">${iso(a.id)}<strong>${a.name}</strong></button>`).join('')}</div>` : '<p class="hint" style="margin:16px 0 0">Nothing else you own trains this the same way.</p>'}</div>`;
    if (!$('#sheet').open) $('#sheet').showModal();
    $('#sheet').scrollTop = 0;
  }

  /* ---------- image export ---------- */
  let fontCss = null;
  async function fonts() {
    if (fontCss !== null) return fontCss;
    try {
      const css = await (await fetch($('#fonts').href)).text();
      const latin = css.split('/* latin */')[1] || '', url = latin.match(/url\((https:[^)]+)\)/)?.[1];
      const blob = await (await fetch(url)).blob();
      const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
      fontCss = latin.replace(url, data);
    } catch { return ''; } // offline: the image falls back to a system font
    return fontCss;
  }
  // An exported image cannot load files, so the flat pictures come from a script that holds them as text.
  const loadFlat = () => window.FLAT ? null : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'img/flat.js'; s.onload = ok; s.onerror = () => no(new Error('pictures missing')); document.head.append(s); });
  async function toPng() {
    await loadFlat();
    const W = view === 'week' ? 1280 : 540, holder = document.createElement('div');
    holder.className = 'export';
    holder.style.cssText = `position:absolute;left:-99999px;top:0;width:${W}px;padding:10px`;
    holder.innerHTML = poster(view, true);
    document.body.append(holder);
    const H = Math.ceil(holder.getBoundingClientRect().height) + 2;
    holder.remove();
    holder.style.cssText = `width:${W}px;height:${H}px;padding:10px`;
    const style = document.createElement('style');
    style.textContent = await fonts() + [...document.styleSheets].filter((x) => !x.href).flatMap((x) => [...x.cssRules]).filter((r) => !(r instanceof CSSMediaRule)).map((r) => r.cssText).join('\n');
    holder.prepend(style);
    const xml = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(holder)}</foreignObject></svg>`;
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    await img.decode();
    const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2;
    const ctx = c.getContext('2d'); ctx.scale(2, 2); ctx.drawImage(img, 0, 0);
    return new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error('empty image')), 'image/png'));
  }

  /* ---------- rendering and events ---------- */
  let timer;
  const toast = (t) => { $('#toast').textContent = t; clearTimeout(timer); timer = setTimeout(() => { $('#toast').textContent = ''; }, 4000); };
  function chrome() {
    const list = steps(), at = list.findIndex(([id]) => id === step), days = active(), next = list[at + 1];
    $('#steps').innerHTML = list.map(([id, t]) => `<button data-act="go" data-v="${id}" ${id === step ? 'aria-current="step"' : ''}>${t}${id === 'gym' && S.gym.length ? ` (${S.gym.length})` : id === 'home' && S.home.length ? ` (${S.home.length})` : ''}</button>`).join('');
    const total = days.reduce((t, d) => t + d.m, 0);
    const text = step === 'gym' ? `${plural(S.gym.length, 'item')} picked` : step === 'home' ? `${plural(S.home.length, 'item')} picked` : days.length ? `${plural(days.length, 'session')}, ${hours(total)} a week` : 'No training days yet';
    $('#bar').innerHTML = `<p>${text}</p>${at ? `<button class="btn" data-act="go" data-v="${list[at - 1][0]}">Back</button>` : ''}${next ? `<button class="btn main" data-act="go" data-v="${next[0]}">${next[0] === 'plan' ? 'Build my plan' : `Next: ${next[1].toLowerCase()}`}</button>` : ''}`;
  }
  function render(top) {
    if (!steps().some(([id]) => id === step)) step = 'week';
    const f = document.activeElement?.dataset, sel = f?.act ? '#' + (document.activeElement.closest('[id]')?.id || 'main') + ' ' + ['act', 'i', 'k', 'v', 'w', 'd'].filter((k) => f[k] !== undefined).map((k) => `[data-${k}="${f[k]}"]`).join('') : '';
    $('#main').innerHTML = PAGES[step]();
    chrome();
    document.body.dataset.step = step;
    const tab = $('#steps [aria-current]'); $('#steps').scrollLeft = tab.offsetLeft - $('#steps').offsetLeft - 60;
    if (top) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); } else if (sel) document.querySelector(sel)?.focus({ preventScroll: true });
  }
  const toggle = (list, v) => { const i = list.indexOf(v); i < 0 ? list.push(v) : list.splice(i, 1); };

  const ACTS = {
    go: (b) => { $('#toast').textContent = ''; step = b.v; if (!shared) save(); render(true); },
    loc: (b) => { change(() => { S.days[b.i].l = b.v; }); render(); },
    min: (b) => { const d = S.days[b.i]; change(() => { d.m = Math.min(120, Math.max(15, d.m + +b.v)); }); render(); },
    set: (b) => { change(() => { S[b.k] = b.k === 'exp' ? +b.v : b.v; }); render(); },
    avoid: (b) => { change(() => toggle(S.avoid, b.v)); render(); },
    prio: (b) => { const v = S.prio[b.v]; change(() => { if (v === 1) S.prio[b.v] = -1; else if (v === -1) delete S.prio[b.v]; else S.prio[b.v] = 1; }); render(); },
    look: (b) => { change(() => { S.prio = { ...LOOKS[b.v][1] }; }); render(); },
    kit: (b, el) => { const l = b.w === 'g' ? S.gym : S.home; change(() => toggle(l, b.v)); el.setAttribute('aria-pressed', l.includes(b.v)); if (b.w === 'h') $('#recs').innerHTML = recs(); chrome(); },
    own: (b) => { change(() => S.home.push(b.v)); render(); toast('Added to your home equipment.'); },
    torecs: () => { ACTS.go({ v: 'home' }); $('#recs').scrollIntoView({ block: 'center' }); },
    all: (b) => { change(() => { const k = b.w === 'g' ? 'gym' : 'home', ids = kitFor(b.w).filter((e) => e.group === b.v).map((e) => e.id); S[k] = ids.every((i) => S[k].includes(i)) ? S[k].filter((i) => !ids.includes(i)) : [...new Set([...S[k], ...ids])]; }); render(); },
    preset: (b) => { change(() => { S.gym = PRESETS[b.v].slice(); }); render(); toast('Filled in. Tap anything your gym does not have to remove it.'); },
    clear: (b) => { change(() => { S[b.w === 'g' ? 'gym' : 'home'] = []; }); render(); },
    view: (b) => { view = b.v; render(); },
    options: (b) => { if (all) { all = false; open = ''; } else open = open === b.k ? '' : b.k; render(); },
    showall: () => { all = !all; open = ''; render(); },
    unswap: () => { change(() => { S.swaps = {}; }); render(); },
    open: (b) => openSheet(+b.d, b.k),
    close: () => $('#sheet').close(),
    swap: (b) => { change(() => { S.swaps[b.k] = b.v; }); open = ''; $('#sheet').close(); render(); toast('Now doing ' + byId[b.v].name.toLowerCase() + '.'); },
    ban: (b) => { change(() => S.ban.push(b.v)); $('#sheet').close(); render(); toast('It will not come up again.'); },
    unban: () => { change(() => { S.ban = []; }); render(); },
    share: async () => {
      const url = location.href.split('#')[0] + '#p=' + btoa(JSON.stringify(S)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      try { await navigator.clipboard.writeText(url); toast('Link copied. It opens this exact plan on any device.'); } catch { prompt('Copy this link:', url); }
    },
    png: async (b, el) => {
      el.disabled = true; el.textContent = 'Saving…';
      try {
        const a = document.createElement('a'); a.href = URL.createObjectURL(await toPng());
        a.download = view === 'week' ? 'workout-week.png' : `workout-${DAYS[view].toLowerCase()}.png`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      } catch (e) { console.error(e); toast('This browser could not make the image. Take a screenshot instead.'); }
      el.disabled = false; el.textContent = 'Save image';
    },
  };
  document.addEventListener('click', (e) => {
    if (e.target === $('#sheet')) return $('#sheet').close(); // backdrop
    const el = e.target.closest('[data-act]');
    if (el) ACTS[el.dataset.act](el.dataset, el);
  });
  document.addEventListener('keydown', (e) => {
    const el = e.target.closest?.('g[data-act]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ACTS[el.dataset.act](el.dataset, el); }
  });
  render();
})();
