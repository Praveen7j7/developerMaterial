/* Hand-laid SVG figures for ideas Mermaid draws badly: things that overlap in TIME, and the event loop.
 * In a chapter:
 *     ```figure event-loop
 *     One-sentence caption: the claim the picture makes.
 *     ```
 * Used by the site (site/markdown.js) and the book (build-handbook.js).
 * Colours come from the volume palettes in tokens.css (data-vol on a group), so light and dark both work.
 */
const HUE = { blue: 2, green: 0, orange: 1, purple: 4, red: 5, teal: 3 };
const W = 720;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const g = (hue, body) => `<g data-vol="${HUE[hue]}">${body}</g>`;
const text = (x, y, s, cls = '', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}"${cls ? ` class="${cls}"` : ''}>${esc(s)}</text>`;
const rect = (x, y, w, h, cls, r = 7) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>`;

// A box with centred lines; the first line is bold unless `plain`.
function box(hue, x, y, w, h, lines, { plain = false, cls = 'f-box' } = {}) {
  lines = [].concat(lines);
  const top = y + h / 2 - (lines.length - 1) * 8 + 4.5;
  return g(hue, rect(x, y, w, h, cls) + lines.map((l, i) => text(x + w / 2, top + i * 16, l, i || plain ? 'f-sm' : 'f-b')).join(''));
}
// A titled panel whose items are stacked chips.
function panel(hue, x, y, w, h, title, sub, items, chipH = 28) {
  return g(hue, rect(x, y, w, h, 'f-box', 10) + text(x + w / 2, y + 22, title, 'f-h') + (sub ? text(x + w / 2, y + 39, sub, 'f-sm') : '') +
    items.map((t, i) => rect(x + 12, y + 50 + i * (chipH + 7), w - 24, chipH, 'f-chip', 5) + text(x + w / 2, y + 50 + i * (chipH + 7) + chipH / 2 + 4.5, t, 'f-sm')).join(''));
}
// A polyline with a drawn arrowhead at its last point (axis-aligned last segment).
function arrow(pts, cls = '') {
  const [x, y] = pts[pts.length - 1], [px, py] = pts[pts.length - 2];
  const dx = Math.sign(x - px), dy = Math.sign(y - py), s = 5;
  const head = dx ? `${x},${y} ${x - dx * 9},${y - s} ${x - dx * 9},${y + s}` : `${x},${y} ${x - s},${y - dy * 9} ${x + s},${y - dy * 9}`;
  const line = pts.slice(0, -1).concat([[x - dx * 7, y - dy * 7]]);
  return `<polyline points="${line.map(p => p.join()).join(' ')}" class="f-line ${cls}"/><polygon points="${head}" class="f-head ${cls}"/>`;
}

/* Timeline. rows: { title } starts a group; otherwise { label, bars, marks }.
 *   bar  { from, to, hue, t, kind }  kind: run (thread busy, solid), wait (dashed), default pale
 *   mark { at, hue, t, side }        a dot with a label to its right (or left)
 */
function timeline({ to, ticks, unit = 'ms', rows, left = 150, axis = true }) {
  const right = 28, x = t => +(left + (t / to) * (W - left - right)).toFixed(1);
  let y = 10, body = '';
  const top = y;
  for (const r of rows) {
    if (r.title) { y += y > top ? 12 : 0; body += text(12, y + 15, r.title, 'f-h', 'start'); y += 26; continue; }
    body += text(left - 12, y + 20, r.label, 'f-sm', 'end') + `<line x1="${left}" x2="${W - right}" y1="${y + 34}" y2="${y + 34}" class="f-rule"/>`;
    for (const b of r.bars || []) {
      const bx = x(b.from), bw = Math.max(x(b.to) - bx, 5);
      body += g(b.hue || 'blue', rect(bx, y + 3, bw, 26, `f-bar f-${b.kind || 'pale'}`, Math.min(4, bw / 2)) + (b.t ? text(bx + bw / 2, y + 20.5, b.t, 'f-sm') : ''));
    }
    for (const m of r.marks || []) {
      const l = m.side === 'left';
      body += g(m.hue || 'green', `<circle cx="${x(m.at)}" cy="${y + 16}" r="5.5" class="f-dot"/>` + (m.t ? text(x(m.at) + (l ? -11 : 11), y + 20.5, m.t, 'f-sm', l ? 'end' : 'start') : ''));
    }
    y += 36;
  }
  let grid = '';
  if (axis) {
    for (const t of ticks) grid += `<line x1="${x(t)}" x2="${x(t)}" y1="${top}" y2="${y + 4}" class="f-grid"/>` + text(x(t), y + 19, `${t.toLocaleString('en-US')}${unit ? ' ' + unit : ''}`, 'f-xs');
    y += 26;
  }
  return { h: y + 4, body: grid + body };
}

const FIGURES = {
  'event-loop': () => ({ h: 520, body:
    box('blue', 16, 10, 210, 44, ['Your JavaScript', 'console.log, await, setTimeout']) + arrow([[121, 54], [121, 84]]) +
    panel('blue', 16, 84, 210, 262, 'Call stack', 'runs one function at a time', ['innermost function', 'function it was called from', 'top level of your script'], 40) +
    text(121, 316, 'last in, first out;', 'f-sm') + text(121, 332, 'never interrupted', 'f-sm') +
    arrow([[226, 122], [300, 122]]) + text(263, 98, 'slow work', 'f-sm') + text(263, 113, 'handed off', 'f-sm') +
    g('green', rect(300, 84, 404, 106, 'f-box', 10) + text(502, 106, 'Node.js APIs and the operating system', 'f-h') + text(502, 123, 'the waiting happens here, off your thread', 'f-sm') +
      [['Timers', 'setTimeout'], ['Network', 'HTTP, queries'], ['Files', 'readFile'], ['Others', 'DNS, crypto']].map(([a, b], i) =>
        rect(312 + i * 96, 134, 92, 44, 'f-chip', 5) + text(358 + i * 96, 152, a, 'f-b') + text(358 + i * 96, 169, b, 'f-xs')).join('')) +
    `<polyline points="502,190 502,212" class="f-line"/>` + arrow([[502, 212], [397, 212], [397, 236]]) + arrow([[502, 212], [607, 212], [607, 236]]) + text(512, 206, 'when a result is ready', 'f-sm', 'start') +
    panel('orange', 300, 236, 194, 160, 'Microtask queue', 'high priority', ['.then / .catch callbacks', 'the code after an await', 'queueMicrotask()'], 27) +
    panel('purple', 510, 236, 194, 160, 'Macrotask queue', 'normal priority', ['setTimeout, setInterval', 'network and file callbacks', 'setImmediate()'], 27) +
    arrow([[397, 396], [397, 432]]) + arrow([[607, 396], [607, 432]]) + text(389, 418, 'all of them first', 'f-sm', 'end') + text(599, 418, 'then one', 'f-sm', 'end') +
    g('teal', rect(300, 432, 404, 72, 'f-box', 10) + text(502, 455, 'Event loop', 'f-h') + text(502, 474, 'Is the call stack empty? Run every microtask,', 'f-sm') + text(502, 490, 'then one macrotask, then ask again.', 'f-sm')) +
    arrow([[300, 468], [121, 468], [121, 346]]) + text(210, 460, 'next callback', 'f-sm') }),

  'two-requests': () => timeline({ to: 24, ticks: [0, 10, 20], rows: [
    { label: 'The one thread', bars: [{ from: 0, to: 1.3, hue: 'blue', kind: 'run', t: 'A, B' }, { from: 1.3, to: 10, hue: 'blue', kind: 'wait', t: 'idle: free for other work' }, { from: 10, to: 11.2, hue: 'blue', kind: 'run', t: 'C' }, { from: 11.2, to: 20, hue: 'blue', kind: 'wait', t: 'idle: free for other work' }, { from: 20, to: 21.2, hue: 'blue', kind: 'run', t: 'D' }] },
    { label: 'Request 1 query', bars: [{ from: 0, to: 20, hue: 'green', t: 'waiting in the background, 20 ms' }] },
    { label: 'Request 2 query', bars: [{ from: 0, to: 10, hue: 'orange', t: 'waiting, 10 ms' }] } ] }),

  'blocked-loop': () => timeline({ to: 1150, ticks: [0, 250, 500, 850, 1100], rows: [
    { label: 'Beats wanted', marks: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map(at => ({ at, hue: at > 250 && at < 850 ? 'red' : 'green' })) },
    { label: 'The one thread', bars: [{ from: 251, to: 851, hue: 'red', kind: 'run', t: '600 ms of computation: nothing else can run' }] },
    { label: 'Beats served', bars: [{ from: 203, to: 851, hue: 'red', kind: 'wait', t: 'gap of 648 ms: everyone waits' }], marks: [101, 203, 851, 952, 1053].map(at => ({ at, hue: 'green' })) } ] }),

  'callback-throw': () => ({ h: 212, body:
    text(16, 24, 'Now: the try block is on the call stack', 'f-h', 'start') +
    box('blue', 16, 38, 200, 48, ['try { chargeCard(...) }', 'starts a timer and returns']) + arrow([[216, 62], [260, 62]]) +
    box('blue', 260, 38, 200, 48, ['catch', 'no error yet, so it is skipped']) + arrow([[460, 62], [504, 62]]) +
    box('blue', 504, 38, 200, 48, ['try/catch is finished', 'and gone from the stack']) +
    `<line x1="16" x2="704" y1="106" y2="106" class="f-line f-dash"/>` +
    text(16, 134, '10 ms later: a fresh call stack, with no try on it', 'f-h', 'start') +
    box('orange', 16, 148, 200, 48, ['Timer callback runs', 'called by the event loop']) + arrow([[216, 172], [260, 172]]) +
    box('red', 260, 148, 200, 48, ['throw new Error(...)', 'looks for a catch: none']) + arrow([[460, 172], [504, 172]]) +
    box('red', 504, 148, 200, 48, ['The process exits', 'every user is cut off']) }),

  'then-tracks': () => {
    const xs = i => 12 + i * 118, bw = 100, ok = 40, bad = 156;
    const step = (i, y, hue, lines, o) => box(hue, xs(i), y, bw, 52, lines, o);
    const ghost = i => g('green', rect(xs(i), ok, bw, 52, 'f-ghost') + text(xs(i) + bw / 2, ok + 23, '.then', 'f-sm f-dim') + text(xs(i) + bw / 2, ok + 39, 'skipped', 'f-sm f-dim'));
    return { h: 222, body:
      text(12, 22, 'Success track: .then callbacks run', 'f-h', 'start') + text(12, 188, 'Failure track: jump to the nearest .catch', 'f-h', 'start') +
      step(0, ok, 'green', ['start', '2000']) + step(1, ok, 'green', ['return a value', '2000 + 599']) + step(2, ok, 'green', ['return promise', 'waits 20 ms']) +
      step(3, ok, 'red', ['throw', '2599 > 2500']) + ghost(4) + step(4, bad, 'orange', ['.catch', 'handles it']) + step(5, ok, 'green', ['.then', 'runs again']) +
      [0, 1, 2].map(i => arrow([[xs(i) + bw, ok + 26], [xs(i + 1), ok + 26]])).join('') +
      arrow([[xs(3) + 50, ok + 52], [xs(3) + 50, bad + 26], [xs(4), bad + 26]]) + text(xs(3) + 58, 128, 'error', 'f-sm', 'start') +
      arrow([[xs(4) + bw, bad + 26], [xs(5) + 50, bad + 26], [xs(5) + 50, ok + 52]]) + text(xs(5) + 42, 128, 'recovered', 'f-sm', 'end') };
  },

  'forgotten-return': () => timeline({ to: 56, ticks: [0, 30, 40], rows: [
    { title: 'Without return: the chain does not wait' },
    { label: 'saveOrder()', bars: [{ from: 0, to: 30, hue: 'blue', t: 'saving' }] },
    { label: 'sendReceipt()', bars: [{ from: 30, to: 40, hue: 'orange', t: 'sending' }] },
    { label: 'step 3', marks: [{ at: 30, hue: 'red', t: '"all done", 10 ms too early' }] },
    { title: 'With return sendReceipt(): the chain waits' },
    { label: 'saveOrder()', bars: [{ from: 0, to: 30, hue: 'blue', t: 'saving' }] },
    { label: 'sendReceipt()', bars: [{ from: 30, to: 40, hue: 'orange', t: 'sending' }] },
    { label: 'step 3', marks: [{ at: 40, hue: 'green', t: '"all done", true' }] } ] }),

  'microtask-order': () => ({ h: 190, body:
    [['blue', 'Call stack', 'runs right now', ['1: sync', '2: sync']], ['orange', 'Microtask queue', 'emptied completely', ['3: promise callback']], ['purple', 'Macrotask queue', 'one callback per turn', ['4: timer (0 ms)']]]
      .map(([hue, t, s, items], i) => panel(hue, 16 + i * 244, 34, 200, 124, t, s, items) + text(116 + i * 244, 22, ['First', 'Second', 'Last'][i], 'f-h')).join('') +
    arrow([[216, 96], [260, 96]]) + arrow([[460, 96], [504, 96]]) + text(360, 180, 'Printed order: 1, 2, 3, 4', 'f-b') }),

  'promise-combinators': () => timeline({ to: 56, ticks: [0, 10, 20, 40], rows: [
    { title: 'The three sends' },
    { label: 'sms', bars: [{ from: 0, to: 10, hue: 'red', t: 'fails' }] },
    { label: 'push', bars: [{ from: 0, to: 20, hue: 'green', t: 'delivered' }] },
    { label: 'email', bars: [{ from: 0, to: 40, hue: 'green', t: 'delivered' }] },
    { title: 'When each combined promise settles' },
    { label: 'Promise.all', bars: [{ from: 0, to: 10, hue: 'blue', kind: 'wait' }], marks: [{ at: 10, hue: 'red', t: 'rejects at the first failure' }] },
    { label: 'Promise.race', bars: [{ from: 0, to: 10, hue: 'blue', kind: 'wait' }], marks: [{ at: 10, hue: 'red', t: 'copies whichever settles first: here, a failure' }] },
    { label: 'Promise.any', bars: [{ from: 0, to: 20, hue: 'blue', kind: 'wait' }], marks: [{ at: 20, hue: 'green', t: 'first success wins; failures are ignored' }] },
    { label: 'Promise.allSettled', bars: [{ from: 0, to: 40, hue: 'blue', kind: 'wait' }], marks: [{ at: 40, hue: 'green', t: 'all three outcomes' }] } ] }),

  'serial-parallel': () => timeline({ to: 17, ticks: [0, 5, 10, 15], rows: [
    { title: 'Serial: await, await, await (about 15 ms)' },
    { label: 'order', bars: [{ from: 0, to: 5, hue: 'blue', t: '5 ms' }] },
    { label: 'inventory', bars: [{ from: 5, to: 10, hue: 'green', t: '5 ms' }] },
    { label: 'pricing', bars: [{ from: 10, to: 15, hue: 'orange', t: '5 ms' }], marks: [{ at: 15, hue: 'red' }] },
    { title: 'Parallel: Promise.all (about 5 ms)' },
    { label: 'order', bars: [{ from: 0, to: 5, hue: 'blue', t: '5 ms' }] },
    { label: 'inventory', bars: [{ from: 0, to: 5, hue: 'green', t: '5 ms' }] },
    { label: 'pricing', bars: [{ from: 0, to: 5, hue: 'orange', t: '5 ms' }], marks: [{ at: 5, hue: 'green', t: 'all three ready' }] } ] }),

  'worker-pool': () => timeline({ to: 66, ticks: [0, 20, 40, 60], rows: [1, 2, 3].map(w => (
    { label: `worker ${w}`, bars: [0, 1, 2].filter(r => r * 3 + w <= 8).map(r => ({ from: r * 20 + 0.3, to: r * 20 + 19.7, hue: ['blue', 'green', 'orange'][w - 1], t: `email ${r * 3 + w}` })), marks: w === 3 ? [{ at: 41, hue: 'purple', t: 'list empty: stops' }] : [] })) }),

  'await-trace': () => timeline({ to: 36, ticks: [0, 10, 30], rows: [
    { label: 'req 1', bars: [{ from: 0, to: 1, hue: 'blue', kind: 'run' }, { from: 1, to: 30, hue: 'blue', kind: 'wait', t: 'paused at await (bookmark)' }, { from: 30, to: 31, hue: 'blue', kind: 'run' }], marks: [] },
    { label: 'req 2', bars: [{ from: 1, to: 2, hue: 'orange', kind: 'run' }, { from: 2, to: 10, hue: 'orange', kind: 'wait', t: 'paused at await' }, { from: 10, to: 11, hue: 'orange', kind: 'run' }] },
    { label: 'The one thread', bars: [{ from: 0, to: 1, hue: 'blue', kind: 'run' }, { from: 1, to: 2, hue: 'orange', kind: 'run' }, { from: 2, to: 10, hue: 'green', t: 'free' }, { from: 10, to: 11, hue: 'orange', kind: 'run' }, { from: 11, to: 30, hue: 'green', t: 'free: can serve other requests' }, { from: 30, to: 31, hue: 'blue', kind: 'run' }] } ] }),

  'foreach-await': () => timeline({ to: 44, ticks: [0, 10, 20, 30], rows: [
    { title: 'forEach: starts all three and waits for none' },
    { label: 'three saves', bars: [{ from: 0, to: 10, hue: 'blue', t: 'all at once' }] },
    { label: '"all lines saved"', marks: [{ at: 0, hue: 'red', t: 'printed at once: nothing is saved yet' }] },
    { title: 'for...of with await: one after another' },
    { label: 'three saves', bars: [{ from: 0, to: 9.8, hue: 'blue', t: 'mirror-01' }, { from: 10, to: 19.8, hue: 'blue', t: 'probe-02' }, { from: 20, to: 30, hue: 'blue', t: 'gloves-10' }] },
    { label: '"all lines saved"', marks: [{ at: 30, hue: 'green', t: 'printed last: true' }] } ] }),

  'timeout-vs-abort': () => timeline({ to: 100, axis: false, ticks: [], rows: [
    { title: 'Timeout wrapper: only you stop waiting' },
    { label: 'your code', bars: [{ from: 0, to: 35, hue: 'blue', kind: 'wait', t: 'waiting' }], marks: [{ at: 35, hue: 'red', t: 'timed out, moves on' }] },
    { label: 'the slow work', bars: [{ from: 0, to: 35, hue: 'orange', t: 'running' }, { from: 35, to: 100, hue: 'red', t: 'still running: wasted work, socket held open' }] },
    { title: 'AbortController: the work stops too' },
    { label: 'your code', bars: [{ from: 0, to: 35, hue: 'blue', kind: 'wait', t: 'waiting' }], marks: [{ at: 35, hue: 'red', t: 'aborted, moves on' }] },
    { label: 'the slow work', bars: [{ from: 0, to: 35, hue: 'orange', t: 'running' }], marks: [{ at: 35, hue: 'green', t: 'cancelled: socket closed, nothing wasted' }] } ] }),

  'stale-response': () => timeline({ to: 100, axis: false, ticks: [], rows: [
    { title: 'Without cancellation: the old answer lands last' },
    { label: 'search "mir"', bars: [{ from: 0, to: 62, hue: 'orange', t: 'slow query' }] },
    { label: 'search "mirror"', bars: [{ from: 15, to: 38, hue: 'blue', t: 'fast query' }] },
    { label: 'screen shows', bars: [{ from: 38, to: 62, hue: 'green', t: '"mirror": right' }, { from: 62, to: 100, hue: 'red', t: '"mir": stale, wrong' }] },
    { title: 'With AbortController: a new keystroke cancels the old search' },
    { label: 'search "mir"', bars: [{ from: 0, to: 15, hue: 'orange' }], marks: [{ at: 15, hue: 'red', t: 'aborted' }] },
    { label: 'search "mirror"', bars: [{ from: 15, to: 38, hue: 'blue', t: 'fast query' }] },
    { label: 'screen shows', bars: [{ from: 38, to: 100, hue: 'green', t: '"mirror": right, and it stays right' }] } ] }),

  'price-retries': () => timeline({ to: 3900, ticks: [0, 1000, 2100, 3300], rows: [
    { label: 'pricing calls', bars: [[0, 1], [1100, 2], [2300, 3]].map(([s, n]) => ({ from: s, to: s + 1000, hue: 'red', t: `attempt ${n}: timeout` })) },
    { label: 'backoff sleep', bars: [{ from: 1000, to: 1100, hue: 'orange', kind: 'run' }, { from: 2100, to: 2300, hue: 'orange', kind: 'run' }], marks: [] },
    { label: 'the caller', bars: [{ from: 0, to: 3300, hue: 'blue', kind: 'wait', t: 'waiting' }], marks: [{ at: 3300, hue: 'green', t: 'cached' }] } ] }),

  'price-superseded': () => timeline({ to: 760, ticks: [0, 100, 600], rows: [
    { label: 'older call', bars: [{ from: 0, to: 100, hue: 'orange', t: 'waiting' }], marks: [{ at: 100, hue: 'red', t: 'aborted: "superseded by a newer call", no retry' }] },
    { label: 'newer call', bars: [{ from: 100, to: 600, hue: 'blue', t: 'waiting for the slow service, 500 ms' }], marks: [{ at: 600, hue: 'green', t: 'live price' }] } ] }),
};

Object.assign(FIGURES, require('./figures-parts-3-6')({ box, panel, arrow, text, rect, g, timeline }));

// info: the fence info string ("figure event-loop"); caption: the fence body, plain text.
function figureSvg(info, caption) {
  const name = info.trim().split(/\s+/)[1];
  if (!FIGURES[name]) throw new Error(`Unknown figure "${name}". Known: ${Object.keys(FIGURES).join(', ')}`);
  if (!caption.trim()) throw new Error(`Figure "${name}" needs a caption`);
  const { h, body } = FIGURES[name]();
  const cap = esc(caption.trim().replace(/\s+/g, ' '));
  return { svg: `<svg class="fig" viewBox="0 0 ${W} ${Math.round(h)}" role="img" aria-label="${cap}">${body}</svg>`, caption: cap };
}

// The book (HTML and PDF) has its own small stylesheet, so figures there use the light palette on a white card.
const BOOK_CSS = `
figure.fig-book{margin:1rem 0;padding:.8rem 1rem;border:1px solid var(--border);border-radius:8px;background:#fff;color:#221e19;overflow-x:auto;page-break-inside:avoid}
.fig-book svg{display:block;width:100%;max-width:760px;margin:0 auto}
.fig-book figcaption{margin-top:.6rem;font-size:.88rem;color:#4a4238}
.fig-book [data-vol="0"]{--v:#327437;--t:#e6f5e6;--m:#c4e1c4}.fig-book [data-vol="1"]{--v:#8c5500;--t:#fbeedf;--m:#edd2b5}
.fig-book [data-vol="2"]{--v:#3e61a4;--t:#e7f1ff;--m:#c6d8f9}.fig-book [data-vol="3"]{--v:#007677;--t:#def6f5;--m:#b2e2e2}
.fig-book [data-vol="4"]{--v:#735097;--t:#f4ecfe;--m:#dfd0f3}.fig-book [data-vol="5"]{--v:#9a4541;--t:#ffeae8;--m:#f7cbc7}
.fig text{font:500 12.5px -apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;fill:#221e19}
.fig .f-h{font-size:14px;font-weight:700}.fig .f-b{font-weight:700}.fig .f-xs{font-size:11.5px;fill:#4a4238}.fig .f-dim{fill:#6e6355}.fig .f-big{font-size:18px;font-weight:700}.fig .f-mono{font:500 11.5px ui-monospace,Menlo,Consolas,monospace}
.fig .f-box,.fig .f-pale{fill:var(--t);stroke:var(--v);stroke-width:1.3}.fig .f-chip{fill:#fff;stroke:var(--v)}
.fig .f-run{fill:var(--m);stroke:var(--v);stroke-width:1.8}.fig .f-wait,.fig .f-ghost{fill:none;stroke:var(--v);stroke-width:1.2;stroke-dasharray:5 4}
.fig .f-dot{fill:var(--v);stroke:#fff;stroke-width:1.5}.fig .f-line{fill:none;stroke:#6e6355;stroke-width:1.6}.fig .f-dash{stroke-dasharray:6 5}
.fig .f-head{fill:#6e6355}.fig .f-rule{stroke:#e5dccb}.fig .f-grid{stroke:#cfc3ad;stroke-dasharray:2 4}
`;

module.exports = { figureSvg, FIGURES, BOOK_CSS };
