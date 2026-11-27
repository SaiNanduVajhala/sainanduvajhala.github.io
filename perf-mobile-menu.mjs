// Temporary mobile performance probe (socket-free): drives headless Chrome over
// --remote-debugging-pipe and serves ./dist via Fetch interception. Emulates a
// phone, taps the menu button, and records frame intervals during the animation.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ORIGIN = 'https://portfolio.test';
const DIST = join(process.cwd(), 'dist');
const profile = mkdtempSync(join(tmpdir(), 'perf-profile-'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.pdf': 'application/pdf', '.txt': 'text/plain', '.xml': 'application/xml' };

const chrome = spawn(CHROME, [
  '--headless=new',
  '--no-sandbox',
  '--remote-debugging-pipe',
  `--user-data-dir=${profile}`,
  '--no-first-run',
  '--no-default-browser-check',
  '--window-size=390,844',
  'about:blank'
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });

const toChrome = chrome.stdio[3];
const fromChrome = chrome.stdio[4];
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

let id = 0;
const pending = new Map();
const listeners = [];
let buffer = '';
fromChrome.on('data', (chunk) => {
  buffer += chunk.toString('utf8');
  let idx;
  while ((idx = buffer.indexOf('\0')) !== -1) {
    const raw = buffer.slice(0, idx);
    buffer = buffer.slice(idx + 1);
    const msg = JSON.parse(raw);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) {
      listeners.forEach(l => l(msg));
    }
  }
});

const sendRaw = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const mid = ++id;
  pending.set(mid, { resolve, reject });
  toChrome.write(JSON.stringify({ id: mid, method, params, ...(sessionId ? { sessionId } : {}) }) + '\0');
});

const { targetInfos } = await sendRaw('Target.getTargets');
const pageTarget = targetInfos.find(t => t.type === 'page');
const { sessionId } = await sendRaw('Target.attachToTarget', { targetId: pageTarget.targetId, flatten: true });
const send = (method, params) => sendRaw(method, params, sessionId);
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || ''));
  return r.result.value;
};

// Serve dist/ for our fake origin; block external requests (fonts) so the test stays offline.
listeners.push(async (m) => {
  if (m.method !== 'Fetch.requestPaused' || m.sessionId !== sessionId) return;
  const { requestId, request } = m.params;
  const url = new URL(request.url);
  if (url.origin !== ORIGIN) {
    return send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' }).catch(() => {});
  }
  let file = join(DIST, decodeURIComponent(url.pathname));
  if (url.pathname === '/' || !existsSync(file)) file = join(DIST, 'index.html');
  const body = readFileSync(file).toString('base64');
  const type = MIME[extname(file)] || 'application/octet-stream';
  send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: type }], body }).catch(() => {});
});

await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Emulation.setUserAgentOverride', {
  userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
  platform: 'Android'
});

const loaded = new Promise(r => listeners.push(m => m.method === 'Page.loadEventFired' && m.sessionId === sessionId && r()));
await send('Page.navigate', { url: ORIGIN + '/' });
await loaded;
await sleep(3000); // let hero intro animations settle

const env = await evaluate(`(() => {
  const c = document.createElement('canvas').getContext('webgl');
  const ext = c && c.getExtension('WEBGL_debug_renderer_info');
  return {
    renderer: ext ? c.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
    hasMenuButton: !!document.querySelector('.nav-hamburger-btn'),
    coarsePointer: matchMedia('(pointer: coarse)').matches,
    width: innerWidth
  };
})()`);

