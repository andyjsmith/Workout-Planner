/* node tools/pictures/build.js [iso|flat] [ids...]
 * Renders every picture (or just the ids given) and saves it as WebP in img/, plus img/flat.js, which holds the flat
 * pictures as text so "Save image" also works when the page is opened straight from disk.
 * WebP encoding is done by an installed Edge or Chrome; set BROWSER to its path if it is not found. */
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const { run, jobsFor } = require('./render.js');
const root = path.join(__dirname, '../..'), img = path.join(root, 'img'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pictures-'));
const browser = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && fs.existsSync(p));
if (!browser) throw new Error('No Edge or Chrome found. Set BROWSER to its path.');

(async () => {
  const args = process.argv.slice(2), kind = ['iso', 'flat'].includes(args[0]) ? args.shift() : 'all', jobs = jobsFor(kind, args), failed = await run(tmp, jobs, 1, 2);
  if (failed.length) throw new Error(failed.join('\n'));
  for (const k of ['iso', 'flat']) fs.mkdirSync(path.join(img, k), { recursive: true });
  const names = jobs.map(([k, i]) => k + '/' + i);
  const page = `<script>(async () => { const go = async (n) => { const b = await createImageBitmap(await (await fetch('/png/' + n)).blob()), c = new OffscreenCanvas(b.width, b.height); c.getContext('2d').drawImage(b, 0, 0); await fetch('/webp/' + n, { method: 'POST', body: await c.convertToBlob({ type: 'image/webp', quality: 0.86 }) }); };
    const l = ${JSON.stringify(names)}; await Promise.all(Array.from({ length: 8 }, async () => { while (l.length) await go(l.pop()); })); await fetch('/done', { method: 'POST' }); })()</script>`;
  await new Promise((ok, no) => {
    let child; const timer = setTimeout(() => { child.kill(); no(new Error('The browser took too long.')); }, 60000);
    const server = http.createServer((q, r) => {
      const name = q.url.replace(/^\/(png|webp)\//, '');
      if (q.url === '/') { r.setHeader('content-type', 'text/html'); r.end(page); }
      else if (q.url === '/done') { r.end(); clearTimeout(timer); child.kill(); server.closeAllConnections(); server.close(ok); }
      else if (!names.includes(name)) { r.statusCode = 404; r.end(); }
      else if (q.method === 'GET') r.end(fs.readFileSync(path.join(tmp, name + '.png')));
      else { const b = []; q.on('data', (d) => b.push(d)).on('end', () => { fs.writeFileSync(path.join(img, name + '.webp'), Buffer.concat(b)); r.end(); }); }
    }).listen(0, '127.0.0.1', () => { child = spawn(browser, ['--headless=new', '--disable-gpu', '--user-data-dir=' + path.join(tmp, 'profile'), 'http://127.0.0.1:' + server.address().port + '/'], { stdio: 'ignore' }); });
  });
  const flat = fs.readdirSync(path.join(img, 'flat')).filter((f) => f.endsWith('.webp')).sort();
  fs.writeFileSync(path.join(img, 'flat.js'), '/* Made by tools/pictures/build.js */\nwindow.FLAT = {\n' + flat.map((f) => `${path.basename(f, '.webp')}: '${fs.readFileSync(path.join(img, 'flat', f)).toString('base64')}'`).join(',\n') + '\n};\n');
  try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the browser may still hold its profile; the system clears its temp folder */ }
  console.log(jobs.length + ' pictures saved in img/');
})().catch((e) => { console.error(e.message); process.exit(1); });
