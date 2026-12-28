/* Figures for Parts 3 to 6 (the web, Linux, Git, the first backend). Loaded by figures.js, which passes in its drawing helpers. */
module.exports = ({ box, panel, arrow, text, rect, g, timeline }) => {
  const h1 = (x, y, s) => text(x, y, s, 'f-h', 'start');
  const mono = (x, y, s, anchor = 'start', cls = '') => text(x, y, s, `f-mono ${cls}`, anchor);
  const line = (x1, y1, x2, y2, cls = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="f-line ${cls}"/>`;
  const divider = y => line(16, y, 704, y, 'f-dash');
  // git: a commit is a circle; tag() is a branch or tag label
  const commit = (x, y, s, hue = 'blue', ghost) => g(hue, `<circle cx="${x}" cy="${y}" r="16" class="${ghost ? 'f-ghost' : 'f-box'}"/>` + text(x, y + 4.5, s, ghost ? 'f-sm f-dim' : 'f-b'));
  const link = (x1, y1, x2, y2) => { const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d * 16, uy = (y2 - y1) / d * 16; return line(+(x1 + ux).toFixed(1), +(y1 + uy).toFixed(1), +(x2 - ux).toFixed(1), +(y2 - uy).toFixed(1)); };
  const tag = (x, y, w, s, hue) => box(hue, x - w / 2, y, w, 24, [s], { plain: true, cls: 'f-run' });
  // a row of checks: each passes to the right or drops to an error below
  const gates = (start, checks, end) => {
    const n = checks.length + 2, gap = 24, bw = (688 - gap * (n - 1)) / n, x = i => 16 + i * (bw + gap);
    let b = box('blue', x(0), 16, bw, 56, start);
    checks.forEach(([t, s, code, why], i) => {
      const cx = x(i + 1) + bw / 2;
      b += box('orange', x(i + 1), 16, bw, 56, [t, s]) + arrow([[x(i) + bw, 44], [x(i + 1), 44]]) + arrow([[cx, 72], [cx, 116]]) + text(cx + 7, 97, 'no', 'f-sm', 'start') + box('red', x(i + 1), 116, bw, 50, [code, why]);
    });
    return { h: 176, body: b + arrow([[x(n - 2) + bw, 44], [x(n - 1), 44]]) + box('green', x(n - 1), 16, bw, 56, end) };
  };

  return {
    // ---------- Part 3 ----------
    'stateless-servers': () => ({ h: 214, body:
      [['Request 1', 16], ['Request 2', 86], ['Request 3', 156]].map(([t, y], i) => box('blue', 16, y, 116, 44, [t, 'carries its token']) + arrow([[132, y + 22], [156, y + 22], [156, 108 + (i - 1) * 14], [190, 108 + (i - 1) * 14]])).join('') +
      box('purple', 190, 76, 120, 64, ['Load balancer', 'picks any copy']) +
      [16, 86, 156].map((y, i) => box('green', 372, y, 130, 44, [`API copy ${i + 1}`, 'remembers nothing']) + arrow([[310, 108 + (i - 1) * 14], [340, 108 + (i - 1) * 14], [340, y + 22], [372, y + 22]]) + arrow([[502, y + 22], [540, y + 22], [540, 108 + (i - 1) * 14], [574, 108 + (i - 1) * 14]])).join('') +
      box('teal', 574, 76, 130, 64, ['PostgreSQL', 'the shared memory']) }),

    'retry-after-lost-reply': () => {
      const row = (y, name, r1, r2, end, hue) => h1(16, y, name) + box('blue', 16, y + 12, 104, 44, ['1st request', 'arrives']) + arrow([[120, y + 34], [146, y + 34]]) + box('green', 146, y + 12, 118, 44, r1) + arrow([[264, y + 34], [290, y + 34]]) +
        box('red', 290, y + 12, 96, 44, ['reply lost', 'client waits']) + arrow([[386, y + 34], [412, y + 34]]) + box('blue', 412, y + 12, 60, 44, ['retry', 'same']) + arrow([[472, y + 34], [494, y + 34]]) + box(hue, 494, y + 12, 210, 44, [r2, end]);
      return { h: 178, body: row(24, 'POST /v1/orders: "create a new one"', ['saves', 'ord_1001'], 'saves ord_1002 as well', '2 orders: charged twice', 'red') + divider(94) + row(118, 'PUT /v1/orders/ord_2001: "make it look like this"', ['saves', 'ord_2001'], 'saves ord_2001 again', '1 order: no harm done', 'green') };
    },

    'url-anatomy': () => {
      const parts = [['https://', 'scheme', 'encrypted', 'purple', 66], ['api.shop.example.com', 'host', 'which server (DNS)', 'blue', 160], [':443', 'port', 'which door', 'teal', 66], ['/v1/products/42', 'path', 'which resource', 'green', 126], ['?color=red&size=l', 'query', 'filters and options', 'orange', 138], ['#reviews', 'fragment', 'browser only', 'red', 86]];
      let x = 24, b = '';
      for (const [s, t, d, hue, w] of parts) { b += g(hue, rect(x, 34, w, 32, 'f-run', 5)) + mono(x + w / 2, 54, s, 'middle') + line(x + w / 2, 66, x + w / 2, 84) + text(x + w / 2, 100, t, 'f-b') + text(x + w / 2, 117, d, 'f-xs'); x += w + 6; }
      return { h: 160, body: b + line(24, 24, 580, 24) + text(302, 17, 'sent to the server', 'f-sm') + text(629, 17, 'never sent', 'f-sm') + line(586, 24, 696, 24, 'f-dash') + text(360, 148, 'Your backend routes on the method and the path.', 'f-sm') };
    },

    'status-families': () => {
      const f = [['2xx', 'Success', 'it worked', '200, 201, 204', 'nothing to fix', 'green'], ['3xx', 'Redirection', 'look elsewhere', '301, 302, 304', 'follow Location', 'blue'], ['4xx', 'Client error', 'your request is wrong', '400, 401, 403, 404', 'fix it, then resend', 'orange'], ['5xx', 'Server error', 'our server failed', '500, 502, 503, 504', 'may retry later', 'red']];
      return { h: 178, body: f.map(([c, t, d, ex, act, hue], i) => { const x = 16 + i * 174, m = x + 83; return g(hue, rect(x, 12, 166, 126, 'f-box', 10) + text(m, 42, c, 'f-big') + text(m, 62, t, 'f-b') + text(m, 80, d, 'f-sm') + rect(x + 10, 92, 146, 34, 'f-chip', 5) + text(m, 113, ex, 'f-sm')) + text(m, 160, act, 'f-sm'); }).join('') };
    },

    'json-gates': () => gates(['Body text', 'from outside'], [['JSON.parse', 'is it JSON?', '400', 'malformed'], ['Check shape', 'is it an order?', '400 or 422', 'wrong fields']], ['Your logic', 'typed and safe']),

    'offset-vs-cursor': () => {
      const cell = (x, y, s, hue, cls = 'f-box') => box(hue, x, y, 40, 30, [s], { plain: true, cls });
      const strip = (y, arr) => arr.map(([s, hue, c], i) => cell(210 + i * 46, y, s, hue, c)).join('');
      return { h: 292, body:
        h1(16, 24, 'Page 1, newest first, 3 per page') + strip(36, [['9', 'blue', 'f-run'], ['8', 'blue', 'f-run'], ['7', 'blue', 'f-run'], ['6', 'blue'], ['5', 'blue'], ['4', 'blue'], ['3', 'blue']]) + text(198, 56, 'client sees 9, 8, 7', 'f-sm', 'end') +
        divider(84) + text(360, 104, 'Meanwhile, order 10 is placed', 'f-b') +
        h1(16, 132, 'Offset, ?page=2: "skip 3 rows"') + strip(144, [['10', 'purple'], ['9', 'blue'], ['8', 'blue'], ['7', 'red', 'f-run'], ['6', 'green', 'f-run'], ['5', 'green', 'f-run'], ['4', 'blue']]) + text(198, 164, 'counts from the top', 'f-sm', 'end') + text(544, 164, '7 is shown twice', 'f-sm', 'start') +
        h1(16, 208, 'Cursor, ?cursor=7: "continue after 7"') + strip(220, [['10', 'purple'], ['9', 'blue'], ['8', 'blue'], ['7', 'blue'], ['6', 'green', 'f-run'], ['5', 'green', 'f-run'], ['4', 'green', 'f-run']]) + text(198, 240, 'starts at the bookmark', 'f-sm', 'end') + text(544, 240, 'nothing repeats', 'f-sm', 'start') + text(360, 278, 'Bold boxes are the page the client receives.', 'f-sm') };
    },

    'create-product-checks': () => gates(['POST', '/v1/products'], [['Header', 'says JSON?', '415', 'media type'], ['Size', 'under 10 KB?', '413', 'too large'], ['Syntax', 'valid JSON?', '400', 'bad JSON'], ['Fields', 'name, price?', '422', 'breaks a rule']], ['201', '+ Location']),

    // ---------- Part 4 ----------
    'path-tree': () => ({ h: 262, body:
      box('purple', 310, 12, 100, 36, ['/'], { plain: true }) + line(360, 48, 360, 66) + line(200, 66, 520, 66) + line(200, 66, 200, 82) + line(520, 66, 520, 82) +
      box('blue', 140, 82, 120, 34, ['home/alice'], { plain: true }) + box('teal', 460, 82, 120, 34, ['var/log'], { plain: true }) + line(200, 116, 200, 138) +
      box('green', 140, 138, 120, 44, ['app', 'you are here'], { cls: 'f-run' }) + line(200, 182, 200, 208) + box('blue', 140, 208, 120, 34, ['src'], { plain: true }) +
      arrow([[140, 150], [112, 150], [112, 99], [140, 99]]) + mono(104, 128, 'cd ..', 'end') + arrow([[260, 170], [290, 170], [290, 225], [260, 225]]) + mono(298, 202, 'cd src') +
      arrow([[260, 154], [520, 154], [520, 116]]) + mono(390, 146, 'cd /var/log', 'middle') + text(532, 146, 'absolute: starts at /,', 'f-sm', 'start') + text(532, 163, 'works from anywhere', 'f-sm', 'start') +
      text(400, 202, 'relative: starts where you are,', 'f-sm', 'start') + text(400, 219, 'so it depends on where that is', 'f-sm', 'start') }),

    'permission-bits': () => {
      const tri = [['Owner', 'alice', 'rwx', [4, 2, 1], 7, 'blue'], ['Group', 'devs', 'r-x', [4, 0, 1], 5, 'green'], ['Others', 'everyone else', 'r--', [4, 0, 0], 4, 'orange']], names = ['read', 'write', 'execute'];
      return { h: 216, body: box('purple', 16, 46, 60, 92, ['-', 'file'], {}) + text(46, 30, 'type', 'f-sm') + tri.map(([who, sub, bits, v, sum, hue], i) => { const x = 92 + i * 206; return text(x + 98, 18, who, 'f-h') + text(x + 98, 35, sub, 'f-sm') +
        g(hue, rect(x, 46, 196, 92, 'f-box', 9) + [0, 1, 2].map(k => rect(x + 8 + k * 62, 54, 56, 50, v[k] ? 'f-run' : 'f-ghost', 5) + text(x + 36 + k * 62, 77, bits[k], 'f-big') + text(x + 36 + k * 62, 96, names[k], v[k] ? 'f-xs' : 'f-xs f-dim')).join('') + text(x + 98, 126, v.join(' + '), 'f-sm')) + arrow([[x + 98, 138], [x + 98, 164]]) + text(x + 98, 185, sum, 'f-big'); }).join('') + mono(46, 185, 'chmod', 'middle') + text(396, 208, 'So -rwxr-xr-- is the same as chmod 754.', 'f-sm') };
    },

    'sigterm-sigkill': () => timeline({ to: 100, axis: false, ticks: [], rows: [
      { title: 'kill 4521 (SIGTERM): "please finish up"' },
      { label: 'requests', bars: [{ from: 0, to: 58, hue: 'blue', t: 'in-flight requests finish normally' }] },
      { label: 'the process', bars: [{ from: 0, to: 30, hue: 'green', t: 'serving' }, { from: 30, to: 58, hue: 'orange', t: 'no new work' }, { from: 58, to: 84, hue: 'teal', t: 'close DB, flush logs' }], marks: [{ at: 84, hue: 'green', t: 'clean exit' }] },
      { title: 'kill -9 4521 (SIGKILL): gone at once' },
      { label: 'requests', bars: [{ from: 0, to: 30, hue: 'blue', t: 'in-flight' }], marks: [{ at: 30, hue: 'red', t: 'cut off half-way' }] },
      { label: 'the process', bars: [{ from: 0, to: 30, hue: 'green', t: 'serving' }], marks: [{ at: 30, hue: 'red', t: 'no cleanup: connections dangle, logs are lost' }] } ] }),

    'three-streams': () => ({ h: 188, body:
      box('blue', 16, 64, 150, 48, ['stdin (0)', 'keyboard, < file, or |']) + arrow([[166, 88], [250, 88]]) + box('purple', 250, 56, 150, 64, ['your command', 'grep, sort, node...']) +
      arrow([[400, 74], [440, 74], [440, 38], [484, 38]]) + arrow([[400, 102], [440, 102], [440, 142], [484, 142]]) +
      box('green', 484, 12, 220, 52, ['stdout (1): the results', '| next command, > file, >> file']) + box('red', 484, 116, 220, 52, ['stderr (2): the error messages', '2> file; a plain | skips them']) + arrow([[594, 116], [594, 64]], 'f-dash') + mono(604, 95, '2>&1') + text(642, 95, 'joins them', 'f-sm', 'start') }),

    'log-pipeline': () => {
      const cols = [['cut', 'keep the path', ['/orders', '/health', '/orders', '/products', '/orders'], 'blue'], ['sort', 'equals together', ['/health', '/orders', '/orders', '/orders', '/products'], 'green'], ['uniq -c', 'merge and count', ['1 /health', '3 /orders', '1 /products'], 'orange'], ['sort -rn', 'biggest first', ['3 /orders', '1 /products', '1 /health'], 'purple'], ['head -n 1', 'keep the top', ['3 /orders'], 'teal']];
      return { h: 226, body: cols.map(([c, d, rows, hue], i) => { const x = 16 + i * 142; return g(hue, rect(x, 12, 120, 202, 'f-box', 9)) + mono(x + 60, 33, c, 'middle', 'f-b') + text(x + 60, 50, d, 'f-xs') + rows.map((r, k) => g(hue, rect(x + 8, 60 + k * 30, 104, 24, 'f-chip', 4)) + mono(x + 60, 76 + k * 30, r, 'middle')).join('') + (i < 4 ? arrow([[x + 120, 112], [x + 142, 112]]) : ''); }).join('') };
    },

    'env-inheritance': () => ({ h: 214, body:
      g('blue', rect(16, 12, 270, 186, 'f-box', 10)) + text(151, 34, 'Your shell', 'f-h') +
      g('green', rect(30, 48, 242, 40, 'f-chip', 5)) + mono(42, 72, 'export NODE_ENV=production') + g('orange', rect(30, 98, 242, 40, 'f-chip', 5)) + mono(42, 122, 'DEBUG=1') + text(262, 122, 'no export', 'f-sm', 'end') + text(151, 176, 'gone when this terminal closes', 'f-sm') +
      arrow([[272, 68], [420, 68]]) + text(353, 58, 'copied to children', 'f-sm') + line(272, 118, 330, 118, 'f-dash') + text(338, 122, 'stays behind', 'f-sm', 'start') +
      g('purple', rect(420, 12, 284, 186, 'f-box', 10)) + text(562, 34, 'node dist/main.js (a child process)', 'f-h') + g('green', rect(434, 48, 256, 40, 'f-chip', 5)) + mono(446, 72, 'NODE_ENV = "production"') + g('orange', rect(434, 98, 256, 40, 'f-ghost', 5)) + mono(446, 122, 'DEBUG = undefined') + text(562, 176, 'reads them from process.env, as text', 'f-sm') }),

    'npm-files': () => ({ h: 176, body:
      box('blue', 16, 16, 180, 60, ['package.json', '"express": "^5.1.0"', 'a range you accept']) + arrow([[196, 46], [264, 46]]) + mono(230, 36, 'install', 'middle') +
      box('orange', 264, 16, 180, 60, ['package-lock.json', 'express 5.1.0 + hash', 'the exact versions']) + arrow([[444, 46], [512, 46]]) + mono(478, 36, 'npm ci', 'middle') +
      box('green', 512, 16, 192, 60, ['node_modules/', 'the packages themselves', 'rebuilt at any time']) +
      line(16, 96, 444, 96) + text(230, 116, 'commit both to Git', 'f-b') + line(512, 96, 704, 96, 'f-dash') + text(608, 116, 'never commit', 'f-b') + text(360, 156, 'npm ci installs exactly what the lock file says, so your laptop, CI and production get identical code.', 'f-sm') }),

    'rm-vs-truncate': () => ({ h: 206, body:
      h1(16, 24, 'rm debug.log: the name goes, the 25 GB stay') +
      box('blue', 16, 38, 150, 44, ['node (running)', 'file still open']) + arrow([[166, 60], [250, 60]]) + text(208, 52, 'writes', 'f-sm') + box('red', 250, 38, 190, 44, ['25 GB of data', 'no name, still on disk']) + box('red', 504, 38, 200, 44, ['df: still 100 % full', 'until node closes the file']) + arrow([[440, 60], [504, 60]]) + divider(102) +
      h1(16, 128, 'truncate -s 0 debug.log: the file stays, the data goes') +
      box('blue', 16, 142, 150, 44, ['node (running)', 'file still open']) + arrow([[166, 164], [250, 164]]) + text(208, 156, 'writes', 'f-sm') + box('green', 250, 142, 190, 44, ['debug.log, 0 bytes', 'same file, now empty']) + arrow([[440, 164], [504, 164]]) + box('green', 504, 142, 200, 44, ['df: 18 %', 'space is back at once']) }),

    'oncall-elimination': () => {
      const rows = [['Disk, memory, load?', 'all normal', 'not the machine', 'green'], ['Is the process running?', 'yes', 'not a crash', 'green'], ['Does /health answer?', '200', 'the API is up', 'green'], ['Does /orders answer?', '500 after 5 s', 'something it waits for', 'orange'], ['What do the logs say?', '612 timeouts', 'the database connection', 'orange'], ['Can we reach its port?', 'no, times out', 'the network: wake that team', 'red']];
      return { h: 292, body: ['Ask', 'Answer', 'So it is...'].map((t, i) => text([116, 340, 588][i], 24, t, 'f-h')).join('') + rows.map(([q, a, so, hue], i) => { const y = 36 + i * 42; return box('blue', 16, y, 200, 32, [q], { plain: true }) + arrow([[216, y + 16], [260, y + 16]]) + box(hue, 260, y, 160, 32, [a], { plain: true }) + arrow([[420, y + 16], [472, y + 16]]) + box(hue, 472, y, 232, 32, [so], { plain: true, cls: i === 5 ? 'f-run' : 'f-box' }) + (i < 5 ? line(116, y + 32, 116, y + 42) : ''); }).join('') };
    },

    // ---------- Part 5 ----------
    'git-places': () => ({ h: 176, body:
      box('orange', 16, 46, 180, 74, ['Working directory', 'the files you edit', 'git status: "modified"']) + box('blue', 270, 46, 180, 74, ['Staging area', 'picked for the next commit', '"to be committed"']) + box('green', 524, 46, 180, 74, ['Repository', 'commits, kept for good', 'git log shows them']) +
      arrow([[196, 68], [270, 68]]) + mono(233, 59, 'add', 'middle') + arrow([[450, 68], [524, 68]]) + mono(487, 59, 'commit', 'middle') +
      arrow([[360, 120], [360, 146], [106, 146], [106, 120]]) + mono(233, 164, 'git restore --staged', 'middle') + text(487, 150, 'Only staged changes', 'f-sm') + text(487, 166, 'go into the commit.', 'f-sm') }),

    'branch-pointers': () => {
      const base = (x) => commit(x, 78, '1') + commit(x + 70, 78, '2') + link(x, 78, x + 70, 78);
      return { h: 176, body: h1(16, 22, 'After git switch -c feat/add-coupons') + base(60) + tag(130, 114, 60, 'main', 'green') + arrow([[130, 114], [130, 94]]) + tag(130, 34, 160, 'HEAD: feat/add-coupons', 'orange') + text(200, 162, 'two names, one commit: nothing was copied', 'f-sm') +
        line(360, 12, 360, 166, 'f-dash') + h1(376, 22, 'After one git commit') + base(430) + commit(570, 78, '3', 'orange') + link(500, 78, 570, 78) + tag(500, 114, 60, 'main', 'green') + arrow([[500, 114], [500, 94]]) + tag(600, 34, 160, 'HEAD: feat/add-coupons', 'orange') + text(540, 162, 'only the branch you are on moves', 'f-sm') };
    },

    'remote-sync': () => ({ h: 232, body:
      g('blue', rect(16, 12, 440, 206, 'f-box', 10)) + text(236, 34, 'Your computer', 'f-h') + g('green', rect(556, 12, 148, 206, 'f-box', 10)) + text(630, 34, 'GitHub or GitLab', 'f-h') +
      box('orange', 32, 66, 160, 60, ['your branch', 'and the files you see'], { cls: 'f-chip' }) + box('purple', 280, 66, 160, 60, ['origin/main', 'your last copy of it'], { cls: 'f-chip' }) + box('green', 568, 66, 124, 60, ['main', 'the shared one'], { cls: 'f-chip' }) +
      arrow([[568, 96], [440, 96]]) + mono(506, 87, 'git fetch', 'middle') + arrow([[280, 96], [192, 96]]) + mono(236, 87, 'git merge', 'middle') +
      arrow([[630, 126], [630, 150], [112, 150], [112, 126]]) + mono(360, 144, 'git pull = fetch + merge', 'middle') + arrow([[72, 126], [72, 192], [568, 192]]) + mono(330, 184, 'git push', 'middle') }),

    'merge-conflict': () => ({ h: 216, body:
      box('blue', 16, 82, 150, 48, ['Where they split', 'timeoutMs = 10000']) + arrow([[166, 98], [190, 98], [190, 38], [220, 38]]) + arrow([[166, 114], [190, 114], [190, 174], [220, 174]]) +
      box('green', 220, 14, 160, 48, ['main', 'timeoutMs = 30000']) + box('orange', 220, 150, 160, 48, ['feat/add-coupons', 'timeoutMs = 60000']) +
      arrow([[380, 38], [406, 38], [406, 98], [436, 98]]) + arrow([[380, 174], [406, 174], [406, 114], [436, 114]]) + box('red', 436, 76, 120, 60, ['git merge', 'same line, two', 'answers: conflict']) + arrow([[556, 106], [586, 106]]) + box('purple', 586, 76, 118, 60, ['You decide', 'edit, test,', 'add, commit']) +
      text(570, 30, 'Different lines or files?', 'f-sm') + text(570, 47, 'Git merges them by itself.', 'f-sm') }),

    'reset-modes': () => {
      const rows = [['--soft', ['undone', 'red'], ['kept', 'green'], ['kept', 'green'], 'ready to commit again'], ['--mixed (default)', ['undone', 'red'], ['emptied', 'orange'], ['kept', 'green'], 'choose again what to stage'], ['--hard', ['undone', 'red'], ['emptied', 'orange'], ['changes lost', 'red'], 'gone from disk: be careful']];
      return { h: 184, body: ['The commit', 'Staging area', 'Your files'].map((t, i) => text(216 + i * 116, 28, t, 'f-h')).join('') + rows.map(([n, a, b, c, why], r) => mono(144, 65 + r * 46, n, 'end') + [a, b, c].map(([s, hue], i) => box(hue, 162 + i * 116, 42 + r * 46, 108, 38, [s], { plain: true })).join('') + text(520, 65 + r * 46, why, 'f-sm', 'start')).join('') };
    },

    'revert-vs-reset': () => ({ h: 176, body:
      h1(16, 24, 'git reset --hard HEAD~1') + commit(50, 76, 'A') + commit(130, 76, 'B') + commit(210, 76, 'C', 'red', true) + link(50, 76, 130, 76) + tag(130, 110, 60, 'main', 'green') + arrow([[130, 110], [130, 92]]) + text(180, 156, 'rewrites history: only before you push', 'f-sm') + text(236, 80, 'dropped', 'f-sm', 'start') +
      line(360, 12, 360, 166, 'f-dash') + h1(376, 24, 'git revert C') + ['A', 'B', 'C', 'C⁻¹'].map((s, i) => commit(410 + i * 80, 76, s, ['blue', 'blue', 'red', 'green'][i]) + (i ? link(330 + i * 80, 76, 410 + i * 80, 76) : '')).join('') + tag(650, 110, 60, 'main', 'green') + arrow([[650, 110], [650, 92]]) + text(540, 156, 'adds the opposite change: safe after you push', 'f-sm') }),

    'diff-dots': () => {
      const graph = y => commit(60, y + 40, 'S') + commit(140, y + 14, 'M', 'green') + commit(140, y + 66, 'F1', 'orange') + commit(220, y + 66, 'F2', 'orange') + link(60, y + 40, 140, y + 14) + link(60, y + 40, 140, y + 66) + link(140, y + 66, 220, y + 66) + text(164, y + 18, 'main', 'f-sm', 'start') + text(244, y + 70, 'feat', 'f-sm', 'start');
      return { h: 236, body: graph(14) + mono(320, 36, 'git diff main..feat', 'start', 'f-b') + text(320, 58, 'Compares the two tips, M and F2.', 'f-sm', 'start') + text(320, 76, 'Shows F1 and F2, and M as if you had removed it.', 'f-sm', 'start') + divider(114) + graph(130) + mono(320, 152, 'git diff main...feat', 'start', 'f-b') + text(320, 174, 'Compares S, where feat left main, with F2.', 'f-sm', 'start') + text(320, 192, 'Shows F1 and F2 only: what a pull request shows.', 'f-sm', 'start') };
    },

    'merge-styles': () => {
      const row = (y, name, sub, body) => h1(16, y - 4, name) + text(16, y + 14, sub, 'f-sm', 'start') + body;
      const c = (x, y, s, hue) => commit(x, y, s, hue);
      return { h: 296, body:
        row(40, 'Before', 'main moved on (2)', c(300, 26, '1') + c(380, 26, '2') + link(300, 26, 380, 26) + c(380, 66, 'a', 'orange') + c(450, 66, 'b', 'orange') + link(300, 26, 380, 66) + link(380, 66, 450, 66) + text(404, 30, 'main', 'f-sm', 'start') + text(474, 70, 'your pull request', 'f-sm', 'start')) + divider(94) +
        row(130, 'Merge commit', 'keeps every step', c(300, 118, '1') + c(380, 118, '2') + c(520, 118, 'M', 'purple') + link(300, 118, 380, 118) + link(380, 118, 520, 118) + c(380, 158, 'a', 'orange') + c(450, 158, 'b', 'orange') + link(300, 118, 380, 158) + link(380, 158, 450, 158) + link(450, 158, 520, 118) + text(544, 122, 'main', 'f-sm', 'start')) +
        row(212, 'Squash and merge', 'one commit per pull request', c(300, 208, '1') + c(380, 208, '2') + c(460, 208, 'ab', 'purple') + link(300, 208, 380, 208) + link(380, 208, 460, 208) + text(484, 212, 'main', 'f-sm', 'start')) +
        row(266, 'Rebase and merge', 'copies in a straight line', c(300, 262, '1') + c(380, 262, '2') + c(460, 262, 'a′', 'purple') + c(540, 262, 'b′', 'purple') + link(300, 262, 380, 262) + link(380, 262, 460, 262) + link(460, 262, 540, 262) + text(564, 266, 'main', 'f-sm', 'start')) };
    },

    // ---------- Part 6 ----------
    'nest-layers': () => ({ h: 206, body:
      box('blue', 16, 74, 92, 56, ['Client', 'curl, browser']) + g('purple', rect(150, 12, 392, 180, 'f-ghost', 10)) + text(346, 34, 'ProductsModule', 'f-h') + text(346, 178, 'the module wires these together', 'f-sm') +
      box('green', 164, 56, 112, 92, ['Controller', 'speaks HTTP', 'routes, status', 'thin']) + box('orange', 292, 56, 112, 92, ['Service', 'your rules', 'knows no HTTP', 'the real work']) + box('teal', 420, 56, 108, 92, ['Repository', 'speaks SQL', 'find, save', '(added in 6.3)']) + box('blue', 592, 74, 112, 56, ['PostgreSQL', 'keeps the rows']) +
      arrow([[108, 92], [164, 92]]) + arrow([[164, 114], [108, 114]]) + arrow([[276, 102], [292, 102]]) + arrow([[404, 102], [420, 102]]) + arrow([[528, 92], [592, 92]]) + arrow([[592, 114], [528, 114]]) }),

    'validation-pipe': () => {
      const rows = [['"priceCents": 1299', 'green', 'Controller, then 201', 'valid: your code runs'], ['"priceCents": -5', 'red', '400 Bad Request', 'must not be less than 0'], ['"isAdmin": true', 'red', '400 Bad Request', 'property should not exist']];
      return { h: 194, body: rows.map(([b, hue, t, s], i) => { const y = 12 + i * 60; return g('blue', rect(16, y, 190, 46, 'f-box')) + mono(111, y + 28, b, 'middle') + arrow([[206, y + 23], [262, y + 23]]) + arrow([[452, y + 23], [508, y + 23]]) + box(hue, 508, y, 196, 46, [t, s]); }).join('') + box('orange', 262, 12, 190, 166, ['ValidationPipe', 'reads CreateProductDto', '', 'extra fields? wrong type?', 'too small? too long?', '', 'runs before your code'].map(s => s || ' ')) };
    },

    'sql-injection': () => ({ h: 212, body:
      h1(16, 24, 'Glued together: the input becomes code') + box('blue', 16, 38, 150, 48, ['User types', "'; DROP TABLE ..."]) + arrow([[166, 62], [206, 62]]) + box('red', 206, 38, 270, 48, ['One string of SQL', "... name = ''; DROP TABLE products; --'"]) + arrow([[476, 62], [516, 62]]) + box('red', 516, 38, 188, 48, ['PostgreSQL runs both', 'the table is gone']) + divider(106) +
      h1(16, 132, 'Parameterized: the input stays data') + box('blue', 16, 146, 150, 48, ['User types', "'; DROP TABLE ..."]) + arrow([[166, 170], [206, 170]]) + box('green', 206, 146, 128, 48, ['SQL', '... name = $1']) + box('green', 348, 146, 128, 48, ['Value for $1', 'sent separately']) + arrow([[476, 170], [516, 170]]) + box('green', 516, 146, 188, 48, ['PostgreSQL searches', 'for that odd name: 0 rows']) }),

    'orm-mapping': () => {
      const rows = [['id', 'id', 'uuid'], ['name', 'name', 'text'], ['priceCents', 'price_cents', 'integer'], ['currency', 'currency', 'char(3)'], ['createdAt', 'created_at', 'timestamptz']];
      return { h: 226, body: g('blue', rect(16, 12, 230, 200, 'f-box', 10)) + text(131, 34, 'class Product', 'f-h') + g('green', rect(474, 12, 230, 200, 'f-box', 10)) + text(589, 34, 'table products', 'f-h') +
        rows.map(([a, b, t], i) => { const y = 46 + i * 32; return g('blue', rect(28, y, 206, 26, 'f-chip', 4)) + mono(131, y + 17, a, 'middle') + arrow([[246, y + 13], [474, y + 13]]) + g('green', rect(486, y, 206, 26, 'f-chip', 4)) + mono(498, y + 17, b) + text(682, y + 17, t, 'f-xs', 'end'); }).join('') + text(360, 28, 'repo.save(product): INSERT', 'f-sm') + text(360, 44, 'one object = one row', 'f-sm') };
    },

    'limit-plus-one': () => {
      const cells = (y, n, extra) => Array.from({ length: n }, (_, i) => box(i === 20 / 4 ? 'orange' : 'green', 190 + i * 50, y, 44, 32, [String(i + 1)], { plain: true, cls: i === 5 ? 'f-run' : 'f-box' })).join('') + extra;
      return { h: 176, body: text(360, 20, 'Shown with limit = 5, so the query asks for 6 rows', 'f-b') + text(176, 59, 'Got 6 rows', 'f-sm', 'end') + cells(38, 6, arrow([[484, 54], [510, 54]]) + text(516, 51, 'more exist: return 5,', 'f-sm', 'start') + text(516, 67, 'nextCursor = item 5', 'f-sm', 'start')) + divider(90) + text(176, 129, 'Got only 3 rows', 'f-sm', 'end') + cells(108, 3, arrow([[336, 124], [510, 124]]) + text(516, 121, 'last page: return 3,', 'f-sm', 'start') + text(516, 137, 'nextCursor = null', 'f-sm', 'start')) + text(360, 168, 'Item 6 is only a signal. It is never sent.', 'f-sm') };
    },

    'unit-vs-e2e': () => {
      const parts = ['HTTP', 'Pipe', 'Controller', 'Service', 'Repository', 'PostgreSQL'];
      const row = (y, state) => parts.map((p, i) => { const x = 128 + i * 97, s = state[i]; return box(s === 'fake' ? 'orange' : s ? 'green' : 'blue', x, y, 88, 44, s === 'fake' ? [p, 'a fake'] : [p], { plain: !s, cls: s === 'fake' ? 'f-wait' : s ? 'f-run' : 'f-ghost' }) + (i && s && state[i - 1] ? arrow([[x - 9, y + 22], [x, y + 22]]) : ''); }).join('');
      return { h: 178, body: h1(16, 38, 'Unit test') + text(16, 55, 'milliseconds', 'f-sm', 'start') + row(20, [0, 0, 0, 1, 'fake', 0]) + h1(16, 110, 'E2E test') + text(16, 127, 'slower, real', 'f-sm', 'start') + row(92, [1, 1, 1, 1, 1, 1]) + text(360, 162, 'Solid boxes really run in the test; faint ones are not involved.', 'f-sm') };
    },

    'docker-stages': () => ({ h: 208, body:
      panel('orange', 16, 12, 270, 180, 'Stage 1: build', 'big, thrown away', ['source code and TypeScript', 'npm ci: all dependencies', 'npm run build, then prune'], 32) + panel('green', 434, 12, 270, 180, 'Stage 2: the image you ship', 'about 200 MB', ['dist/ and package.json', 'production node_modules only', 'USER node, then node dist/main.js'], 32) +
      arrow([[286, 102], [434, 102]]) + mono(360, 92, 'COPY --from=build', 'middle') + text(360, 122, 'no source, no .env,', 'f-sm') + text(360, 138, 'no dev tools', 'f-sm') }),

    'compose-network': () => ({ h: 236, body:
      box('blue', 16, 74, 106, 60, ['Your laptop', 'curl', 'localhost:3000']) + g('purple', rect(204, 12, 500, 212, 'f-ghost', 10)) + text(450, 34, 'Compose network', 'f-h') +
      box('green', 226, 62, 170, 84, ['api container', 'node dist/main.js', 'listens on 3000', 'runs migrations first']) + box('teal', 506, 62, 170, 84, ['db container', 'PostgreSQL 17', 'listens on 5432', 'found by the name "db"']) +
      arrow([[122, 104], [226, 104]]) + text(163, 94, '3000:3000', 'f-xs') + arrow([[396, 104], [506, 104]]) + mono(451, 94, 'db:5432', 'middle') + arrow([[591, 146], [591, 176]]) + box('orange', 506, 176, 170, 36, ['volume db-data (kept)'], { plain: true }) +
      text(226, 176, 'depends_on: api starts only when', 'f-sm', 'start') + text(226, 193, 'the db health check passes', 'f-sm', 'start') }),
  };
};