async function tapMenu() {
  const box = await evaluate(`(() => { const r = document.querySelector('.nav-hamburger-btn').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x, y: box.y }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

const startRecorder = (ms) => evaluate(`window.__frames = new Promise(resolve => {
  const times = []; const t0 = performance.now();
  const tick = (t) => { times.push(t); if (t - t0 < ${ms}) requestAnimationFrame(tick); else resolve(times); };
  requestAnimationFrame(tick);
}); true`);

const collect = async () => {
  const times = await evaluate('window.__frames');
  return times.slice(1).map((t, i) => t - times[i]);
};

const isOpen = () => evaluate(`document.querySelector('.navbar').classList.contains('navbar-open')`);

function summarize(label, deltas) {
  const sorted = [...deltas].sort((a, b) => a - b);
  const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const max = sorted[sorted.length - 1];
  const dropped = deltas.filter(d => d > 25).length;
  const janky = deltas.filter(d => d > 50).length;
  console.log(`${label.padEnd(26)} avg ${avg.toFixed(1)}ms (~${(1000 / avg).toFixed(0)} fps) | p95 ${p95.toFixed(1)}ms | max ${max.toFixed(1)}ms | >25ms frames: ${dropped}/${deltas.length} | >50ms: ${janky}`);
}

console.log(`Renderer: ${env.renderer}`);
console.log(`Viewport: ${env.width}px wide @3x, coarse pointer: ${env.coarsePointer}, menu button found: ${env.hasMenuButton}\n`);

let toggleChecks = 0;
let toggleOk = 0;

const setOverride = (css) => evaluate(`(() => {
  let s = document.getElementById('__perf_override');
  if (!s) { s = document.createElement('style'); s.id = '__perf_override'; document.head.appendChild(s); }
  s.textContent = ${JSON.stringify(css)};
  return true;
})()`);

async function runScenario(label, css, rate) {
  await setOverride(css);
  await send('Emulation.setCPUThrottlingRate', { rate });
  await sleep(400);
  await startRecorder(1200);
  const idle = await collect();
  const opens = [];
  for (let i = 0; i < 5; i++) {
    await startRecorder(450);
    await tapMenu();
    opens.push(...await collect());
    toggleChecks++; if (await isOpen()) toggleOk++;
    await sleep(150);
    await tapMenu();
    await sleep(450);
  }
  summarize(`${label} idle`, idle);
  summarize(`${label} open`, opens);
}

const NO_BLUR = '.navbar, .navbar-open { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }';
const NO_HEIGHT = '.card-nav-dropdown-wrapper, .card-nav-dropdown-wrapper.is-open { transition: opacity .2s ease, visibility .28s !important; }';
const NO_PAGE_FX = '.hero-floating-badge, .desktop-only-badges { display: none !important; } * { animation-play-state: paused; } .card-nav-item, .card-nav-footer { animation-play-state: running !important; }';

// Main-thread breakdown: where does time go while idle vs. while opening the menu?
await send('Performance.enable', { timeDomain: 'timeTicks' });
const metrics = async () => Object.fromEntries((await send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
const KEYS = ['TaskDuration', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'LayoutCount', 'RecalcStyleCount'];
const diff = (a, b) => Object.fromEntries(KEYS.map(k => [k, b[k] - a[k]]));
const fmt = (d, ms) => `task ${(d.TaskDuration * 1000).toFixed(0)}ms/${ms}ms | script ${(d.ScriptDuration * 1000).toFixed(0)}ms | layout ${(d.LayoutDuration * 1000).toFixed(0)}ms (${d.LayoutCount}x) | style ${(d.RecalcStyleDuration * 1000).toFixed(0)}ms (${d.RecalcStyleCount}x)`;

async function topFunctions(fn) {
  await send('Profiler.enable');
  await send('Profiler.setSamplingInterval', { interval: 200 });
  await send('Profiler.start');
  await fn();
  const { profile } = await send('Profiler.stop');
  const dt = profile.timeDeltas;
  const self = new Map();
  const byId = new Map(profile.nodes.map(n => [n.id, n]));
  profile.samples.forEach((sid, i) => {
    const f = byId.get(sid).callFrame;
    const key = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber}`;
    self.set(key, (self.get(key) || 0) + (dt[i] || 0));
  });
  return [...self.entries()]
    .filter(([k]) => !k.startsWith('(idle)') && !k.startsWith('(program)'))
    .sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([k, v]) => `   ${(v / 1000).toFixed(1).padStart(6)}ms  ${k}`).join('\n');
}

await send('Emulation.setCPUThrottlingRate', { rate: 4 });
await sleep(400);

let m0 = await metrics();
await sleep(2000);
let m1 = await metrics();
console.log('IDLE 2s @4x        ' + fmt(diff(m0, m1), 2000));
console.log(await topFunctions(() => sleep(2000)));

m0 = await metrics();
for (let i = 0; i < 5; i++) { await tapMenu(); toggleChecks++; if (await isOpen()) toggleOk++; await sleep(450); await tapMenu(); await sleep(450); }
m1 = await metrics();
console.log('\n5x OPEN+CLOSE @4x  ' + fmt(diff(m0, m1), 4500));
console.log(await topFunctions(async () => { for (let i = 0; i < 3; i++) { await tapMenu(); await sleep(450); await tapMenu(); await sleep(450); } }));
console.log(`\nMenu opened correctly in ${toggleOk}/${toggleChecks} taps`);

chrome.kill();
await sleep(500);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
