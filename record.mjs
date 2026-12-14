// Records the real interactive page with a scripted mouse (headless Chrome over DevTools, no npm deps).
// Usage: node record.mjs [feed|story|all]   → exports/iran-folder-<format>.mp4
//        node record.mjs stills 2 5 9      → exports/stills/<format>-<t>.png for checking
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const DIR = import.meta.dirname, FPS = 60, PORT = 9341;
const FORMATS = { feed: [1080, 1350], story: [1080, 1920], framer: [1920, 1080, '&zoom=1.15&cy=588'], linkedin: [1080, 1080, '&cy=585'] };   // 4:5 X feed, 9:16 stories, 16:9 Framer site, 1:1 LinkedIn

// ---- the mouse script, in stage coordinates (1080×1080 stage)
const arcY = x => 262 + ((x - 540) / 122) ** 2 * 13 - 18;     // just above the centre of each card along the fan
const L = 195, R = 850, NASIR = [561, 250], CLOSE = [775, 236];
const MOVES = [ // [start, end, from, to, kind]
  [0.8, 1.6, [860, 960], [560, 720]],
  [2.3, 2.8, [560, 720], [L, arcY(L)]],
  [2.8, 4.4, L, R, 'arc'], [4.4, 5.8, R, L, 'arc'], [5.8, 7.0, L, R, 'arc'],
  [7.0, 7.7, [R, arcY(R)], NASIR],
  [8.4, 9.5, NASIR, [600, 330]],
  [9.5, 10.2, [600, 330], CLOSE],
  [11.2, 12.0, CLOSE, [880, 980]],
];
const CLICKS = [8.1, 10.5], END = 13.4;
const ease = p => p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
function mouseAt(t) {
  let pos = [860, 960];
  for (const [a, b, from, to, kind] of MOVES) {
    if (t < a) break;
    const p = ease(Math.min(1, (t - a) / (b - a)));
    if (kind === 'arc') { const x = from + (to - from) * p; pos = [x, arcY(x)]; }
    else pos = [from[0] + (to[0] - from[0]) * p, from[1] + (to[1] - from[1]) * p];
  }
  return pos;
}

async function record(name, [w, h, framing = ''], stills) {
  const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
    '--headless=new', `--remote-debugging-port=${PORT}`, `--window-size=${w},${h}`, '--hide-scrollbars',
    '--force-device-scale-factor=1', '--allow-file-access-from-files', `--user-data-dir=${join(DIR, '.chrome')}`,
    `file://${join(DIR, 'index.html')}#capture${framing}`], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 50 && !targets?.length; i++) {
    await new Promise(r => setTimeout(r, 200));
    targets = await fetch(`http://127.0.0.1:${PORT}/json`).then(r => r.json()).catch(() => null);
  }
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const waiting = {};
  ws.onmessage = e => { const m = JSON.parse(e.data); waiting[m.id]?.(m.result); };
  const send = (method, params = {}) => new Promise(r => { waiting[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const js = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await js(`new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r))`);
  await js(`dispatchEvent(new Event('resize'))`);
  await js(`Promise.all([...document.querySelectorAll('.card')].map(c => new Promise(r => { const i = new Image(); i.onload = r; i.src = getComputedStyle(c).backgroundImage.slice(5, -2); })))`);

  const out = join(DIR, 'exports', stills ? 'stills' : `.frames-${name}`);
  mkdirSync(out, { recursive: true });
  const total = Math.round(END * FPS), want = stills && new Set(stills.map(s => Math.round(s * FPS)));
  const clicked = new Set();
  for (let f = 0; f < total; f++) {
    const t = f / FPS, [x, y] = mouseAt(t);
    const [cx, cy] = await js(`toClient(${x}, ${y})`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cx, y: cy });
    for (const c of CLICKS) if (t >= c && !clicked.has(c)) {
      clicked.add(c);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cx, y: cy, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cx, y: cy, button: 'left', clickCount: 1 });
    }
    const press = Math.max(0, ...CLICKS.map(c => 1 - Math.abs(t - c) / .1));
    await js(`step(${1 / FPS}, ${x}, ${y}, ${press})`);
    if (want && !want.has(f)) continue;
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(out, want ? `${name}-${t.toFixed(2)}.png` : `${String(f).padStart(5, '0')}.png`), Buffer.from(data, 'base64'));
    if (f % 120 === 0) process.stdout.write(`${name} ${f}/${total}\r`);
  }
  ws.close(); chrome.kill();
  await new Promise(r => chrome.on('exit', r));
  rmSync(join(DIR, '.chrome'), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  if (stills) return;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', join(out, '%05d.png'),
    '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'slow',
    '-movflags', '+faststart', join(DIR, 'exports', `iran-folder-${name}.mp4`)]);
  rmSync(out, { recursive: true, force: true });
  console.log(`wrote exports/iran-folder-${name}.mp4`);
}

const [mode = 'all', ...rest] = process.argv.slice(2);
if (mode === 'stills') for (const n in FORMATS) await record(n, FORMATS[n], rest.map(Number));
else for (const n of mode === 'all' ? Object.keys(FORMATS) : [mode]) await record(n, FORMATS[n]);
