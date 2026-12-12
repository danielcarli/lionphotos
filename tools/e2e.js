/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// End-to-end test. CHANGES FILES: always point it to a disposable copy of a folder of photos.
//   LIONPHOTOS_FOLDER=<copy of photos> npx electron tools/e2e.js
// Checks: thumbnails are made once and only again when a file changes, a file moved outside the app keeps
// its thumbnail, "Move to folder" takes the raw/sidecar/edited files along into their subfolders, undo,
// the typed code (wrong code refused) and organize by date.
const path = require('path');
const fs = require('fs');
const os = require('os');

process.env.LIONPHOTOS_E2E = '1';
process.env.LIONPHOTOS_FACES_FORCE = '1';
process.env.LIONPHOTOS_LOOKAT_LIMIT = '0'; // the similar photos do not ask for faces here (each takes seconds on the processor) // recognition runs here on the processor (no graphics card): the scene reader is tried on a few photos
process.env.LIONPHOTOS_USER_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'lionphotos-e2e-'));
const FOLDER = path.resolve(process.env.LIONPHOTOS_FOLDER || '');
if (!process.env.LIONPHOTOS_FOLDER || !fs.existsSync(FOLDER)) { console.error('Set LIONPHOTOS_FOLDER to a disposable folder.'); process.exit(2); }

// "Open with" (Linux): a fake photo editor of our own, the only program found — it writes what it got
const OW = fs.mkdtempSync(path.join(os.tmpdir(), 'lionphotos-e2e-apps-'));
const OW_OUT = path.join(OW, 'opened.txt');
if (process.platform === 'linux') {
  fs.mkdirSync(path.join(OW, 'applications'));
  fs.writeFileSync(path.join(OW, 'fake-editor.sh'), `#!/bin/sh\nprintf '%s\\n' "$@" > "${OW_OUT}"\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(OW, 'applications', 'fake-editor.desktop'), `[Desktop Entry]\nType=Application\nName=Fake Editor\nExec=${path.join(OW, 'fake-editor.sh')} %F\nMimeType=image/jpeg;image/png;image/heic;image/tiff;video/mp4;video/quicktime;\n`);
  process.env.XDG_DATA_HOME = OW;
  process.env.XDG_DATA_DIRS = path.join(OW, 'none');
}

const { app, BrowserWindow, shell } = require('electron');
// new versions (1.39.0): a local "GitHub release" — manifest, checksums and a package — counted, so the test
// also proves the app never goes there by itself; the system installer and the browser are stand-ins
const http = require('http');
const crypto = require('crypto');
const UPD = { latest: '9.9.9', requests: [], opened: [], external: [] };
const updDeb = crypto.randomBytes(300 * 1024);
const updSum = crypto.createHash('sha256').update(updDeb).digest('hex');
const updServer = http.createServer((req, res) => {
  UPD.requests.push(req.url);
  const send = (body) => { res.writeHead(200, { 'Content-Length': body.length }); res.end(body); };
  if (req.url === '/latest/download/manifest.txt') return send(Buffer.from(`name=LionPhotos\nversion=${UPD.latest}\n`));
  if (req.url === '/download/v9.9.9/SHA256SUMS') return send(Buffer.from(`${updSum}  lionphotos_amd64.deb\n`));
  if (req.url === '/download/v9.9.8/SHA256SUMS') return send(Buffer.from(`${'0'.repeat(64)}  lionphotos_amd64.deb\n`));
  if (/^\/download\/v9\.9\.[89]\/lionphotos_amd64\.deb$/.test(req.url)) return send(updDeb);
  res.writeHead(404); res.end();
}).listen(0, '127.0.0.1');
process.env.LIONPHOTOS_ALLOW_INSECURE_FOR_TESTS = '1';
process.env.LIONPHOTOS_UPDATE_METHOD = 'deb';
// the Claude app's configuration: a stand-in file, with another connector already in it
const CLAUDE_CONFIG = path.join(OW, 'Claude', 'claude_desktop_config.json');
fs.mkdirSync(path.dirname(CLAUDE_CONFIG), { recursive: true });
fs.writeFileSync(CLAUDE_CONFIG, JSON.stringify({ mcpServers: { other: { command: 'other' } }, theme: 'dark' }));
process.env.LIONPHOTOS_CLAUDE_CONFIG = CLAUDE_CONFIG;
// "Ask Claude from here": a stand-in for Claude Code (tools/fake-claude-code.js), run the way LionPhotos runs it
process.env.LIONPHOTOS_CLAUDE_CODE = JSON.stringify([process.execPath, path.join(__dirname, 'fake-claude-code.js')]);
const UPD_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'lionphotos-e2e-downloads-'));
shell.openPath = async (p) => { UPD.opened.push(p); return ''; };
shell.openExternal = async (url) => { UPD.external.push(url); };
require('../src/code/electron-main/main.js');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
const failed = []; // the names of the checks that failed: said again at the end (and, on GitHub, as annotations)
const check = (ok, label, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${extra ? '  ' + extra : ''}`);
  if (ok) return;
  failures++;
  failed.push(`${label}${extra ? '  ' + String(extra).slice(0, 600) : ''}`);
  // GitHub Actions: the check named on the run's page (Annotations), with what it saw
  if (process.env.GITHUB_ACTIONS) console.log(`::error title=e2e failed::${`${label} — ${String(extra).slice(0, 600)}`.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`);
};

app.whenReady().then(async () => {
  let win;
  while (!(win = BrowserWindow.getAllWindows().find((w) => w.isVisible()))) await wait(100);
  const js = (code) => win.webContents.executeJavaScript(code);
  while (!(await js('!!window.__lionphotos').catch(() => false))) await wait(100);
  const S = 'window.__lionphotos.services';
  // the side panel shows every section at once here (its tabs are checked on their own, below)
  await js(`localStorage.setItem('lionphotos.panel.tab', 'all'), true`);
  // an item of the menus open, also inside their submenus (1.82.0: one menu, its file actions under "File")
  await js(`window.__ctxFind = async (text, exact = false) => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const name = (b) => b.querySelector('.ctx-label')?.firstChild?.textContent || '';
    const match = (b) => (exact ? name(b) === text : b.textContent.includes(text));
    for (const m of document.querySelectorAll('.ctx-menu')) { const f = [...m.querySelectorAll(':scope > .ctx-item')].find(match); if (f) return f; }
    const visit = async (level) => {
      const m = [...document.querySelectorAll('.ctx-menu')][level];
      if (!m) return null;
      for (const b of [...m.querySelectorAll(':scope > .ctx-item.has-sub')]) {
        b.dispatchEvent(new MouseEvent('mouseenter')); await wait(120);
        const sub = [...document.querySelectorAll('.ctx-menu')][level + 1];
        const f = sub && [...sub.querySelectorAll(':scope > .ctx-item')].find(match);
        if (f) return f;
        if (level < 1) { const d = await visit(level + 1); if (d) return d; }
      }
      return null;
    };
    return visit(0);
  }, true`);
  const idle = async () => {
    for (let i = 0; i < 600; i++) {
      if (await js(`${S}.library.state === 'idle' && ${S}.thumbs.status.thumbPending === 0`)) return;
      await wait(150);
    }
  };
  const id = (name) => js(`${S}.library.items.find((x) => x.name === ${JSON.stringify(name)})?.id ?? null`);
  const op = async (kind, payload, code) => {
    const view = await js(`${S}.host.ops.prepare(${JSON.stringify(kind)}, ${JSON.stringify(payload)})`);
    const res = await js(`${S}.host.ops.commit(${JSON.stringify(view.id)}, ${JSON.stringify(code ?? view.code)})`);
    return { view, res };
  };

  try {
    // 1) first open: every thumbnail is made
    await js(`${S}.library.open(${JSON.stringify(FOLDER)}).then(() => true)`);
    await wait(300);
    await idle();
    const first = await js(`${S}.thumbs.status`);
    const total = await js(`${S}.library.items.length`);
    check(first.thumbTotal === total, 'first open makes every thumbnail', `${first.thumbTotal}/${total}`);

    // 2) refresh without changes: nothing is made again
    await js(`${S}.library.scan().then(() => true)`);
    await wait(400);
    check((await js(`${S}.thumbs.status`)).thumbTotal === 0, 'refresh without changes makes no thumbnail');
    // where each collection's folder is (this computer, an external disk, a cloud drive, the network): an icon in
    // front of it in the folder's menu and in the sidebar
    {
      const roots = await js(`${S}.host.library.roots()`);
      const here = roots.find((r) => r.path === FOLDER);
      for (let i = 0; i < 30 && !(await js(`!!document.querySelector('.side-collection-source svg')`)); i++) await wait(100);
      const menu = await js(`(async () => { document.querySelector('.side-collection').click(); await new Promise((r) => setTimeout(r, 300));
        const first = document.querySelector('.ctx-menu .ctx-item'); const svg = first?.querySelector('.ctx-icon svg')?.innerHTML || '';
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); window.dispatchEvent(new MouseEvent('mousedown'));
        return { svg: svg.length, title: first?.title || '' }; })()`);
      check(here?.source?.kind === 'local' && menu.svg > 0 && menu.title && (await js(`!!document.querySelector('.side-collection-source svg')`)),
        'where the folder is: on this computer (an icon in the sidebar and in the folder menu, the words in its tooltip)', JSON.stringify({ source: here?.source, menu }));
    }
    // the × of a folder opened before: off the list (its catalog kept; opened again, back on it), with an undo
    {
      const { LibraryDatabase } = require('../src/platform/library/node/libraryDatabase');
      const tmpDb = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lionphotos-db-')), 'library.sqlite');
      const db = new LibraryDatabase(tmpDb);
      db.beginScan('/somewhere/Fotos'); db.hideRoot('/somewhere/Fotos', true);
      const hiddenNow = db.roots().find((r) => r.path === '/somewhere/Fotos')?.hidden;
      db.beginScan('/somewhere/Fotos');
      const back = db.roots().find((r) => r.path === '/somewhere/Fotos')?.hidden;
      db.close?.();
      // another collection opened before (an empty folder), then this one again (without reading it again)
      const other = fs.mkdtempSync(path.join(os.tmpdir(), 'Outra coleção '));
      await js(`${S}.library.open(${JSON.stringify(other)}).then(() => true)`);
      await js(`${S}.library.open(${JSON.stringify(FOLDER)}, { scan: false }).then(() => true)`);
      await js(`${S}.library.scan().then(() => true)`);
      await idle();
      const fr = await js(`(async () => { try { const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const items = () => [...document.querySelectorAll('.ctx-menu .ctx-item')].map((b) => b.textContent);
        document.querySelector('.side-collection').click(); await wait(300);
        const res = { before: items().some((x) => x.includes(${JSON.stringify(other)})) };
        const row = [...document.querySelectorAll('.ctx-menu .ctx-item')].find((b) => b.textContent.includes(${JSON.stringify(other)}));
        row.querySelector('.ctx-remove').click(); await wait(300);
        res.menuOpen = !!document.querySelector('.ctx-menu'); res.gone = !items().some((x) => x.includes(${JSON.stringify(other)}));
        res.toast = [...document.querySelectorAll('.toast, .notification, [role=status], [role=alert]')].map((e) => e.textContent).find((x) => x.includes('off the list')) || '';
        document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(200);
        res.hidden = (await ${S}.host.library.roots()).find((r) => r.path === ${JSON.stringify(other)})?.hidden;
        document.querySelector('.side-collection').click(); await wait(300);
        res.still = items().some((x) => x.includes(${JSON.stringify(other)}));
        document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(200);
        return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
      const wasHidden = fr.hidden === 1;
      check(hiddenNow === 1 && back === 0 && fr.before && fr.menuOpen && fr.gone && /off the list/.test(fr.toast) && !fr.still && wasHidden,
        'a folder opened before comes off the list with its ×, the menu staying open (its catalog is kept, and it comes back when opened again)', JSON.stringify({ hiddenNow, back, ...fr }));
    }
    // Repeated files: choosing the copy on the right moves the mark, not the copies; each copy says where it is
    // saved and can be opened, shown in its folder, its path copied; the group compares its copies side by side
    {
      const dup = await js(`(async () => { try { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.layout.openView('duplicates'); await wait(200);
        await s.duplicates.find(); for (let i = 0; i < 100 && s.duplicates.status !== 'done'; i++) await wait(100);
        await wait(300);
        const group = document.querySelector('.dup-group'); if (!group) return { none: true };
        const names = () => [...group.querySelectorAll('.dup-copy:not(.dup-rest) .dup-name')].map((e) => e.textContent);
        const kept = () => [...group.querySelectorAll('.dup-copy:not(.dup-rest)')].findIndex((e) => e.classList.contains('keep'));
        const res = { before: names(), keptBefore: kept() };
        const other = res.keptBefore === 0 ? 1 : 0;
        group.querySelectorAll('.dup-copy:not(.dup-rest) .dup-pick')[other].click(); await wait(300);
        const g2 = document.querySelector('.dup-group');
        res.after = [...g2.querySelectorAll('.dup-copy:not(.dup-rest) .dup-name')].map((e) => e.textContent);
        res.keptAfter = [...g2.querySelectorAll('.dup-copy:not(.dup-rest)')].findIndex((e) => e.classList.contains('keep'));
        res.other = other;
        res.tools = g2.querySelector('.dup-copy .dup-tools').querySelectorAll('button').length;
        res.path = g2.querySelector('.dup-copy .dup-path').textContent.replace(/\u200e/g, '');
        // open in LionPhotos: the viewer, on that copy
        g2.querySelector('.dup-copy .dup-tools button').click(); await wait(500);
        res.viewer = !!document.querySelector('.viewer') && s.viewer.current?.id === s.duplicates.groups[0]?.ids?.[0];
        s.viewer.close(); await wait(300);
        // compare side by side
        const cmpBtn = [...g2.querySelectorAll('.dup-group-head button')].find((b) => b.querySelector('svg') && !b.classList.contains('btn-danger-outline'));
        cmpBtn.click(); await wait(500);
        res.compare = !!document.querySelector('.cmp');
        document.querySelector('.cmp') && document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(300);
        res.compareClosed = !document.querySelector('.cmp');
        // where the copies are (1.83.0): the folders that repeat each other, in full; "Keep here" for all their files
        const sets = s.duplicates.folderSets();
        res.sets = { n: sets.length, shown: document.querySelectorAll('.dup-sets .dup-set').length };
        if (sets.length) {
          const set = sets[0];
          const idx = set.folders.findIndex((f) => set.groups.some((g) => s.duplicates.keptFolder(g) !== f));
          document.querySelectorAll('.dup-sets .dup-set')[0].querySelectorAll('.dup-set-keep')[idx].click(); await wait(400);
          res.sets.allKept = set.groups.every((g) => s.duplicates.keptFolder(g) === set.folders[idx]);
          res.sets.marked = document.querySelectorAll('.dup-sets .dup-set')[0].querySelectorAll('.dup-set-folder')[idx].classList.contains('is-kept');
          res.sets.path = document.querySelectorAll('.dup-sets .dup-set-path')[0].textContent;
        }
        // selection (1.83.1): nothing selected, the bar's send is off; one selected, it sends only its extra copies
        {
          const bar = () => document.querySelector('.view-duplicates .dup-bar');
          const t0 = { off: bar()?.querySelector('.dup-send-checked')?.disabled };
          document.querySelector('.view-duplicates .dup-group .dup-check input').click(); await wait(200);
          const one = s.duplicates.groups.filter((g) => document.querySelector('.view-duplicates .dup-group[data-hash="' + g.hash + '"]')?.classList.contains('is-checked'));
          t0.one = { n: one.length, label: bar().querySelector('.dup-send-checked').textContent, extra: s.duplicates.extraIds(one).length, count: bar().querySelector('.dup-bar-count').textContent };
          bar().querySelector('.dup-all').click(); await wait(200);
          t0.all = document.querySelectorAll('.view-duplicates .dup-group.is-checked').length === document.querySelectorAll('.view-duplicates .dup-group').length;
          bar().querySelector('.dup-none').click(); await wait(200);
          t0.none = !document.querySelector('.view-duplicates .dup-group.is-checked') && bar().querySelector('.dup-send-checked').disabled;
          const setBox = document.querySelector('.view-duplicates .dup-set .dup-check input');
          if (setBox) { setBox.click(); await wait(200); t0.set = document.querySelectorAll('.view-duplicates .dup-group.is-checked').length > 0; bar().querySelector('.dup-none').click(); await wait(150); }
          res.ticks = t0;
        }
        // "Show more": the next groups added below, nothing above drawn again
        const dv = window.__lionphotos.views.duplicates || Object.values(window.__lionphotos.views).find((x) => x.element?.classList.contains('view-duplicates'));
        if (s.duplicates.groups.length > 1) {
          dv.shown = 1; dv.render(); await wait(200);
          const intro = dv.element.querySelector('.dup-intro');
          dv.element.querySelector('.dup-more').click(); await wait(300);
          res.more = { groups: dv.element.querySelectorAll('.dup-group').length, total: s.duplicates.groups.length, same: dv.element.querySelector('.dup-intro') === intro };
          dv.shown = 60; dv.render(); await wait(200);
        }
        // sent to the Limbo, never to the Recycle Bin: the button at the end of the page, the Limbo's own question
        // (no typed code), the extra copies marked for the Limbo and still on the disk, their group gone
        {
          const g = s.duplicates.groups[0];
          dv.element.querySelector('.dup-group[data-hash="' + g.hash + '"] .dup-check input').click(); await wait(200);
          const foot = () => dv.element.querySelector('.dup-foot .dup-send-checked');
          const lim = { foot: foot()?.textContent, bar: dv.element.querySelector('.dup-bar .dup-send-checked')?.textContent, extra: s.duplicates.extraIds([g]) };
          lim.paths = lim.extra.map((id) => s.library.byId.get(id)?.path);
          foot().click();
          let ov; for (let i = 0; i < 30 && !(ov = document.querySelector('.cm-overlay')); i++) await wait(100);
          lim.dialog = { title: ov?.querySelector('h2')?.textContent, code: !!ov?.querySelector('.cm-code') };
          ov?.querySelector('.cm-actions .btn-primary').click(); await wait(600);
          lim.marked = lim.extra.every((id) => s.library.byId.get(id)?.mark === 3);
          lim.gone = !s.duplicates.groups.some((x) => x.hash === g.hash) && !dv.element.querySelector('.dup-group[data-hash="' + g.hash + '"]');
          lim.footAfter = foot()?.disabled;
          await s.library.setMark(lim.extra, 'none'); // back from the Limbo for the checks after this one
          res.limbo = lim;
        }
        s.layout.openView('photos');
        return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
      check(!dup.error && !dup.none && JSON.stringify(dup.before) === JSON.stringify(dup.after) && dup.keptAfter === dup.other && dup.tools === 4
        && dup.path.startsWith(path.basename(FOLDER)) && dup.viewer && dup.compare,
        'repeated files: choosing another copy moves the mark, not the copies; each copy shows its folder and opens, shows in its folder or copies its path; the group compares side by side', JSON.stringify(dup));
      check(dup.ticks && dup.ticks.off === true && dup.ticks.one.n === 1 && new RegExp('Send ' + dup.ticks.one.extra + ' cop[a-z]+ of the selected to the Limbo').test(dup.ticks.one.label) && /^1 of [0-9]+ repeated/.test(dup.ticks.one.count) && dup.ticks.all && dup.ticks.none && dup.ticks.set !== false,
        'repeated files: tick boxes, Select all and Deselect all; the send acts only on the selected files (off with none)', JSON.stringify(dup.ticks));
      const lim = dup.limbo || {};
      check(lim.foot && lim.foot === lim.bar && /Limbo/.test(lim.dialog?.title || '') && lim.dialog.code === false && lim.marked && lim.gone && lim.footAfter === true
        && lim.paths.length > 0 && lim.paths.every((p) => fs.existsSync(p)),
        'repeated files: the extra copies of the selected go to the Limbo (button at the end too, the Limbo\'s question, no typed code), not to the Recycle Bin; their group leaves the list', JSON.stringify(lim));
      check(dup.sets && (dup.sets.n === 0 || (dup.sets.shown > 0 && dup.sets.allKept && dup.sets.marked && dup.sets.path.startsWith(path.basename(FOLDER)))) && (!dup.more || (dup.more.groups === Math.min(dup.more.total, 61) && dup.more.same)),
        'repeated files: the folders that repeat each other are shown in full, and "Keep here" keeps that folder\'s copy in all their files; "Show more" adds the next groups without drawing the page again', JSON.stringify({ sets: dup.sets, more: dup.more }));
    }

    // 3) a changed file gets a new thumbnail, and only it
    const victim = (await js(`${S}.library.items.find((x) => x.ext === 'png')?.path`));
    const before = await js(`${S}.library.items.find((x) => x.path === ${JSON.stringify(victim)}).mtime`);
    fs.appendFileSync(victim, Buffer.alloc(16));
    const later = new Date(Date.now() + 5000);
    fs.utimesSync(victim, later, later);
    await js(`${S}.library.scan().then(() => true)`);
    await wait(300);
    await idle();
    const s3 = await js(`${S}.thumbs.status`);
    const after = await js(`${S}.library.items.find((x) => x.path === ${JSON.stringify(victim)})`);
    check(s3.thumbTotal === 1 && after.thumb === 1 && after.mtime !== before, 'a changed file (and only it) gets a new thumbnail', `made ${s3.thumbTotal}`);

    // 3b) only the chosen folder: a link to photos outside it is not followed; refreshing a subfolder reads only it
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'lionphotos-outside-'));
    fs.copyFileSync(victim, path.join(outside, 'outside.png'));
    fs.symlinkSync(outside, path.join(FOLDER, 'link-to-outside'), 'dir');
    await js(`${S}.library.scan().then(() => true)`);
    check(!(await js(`${S}.library.items.some((x) => x.name === 'outside.png' || !x.path.startsWith(${JSON.stringify(FOLDER)}))`)), 'nothing outside the chosen folder is read (links are not followed)');
    fs.unlinkSync(path.join(FOLDER, 'link-to-outside'));
    const sub = await js(`(() => { const s = ${S}; const a = s.library.items.find((x) => x.folder.startsWith('Viagens') && x.ext === 'jpg'); const b = s.library.items.find((x) => x.folder.startsWith('Família') && x.ext === 'jpg'); return { a: a.path, b: b.path, aFolder: a.folder }; })()`);
    for (const f of [sub.a, sub.b]) { const tm = new Date(Date.now() + 9000); fs.utimesSync(f, tm, tm); }
    const part = await js(`${S}.host.library.scan({ folder: ${JSON.stringify(sub.aFolder)} })`);
    const stillListed = part.delta ? part.delta.removed.length === 0 : part.items.length === (await js(`${S}.library.items.length`));
    check(part.summary.changed === 1 && part.summary.removed === 0 && stillListed && part.summary.dirs === 1, 'refreshing one folder reads only it (the rest stays listed)', `changed ${part.summary.changed}, folders read ${part.summary.dirs}`);
    await js(`${S}.library.scan().then(() => true)`);
    await idle();
    check((await js(`${S}.host.library.inspect('/')`)).broad === true && (await js(`${S}.host.library.inspect(${JSON.stringify(FOLDER)})`)).broad === false, 'a whole disk is recognized (and asked about before opening)');

    // 4) a file renamed outside the app keeps its thumbnail
    const jpg = await js(`${S}.library.items.find((x) => x.name.startsWith('IMG_10') && x.ext === 'jpg' && !x.name.includes('-'))`);
    const renamed = path.join(path.dirname(jpg.path), 'renamed_' + jpg.name);
    fs.renameSync(jpg.path, renamed);
    const res4 = await js(`${S}.host.library.scan({})`);
    check(res4.summary.reused === 1 && (res4.delta?.rows || res4.items || []).find((x) => x.path === renamed)?.thumb === 1, 'a file renamed outside keeps its thumbnail', `reused ${res4.summary.reused}`);
    fs.renameSync(renamed, jpg.path);
    // that scan went around the window's library service: read the collection again from the catalog
    await js(`${S}.library.open(${JSON.stringify(FOLDER)}, { scan: false }).then(() => true)`);
    await js(`${S}.library.scan().then(() => true)`);
    await idle();

    // 5) move to a folder with subfolders, taking the raw, its .xmp and the edited JPEG along
    const raw = await js(`${S}.library.items.find((x) => x.ext === 'cr2')`);
    const stem = raw.name.replace(/\.cr2$/i, '');
    const jpgId = await id(`${stem}.JPG`);
    const wrong = await op('move', { ids: [jpgId], newFolder: 'Seleção', subfolders: { raw: 'RAW', original: 'JPG', edited: 'Editadas', video: 'Vídeos' }, related: true }, 'AAAAAA');
    check(!wrong.res.ok && /code/i.test(wrong.res.error || ''), 'a wrong code is refused', wrong.res.error);
    const mv = await op('move', { ids: [jpgId], newFolder: 'Seleção', subfolders: { raw: 'RAW', original: 'JPG', edited: 'Editadas', video: 'Vídeos' }, related: true });
    const dest = path.join(FOLDER, 'Seleção');
    const has = (p) => fs.existsSync(path.join(dest, p));
    check(mv.res.ok && mv.view.count === 4, 'move plans the shot: raw, sidecar, original and edited', `count ${mv.view.count}`);
    check(has(`RAW/${stem}.CR2`) && has(`RAW/${stem}.xmp`) && has(`JPG/${stem}.JPG`) && has(`Editadas/${stem}-Edit.jpg`), 'files land in RAW / JPG / Editadas');

    // 6) undo puts them back
    const ud = await op('undo', { opId: mv.res.opId });
    check(ud.res.ok && ud.res.restored === 4 && fs.existsSync(raw.path) && !fs.existsSync(path.join(dest, 'RAW')), 'undo puts every file back and removes the empty folders');

    // 7) organize by date
    await js(`${S}.library.scan().then(() => true)`);
    const fam = await js(`${S}.library.items.filter((x) => x.folder.startsWith('Família') && x.kind === 1 && x.taken).slice(0, 3).map((x) => ({ id: x.id, taken: x.taken, name: x.name }))`);
    const org = await op('organize', { ids: fam.map((f) => f.id), pattern: 'yearMonth' });
    const d = new Date(fam[0].taken);
    const expect = path.join(FOLDER, `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, fam[0].name);
    check(org.res.ok && fs.existsSync(expect), 'organize by date moves into YYYY-MM', path.relative(FOLDER, expect));
    await op('undo', { opId: org.res.opId });

    // 7b) organize by day with Raw/ and Img/: the raw file and its .xmp in Raw/, the JPEGs in Img/
    await js(`${S}.library.scan().then(() => true)`);
    // a JPEG that has its raw file (and .xmp) next to it
    const shot = await js(`(() => { const L = ${S}.library.items; const r = L.find((x) => x.ext === 'jpg' && x.taken && L.some((y) => y.ext === 'cr2' && y.folder === x.folder && y.name.replace(/\\.[^.]+$/, '') === x.name.replace(/\\.[^.]+$/, ''))); return r ? { id: r.id, taken: r.taken, stem: r.name.replace(/\\.[^.]+$/, ''), name: r.name, folder: r.folder } : null; })()`);
    check(!!shot, 'a photo with its raw file in the test folder');
    if (shot) {
      const od = await op('organize', { ids: [shot.id], pattern: 'yearSlashDay', split: true });
      const dd = new Date(shot.taken), pd = (n) => String(n).padStart(2, '0');
      const dayDir = path.join(FOLDER, String(dd.getFullYear()), `${dd.getFullYear()}-${pd(dd.getMonth() + 1)}-${pd(dd.getDate())}`);
      const inDay = (p) => fs.existsSync(path.join(dayDir, p));
      check(od.res.ok && inDay(`Raw/${shot.stem}.CR2`) && inDay(`Raw/${shot.stem}.xmp`) && inDay(`Img/${shot.name}`), 'organize by day with Raw/ and Img/ (the shot goes along)', path.relative(FOLDER, dayDir));
      await op('undo', { opId: od.res.opId });
      // by day and theme: "YYYY-MM-DD-theme"; without a theme: refused
      const noTheme = await js(`${S}.host.ops.prepare('organize', { ids: [${shot.id}], pattern: 'dayTheme', theme: '  ' }).then(() => 'accepted', () => 'refused')`);
      const ot = await op('organize', { ids: [shot.id], pattern: 'dayTheme', theme: 'Formatura' });
      const themeDir = path.join(FOLDER, `${dd.getFullYear()}-${pd(dd.getMonth() + 1)}-${pd(dd.getDate())}-Formatura`);
      check(noTheme === 'refused' && ot.res.ok && fs.existsSync(path.join(themeDir, shot.name)), 'organize by day and theme (a theme is required)', path.relative(FOLDER, themeDir));
      await op('undo', { opId: ot.res.opId });
      // renamed on the disk (1.23.0): {data}-{álbum}-{fotógrafo}-{nº}; the raw, its .xmp and the JPEG of the shot get
      // the same name (the raw chosen too: one number for the shot); in place ("keep the folders"); undo brings the names back
      await js(`${S}.library.describe([${shot.id}], { author: 'Carla Mendes' }, { history: false }).then(() => true)`);
      const rawId = await js(`(() => { const L = ${S}.library.items; return L.find((y) => y.ext === 'cr2' && y.folder === ${JSON.stringify(shot.folder)} && y.name.replace(/\\.[^.]+$/, '') === ${JSON.stringify(shot.stem)})?.id || 0; })()`);
      const ymd = `${dd.getFullYear()}-${pd(dd.getMonth() + 1)}-${pd(dd.getDate())}`;
      const or = await op('organize', { ids: [shot.id, rawId], pattern: 'dayTheme', theme: 'Formatura', split: true, rename: { pattern: '{data}-{álbum}-{fotógrafo}-{nº}' } });
      const newStem = `${ymd}-Formatura-Carla-Mendes-001`;
      const rdir = path.join(FOLDER, `${ymd}-Formatura`);
      const rin = (p) => fs.existsSync(path.join(rdir, p));
      check(or.res.ok && rin(`Raw/${newStem}.CR2`) && rin(`Raw/${newStem}.xmp`) && rin(`Img/${newStem}${path.extname(shot.name)}`) && !fs.existsSync(path.join(FOLDER, shot.folder, shot.name))
        && or.view.items.some((it) => it.detail.includes(newStem)),
        'organize and rename on the disk: date-album-photographer-number, the raw, .xmp and JPEG of the shot with the same name', JSON.stringify({ items: or.view.items.map((i) => i.detail), files: fs.existsSync(rdir) ? fs.readdirSync(rdir, { recursive: true }) : [] }));
      const ur = await op('undo', { opId: or.res.opId });
      check(ur.res.ok && fs.existsSync(path.join(FOLDER, shot.folder, shot.name)) && fs.existsSync(path.join(FOLDER, shot.folder, `${shot.stem}.CR2`)), 'undo brings back the old names and folders');
      await js(`${S}.library.scan().then(() => true)`);
      const same = await op('organize', { ids: [shot.id], pattern: 'same', rename: { pattern: '{nome}-{fotógrafo}', ascii: true } });
      const sameName = `${shot.stem}-Carla-Mendes${path.extname(shot.name)}`;
      const sameRefused = await js(`${S}.host.ops.prepare('organize', { ids: [${shot.id}], pattern: 'same' }).then(() => 'accepted', () => 'refused')`);
      check(same.res.ok && fs.existsSync(path.join(FOLDER, shot.folder, sameName)) && fs.existsSync(path.join(FOLDER, shot.folder, `${shot.stem}-Carla-Mendes.CR2`)) && sameRefused === 'refused',
        'rename in place (keep the folders): the files stay where they are with their new names; without renaming nothing to do', JSON.stringify({ msg: same.view.message, sameRefused }));
      await op('undo', { opId: same.res.opId });
      await js(`${S}.library.describe([${shot.id}], { author: '' }, { history: false }).then(() => true)`);
    }
    // the raw in Raw/ and its JPEG in jpg/ are one shot: renamed, they keep one name; the .xmp goes with its photo
    {
      const srcJpg = await js(`${S}.library.items.find((x) => x.ext === 'jpg' && x.taken && x.name.startsWith('IMG_'))`);
      const pr = path.join(FOLDER, 'Prática'), prRaw = path.join(pr, 'Raw'), prJpg = path.join(pr, 'jpg');
      fs.mkdirSync(prRaw, { recursive: true }); fs.mkdirSync(prJpg, { recursive: true });
      fs.copyFileSync(srcJpg.path, path.join(prRaw, 'DANC1.JPG')); fs.writeFileSync(path.join(prRaw, 'DANC1.xmp'), '<x:xmpmeta/>');
      fs.copyFileSync(srcJpg.path, path.join(prJpg, 'DANC1.jpeg'));
      await js(`${S}.library.scan().then(() => true)`);
      const pids = await js(`${S}.library.items.filter((x) => x.folder.startsWith('Prática')).map((x) => x.id)`);
      const on = await op('organize', { ids: pids, pattern: 'yearSlashMonth', rename: { pattern: '{data}-{nº}' } });
      const moved = on.res.ok ? on.view.items.map((i) => i.detail.replace(/^→ /, '')) : [];
      const stems = new Set(moved.map((p) => path.basename(p).replace(/\.[^.]+$/, '')));
      check(on.res.ok && on.view.count === 3 && stems.size === 1 && moved.some((p) => p.endsWith('.xmp')) && !fs.existsSync(path.join(prRaw, 'DANC1.xmp')),
        'renamed: the JPEG in Raw/, the one in jpg/ and the .xmp of the same shot get one name', JSON.stringify(on.view.items.map((i) => i.detail)));
      // a sidecar left behind (as the organize of 1.23 did): found by the history, brought back with the new name
      const newXmp = moved.find((p) => p.endsWith('.xmp'));
      fs.mkdirSync(prRaw, { recursive: true });
      if (newXmp) fs.renameSync(path.join(FOLDER, newXmp), path.join(prRaw, 'DANC1.xmp'));
      const rg = await op('regroup', {});
      check(rg.res.ok && rg.view.count === 1 && fs.existsSync(path.join(FOLDER, newXmp || 'none')) && !fs.existsSync(path.join(prRaw, 'DANC1.xmp')),
        'related files left behind: the .xmp found by the history, next to its photo with its new name', JSON.stringify({ items: rg.view.items, note: rg.view.note }));
      const none = await js(`${S}.host.ops.prepare('regroup', {}).then(() => 'found', (e) => String(e.message || e))`);
      check(/No related file is alone/.test(none), 'nothing left behind: said so', none);
      await op('undo', { opId: rg.res.opId });
      await op('undo', { opId: on.res.opId });
      check(fs.existsSync(path.join(prRaw, 'DANC1.JPG')) && fs.existsSync(path.join(prJpg, 'DANC1.jpeg')) && fs.existsSync(path.join(prRaw, 'DANC1.xmp')), 'both undone: the shot back in Raw/ and jpg/ with its .xmp');
      fs.rmSync(pr, { recursive: true, force: true });
      await js(`${S}.library.scan().then(() => true)`);
    }
    // by album: "YYYY/YYYY-MM-DD-album", dated by its first photo; the album keeps its photos
    await js(`${S}.library.scan().then(() => true)`);
    const oa = await js(`(async () => {
      const L = ${S}.labels, lib = ${S}.library, ops = ${S}.operations;
      const id = await L.save({ type: 'album', name: 'Viagem: Chile' });
      const its = lib.items.filter((x) => x.kind === 1 && x.taken && x.ext === 'jpg').slice(0, 3);
      await L.link({ ids: its.map((x) => x.id), add: [id] });
      const first = Math.min(...its.map((x) => x.taken));
      const view = await ${S}.host.ops.prepare('organize', { albums: [{ id, name: 'Viagem: Chile', ids: its.map((x) => x.id) }], split: true });
      const res = await ${S}.host.ops.commit(view.id, view.code);
      for (const a of res.albumDirs || []) await L.link({ folders: [a.rel], add: [a.id] });
      await lib.scan();
      const inAlbum = (L.albumItems().get(id) || []).length;
      return { ok: res.ok, first, opId: res.opId, id, inAlbum, n: its.length, dirs: res.albumDirs };
    })()`);
    {
      const fd = new Date(oa.first), pd = (n) => String(n).padStart(2, '0');
      const adir = path.join(FOLDER, String(fd.getFullYear()), `${fd.getFullYear()}-${pd(fd.getMonth() + 1)}-${pd(fd.getDate())}-Viagem- Chile`);
      const imgs = fs.existsSync(path.join(adir, 'Img')) ? fs.readdirSync(path.join(adir, 'Img')).length : 0;
      check(oa.ok && imgs >= oa.n && oa.inAlbum >= oa.n, 'organize by album: year/year-month-day-album, Img/, the album keeps its photos', JSON.stringify({ dir: path.relative(FOLDER, adir), imgs, inAlbum: oa.inAlbum }));
      await op('undo', { opId: oa.opId });
      await js(`${S}.labels.remove(${oa.id})`);
    }
    // reorganizing keeps every label: an album, a place, a project and a category given to the photos' folder,
    // and a person given to one photo, all still there after the photos move to dated folders (and after undo)
    await js(`${S}.library.scan().then(() => true)`);
    const ok = await js(`(async () => {
      const L = ${S}.labels, lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const per = new Map(); for (const x of lib.allItems) if (x.kind === 1 && x.taken) per.set(x.folder, (per.get(x.folder) || 0) + 1);
      const folder = [...per].filter(([f]) => f).sort((a, b) => b[1] - a[1])[0][0];
      const its = lib.allItems.filter((x) => x.folder === folder && x.kind === 1 && x.taken).slice(0, 3);
      const album = await L.save({ type: 'album', name: 'Pela pasta' });
      const place = await L.save({ type: 'place', name: 'Santa Maria' });
      const project = await L.save({ type: 'project', name: 'Ensaio' });
      const person = await L.save({ type: 'person', name: 'Ana' });
      await L.link({ folders: [folder], add: [album, place], set: [{ type: 'project', labelId: project }, { type: 'sphere', labelId: L.sphere('professional').id }] });
      await L.link({ ids: [its[0].id], add: [person] });
      // one photo left out of the album: it stays out
      await L.link({ ids: [its[2].id], exclude: [album] });
      await wait(200);
      const has = (x, id) => L.of(lib.byId.get(x.id)).ids.has(id);
      const state = () => its.map((x) => ({ album: has(x, album), place: has(x, place), project: L.of(lib.byId.get(x.id)).project === project, sphere: L.sphereOf(lib.byId.get(x.id)), person: has(x, person) }));
      const before = state();
      const view = await ${S}.host.ops.prepare('organize', { ids: its.map((x) => x.id), pattern: 'yearMonth' });
      const res = await ${S}.host.ops.commit(view.id, view.code);
      await lib.scan(); await L.refresh(); await wait(200);
      const moved = its.every((x) => lib.byId.get(x.id)?.folder !== folder);
      const after = state();
      const undo = await ${S}.host.ops.prepare('undo', { opId: res.opId }).then((v) => ${S}.host.ops.commit(v.id, v.code));
      await lib.scan(); await L.refresh(); await wait(200);
      const back = state();
      for (const id of [album, place, project, person]) await L.remove(id);
      await L.link({ folders: [folder], set: [{ type: 'sphere', labelId: null }] });
      return { folder, moved, before, after, back, undone: undo.ok };
    })()`);
    check(ok.moved && JSON.stringify(ok.after) === JSON.stringify(ok.before) && JSON.stringify(ok.back) === JSON.stringify(ok.before) && ok.before[2].album === false && ok.before[0].person && ok.before[1].sphere === 'professional',
      'reorganizing keeps the albums, places, projects, category and people given to the folder or the photo (and one left out of the album stays out)', JSON.stringify({ moved: ok.moved, before: ok.before, after: ok.after }));

    // 8) labels: a folder's project covers what is inside; a file's own project wins; people add up
    await js(`${S}.library.scan().then(() => true)`);
    const lab = await js(`(async () => {
      const L = ${S}.labels, lib = ${S}.library, sep = lib.sep;
      const p1 = await L.save({ type: 'project', name: 'Project 1' });
      const p2 = await L.save({ type: 'project', name: 'Project 2' });
      // clients are gone (1.0.0): none can be created
      const noClient = await L.save({ type: 'client', name: 'Client A' }).then(() => false, () => true);
      const ana = await L.save({ type: 'person', name: 'Ana' });
      const bia = await L.save({ type: 'person', name: 'Bia' });
      await L.link({ folders: ['Viagens'], set: [{ type: 'project', labelId: p1 }], add: [ana] });
      const inside = lib.items.filter((x) => x.folder.startsWith('Viagens' + sep));
      const one = inside[0];
      await L.link({ ids: [one.id], set: [{ type: 'project', labelId: p2 }], add: [bia] });
      const a = L.of(one), b = L.of(inside[1]);
      const side = document.querySelector('aside.sidebar'), sideBefore = !side.hidden;
      lib.setFilter({ labelId: p1, folder: '', recursive: true });
      const shown = lib.view().length, sideInLabel = !side.hidden && side.dataset.mode === 'project';
      const rowP1 = [...side.querySelectorAll('.tree-row.selected .tree-label')].map((e) => e.textContent).join('|');
      lib.setFilter({ labelId: 0 });
      const noTree = sideBefore && sideInLabel && rowP1 === 'Project 1' && !side.hidden && side.dataset.mode === 'folders';
      return { noTree, inherited: b.project === p1 && b.ids.has(ana), noClient, override: a.project === p2 && a.ids.has(ana) && a.ids.has(bia), shown, expected: inside.length - 1 };
    })()`);
    check(lab.inherited, 'a folder’s project and people cover the items inside');
    check(lab.noClient, 'no client label can be created any more');
    check(lab.override, 'a file’s own project wins over its folder’s; people add up');
    check(lab.shown === lab.expected, 'filter by project shows its items', `${lab.shown}/${lab.expected}`);
    check(lab.noTree, 'the projects (by year, the open one marked) instead of the folders while a project is open; the folders after');
    // a folder's actions are in its menu (right click), not as icons over the row
    const fm = await js(`(async () => { const row = [...document.querySelectorAll('aside.sidebar .tree-row')][1] || document.querySelector('aside.sidebar .tree-row');
      const icons = document.querySelectorAll('aside.sidebar .tree-row .tree-action').length;
      row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 60, clientY: 200 })); await new Promise((r) => setTimeout(r, 200));
      const items = document.querySelectorAll('.ctx-menu .ctx-item').length;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); document.querySelector('.ctx-menu')?.remove();
      return { icons, items }; })()`);
    check(fm.icons === 0 && fm.items >= 3, 'a folder’s actions are in its right-click menu, with no icons over the row', JSON.stringify(fm));
    // albums from the folders: one per first-level folder, tied to the whole folder; a second time, they are there already
    const fa = await js(`(async () => {
      const L = ${S}.labels, lib = ${S}.library, lay = ${S}.layout, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lay.openView('album'); await wait(200);
      const btn = [...document.querySelectorAll('.view-albums .lbl-create button')].find((b) => b.textContent.includes('From folders'));
      btn.click(); await wait(200);
      const top = [...lib.tree.root.children.values()].map((n) => ({ name: n.name, rel: n.rel, count: n.count }));
      const rows = document.querySelectorAll('.falb-row').length;
      const checked = [...document.querySelectorAll('.falb-row input:checked')].length;
      const label = document.querySelector('.falb-dialog footer .btn-primary').textContent;
      document.querySelector('.falb-dialog footer .btn-primary').click(); await wait(800);
      const made = top.map((f) => { const a = L.ofType('album').find((x) => x.name === f.name); return { name: f.name, ok: !!a && (L.albumItems().get(a.id) || []).length === f.count, id: a?.id }; });
      btn.click(); await wait(200);
      const again = [...document.querySelectorAll('.falb-row.is-blocked')].length;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await wait(100);
      for (const m of made) if (m.id) await L.remove(m.id);
      lay.openView('photos'); await wait(100);
      return { top: top.length, rows, checked, label, made: made.filter((m) => m.ok).length, again, open: !!document.querySelector('.falb-dialog') };
    })()`);
    check(fa.top > 0 && fa.checked === fa.top && fa.made === fa.top && fa.again >= fa.top && !fa.open,
      'albums from the folders: one per first-level folder, with all its photos; a second time they are there already', JSON.stringify(fa));

    // Collections (1.126.0): albums, people and pets and labels behind one tab — All (a shelf of each, one search,
    // New collection), the switch on top of each kind, one tree in the side bar; the tab stays on in any of them
    {
      const co = await js(`(async () => {
        const s = ${S}, L = s.labels, lib = s.library, lay = s.layout, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const its = lib.items.slice(0, 4).map((x) => x.id);
        const made = [];
        for (const [type, name] of [['album', 'Coleção Álbum'], ['person', 'Coleção Pessoa'], ['pet', 'Coleção Pet'], ['tag', 'Coleção Rótulo']]) {
          const id = await L.save({ type, name }); made.push(id); await L.link({ ids: its, add: [id] });
        }
        lay.openView('collections'); await wait(500);
        const bar = document.querySelector('.activitybar');
        const v = document.querySelector('.view-collections');
        const sw = document.querySelector('.coll-switch');
        const side = document.querySelector('aside.sidebar');
        const r = {
          tabs: ['collections', 'album', 'tag', 'person', 'pet', 'place'].filter((x) => bar.querySelector('[data-view="' + x + '"]')).length,
          lit: bar.querySelector('[data-view="photos"]')?.classList.contains('active'),
          sw: !sw.hidden && [...sw.querySelectorAll('.coll-tab')].map((b) => b.dataset.view).join(),
          all: sw.querySelector('.coll-tab.active')?.dataset.view,
          shelves: [...v.querySelectorAll('.cv-shelf')].map((x) => x.className.match(/cv-shelf-(\\w+)/)[1]).join(),
          faces: v.querySelectorAll('.cv-face').length >= 2, album: !!v.querySelector('.cv-album[data-label="' + made[0] + '"] img'), tag: !!v.querySelector('.cv-tag[data-label="' + made[3] + '"] img'),
          side: side.dataset.mode + ':' + !side.hidden + ':' + [...side.querySelectorAll('.cv-tree-head')].map((x) => x.dataset.coll).join(),
        };
        // one search for the three
        const q = v.querySelector('.cv-search-input'); q.value = 'coleção p'; q.dispatchEvent(new Event('input')); await wait(200);
        r.search = [...document.querySelectorAll('.view-collections [data-label]')].map((x) => x.dataset.label).sort().join() === [made[1], made[2]].sort().join();
        q.value = 'zzzz'; q.dispatchEvent(new Event('input')); await wait(150);
        r.none = !!document.querySelector('.view-collections .cv-none');
        q.value = ''; q.dispatchEvent(new Event('input')); await wait(150);
        // "See all" of the albums: the albums' view, the switch and the tab with it
        document.querySelector('.view-collections .cv-shelf-albums .cv-all').click(); await wait(300);
        r.seeAll = lay.activeView === 'album' && sw.querySelector('.coll-tab.active')?.dataset.view === 'album' && bar.querySelector('.activity-item.active')?.dataset.view === 'photos';
        lay.openView('pet'); await wait(200);
        r.pet = sw.querySelector('.coll-tab.active')?.dataset.view === 'person' && bar.querySelector('.activity-item.active')?.dataset.view === 'photos';
        sw.querySelector('[data-view="collections"]').click(); await wait(300);
        // a label opened from its card: its photos, Collections still on, the tree marks it
        document.querySelector('.view-collections .cv-tag[data-label="' + made[3] + '"]').click(); await wait(400);
        r.opened = lay.activeView === 'photos' && lib.filter.labelId === made[3] && bar.querySelector('.activity-item.active')?.dataset.view === 'photos' && side.dataset.mode === 'folders' && !!side.querySelector('.tree-row.selected[data-tag="' + made[3] + '"]') && !sw.hidden && sw.querySelector('.coll-tab.active')?.dataset.view === 'tag';
        // All photos: the switch on top lights it; nothing of the collections over the photos
        sw.querySelector('[data-view="photos"]').click(); await wait(300);
        r.allPhotos = !lib.filter.labelId && lay.activeView === 'photos' && sw.querySelector('.coll-tab.active')?.dataset.view === 'photos' && !document.querySelector('.photos-coll-strip');
        // Collections: the albums in two rows
        lay.openView('collections'); await wait(300);
        const g = document.querySelector('.view-collections .cv-albums');
        r.allPhotos = r.allPhotos && !!g && getComputedStyle(g).gridTemplateRows.split(' ').filter((x) => parseFloat(x) > 0).length <= 2;
        lay.openView('overview'); await wait(150);
        r.away = sw.hidden && side.hidden;
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'C', ctrlKey: true, shiftKey: true, bubbles: true }));
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'C', ctrlKey: true, shiftKey: true }));
        await wait(150); r.key = lay.activeView === 'collections';
        // Tools: one entry, no menu — it opens a tool, Settings the last of the tabs on top
        lay.openView('duplicates'); lay.openView('collections'); await wait(100);
        document.querySelector('.activitybar .activity-tools').click(); await wait(200);
        const tabs = [...document.querySelectorAll('.tool-switch .tool-tab')].map((b) => b.dataset.view);
        r.tools = !document.querySelector('.ctx-menu') && lay.activeView === 'duplicates' && tabs.join() === 'overview,duplicates,organize,trash,settings'
          && bar.querySelector('.activity-item.active')?.dataset.view === 'tools' && !document.querySelector('.activitybar .activity-small') && !bar.querySelector('[data-view="place"]');
        // places: in Collections, the switch and the tree
        lay.openView('place'); await wait(300);
        r.place = bar.querySelector('.activity-item.active')?.dataset.view === 'photos' && sw.querySelector('.coll-tab.active')?.dataset.view === 'place' && side.dataset.mode === 'folders' && !side.hidden;
        for (const id of made) await L.remove(id);
        lay.openView('photos'); await wait(200);
        return r; })()`);
      check(co.tabs === 0 && co.lit && co.sw === 'photos,collections,album,person,tag,place' && co.all === 'collections' && /^people,albums,tags(,places)?$/.test(co.shelves) && co.faces && co.album && co.tag
        && co.side === 'folders:true:folders,album,person,tag,place' && co.search && co.none && co.seeAll && co.pet && co.opened && co.allPhotos && co.away && co.key && co.tools && co.place,
        'Photos and Collections in one tab: All photos, Collections (albums in two rows), Albums, People and pets, Labels, Places on top; one tree (folders, then the collections); Tools one entry, Settings its last tab', JSON.stringify(co));
    }

    // a project's photos keep the Projects tab on; Photos (or any other tab) leaves them
    const tabs = await js(`(async () => {
      const lib = ${S}.library, lay = ${S}.layout, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const on = () => document.querySelector('.activity-item.active')?.dataset.view;
      const p = ${S}.labels.ofType('project')[0];
      lay.openView('project'); await wait(100);
      lib.openLabel(p.id, 'project'); lay.openView('photos'); await wait(150);
      const r = { inProject: on(), view: lay.activeView };
      document.querySelector('.activity-item.activity-photos').click(); await wait(150);
      r.photos = on(); r.closed = !lib.filter.labelId;
      lib.openLabel(p.id, 'project'); lay.openView('photos'); await wait(100);
      document.querySelector('.activity-item.activity-photos').click(); await wait(150);
      r.leftByTab = !lib.filter.labelId && on() === 'photos';
      lay.openView('photos'); await wait(100);
      return r; })()`);
    // descriptions: a photo's description and audio description (info panel), for one or several photos, kept
    // in the catalog and found by the search; a project's description on its card and above its photos
    const ds = await js(`(async () => {
      const L = ${S}.labels, lib = ${S}.library, lay = ${S}.layout, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lay.openView('photos'); lib.setFilter({ query: '', labelId: 0 }); await wait(200);
      const [a, b] = lib.items.filter((x) => x.ext === 'jpg').slice(0, 2);
      lib.setSelection([a.id]); await wait(400); document.querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click()); 
      const panel = document.querySelector('.view-photos .info-panel, .view-photos aside') || document;
      const cap = document.querySelector('.desc-input[data-desc="cap"]');
      cap.focus(); cap.value = 'Pôr do sol no Guaíba'; cap.blur(); await wait(300);
      lib.setSelection([a.id, b.id]); await wait(400); document.querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click()); 
      const alt = document.querySelector('.desc-input[data-desc="alt"]');
      alt.focus(); alt.value = 'Céu laranja sobre o rio, com barcos'; alt.blur(); await wait(300);
      const fresh = await ${S}.host.library.items([a.id, b.id]);
      lib.setFilter({ query: 'guaíba' }); await wait(100);
      const found = lib.view('main').map((x) => x.id);
      lib.setFilter({ query: '' });
      const pid = await L.save({ type: 'project', name: 'Desc Test', notes: 'Fotos da orla para a reportagem' });
      await L.link({ ids: [a.id], add: [pid] });
      lay.openView('project'); await wait(300);
      const card = [...document.querySelectorAll('.view-labels-project .lbl-card')].find((c) => c.textContent.includes('Desc Test'));
      const cardNotes = card?.querySelector('.lbl-notes')?.textContent;
      lib.openLabel(pid, 'project'); lay.openView('photos'); await wait(300);
      const barNotes = document.querySelector('.label-back-notes')?.textContent;
      lay.openView('project'); await wait(100); await L.remove(pid);
      lay.openView('photos'); lib.clearSelection();
      return { capA: fresh.find((x) => x.id === a.id)?.cap, altA: fresh.find((x) => x.id === a.id)?.alt, altB: fresh.find((x) => x.id === b.id)?.alt, capB: fresh.find((x) => x.id === b.id)?.cap ?? null, found: found.length === 1 && found[0] === a.id, cardNotes, barNotes };
    })()`);
    check(ds.capA === 'Pôr do sol no Guaíba' && ds.capB === null && ds.altA === ds.altB && ds.altA === 'Céu laranja sobre o rio, com barcos' && ds.found
      && ds.cardNotes === 'Fotos da orla para a reportagem' && ds.barNotes === ds.cardNotes,
      'descriptions: one photo, several at once (audio description), search, a project’s description', JSON.stringify(ds));
    // metadata: author, place and keywords for several photos at once (catalog), found by the search; then
    // written into the files — inside the JPEG (same picture bytes, still a valid thumbnail), a .xmp next to a raw
    const md = await js(`(async () => {
      const lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lib.setFilter({ query: '', labelId: 0 }); await wait(150);
      const jpg = lib.items.filter((x) => x.ext === 'jpg' && x.thumb === 1)[2];
      const raw = lib.items.find((x) => x.ext === 'cr2');
      lib.setSelection([jpg.id, raw.id]); await wait(400); document.querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click()); 
      const set = async (k, v) => { const i = document.querySelector('.desc-input[data-desc="' + k + '"]'); i.focus(); i.value = v; i.blur(); await wait(250); };
      await set('by', 'Carla Mendes'); await set('city', 'Santa Maria'); await set('sublocation', 'Planetário'); await set('keywords', 'astronomia, escolas'); await set('headline', 'Escolas no Planetário');
      const fresh = await ${S}.host.library.items([jpg.id, raw.id]);
      lib.setFilter({ query: 'planetário' }); await wait(100);
      const found = lib.view('main').map((x) => x.id).sort().join();
      lib.setFilter({ query: '' }); lib.clearSelection();
      return { jpg: { id: jpg.id, path: jpg.path }, raw: { id: raw.id, path: raw.path }, by: fresh.map((x) => x.by), ed: fresh.map((x) => x.ed), found: found === [jpg.id, raw.id].sort().join(), panelFields: !!document };
    })()`);
    const edA = JSON.parse(md.ed[0] || '{}');
    check(md.by.every((b) => b === 'Carla Mendes') && md.ed.every((e) => e === md.ed[0]) && edA.city === 'Santa Maria' && edA.keywords?.join() === 'astronomia,escolas' && md.found,
      'metadata for several photos at once: author, place, keywords, headline (catalog), found by the search', JSON.stringify({ by: md.by, ed: edA }));
    // a raw photo's adjustments say what they are drawn on (the camera's JPEG inside the file), with the switch to
    // develop the raw data in 16 bits — here, without a graphics card, the switch is off and says why
    const rw = await js(`(async () => {
      const lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const raw = lib.items.find((x) => x.ext === 'cr2');
      const jpg = lib.items.find((x) => x.ext === 'jpg' && x.thumb === 1);
      lib.setSelection([raw.id]); await wait(400); document.querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click()); await wait(100);
      const box = document.querySelector('.info-panel .ip-raw');
      const sw = box?.querySelector('input[role=switch]');
      const out = { box: !!box, label: box?.querySelector('.ip-raw-label')?.textContent || '', on: !!sw?.checked, line: box?.querySelector('.ip-raw-line')?.textContent || '', disabled: !!sw?.disabled,
        helpHidden: box?.querySelector('.ip-raw-help')?.hidden, can: ${S}.adjust.canDevelop };
      box?.querySelector('.ip-raw-what')?.click(); await wait(100);
      out.help = box?.querySelector('.ip-raw-help')?.hidden ? '' : box?.querySelector('.ip-raw-help')?.textContent || '';
      out.expanded = box?.querySelector('.ip-raw-what')?.getAttribute('aria-expanded');
      lib.setSelection([jpg.id]); await wait(400);
      out.jpg = !!document.querySelector('.info-panel .ip-raw');
      lib.clearSelection();
      return out;
    })()`);
    check(rw.box && rw.label === 'Develop the RAW (16 bits)' && !rw.on && rw.helpHidden === true
      && (rw.can ? /^Off: the camera.s 8-bit JPG$/.test(rw.line) : (rw.disabled && /WebGL 2/.test(rw.line))) && /^Off: edits the 8-bit JPG/.test(rw.help) && /sensor data/.test(rw.help) && /never changes/.test(rw.help) && rw.expanded === 'true' && !rw.jpg,
      'a raw photo\'s adjustments: one switch, "Develop the RAW (16 bits)", off (the camera\'s 8-bit JPG) with its state in a line; the explanation is behind the "?" until asked (not on a JPEG)', JSON.stringify(rw));
    // themes (1.38.0): Watermelon (the default) and City blue — the same frame, its own colours
    const th = await js(`(async () => {
      const L = ${S}.layout, wait = (ms) => new Promise((r) => setTimeout(r, ms)), root = document.documentElement;
      const bg = () => getComputedStyle(document.querySelector('.part.titlebar')).backgroundColor;
      const sb = () => getComputedStyle(document.querySelector('.part.statusbar')).backgroundColor;
      const before = L.themePreference;
      L.setTheme('teal'); await wait(100);
      const melon = { theme: root.getAttribute('data-theme'), palette: root.getAttribute('data-palette'), bar: bg(), status: sb() };
      L.setTheme('city'); await wait(100);
      const city = { theme: root.getAttribute('data-theme'), palette: root.getAttribute('data-palette'), bar: bg(), status: sb(), content: getComputedStyle(document.querySelector('.part.editor, .editor, main') || document.body).backgroundColor,
        labels: document.querySelector('.theme-menu-btn')?.title || '', button: document.querySelector('.theme-menu-btn')?.textContent.trim(), buttons: document.querySelectorAll('.theme-option').length };
      L.setTheme(before); await wait(100);
      return { melon, city, back: root.getAttribute('data-palette') };
    })()`);
    check(th.melon.theme === 'teal' && !th.melon.palette && th.melon.bar === 'rgb(1, 135, 163)' && th.city.theme === 'teal' && th.city.palette === 'city'
      && th.city.bar === 'rgb(27, 63, 148)' && th.city.status === 'rgb(243, 246, 252)' && /Watermelon/.test(th.city.labels) && /City blue/.test(th.city.labels) && th.city.button === 'City blue' && th.city.buttons === 1,
      'themes: Watermelon (teal frame, the default) and City blue (cobalt frame, coral status bar, the same white content), behind one theme button in the status bar', JSON.stringify(th));
    // Rangefinder (1.111.0): the light theme and the dark one with the colours of a classic camera — a chrome
    // top plate over a black body, or black paint with brass
    const rfT = await js(`(async () => {
      const L = ${S}.layout, wait = (ms) => new Promise((r) => setTimeout(r, ms)), root = document.documentElement;
      const css = (sel, p) => getComputedStyle(document.querySelector(sel))[p];
      const v = (name) => getComputedStyle(root).getPropertyValue(name).trim();
      const before = L.themePreference;
      const read = () => ({ theme: root.getAttribute('data-theme'), palette: root.getAttribute('data-palette'), dark: L.isDark, accent: v('--accent'), page: v('--bg-editor'),
        side: css('.part.sidebar', 'backgroundColor'), sideText: css('.part.sidebar', 'color'), title: css('.part.titlebar', 'color'), button: document.querySelector('.theme-menu-btn')?.textContent.trim() });
      L.setTheme('rangefinder'); await wait(150); const chrome = read();
      L.setTheme('rangefinder-dark'); await wait(150); const black = read();
      const labels = document.querySelector('.theme-menu-btn')?.title || '';
      L.setTheme('light'); await wait(100); const plain = { palette: root.getAttribute('data-palette'), accent: v('--accent') };
      L.setTheme(before); await wait(100);
      return { chrome, black, plain, labels, kept: localStorage.getItem('lionphotos.theme') === before };
    })()`);
    check(rfT.chrome.theme === 'light' && rfT.chrome.palette === 'rangefinder' && !rfT.chrome.dark && rfT.chrome.accent === '#1a1917' && rfT.chrome.page === '#f1ede4'
      && rfT.chrome.side === 'rgb(32, 31, 29)' && rfT.chrome.sideText === 'rgb(241, 237, 228)' && rfT.chrome.title === 'rgb(22, 21, 19)' && rfT.chrome.button === 'Rangefinder'
      && rfT.black.theme === 'dark' && rfT.black.palette === 'rangefinder' && rfT.black.dark && rfT.black.accent === '#d9b56c' && rfT.black.page === '#1b1a18' && rfT.black.button === 'Rangefinder black'
      && !rfT.plain.palette && rfT.plain.accent !== '#1a1917' && /Rangefinder · Rangefinder black/.test(rfT.labels) && rfT.kept,
      'themes: Rangefinder (chrome plate with black engraving, black leather side, paper content, ink accent) and Rangefinder black (black paint, brass accent), in the theme menu; the light theme is itself again after', JSON.stringify(rfT));
    // new versions (1.39.0): the version in the bottom-right corner (as in LionOrganizer) opens the window that checks GitHub — only then;
    // updating downloads the package of this kind of install, checks it against the release's SHA256SUMS and opens it
    process.env.LIONPHOTOS_UPDATE_URL = `http://127.0.0.1:${updServer.address().port}`;
    app.setPath('downloads', UPD_DIR);
    const appVersion = require('../package.json').version;
    const corner = await js(`(() => { const b = document.querySelector('.part.statusbar .status-right-wrap > .status-version'); const r = b?.getBoundingClientRect(); return b ? { text: b.textContent.trim(), gap: Math.round(document.querySelector('.part.statusbar').getBoundingClientRect().right - r.right), last: b === b.parentElement.lastElementChild } : null; })()`);
    check(!!corner && corner.text === 'v' + appVersion && corner.last && corner.gap < 24 && UPD.requests.length === 0,
      'the version sits in the bottom-right corner, as in LionOrganizer, and the app has not gone to the network by itself', JSON.stringify({ corner, requests: UPD.requests.length }));
    const updWait = async (code, ms = 8000) => { for (let i = 0; i < ms / 100; i++) { if (await js(code)) return true; await wait(100); } return false; };
    await js(`document.querySelector('.status-right-wrap > .status-version').click(), true`);
    const found = await updWait(`(document.querySelector('.update-dialog')?.textContent || '').includes('9.9.9')`);
    const dlg = await js(`(() => { const d = document.querySelector('.update-dialog'); return { text: d?.textContent || '', go: d?.querySelector('.cm-actions .btn-primary')?.textContent.trim() || '', corner: document.querySelector('.status-version')?.classList.contains('update-available') }; })()`);
    check(found && UPD.requests.includes('/latest/download/manifest.txt') && dlg.text.includes(appVersion) && /\.deb/.test(dlg.text) && /password/.test(dlg.text) && dlg.go === 'Update now' && dlg.corner && /only when you open this window/.test(dlg.text),
      'clicking it opens the window, which checks GitHub: both versions, how this copy updates (.deb), what is sent, "Update now"', JSON.stringify({ ...dlg, text: dlg.text.slice(0, 160) }));
    await js(`document.querySelector('.update-dialog .cm-actions .btn-primary').click(), true`);
    const done = await updWait(`!document.querySelector('.update-dialog') && [...document.querySelectorAll('.toast')].some((x) => /installer/.test(x.textContent))`, 15000);
    const got = UPD.opened.find((p) => p.startsWith(UPD_DIR)) || '';
    check(done && path.basename(got) === 'lionphotos_amd64.deb' && fs.existsSync(got) && crypto.createHash('sha256').update(fs.readFileSync(got)).digest('hex') === updSum,
      '"Update now": the package is downloaded to Downloads, checked against the release\'s SHA-256 and opened in the system\'s installer', JSON.stringify({ done, got, opened: UPD.opened }));
    const badUpd = await (async () => { try { await globalThis.__lionphotosMain.update.download('deb', path.join(UPD_DIR, 'bad'), '9.9.8'); return 'kept'; } catch (e) { return e.message; } })();
    check(badUpd === 'checksum' && !fs.existsSync(path.join(UPD_DIR, 'bad', 'lionphotos_amd64.deb')), 'a download that does not match the published SHA-256 is thrown away', badUpd);
    UPD.latest = appVersion;
    await js(`document.querySelector('.status-right-wrap > .status-version').click(), true`);
    const current = await updWait(`/up to date/.test(document.querySelector('.update-dialog')?.textContent || '') && !document.querySelector('.status-version').classList.contains('update-available')`);
    check(current, 'with no newer version, the window says LionPhotos is up to date (and the corner shows the version again)');
    await js(`document.querySelector('.update-dialog .cm-actions .btn-primary')?.click(), true`);
    await wait(150);
    // the view modes at the end of the row, as on every page; nothing that leads back to all the photos inside a label
    const row = await js(`(() => { const tb = document.querySelector('.view-photos .photos-toolbar') || document.querySelector('.photos-toolbar'); const kids = [...(tb?.children || [])].filter((x) => !x.hidden); return { last: kids.slice(-2).map((x) => x.className), first: kids[0]?.className || '' }; })()`);
    check(/view-btn/.test(row.last[1] || '') && !/info-toggle/.test(row.last.join(' ')) && /photos-crumbs/.test(row.first),
      'Photos: where you are first in the row; "View ▾" (grid or list, size, order) at its end (the panel switch is on the panel\'s rail)', JSON.stringify(row));
    // photos selected: the bar of the view stays (filters, sort, zoom), the selection's band right under it, and
    // the photos do not move when it comes or goes
    const sb = await js(`(async () => {
      const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      s.layout.openView('photos'); lib.setFilter({ query: '', labelId: 0, mark: '' }); lib.clearSelection(); await wait(300);
      const sc = document.querySelector('.view-photos .vs-scroller');
      sc.scrollTop = 400; await wait(300);
      const tile = [...document.querySelectorAll('.view-photos .tile[data-id]')].find((t) => { const r = t.getBoundingClientRect(); return r.top > sc.getBoundingClientRect().top + 60; });
      const y0 = tile.getBoundingClientRect().top, id = tile.dataset.id;
      const yNow = () => document.querySelector('.view-photos .tile[data-id="' + id + '"]')?.getBoundingClientRect().top ?? -999;
      lib.setSelection([Number(id)]); await wait(300);
      const tb = document.querySelector('.view-photos .photos-toolbar'), bar = document.querySelector('.view-photos .selection-bar');
      const res = { toolbar: !tb.hidden && tb.offsetHeight > 0, bar: !bar.hidden, under: tb.nextElementSibling === bar && Math.abs(bar.getBoundingClientRect().top - tb.getBoundingClientRect().bottom) < 2,
        filters: !!tb.querySelector('.filters-btn'), noDouble: !bar.querySelector('.view-controls'), moved: Math.abs(yNow() - y0) };
      lib.clearSelection(); await wait(300);
      res.back = bar.hidden && Math.abs(yNow() - y0) < 2;
      sc.scrollTop = 0;
      return res; })()`);
    check(sb.toolbar && sb.bar && sb.under && sb.filters && sb.noDouble && sb.moved < 2 && sb.back,
      'photos selected: the bar of the view stays (filters, sort, zoom) and the selection\'s band comes right under it; the photos do not move', JSON.stringify(sb));
    // a submenu of the selection's "More" (at the window's right edge) opens against its menu, on the left
    const subMenu = await js(`(async () => {
      const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const imgs = lib.view('main').filter((x) => x.kind === 1).slice(0, 2);
      lib.setSelection(imgs.map((x) => x.id)); await wait(300);
      document.querySelector('.view-photos .selection-bar .more-btn').click(); await wait(300);
      const why = await window.__ctxFind('Why are these (not) stacked?');
      const whyOn = !!why && !why.disabled;
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(100);
      document.querySelector('.view-photos .selection-bar .more-btn').click(); await wait(300);
      const item = [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.querySelector('.ctx-arrow'));
      item.dispatchEvent(new MouseEvent('mouseenter')); await wait(200);
      const menus = [...document.querySelectorAll('.ctx-menu')];
      const a = menus[0].getBoundingClientRect(), b = menus[1]?.getBoundingClientRect();
      const res = { whyOn, menus: menus.length, fitsRight: a.right + (b?.width || 0) <= innerWidth - 6, gap: b ? Math.round(b.left >= a.right - 12 ? b.left - a.right : a.left - b.right) : null, inside: b ? b.left >= 0 && b.right <= innerWidth : false };
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(100);
      // the item opens the window that says why
      lib.setSelection(imgs.map((x) => x.id)); await wait(200);
      document.querySelector('.view-photos .selection-bar .more-btn').click(); await wait(300);
      (await window.__ctxFind('Why are these (not) stacked?'))?.click();
      for (let i = 0; i < 40 && !document.querySelector('.why-dialog, .sim-why'); i++) await wait(100);
      res.whyOpened = !!document.querySelector('.why-dialog, .sim-why');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(200);
      document.querySelector('.cm-overlay')?.remove();
      lib.clearSelection(); await wait(200);
      return res; })()`);
    check(subMenu.whyOn && subMenu.whyOpened, 'the selection\'s "More" has "Why are these (not) stacked?" (2 to 12 photos), and it opens the window that says why', JSON.stringify(subMenu));
    check(subMenu.menus === 2 && subMenu.inside && subMenu.gap !== null && Math.abs(subMenu.gap) <= 12,
      'a submenu of "More" opens against its menu (on the left when there is no room on the right), not far from it', JSON.stringify(subMenu));
    // the panel by task (1.40.0): Adjust · Describe · Info as tabs in the photos' panel and the viewer (E, D, I; H
    // folds it), the adjustment groups as an accordion, the lens by hand folded, the width dragged, and two panels
    // in a wide viewer (Describe and Info on the left, Adjust on the right)
    const pt = await js(`(async () => {
      const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      s.layout.openView('photos'); lib.setFilter({ query: '', labelId: 0, mark: '' }); await wait(300);
      const jpg = lib.items.find((x) => x.kind === 1 && x.ext === 'jpg');
      lib.setSelection([jpg.id]); await wait(400);
      const pv = window.__lionphotos.views.photos;
      if (!pv.infoOpen) pv.toggleInfo();
      const secs = () => [...document.querySelectorAll('.info-panel .ip-secs > .ip-sec')].map((x) => x.dataset.sec).join();
      const out = {};
      // the rail (1.85.0): four tabs as small icons down the panel's left edge, their names written beside them or
      // not (remembered); Organize first; a click on the tab shown folds the panel to the rail alone
      { localStorage.removeItem('lionphotos.panel.tab'); localStorage.removeItem('lionphotos.panel.railNames'); pv.rerenderInfo(); await wait(600);
        const rail = () => document.querySelector('.info-panel > .ip-rail'); const tabs = () => [...rail().querySelectorAll('.ip-tab')];
        const r = { first: tabs().map((b) => b.dataset.tab + (b.getAttribute('aria-selected') === 'true' ? '*' : '')).join(), secs: secs(),
          names: tabs().map((b) => b.querySelector('.ip-rail-name')?.textContent).join(), left: rail().getBoundingClientRect().left <= document.querySelector('.info-panel .ip-main').getBoundingClientRect().left,
          compact: !!document.querySelector('.info-panel .ip-head.is-compact'), links: !!document.querySelector('.info-panel .ip-links') };
        rail().querySelector('.ip-rail-names').click(); await wait(400);
        r.iconsOnly = !rail().querySelector('.ip-rail-name') && localStorage.getItem('lionphotos.panel.railNames') === '0' && tabs().every((b) => b.getAttribute('aria-label'));
        rail().querySelector('.ip-rail-names').click(); await wait(400); r.namesBack = !!rail().querySelector('.ip-rail-name');
        rail().querySelector('.ip-tab[data-tab="organize"]').click(); await wait(400);
        r.folded = !pv.infoOpen && document.querySelector('.info-panel').classList.contains('is-folded') && Math.round(document.querySelector('.info-panel').getBoundingClientRect().width) === 44 && tabs().length === 4;
        rail().querySelector('.ip-tab[data-tab="adjust"]').click(); await wait(600);
        r.reopened = pv.infoOpen && secs() === 'adjust' && !!document.querySelector('.info-panel .ip-head.is-compact');
        out.rail = r; }
      localStorage.setItem('lionphotos.panel.tab', 'describe'); pv.rerenderInfo(); await wait(600);
      out.tabs = [...document.querySelectorAll('.info-panel .ip-tab')].map((b) => b.dataset.tab + (b.getAttribute('aria-selected') === 'true' ? '*' : '')).join();
      out.describe = secs();
      // the person's own labels (1.84.0): written in the field of the Organize tab, each one a set of photos in Labels
      { localStorage.setItem('lionphotos.panel.tab', 'organize'); pv.rerenderInfo(); await wait(600);
        const top = () => document.querySelector('.info-panel .ip-sec[data-sec="organize"]');
        top().querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click()); await wait(150);
        const type = async (name) => { const f = top().querySelector('.ip-tag-input'); f.focus(); f.value = name; f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(600); };
        await type('Para imprimir'); await type('para IMPRIMIR');
        const tag = s.labels.ofType('tag');
        out.tag = { chips: [...top().querySelectorAll('.ip-tags .sel-chip-name')].map((x) => x.textContent).join(), made: tag.map((l) => l.name).join(), focus: document.activeElement?.classList.contains('ip-tag-input'),
          has: tag.length === 1 && s.labels.of(lib.byId.get(jpg.id)).ids.has(tag[0].id), tab: !document.querySelector('.activity-collections') && !document.querySelector('.activity-tag') };
        if (tag.length) { lib.openLabel(tag[0].id, 'tag'); await wait(300); out.tag.opened = lib.view('main').map((x) => x.id).join() === String(jpg.id); lib.closeLabel(); await wait(200);
          await s.labels.remove(tag[0].id); await wait(300); out.tag.removed = !s.labels.ofType('tag').length; }
        lib.setSelection([jpg.id]); await wait(500); }
      // "+ Pet" in Organize (1.85.1): the window with the pets alone (no category, no other kind); the names' switch
      // at the top of the rail
      { localStorage.setItem('lionphotos.panel.tab', 'organize'); pv.rerenderInfo(); await wait(600);
        const org = document.querySelector('.info-panel .ip-sec[data-sec="organize"]');
        const btn = [...org.querySelectorAll('.ip-add-chip, .ip-add')].find((b) => /Pet/.test(b.textContent + (b.title || '') + (b.getAttribute('aria-label') || '')));
        btn?.click(); await wait(400);
        const dlg = document.querySelector('.labels-dialog');
        out.only = { found: !!btn, heads: [...(dlg?.querySelectorAll('.lbl-head') || [])].map((x) => x.textContent).join(), sphere: !!dlg?.querySelector('.lbl-sphere'), eyebrow: dlg?.querySelector('.eyebrow')?.textContent,
          railFirst: (() => { const k = [...(document.querySelector('.info-panel .ip-rail-in')?.children || [])]; return k[0]?.classList.contains('ip-rail-fold') && k[1]?.classList.contains('ip-rail-names'); })() };
        dlg?.querySelector('.btn-secondary')?.click(); await wait(200); }
      localStorage.setItem('lionphotos.panel.tab', 'describe'); pv.rerenderInfo(); await wait(600);
      document.querySelector('.info-panel .ip-tab[data-tab="adjust"]').click(); await wait(600);
      out.adjust = secs(); out.one = !!document.querySelector('.info-panel .ip-secs.is-one') && document.querySelector('.info-panel .ip-sec[data-sec="adjust"]')?.dataset.open === '1';
      out.remembered = localStorage.getItem('lionphotos.panel.tab');
      // one group open at a time
      const open = () => [...document.querySelectorAll('.info-panel .ip-adj-group.is-open')].map((g) => g.dataset.group).join();
      document.querySelector('.info-panel .ip-adj-group[data-group="color"] .ip-adj-gh').click(); await wait(100);
      out.accordion1 = open();
      document.querySelector('.info-panel .ip-adj-group[data-group="lens"] .ip-adj-gh').click(); await wait(100);
      out.accordion2 = open();
      out.manualFolded = !!document.querySelector('.info-panel .ip-lens-mbody[hidden]') && document.querySelectorAll('.info-panel .ip-lens-mbody input[type=range]').length === 8;
      document.querySelector('.info-panel .ip-adj-group[data-group="light"] .ip-adj-gh').click(); await wait(100);
      // the footer: one line, the whole explanation one click away
      const safe = document.querySelector('.info-panel .ip-safe');
      out.safeLine = safe?.tagName === 'DETAILS' && !safe.open && /Saved in the catalog/.test(safe.querySelector('summary')?.textContent || '');
      // keys
      const key = (k) => pv.scroller.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      key('i'); await wait(600); out.keyI = secs() + (pv.infoOpen ? '' : ' closed');
      key('i'); await wait(300); out.keyIAgain = pv.infoOpen ? 'open' : 'closed';
      key('d'); await wait(600); out.keyD = (pv.infoOpen ? '' : 'closed ') + secs();
      key('h'); await wait(300); out.keyH = pv.infoOpen ? 'open' : 'closed';
      key('h'); await wait(500);
      // the width: the edge on the left of the panel (the arrows, as a keyboard does)
      const grip = document.querySelector('.photos-body > .ip-resizer');
      const w0 = Math.round(document.querySelector('.info-panel').getBoundingClientRect().width);
      grip.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); await wait(100);
      out.width = [w0, Math.round(document.querySelector('.info-panel').getBoundingClientRect().width), JSON.parse(localStorage.getItem('lionphotos.panel.width') || '{}').grid];
      grip.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); await wait(100);
      out.widthBack = Math.round(document.querySelector('.info-panel').getBoundingClientRect().width) === w0;
      // the viewer: one panel with tabs here (the window is narrower than 1680 px)
      const list = lib.items.filter((x) => x.kind === 1 && x.ext === 'jpg');
      s.viewer.open(list, 0); await wait(500);
      if (document.querySelector('.vw-info')?.hidden) document.querySelector('.vw-edit').click();
      for (let i = 0; i < 30 && !document.querySelector('.vw-info .ip-tabs'); i++) await wait(100);
      out.vwTabs = [...document.querySelectorAll('.vw-info:not(.vw-info-left) .ip-tab')].map((b) => b.dataset.tab + (b.getAttribute('aria-selected') === 'true' ? '*' : '')).join();
      out.vwLeft = document.querySelector('.vw-info-left')?.hidden;
      out.vwSplitBtn = !!document.querySelector('.vw-info .ip-split');
      return out;
    })()`);
    { const r = pt.rail || {};
      check(r.first === 'organize*,adjust,describe,info' && r.secs === 'organize' && r.names === 'Organize,Adjust,Describe,Info' && r.left && r.compact && r.links && r.iconsOnly && r.namesBack && r.folded && r.reopened,
        'the panel\'s rail: four tabs as small icons down its left edge (Organize first), names beside them or the icons alone (remembered); the photo small beside its name in every tab, Adjust too; a click on the tab shown folds the panel to the rail', JSON.stringify(r)); }
    check(pt.only?.found && pt.only.heads === 'Pets' && !pt.only.sphere && pt.only.eyebrow === 'Pets' && pt.only.railFirst,
      'a "+" of Organize opens the window with that kind alone (pets: no category, no people, places or albums); the names\' switch sits at the top of the rail', JSON.stringify(pt.only));
    { const g = pt.tag || {};
      check(g.chips === 'Para imprimir' && g.made === 'Para imprimir' && g.focus && g.has && g.tab && g.opened && g.removed,
        'labels: written in the field of the Organize tab (the same word again makes no second label), the photo has it, Labels opens its photos like an album', JSON.stringify(g)); }
    check(pt.tabs === 'organize,adjust,describe*,info' && pt.describe === 'describe,place' && pt.adjust === 'adjust' && pt.one && pt.remembered === 'adjust'
      && pt.accordion1 === 'color' && pt.accordion2 === 'lens' && pt.manualFolded && pt.safeLine,
      'the panel by task: Adjust · Describe · Info tabs (Describe: the words, the organization, author and place), the last one remembered; one adjustment group open at a time; the lens by hand folded; the footer in one line', JSON.stringify(pt));
    check(pt.keyI === 'file' && pt.keyIAgain === 'closed' && pt.keyD === 'describe,place' && pt.keyH === 'closed'
      && pt.width[1] === pt.width[0] + 20 && pt.width[2] === pt.width[1] && pt.widthBack,
      'E, D, I open the panel on their tab (that tab\'s key again folds it), H folds it; its edge makes it wider, remembered (double-click: back)', JSON.stringify({ keyI: pt.keyI, keyIAgain: pt.keyIAgain, keyD: pt.keyD, keyH: pt.keyH, width: pt.width, back: pt.widthBack }));
    check(pt.vwTabs === 'organize,adjust,describe*,info' && pt.vwLeft === true && !pt.vwSplitBtn, 'the viewer, narrower than 1680 px: one panel with the same tabs', JSON.stringify({ tabs: pt.vwTabs, left: pt.vwLeft, split: pt.vwSplitBtn }));
    // wider than 1680 px: Describe and Info on the left, Adjust on the right; the switch keeps one panel
    const [ww, wh] = win.getSize();
    win.setSize(1840, 920); await wait(900);
    const wide = await js(`(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let i = 0; i < 30 && document.querySelector('.vw-info-left')?.hidden; i++) await wait(100);
      await wait(400);
      const L = document.querySelector('.vw-info-left'), R = document.querySelector('.vw-info:not(.vw-info-left)');
      const secs = (p) => [...p.querySelectorAll('.ip-secs > .ip-sec')].map((x) => x.dataset.sec).join();
      const out = { inner: window.innerWidth, left: !L.hidden && L.getBoundingClientRect().right < R.getBoundingClientRect().left, leftSecs: secs(L), rightSecs: secs(R),
        rightTabs: R.querySelectorAll('.ip-tab[role=tab]').length, footLeft: !!L.querySelector('.ip-foot'),
        arrows: Math.round(document.querySelector('.vw-prev').getBoundingClientRect().left - L.getBoundingClientRect().right) };
      R.querySelector('.ip-split').click(); await wait(500);
      out.one = document.querySelector('.vw-info-left').hidden && [...document.querySelectorAll('.vw-info:not(.vw-info-left) .ip-tab[role=tab]')].length === 4 && localStorage.getItem('lionphotos.panel.split') === 'off';
      document.querySelector('.vw-info .ip-split').click(); await wait(500);
      out.two = !document.querySelector('.vw-info-left').hidden;
      ${S}.viewer.close(); await wait(200);
      return out;
    })()`);
    win.setSize(ww, wh); await wait(400);
    check(wide.inner >= 1680 && wide.left && wide.leftSecs === 'organize,describe,place,file' && wide.rightSecs === 'adjust' && wide.rightTabs === 0 && wide.footLeft && wide.arrows >= 0 && wide.one && wide.two,
      'the viewer from 1680 px: Describe and Info on the left, Adjust on the right (the arrows clear of both); the switch keeps one panel with tabs, and back', JSON.stringify(wide));
    await js(`localStorage.setItem('lionphotos.panel.tab', 'all'), window.__lionphotos.views.photos.rerenderInfo(), true`);
    // "Photos of the day" (1.40.1): discreet, at the foot of Organization; it leaves the filters
    // (album, year, search) the photo was seen through and shows that day's photos in Photos, as a filter with its ×
    const dayRes = await js(`(async () => {
      const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      // seen through other filters (a year, a search): they are left behind
      const res = { album: true };
      s.layout.openView('photos'); lib.goHome(); await wait(300);
      const it = lib.view('main')[0];
      lib.setFilter({ year: new Date(it.taken || it.mtime).getFullYear(), query: it.name.slice(0, 6) }); await wait(300);
      lib.setSelection([it.id]); await wait(500);
      const pv = window.__lionphotos.views.photos; if (!pv.infoOpen) pv.toggleInfo(); pv.rerenderInfo(); await wait(500);
      const link = document.querySelector('.info-panel .ip-links .ip-day');
      res.link = (link?.textContent || '').trim();
      link?.click(); await wait(600);
      const d = new Date(it.taken || it.mtime), day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const same = (x) => { const k = new Date(x.taken || x.mtime); return k.getFullYear() === d.getFullYear() && k.getMonth() === d.getMonth() && k.getDate() === d.getDate(); };
      res.filter = lib.filter.day === day && !lib.filter.labelId && !lib.filter.year && !lib.filter.query && s.layout.activeView === 'photos';
      res.shown = lib.view('main').length; res.expected = lib.allItems.filter((x) => (x.mark || 0) !== 3 && same(x)).length;
      res.only = lib.view('main').every(same) && lib.view('main').some((x) => x.id === it.id);
      res.selected = lib.selection.has(it.id);
      res.chip = [...document.querySelectorAll('.filter-chips .filter-chip')].length;
      res.linkGone = !document.querySelector('.info-panel .ip-day:not(.ip-similar)');
      document.querySelector('.filter-chips .filter-chip .chip-x')?.click(); await wait(300);
      res.cleared = !lib.filter.day;
      lib.goHome(); lib.clearSelection(); await wait(200);
      return res;
    })()`);
    check(dayRes.album && /^Photos of the day/.test(dayRes.link) && dayRes.filter && dayRes.shown === dayRes.expected && dayRes.only && dayRes.selected && dayRes.chip === 1 && dayRes.linkGone && dayRes.cleared,
      '"Photos of the day" in Organization: out of the year and the search it was seen through, Photos shows that day only (the photo still selected), as a filter with its ×', JSON.stringify(dayRes));
    // 1.41.0: name pieces in the app's language, the list without sideways scroll, Albums › name inside an album and
    // months only in a small one, a page's explanation folded after "Got it", the shortcuts (?), two photos side by side
    const v141 = await js(`(async () => {
      const s = ${S}, lib = s.library, L = s.labels, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const out = {};
      const tok = await import(new URL('../contrib/export/nameTokens.js', location.href));
      out.pattern = tok.defaultPattern(); out.fromPt = tok.localizePattern('{data}-{álbum}-{fotógrafo}-{nº}-x'); out.pieces = tok.namePieces().map((x) => x[0]).join();
      // the list
      s.layout.openView('photos'); lib.goHome(); lib.clearSelection(); await wait(300);
      const pv = window.__lionphotos.views.photos;
      pv.setViewMode('list'); await wait(500);
      const sc = pv.scroller, row = document.querySelector('.list-row');
      out.list = { fits: sc.scrollWidth <= sc.clientWidth + 1, name: Math.round(row.querySelector('.row-name').getBoundingClientRect().width), category: row.querySelector('.row-sphere').textContent.trim(), date: (() => { const d = row.querySelector('.row-date'); return d.scrollWidth <= d.clientWidth + 1; })() };
      pv.setViewMode('grid'); await wait(300);
      // an album of three photos
      const three = lib.items.filter((x) => x.kind === 1).slice(0, 3);
      const id = await L.save({ type: 'album', name: 'E2E small album' });
      await L.link({ ids: three.map((x) => x.id), add: [id] }); await wait(300);
      lib.openLabel(id, 'album'); s.layout.openView('photos'); await wait(600);
      out.crumbs = [...document.querySelectorAll('.photos-crumbs .crumb')].map((x) => x.textContent.trim()).join(' > ');
      out.years = pv.rows.filter((r) => r.type === 'year').length; out.heads = pv.rows.filter((r) => r.type === 'header').map((r) => r.label);
      document.querySelector('.photos-crumbs .crumb')?.click(); await wait(400);
      out.backTo = s.layout.activeView + (lib.filter.labelId ? ' in label' : '');
      // the page's explanation
      const intro = () => { const b = document.querySelector('.view-albums .page-intro, .page-intro'); return b ? !b.hidden : null; };
      localStorage.removeItem('lionphotos.intro.seen'); s.layout.openView('photos'); await wait(100); s.layout.openView('album'); await wait(500);
      window.__lionphotos.views.album?.render?.(); await wait(300);
      out.introFirst = intro();
      document.querySelector('.page-intro .intro-ok')?.click(); await wait(100);
      out.introAfter = intro();
      window.__lionphotos.views.album?.render?.(); await wait(300);
      out.introStays = intro();
      document.querySelector('.intro-help')?.click(); await wait(100);
      out.introHelp = intro(); out.eyebrow = !!document.querySelector('.view-albums .view-header .eyebrow');
      await L.remove(id);
      // the shortcuts
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true })); await wait(200);
      out.keys = document.querySelectorAll('.keys-dialog kbd').length; out.keysButton = !!document.querySelector('.status-keys');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(150);
      out.keysClosed = !document.querySelector('.keys-dialog');
      // side by side
      s.layout.openView('photos'); lib.goHome(); await wait(300);
      const two = lib.view('main').filter((x) => x.kind === 1 && x.ext === 'jpg').slice(0, 2);
      lib.setSelection([two[0].id]); await wait(200);
      pv.scroller.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', bubbles: true })); await wait(500);
      const names = () => [...document.querySelectorAll('.cmp .cmp-name')].map((x) => x.textContent);
      out.cmp = { open: !!document.querySelector('.cmp'), imgs: document.querySelectorAll('.cmp .cmp-img').length, first: names() };
      const key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      key('ArrowRight'); await wait(200); out.cmp.next = names();
      const rightName = out.cmp.next[1], rightId = lib.items.find((x) => x.name === rightName)?.id;
      key('1'); await wait(400); out.cmp.marked = lib.byId.get(rightId)?.mark;
      key('0'); await wait(300); out.cmp.cleared = lib.byId.get(rightId)?.mark || 0;
      // the strip: every photo of the list, the two shown saying their side; a click puts one on the marked side
      const th = [...document.querySelectorAll('.cmp .cmp-thumb')];
      out.cmp.strip = th.length; out.cmp.shownTh = document.querySelectorAll('.cmp .cmp-thumb.is-shown').length;
      out.cmp.count = document.querySelector('.cmp .cmp-count')?.textContent;
      out.cmp.labels = [...document.querySelectorAll('.cmp .cmp-thumb-side')].map((x) => x.textContent).sort().join();
      const pick = th.find((x) => !x.classList.contains('is-shown')), pickName = pick?.title.split('\\n')[0];
      pick?.click(); await wait(300); out.cmp.picked = names()[1] === pickName && names()[0] === out.cmp.first[0];
      key('+'); await wait(100); out.cmp.zoom = [...document.querySelectorAll('.cmp .cmp-img')].map((x) => x.style.transform).join('|');
      key('Escape'); await wait(200); out.cmp.closed = !document.querySelector('.cmp');
      lib.clearSelection();
      return out;
    })()`);
    check(v141.pattern === '{date}-{album}-{photographer}-{n}' && v141.fromPt === '{date}-{album}-{photographer}-{n}-x' && v141.pieces === 'date,album,photographer,n,name',
      'file-name pieces are written in the app\'s language (a pattern kept in Portuguese is read and shown in English)', JSON.stringify({ pattern: v141.pattern, fromPt: v141.fromPt, pieces: v141.pieces }));
    check(v141.list.fits && v141.list.name >= 120 && v141.list.category === '' && v141.list.date, 'the list fits its space (no sideways scroll, the date whole), the name first; "Undefined" is not repeated down the rows', JSON.stringify(v141.list));
    check(v141.crumbs === 'Albums > E2E small album' && v141.years === 0 && v141.heads.length >= 1 && v141.heads.every((x) => /\d{4}/.test(x)) && v141.backTo === 'album',
      'inside an album: Albums › its name (a click goes back to Albums); a small album has months with their year, no large year heading', JSON.stringify({ crumbs: v141.crumbs, years: v141.years, heads: v141.heads, backTo: v141.backTo }));
    check(v141.introFirst === true && v141.introAfter === false && v141.introStays === false && v141.introHelp === true && !v141.eyebrow,
      'a page\'s explanation: shown the first time, folded after "Got it" (it stays folded), back with the "?" beside the title', JSON.stringify({ first: v141.introFirst, after: v141.introAfter, stays: v141.introStays, help: v141.introHelp, eyebrow: v141.eyebrow }));
    check(v141.keys >= 30 && v141.keysButton && v141.keysClosed, 'the ? key opens the keyboard shortcuts (a button in the status bar too); Esc closes', JSON.stringify({ keys: v141.keys, button: v141.keysButton, closed: v141.keysClosed }));
    check(v141.cmp.open && v141.cmp.imgs === 2 && v141.cmp.first[0] !== v141.cmp.first[1] && v141.cmp.next[1] !== v141.cmp.first[1] && v141.cmp.next[0] === v141.cmp.first[0]
      && v141.cmp.marked === 1 && v141.cmp.cleared === 0 && v141.cmp.strip > 2 && v141.cmp.shownTh === 2 && v141.cmp.labels === 'Left,Right' && v141.cmp.picked
      && /^Two of \d+ photos at a time$/.test(v141.cmp.count || '') && /scale\(1\.25\)\|.*scale\(1\.25\)/.test(v141.cmp.zoom) && v141.cmp.closed,
      'V: two photos side by side — → changes the active side\'s photo, 1 and 0 mark it, a strip shows every photo with the side of the two shown (a click puts one on the marked side), both zoom together, Esc closes', JSON.stringify(v141.cmp));
    // the lens: the group in Adjustments (the profile's switch, the corrections by hand), the values checked by the
    // main process, the profile chosen among all of Lensfun's (searched), what the photo's key says
    const ln = await js(`(async () => {
      const lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const jpg = lib.items.find((x) => x.ext === 'jpg' && x.kind === 1 && x.thumb === 1);
      const adj = () => JSON.parse(lib.byId.get(jpg.id).aj || '{}');
      const group = () => document.querySelector('.info-panel .ip-adj-group[data-group="lens"]');
      const openGroup = async () => { document.querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click()); await wait(100); const g = group(); if (g?.querySelector('.ip-adj-body')?.hidden) { g.querySelector('.ip-adj-gh').click(); await wait(100); } return group(); };
      lib.setSelection([jpg.id]); await wait(400);
      let g = await openGroup();
      const fast = !!${S}.adjust.fast;
      const out = { fast, group: !!g, title: g?.querySelector('.ip-adj-gh')?.textContent || '', switchLabel: g?.querySelector('.ip-lens-switch .ip-raw-label')?.textContent || '',
        switchOff: !g?.querySelector('.ip-lens-switch input')?.checked, manual: g?.querySelectorAll('.ip-lens-manual input[type=range]').length || 0,
        manualDisabled: [...(g?.querySelectorAll('.ip-lens-manual input[type=range]') || [])].every((r) => r.disabled), hint: g?.querySelector('.ip-lens-mhint')?.textContent || '' };
      // the panel says the typing is kept at once and the files change only when written (1.37.1)
      out.safe = document.querySelector('.info-panel .ip-safe')?.textContent || '';
      // by hand, stored and checked (clamped, a too long profile name cut)
      await lib.describe([jpg.id], { adjust: { manVert: 250, manDist: -30, manMid: 12.6 } }); await wait(300);
      out.stored = adj();
      // the profile: the photo says no lens here; chosen by hand from the list
      await lib.describe([jpg.id], { adjust: { lens: 1, lensId: 'Canon|Canon EF 50mm f/1.8 II', lensF: 500, lensN: 40, lensC: 100 } }); await wait(400);
      g = await openGroup();
      out.name = g?.querySelector('.ip-lens-name strong')?.textContent || '';
      out.facts = g?.querySelector('.ip-lens-facts')?.textContent || '';
      out.profileSliders = [...(g?.querySelectorAll(':scope > .ip-adj-body > .ip-adj input[type=range]') || [])].map((r) => r.dataset.adjust).join();
      g?.querySelector('.ip-lens-pick')?.click();
      let dlg = null;
      for (let i = 0; i < 40 && !(dlg = document.querySelector('.lens-picker')); i++) await wait(100);
      out.picker = !!dlg;
      out.all = dlg?.querySelector('.lp-status')?.textContent || '';
      const search = dlg?.querySelector('.lp-search');
      if (search) { search.value = 'rf 16'; search.dispatchEvent(new Event('input')); await wait(100); }
      out.rows = [...(dlg?.querySelectorAll('.lp-row[data-id]:not([data-id=""])') || [])].map((r) => r.querySelector('.lp-name').textContent);
      dlg?.querySelector('.lp-row[data-id*="RF 16mm F2.8"]')?.click();
      dlg?.querySelector('.cm-actions .btn-primary')?.click();
      await wait(800);
      out.chosen = adj().lensId || '';
      out.kept = adj().manVert;
      out.key = ${S}.adjust.keyOf ? ${S}.adjust.keyOf(adj()) : '';
      // the profile's switch off: the profile goes, what was done by hand stays
      await lib.describe([jpg.id], { adjust: { lens: 0, lensId: 0, lensF: 0, lensN: 0, lensC: 0 } }); await wait(300);
      out.after = adj();
      await lib.describe([jpg.id], { adjust: { manVert: 0, manDist: 0, manMid: 0 } }); await wait(300);
      out.cleared = lib.byId.get(jpg.id).aj || '';
      lib.clearSelection();
      return out;
    })()`);
    check(/Saved as you type/.test(ln.safe) && /files change only when you write/.test(ln.safe) && ln.group && /Lens/.test(ln.title) && /lens profile/.test(ln.switchLabel) && ln.switchOff && ln.manual === 8 && (ln.fast || (ln.manualDisabled && /graphics card/.test(ln.hint)))
      && ln.stored.manVert === 100 && ln.stored.manDist === -30 && ln.stored.manMid === 13
      && /EF 50mm f\/1\.8 II/.test(ln.name) && /50 mm/.test(ln.facts) && /ƒ\/4/.test(ln.facts) && ln.profileSliders === 'lensDist,lensVig,lensCa'
      && ln.picker && /1,5\d\d/.test(ln.all) && ln.rows.length >= 1 && /Canon RF 16mm/.test(ln.rows[0]) && /RF 16mm F2\.8 STM/.test(ln.chosen) && ln.kept === 100
      && !ln.after.lens && !ln.after.lensId && ln.after.manVert === 100 && !/man|lens/.test(ln.cleared),
      'the lens: profile switch and corrections by hand in Adjustments (needing the graphics card), checked when stored, a profile chosen among all of Lensfun\'s by searching, the switch off leaving what was done by hand', JSON.stringify(ln));
    // undo and redo of the metadata in the catalog: Ctrl+Z outside a field, Ctrl+Shift+Z, the panel's button
    const ur = await js(`(async () => {
      const lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const ids = [${md.jpg.id}, ${md.raw.id}];
      lib.setSelection(ids); await wait(400); document.querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click()); 
      const i = document.querySelector('.desc-input[data-desc="city"]'); i.focus(); i.value = 'Porto Alegre'; i.blur(); await wait(300);
      const city = () => ids.map((id) => JSON.parse(lib.byId.get(id).ed || '{}').city).join();
      const changed = city();
      const button = document.querySelector('.desc-undo')?.textContent || '';
      const key = (shift) => { document.activeElement?.blur(); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, shiftKey: shift, bubbles: true })); };
      key(false); await wait(400);
      const undone = city(), field = document.querySelector('.desc-input[data-desc="city"]')?.value;
      key(true); await wait(400);
      const redone = city();
      document.querySelector('.desc-undo')?.click(); await wait(400);
      const back = city();
      const db = await ${S}.host.library.items(ids);
      lib.clearSelection();
      return { changed, button, undone, field, redone, back, db: db.map((x) => JSON.parse(x.ed || '{}').city).join() };
    })()`);
    check(ur.changed === 'Porto Alegre,Porto Alegre' && ur.undone === 'Santa Maria,Santa Maria' && ur.field === 'Santa Maria' && ur.redone === 'Porto Alegre,Porto Alegre'
      && ur.back === 'Santa Maria,Santa Maria' && ur.db === ur.back && /Cidade|City/.test(ur.button),
      'metadata undo/redo (catalog): Ctrl+Z, Ctrl+Shift+Z and the panel’s button put the values back on every photo', JSON.stringify(ur));
    // the info panel: the same order for one and many, sections that fold with a summary, keywords as chips
    // (added to each photo's own list, undone in one step), "N different ▾" to pick one value for all, Next photo
    const pn = await js(`(async () => {
      const lib = ${S}.library, v = window.__lionphotos.views.photos, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const OPEN = () => document.querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click());
      const kw = (id) => JSON.parse(lib.byId.get(id).ed || '{}').keywords || [];
      const ids = [${md.jpg.id}, ${md.raw.id}];
      lib.setSelection([ids[0]]); await wait(500); OPEN();
      const order1 = [...document.querySelectorAll('.info-panel .ip-sec')].map((x) => x.dataset.sec).join();
      // the photo has a title: the title large, the file's name small under it
      const name = document.querySelector('.info-panel .ip-name')?.textContent, fileName = document.querySelector('.info-panel .ip-file')?.textContent;
      // folded: a summary
      const placeHead = document.querySelector('.ip-sec[data-sec="place"] .ip-sec-h');
      placeHead.click(); await wait(50);
      const summary = document.querySelector('.ip-sec[data-sec="place"] .ip-sum')?.textContent || '';
      placeHead.click(); await wait(50);
      lib.setSelection(ids); await wait(500); OPEN();
      const order2 = [...document.querySelectorAll('.info-panel .ip-sec')].map((x) => x.dataset.sec).join();
      const input = document.querySelector('.ip-kw-in');
      input.focus(); input.value = 'ufsm'; input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(400);
      const added = ids.map((id) => kw(id).join('|'));
      const undoOne = lib.describeUndo?.keys?.join();
      [...document.querySelectorAll('.ip-kw-chip')].find((c) => c.textContent.startsWith('ufsm'))?.querySelector('button')?.click(); await wait(400);
      const removed = ids.map((id) => kw(id).join('|'));
      // different titles: "2 different ▾" lists them; picking one puts it on both
      await lib.describe([ids[0]], { edits: { headline: 'Título A' } }); await lib.describe([ids[1]], { edits: { headline: 'Título B' } });
      lib.clearSelection(); await wait(100); lib.setSelection(ids); await wait(500); OPEN();
      const mixed = document.querySelector('.desc-input[data-desc="headline"]')?.closest('.desc-field')?.querySelector('.ip-mixed');
      const mixedText = mixed?.textContent || '';
      mixed?.click(); await wait(100);
      [...document.querySelectorAll('.ctx-item')].find((b) => b.textContent.includes('Título B'))?.click(); await wait(500);
      const picked = ids.map((id) => JSON.parse(lib.byId.get(id).ed || '{}').headline).join();
      // Next photo: Alt+↓ in a field moves on, the same field keeps the focus
      const first = v.list[0].id, second = v.list[1].id;
      lib.setSelection([first]); v.focusId = first; await wait(500); OPEN();
      const city = document.querySelector('.desc-input[data-desc="city"]'); city.focus();
      city.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true })); await wait(700);
      const moved = [...lib.selection].join() === String(second), refocused = document.activeElement?.dataset?.desc;
      document.activeElement?.blur(); lib.clearSelection();
      await lib.describe(ids, { edits: { headline: 'Escolas no Planetário' } });
      return { order1, order2, name, nameOk: name === 'Escolas no Planetário' && fileName === lib.byId.get(ids[0]).name, summary, added, undoOne, removed, mixedText, picked, moved, refocused };
    })()`);
    check(pn.order1 === 'organize,adjust,describe,place,file' && pn.order2 === 'organize,adjust,describe,place,files' && pn.nameOk && /Santa Maria|Planetário/.test(pn.summary)
      && pn.added.every((k) => k === 'astronomia|escolas|ufsm') && pn.undoOne === 'keywords' && pn.removed.every((k) => k === 'astronomia|escolas')
      && /2/.test(pn.mixedText) && pn.picked === 'Título B,Título B' && pn.moved && pn.refocused === 'city',
      'info panel: same order for one and many, a folded summary, keyword chips on each list, pick one of the different values, Next photo keeps the field', JSON.stringify(pn));
    // adjustments: a slider moves (catalog only, the tile shows "edited"), Ctrl+Z undoes it; an edited copy is
    // saved next to the original (typed code; drawn by the same shader), found by the scan; undone to the Bin
    const ad = await js(`(async () => {
      const lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const OPEN = () => document.querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click());
      const it = lib.items.filter((x) => x.ext === 'jpg' && x.thumb === 1 && !/-edited/.test(x.name))[4];
      window.__lionphotos.views.photos.focusId = it.id; lib.setSelection([it.id]); window.__lionphotos.views.photos.reveal(it.id); await wait(500); OPEN();
      const range = document.querySelector('.ip-adj-range[data-adjust="exposure"]');
      range.value = '50'; range.dispatchEvent(new Event('input')); await wait(300);
      const live = !!document.querySelector('.info-thumb canvas.ip-live');
      range.dispatchEvent(new Event('change')); await wait(600);
      // kept by the catalog's thread: a moment more on a busy machine
      for (let i = 0; i < 30 && !lib.byId.get(it.id).aj; i++) await wait(100);
      const aj = lib.byId.get(it.id).aj;
      const badge = !!document.querySelector('.view-photos [data-id="' + it.id + '"] .tile-edited, .view-photos [data-id="' + it.id + '"] .row-edited'), edited = !!document.querySelector('.info-panel .ip-edited');
      const summary = document.querySelector('.ip-sec[data-sec="adjust"] .ip-sum')?.textContent || '';
      // kept on disk (in the catalog): the next sessions show it at once
      await wait(300);
      const probe = new Image(); probe.src = ${S}.adjust.storedUrl(it, { exposure: 50 });
      const stored = await probe.decode().then(() => probe.naturalWidth > 0, () => false);
      document.activeElement?.blur();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })); await wait(500);
      const undone = lib.byId.get(it.id).aj;
      await lib.describe([it.id], { adjust: { exposure: 50, saturation: -100 } });
      // the copy, drawn as the page draws it
      const a = ${S}.adjust, url = ${S}.thumbs.mediaUrl(it);
      const before = await a.histogram(url, null), after = await a.histogram(url, { exposure: 50, saturation: -100 });
      const blob = await a.blob(url, { exposure: 50, saturation: -100 });
      const data = new Uint8Array(await blob.arrayBuffer());
      const view = await ${S}.host.ops.prepare('saveEdited', { items: [{ id: it.id, data }] });
      const res = await ${S}.host.ops.commit(view.id, view.code);
      await lib.scan(); for (let i = 0; i < 60 && lib.state !== 'idle'; i++) await wait(100);
      const copy = lib.items.find((x) => x.name === it.name.replace(/\.[^.]+$/, '') + '-edited.jpg');
      await lib.describe([it.id], { adjust: null });
      lib.clearSelection();
      const mean = (b) => b ? b.reduce((s, v, i) => s + v * i, 0) / Math.max(1, b.reduce((s, v) => s + v, 0)) : 0;
      return { id: it.id, path: it.path, name: it.name, live, aj, badge, edited, summary, stored, undone, brighter: mean(after) > mean(before), bytes: data.length, title: view.title, res: { ok: res.ok, saved: res.saved, names: res.names, opId: res.opId }, copy: copy?.path || null };
    })()`);
    const copyBytes = ad.copy && fs.existsSync(ad.copy) ? fs.readFileSync(ad.copy) : null;
    const origBytes = fs.readFileSync(ad.path);
    check(ad.aj === '{"exposure":50}' && ad.badge && ad.edited && /\+1/.test(ad.summary) && ad.stored && !ad.undone && ad.brighter,
      'adjustments: exposure in the catalog only, the tile and the panel say "edited", Ctrl+Z undoes it, the shader brightens', JSON.stringify({ aj: ad.aj, badge: ad.badge, edited: ad.edited, summary: ad.summary, stored: ad.stored, undone: ad.undone, live: ad.live, brighter: ad.brighter }));
    const unc = ad.res.opId ? await op('undo', { opId: ad.res.opId }) : null;
    // the curves (as in digiKam): a point added on the curve and dragged up brightens the photo; kept in the
    // catalog, drawn by the shader (and by the processor), the group says it changed; Ctrl+Z undoes it
    const crv = await js(`(async () => { try {
      const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const it = lib.items.filter((x) => x.ext === 'jpg' && x.thumb === 1 && !/-edited/.test(x.name))[5];
      window.__lionphotos.views.photos.focusId = it.id; lib.setSelection([it.id]); window.__lionphotos.views.photos.reveal(it.id); await wait(500);
      document.querySelectorAll('.ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click()); await wait(100);
      const head = () => document.querySelector('.ip-adj-group[data-group="curves"] .ip-adj-gh');
      if (head()?.getAttribute('aria-expanded') !== 'true') head().click();
      await wait(200);
      const canvas = document.querySelector('.ip-adj-group[data-group="curves"] .crv-canvas');
      const res = { tabs: [...document.querySelectorAll('.crv-tabs .seg')].map((b) => b.textContent).join('|'), drawn: canvas?.width > 0 };
      const r = canvas.getBoundingClientRect();
      const ev = (type, fx, fy) => canvas.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: r.left + r.width * fx, clientY: r.top + r.height * fy }));
      ev('pointerdown', 0.5, 0.5); await wait(50);
      ev('pointermove', 0.5, 0.3); await wait(50);
      ev('pointerup', 0.5, 0.3); await wait(800);
      for (let i = 0; i < 30 && !lib.byId.get(it.id).aj; i++) await wait(100); // a busy machine
      await wait(200);
      const aj = JSON.parse(lib.byId.get(it.id).aj || '{}');
      res.curves = aj.curves;
      res.groupChanged = !!document.querySelector('.ip-adj-group[data-group="curves"] .ip-adj-dot');
      const a = s.adjust, url = s.thumbs.mediaUrl(it);
      const mean = (b) => b ? b.reduce((x, v, i) => x + v * i, 0) / Math.max(1, b.reduce((x, v) => x + v, 0)) : 0;
      res.brighter = mean(await a.histogram(url, { curves: aj.curves })) > mean(await a.histogram(url, null));
      // the processor draws the same (no graphics card)
      const { adjustPixels } = await import('/src/workbench/services/adjust/browser/adjustService.js');
      const img = new ImageData(new Uint8ClampedArray([128, 128, 128, 255]), 1, 1);
      res.cpu = adjustPixels(img, { curves: aj.curves }).data[0];
      document.activeElement?.blur();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })); await wait(500);
      res.undone = !JSON.parse(lib.byId.get(it.id).aj || '{}').curves;
      lib.clearSelection();
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(crv.tabs === 'RGB|Red|Green|Blue' && crv.drawn && Array.isArray(crv.curves?.rgb) && crv.curves.rgb.length === 3 && crv.curves.rgb[1][1] > crv.curves.rgb[1][0] + 20
      && crv.groupChanged && crv.brighter && crv.cpu > 150 && crv.undone,
      'curves (as in digiKam): RGB, red, green, blue; a point added and dragged up brightens the photo (graphics card and processor), kept in the catalog; Ctrl+Z undoes it', JSON.stringify(crv));
    check(ad.res.ok && ad.res.saved === 1 && copyBytes && copyBytes[0] === 0xff && copyBytes.includes(Buffer.from('Exif')) && fs.readFileSync(ad.path).equals(origBytes)
      && unc?.res?.ok && !fs.existsSync(ad.copy),
      'save edited copy: a new JPEG next to the original with its EXIF, found by the scan; the original untouched; undo sends the copy to the Recycle Bin', JSON.stringify({ res: ad.res, copy: ad.copy && path.basename(ad.copy), bytes: ad.bytes, undo: unc?.res }));

    // duplicate (1.28.0): Ctrl+D on a photo, the typed code; a copy next to it with the same bytes and dates, in
    // the catalog at once with its thumbnail and mark, and selected; undo sends it to the Recycle Bin
    {
      const dp = await js(`(async () => {
        const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.layout.openView('photos'); await wait(300);
        const it = lib.items.find((x) => x.kind === 1 && /\.jpe?g$/i.test(x.name) && !/[(]copy/.test(x.name) && x.thumb === 1);
        await lib.setMark([it.id], 1);
        lib.setSelection([it.id]); await wait(100);
        document.querySelector('.view-photos .vs-scroller').dispatchEvent(new KeyboardEvent('keydown', { key: 'd', ctrlKey: true, bubbles: true }));
        let box = null;
        for (let i = 0; i < 50 && !(box = document.querySelector('.cm-overlay .cm-code')); i++) await wait(100);
        if (!box) return { dialog: false };
        const title = document.querySelector('.cm-overlay h2')?.textContent;
        const code = [...box.querySelectorAll('span')].map((x) => x.textContent).join('');
        const input = document.querySelector('.cm-overlay .cm-input');
        input.value = code; input.dispatchEvent(new Event('input'));
        document.querySelector('.cm-overlay .cm-actions .btn-primary').click();
        const name = it.name.replace(/(\.[^.]+)$/, ' (copy)$1');
        let copy = null;
        for (let i = 0; i < 80 && !(copy = lib.items.find((x) => x.name === name)); i++) await wait(100);
        await wait(200);
        const hist = await s.host.ops.history();
        const out = { dialog: true, title, path: it.path, copy: copy && { path: copy.path, thumb: copy.thumb, mark: copy.mark, sameDate: copy.taken === it.taken && copy.mtime === it.mtime }, selected: !!copy && lib.selection.has(copy.id), opId: hist.find((o) => o.kind === 'duplicate')?.id || null };
        await lib.setMark([it.id], 0);
        lib.clearSelection();
        return out;
      })()`);
      const same = dp.copy && fs.existsSync(dp.copy.path) && fs.readFileSync(dp.copy.path).equals(fs.readFileSync(dp.path));
      const und = dp.opId ? await op('undo', { opId: dp.opId }) : null;
      await js(`${S}.library.scan().then(() => true)`); await idle();
      check(dp.dialog && /Duplicate 1 item/.test(dp.title) && same && dp.copy.thumb === 1 && dp.copy.mark === 1 && dp.copy.sameDate && dp.selected && und?.res?.ok && !fs.existsSync(dp.copy.path),
        'duplicate: Ctrl+D and the typed code; a copy next to the photo (same bytes and dates), with its thumbnail and mark, selected; undo sends it to the Recycle Bin', JSON.stringify({ ...dp, same, undo: und?.res }));
    }

    // the catalog kept with the collection (.lionphotos): written there with paths relative to it; written on
    // "another computer" (an album renamed there), it is read here after the next scan
    {
      const PC = path.join(FOLDER, '.lionphotos');
      const made = await js(`(async () => {
        const s = ${S}, L = s.labels, lib = s.library;
        const folder = [...new Set(lib.allItems.map((x) => x.folder).filter(Boolean))][0];
        const id = await L.save({ type: 'album', name: 'Portátil' });
        await L.link({ folders: [folder], add: [id] });
        const st = await host.portable.saveNow();
        return { id, folder, state: st.state, enabled: st.enabled };
      })()`);
      // written by the catalog's own queue: a moment for the last file (slow disks)
      for (let i = 0; i < 30 && !['catalog.json', 'faces.json', 'collection.json'].every((n) => fs.existsSync(path.join(PC, n))); i++) await new Promise((r) => setTimeout(r, 100));
      const cat = fs.existsSync(path.join(PC, 'catalog.json')) ? JSON.parse(fs.readFileSync(path.join(PC, 'catalog.json'), 'utf8')) : null;
      const info = fs.existsSync(path.join(PC, 'collection.json')) ? JSON.parse(fs.readFileSync(path.join(PC, 'collection.json'), 'utf8')) : null;
      const label = cat?.labels.find((l) => l.name === 'Portátil');
      const relative = !!cat && !JSON.stringify(cat).includes(JSON.stringify(FOLDER).slice(1, -1)) && cat.links.some((l) => l[0] === label?.uid && l[2] === made.folder.split(path.sep).join('/'));
      const extras = ['README.txt', '.nomedia', '.metadata_never_index', 'faces.json'].every((n) => fs.existsSync(path.join(PC, n)));
      // another computer renames the album and writes the folder's catalog later
      if (cat && label) {
        label.name = 'Portátil (outro PC)';
        cat.rev = (cat.rev || 0) + 1;
        cat.updatedAt = Date.now();
        fs.writeFileSync(path.join(PC, 'catalog.json'), JSON.stringify(cat));
        fs.writeFileSync(path.join(PC, 'collection.json'), JSON.stringify({ ...info, updatedAt: cat.updatedAt, updatedBy: 'OUTRO-PC' }));
      }
      const back = await js(`(async () => {
        const s = ${S}, L = s.labels, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        await s.library.scan();
        let got = null;
        for (let i = 0; i < 60 && !(got = L.ofType('album').find((a) => a.name === 'Portátil (outro PC)')); i++) await wait(150);
        const toast = [...document.querySelectorAll('.toast')].map((t) => t.textContent).find((t) => /read from its folder/.test(t)) || '';
        const same = got?.id === ${made.id};
        if (got) await L.remove(got.id);
        return { renamed: !!got, same, toast: toast.slice(0, 120) };
      })()`);
      check(made.enabled && made.state === 'saved' && label && relative && extras && info?.updatedBy && back.renamed && back.same && /OUTRO-PC/.test(back.toast),
        'catalog with the collection: written in its hidden folder with relative paths; written on another computer, it is read here (the same album, renamed)', JSON.stringify({ made, label: !!label, relative, extras, info: info && { updatedBy: info.updatedBy, format: info.format }, back }));
      // open on another computer (1.41.0): its lock in the folder makes this one stand back, until it is used here anyway
      fs.writeFileSync(path.join(PC, 'lock'), JSON.stringify({ host: 'OUTRO-PC', pid: 1, at: Date.now() }));
      const lk = await js(`(async () => {
        const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        await s.library.scan();
        for (let i = 0; i < 60 && s.portable.status.state !== 'locked'; i++) await wait(150);
        const locked = { state: s.portable.status.state, by: s.portable.status.by, toast: [...document.querySelectorAll('.toast')].some((x) => /another computer/.test(x.textContent)) };
        await s.portable.takeOver();
        for (let i = 0; i < 60 && s.portable.status.state === 'locked'; i++) await wait(150);
        return { locked, after: s.portable.status.state };
      })()`);
      const lockNow = (() => { try { return JSON.parse(fs.readFileSync(path.join(PC, 'lock'), 'utf8')); } catch { return null; } })();
      check(lk.locked.state === 'locked' && lk.locked.by === 'OUTRO-PC' && lk.locked.toast && lk.after !== 'locked' && lockNow?.host === os.hostname(),
        'a collection open on another computer (its lock in the folder): this one stands back and says so; "Use here anyway" takes it', JSON.stringify({ lk, lockHost: lockNow?.host }));
    }

    // export photos (1.23.0): Ctrl+E opens the dialog; the names carry the photographer; the typed code; each photo
    // drawn with its adjustments and crop, with the sRGB profile and the author; the originals untouched; undo
    // sends the exported files to the Recycle Bin
    {
      const EXP = path.join(path.dirname(FOLDER), path.basename(FOLDER) + '-export');
      fs.rmSync(EXP, { recursive: true, force: true }); fs.mkdirSync(EXP);
      const xp = await js(`(async () => {
        const lib = ${S}.library, v = window.__lionphotos.views.photos, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        ${S}.layout.openView('photos'); lib.setFilter({ query: '', labelId: 0 }); await wait(300);
        const list = lib.items.filter((x) => x.ext === 'jpg' && x.thumb === 1 && !/-edited/.test(x.name)).slice(5, 7)
          .sort((a, b) => (a.taken || a.mtime) - (b.taken || b.mtime) || a.name.localeCompare(b.name));
        await lib.describe([list[0].id], { author: 'Carla Mendes', adjust: { exposure: 30, crop: [0, 0, 5000, 5000] } }, { history: false });
        await lib.describe([list[1].id], { author: '' }, { history: false });
        localStorage.setItem('lionphotos.export.last', JSON.stringify({ dest: ${JSON.stringify(EXP)}, subfolder: false, format: 'jpeg', quality: 90, size: 'original', sharpen: 'screen', metadata: 'noGps', pattern: '{data}-{álbum}-{fotógrafo}-{nº}', preset: '' }));
        lib.setSelection(list.map((x) => x.id)); v.scroller.focus();
        v.scroller.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', ctrlKey: true, bubbles: true }));
        let dlg = null;
        for (let i = 0; i < 30 && !(dlg = document.querySelector('.xp-dialog')); i++) await wait(100);
        if (!dlg) return { dialog: false };
        // compact at first: "More options" opens the file, the names, the metadata
        const compact = !dlg.querySelector('.xp-pattern') && !!dlg.querySelector('.xp-brief');
        if (compact) { dlg.querySelector('.xp-more').click(); await wait(250); }
        const work = [...dlg.querySelectorAll('input.text-input')].find((x) => /álbum|album/i.test(x.placeholder));
        work.value = 'Formatura'; work.dispatchEvent(new Event('input')); await wait(600);
        const preview = [...dlg.querySelectorAll('.xp-names li')].map((li) => li.textContent);
        const title = dlg.querySelector('#xp-title').textContent;
        dlg.querySelector('.cm-actions .btn-primary').click();
        let codeBox = null;
        for (let i = 0; i < 50 && !(codeBox = document.querySelector('.cm-overlay .cm-code')); i++) await wait(100);
        if (!codeBox) return { dialog: true, preview, code: false };
        const code = [...codeBox.querySelectorAll('span')].map((x) => x.textContent).join('');
        const input = document.querySelector('.cm-overlay .cm-input');
        input.value = code; input.dispatchEvent(new Event('input'));
        const items = [...document.querySelectorAll('.cm-overlay .cm-items li .cm-item-label')].map((x) => x.textContent);
        document.querySelector('.cm-overlay .cm-actions .btn-primary').click();
        let toast = null;
        for (let i = 0; i < 200 && !(toast = [...document.querySelectorAll('.toast-success, .toast-warning')].find((x) => /Formatura|export/i.test(x.textContent))); i++) await wait(100);
        const hist = await ${S}.host.ops.history();
        const op = hist.find((o) => o.kind === 'exportPhotos');
        lib.clearSelection();
        return { dialog: true, title, preview, items, toast: toast?.textContent || null, opId: op?.id || null, undoable: !!op?.undoable, orig: list.map((x) => x.path), ids: list.map((x) => x.id) };
      })()`);
      const files = fs.existsSync(EXP) ? fs.readdirSync(EXP).filter((n) => !n.startsWith('.')).sort() : [];
      const { jpegSegments: segsOf } = require('../src/platform/library/node/metadataWriter');
      const dims = (b) => { const sg = segsOf(b).segs.find((x) => x.marker >= 0xc0 && x.marker <= 0xc2); return sg ? [sg.body.readUInt16BE(3), sg.body.readUInt16BE(1)] : null; };
      const f0 = files[0] ? fs.readFileSync(path.join(EXP, files[0])) : null;
      const f1 = files[1] ? fs.readFileSync(path.join(EXP, files[1])) : null;
      const o0 = xp.orig ? fs.readFileSync(xp.orig[0]) : null;
      const d0 = f0 && dims(f0), dOrig = o0 && dims(o0);
      const icc = f0 && segsOf(f0).segs.some((x) => x.marker === 0xe2 && x.body.toString('latin1', 0, 11) === 'ICC_PROFILE');
      check(xp.dialog && /2/.test(xp.title) && /Formatura-Carla-Mendes-001\.jpg$/.test(xp.preview?.[0] || '') && /Formatura-002\.jpg$/.test(xp.preview?.[1] || '')
        && files.length === 2 && files[0] === xp.preview[0] && files[1] === xp.preview[1] && xp.items?.[0] === files[0],
        'export: Ctrl+E opens the dialog; the names (date, album, photographer, number; no author, no hyphen left) are the ones written', JSON.stringify({ title: xp.title, preview: xp.preview, files, items: xp.items, code: xp.code }));
      check(f0 && d0 && dOrig && Math.abs(d0[0] - Math.round(dOrig[0] / 2)) <= 2 && Math.abs(d0[1] - Math.round(dOrig[1] / 2)) <= 2 && icc && f0.toString('utf8').includes('Carla Mendes')
        && f1 && dims(f1)?.[0] === dims(fs.readFileSync(xp.orig[1]))?.[0] && fs.readFileSync(xp.orig[0]).equals(o0),
        'export: the crop drawn (half by half), the sRGB profile and the author in the file, the uncropped one at full size; the original untouched', JSON.stringify({ d0, dOrig, d1: f1 && dims(f1), icc, toast: xp.toast }));
      const unx = xp.opId ? await op('undo', { opId: xp.opId }) : null;
      const left = fs.existsSync(EXP) ? fs.readdirSync(EXP).filter((n) => !n.startsWith('.')) : [];
      check(xp.undoable && unx?.res?.ok && unx.res.restored === 2 && !left.length, 'export undone: the exported files go to the Recycle Bin', JSON.stringify({ res: unx?.res, left }));
      await js(`${S}.library.describe(${JSON.stringify(xp.ids || [])}, { author: '', adjust: null }, { history: false }).then(() => true)`);
      fs.rmSync(EXP, { recursive: true, force: true });
    }
    {
      // the marks in the panel: a named group of three large buttons, each with its name
      await js(`(${S}.photos?.clearSelection?.(), document.querySelector('.tile')?.click(), true)`); await wait(600);
      const mb = await js(`(() => { const b = [...document.querySelectorAll('.info-panel .ip-markbar .mark-btn.is-big')]; return { n: b.length, h: Math.min(...b.map((x) => x.offsetHeight)), names: b.every((x) => x.querySelector('.mark-name')?.textContent), keys: b.map((x) => { const k = x.querySelector('.mark-key'); return k && k.offsetWidth ? k.textContent : ''; }).join(''), label: !!document.querySelector('.ip-markbar-label')?.textContent }; })()`);
      check(mb.n === 3 && mb.h >= 44 && mb.names && mb.label && mb.keys === '123', 'the marks in the panel: a named group of three large buttons with their names and keys (1, 2, 3)', JSON.stringify(mb));
    }
    {
      // the marks are in every tab
      const only = await js(`(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)), lib = ${S}.library, out = {};
        lib.setSelection([lib.view('main').find((x) => x.kind === 1).id]); await w(300);
        for (const tab of ['organize', 'adjust', 'describe', 'info']) { document.querySelector('.info-panel .ip-rail [data-tab="' + tab + '"]')?.click(); await w(250); out[tab] = !!document.querySelector('.info-panel .ip-markbar'); }
        localStorage.setItem('lionphotos.panel.tab', 'all'); return out; })()`);
      check(only.organize && only.adjust && only.describe && only.info, 'the marks are at hand in every tab of the panel: Organize, Adjust, Describe and Info', JSON.stringify(only));
    }
    {
      // the rail's first button: ">" folds the panel, "<" opens it
      const fold = await js(`(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)), b = () => document.querySelector('.info-panel .ip-rail-fold'), p = document.querySelector('.info-panel');
        const o = { open0: b()?.getAttribute('aria-expanded'), inBar: !!document.querySelector('.view-photos .photos-toolbar .info-toggle') };
        b().click(); await w(350); o.folded = p.classList.contains('is-folded') && b().getAttribute('aria-expanded') === 'false';
        b().click(); await w(350); o.back = !p.classList.contains('is-folded') && b().getAttribute('aria-expanded') === 'true'; return o; })()`);
      check(fold.open0 === 'true' && !fold.inBar && fold.folded && fold.back, 'the panel is folded and opened by the first button of its rail (no "i" in the bar)', JSON.stringify(fold));
    }
    {
      // nothing selected: each tab says so for its task, over a faint sketch of what it shows ("---" for the data)
      const none = await js(`(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)), lib = ${S}.library, keep = [...lib.selection], pv = ${S}.layout.views?.photos; lib.clearSelection(); await w(400);
        const o = {};
        for (const tab of ['organize', 'adjust', 'describe', 'info']) { localStorage.setItem('lionphotos.panel.tab', tab); document.querySelector('.info-panel .ip-rail-names').click(); await w(250);
          const e = document.querySelector('.info-panel .info-empty.is-sketch'); o[tab] = [e?.dataset.kind, e?.querySelector('.ip-ph-say strong')?.textContent || '', e?.querySelector('.ip-ph')?.getAttribute('aria-hidden'), e?.querySelector('.ip-ph')?.children.length || 0].join('|'); }
        o.dashes = [...document.querySelectorAll('.info-panel .ip-ph-rows span:nth-child(even)')].every((x) => x.textContent === '---') && document.querySelectorAll('.info-panel .ip-ph-rows span').length === 22;
        localStorage.setItem('lionphotos.panel.tab', 'all'); lib.setSelection(keep); await w(400); return o; })()`);
      check(/^organize\|No file is selected to organize\.\|true\|[5-9]/.test(none.organize) && /^adjust\|No file is selected to adjust/.test(none.adjust) && /^describe\|No file is selected to describe/.test(none.describe)
        && /^info\|No file is selected to show information and metadata/.test(none.info) && none.dashes,
        'the panel with nothing selected: each tab says there is no file for its task, over a faint sketch of what it shows ("---" for the data)', JSON.stringify(none));
    }
    {
      // the category in Organize: a named group of three large buttons, the third called "Undefined"
      const cat = await js(`(() => { const g = document.querySelector('.info-panel .ip-sphere'); const b = [...(g?.querySelectorAll('.ip-seg-btn') || [])];
        return { label: g?.querySelector('.ip-sphere-label')?.textContent || '', names: b.map((x) => x.querySelector('.ip-seg-name')?.textContent).join('|'), h: Math.min(...b.map((x) => x.offsetHeight)), icons: b.every((x) => x.querySelector('.ip-seg-ic svg')), oneLine: new Set(b.map((x) => x.offsetTop)).size === 1 && b.every((x) => getComputedStyle(x).flexDirection === 'row'), fits: b.every((x) => { const n = x.querySelector('.ip-seg-name'); return n.scrollWidth <= n.clientWidth; }) }; })()`);
      check(cat.label === 'Category' && cat.names === 'Personal|Professional|Undefined' && cat.h >= 40 && cat.icons && cat.oneLine && cat.fits, 'the category in Organize: a named group of three buttons in one line, icon and name whole; the third is "Undefined"', JSON.stringify(cat));
    }
    {
      // the panel stays as the person left it: folded, a selection does not open it; open, it comes back open
      const rest = await js(`(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)), lib = ${S}.library, pv = window.__lionphotos.views.photos, keep = [...lib.selection];
        const o = {}; const fold = () => document.querySelector('.info-panel .ip-rail-fold');
        if (pv.infoOpen) { fold().click(); await w(300); }
        lib.clearSelection(); await w(200); lib.setSelection([lib.view('main').find((x) => x.kind === 1).id]); await w(500);
        o.staysFolded = !pv.infoOpen && document.querySelector('.info-panel').classList.contains('is-folded') && localStorage.getItem('lionphotos.infoPanel') === '0';
        fold().click(); await w(300);
        o.opensByHand = pv.infoOpen && !document.querySelector('.info-panel').classList.contains('is-folded') && localStorage.getItem('lionphotos.infoPanel') === '1';
        lib.setSelection(keep); await w(300); return o; })()`);
      check(rest.staysFolded && rest.opensByHand, 'the panel stays folded when photos are selected; it opens only by hand, and its state is remembered', JSON.stringify(rest));
    }
    const { jpegSegments } = require('../src/platform/library/node/metadataWriter');
    const { readMetadata } = require('../src/platform/library/node/metadata');
    const jpgBefore = fs.readFileSync(md.jpg.path);
    const sideBefore = (() => { try { return fs.readFileSync(md.raw.path.replace(/\.[^.]+$/, '.xmp'), 'utf8'); } catch { return null; } })();
    const wm = await op('writeMetadata', { ids: [md.jpg.id, md.raw.id] });
    {
      const dg = wm.view.details?.groups || [];
      const vals = (dg[0]?.rows || []).map((r) => r.value);
      check(dg.length === 2 && vals.includes('Carla Mendes') && vals.includes('Escolas no Planetário') && dg.every((g) => g.label && g.rows.length),
        'writing metadata: the confirmation carries what goes into each file, to unfold', JSON.stringify(dg).slice(0, 300));
    }
    const jpgAfter = fs.readFileSync(md.jpg.path);
    const metaAfter = await readMetadata(md.jpg.path, 'jpg', 1, jpgAfter.length);
    const sideFile = md.raw.path.replace(/\.[^.]+$/, '.xmp');
    const side = fs.existsSync(sideFile) ? fs.readFileSync(sideFile, 'utf8') : '';
    const rawStill = fs.statSync(md.raw.path).size;
    const thumbOk = await js(`${S}.host.library.items([${md.jpg.id}]).then((r) => r[0].thumb)`);
    // the JPEG also gets the .xmp next to it (decided 14/11/2026): inside, to travel with it, and alongside
    const jpgSideFile = md.jpg.path.replace(/\.[^.]+$/, '.xmp');
    const jpgSide = fs.existsSync(jpgSideFile) ? fs.readFileSync(jpgSideFile, 'utf8') : '';
    check(jpgSide.includes('Carla Mendes') && jpgSide.includes('Escolas no Planetário'), 'a JPEG gets its metadata inside and in the .xmp next to it too', jpgSideFile.split(/[\\/]/).pop());
    check(wm.res?.ok && wm.res.inside === 1 && wm.res.sidecars === 2 && wm.res.written === 2 && metaAfter.author === 'Carla Mendes' && metaAfter.city === 'Santa Maria' && metaAfter.headline === 'Escolas no Planetário'
      && jpgAfter.subarray(jpegSegments(jpgAfter).sos).equals(jpgBefore.subarray(jpegSegments(jpgBefore).sos)) && thumbOk === 1,
      'written into the JPEG: read back by the metadata reader, the same picture bytes, the thumbnail still valid', JSON.stringify({ res: wm.res && { ok: wm.res.ok, inside: wm.res.inside, sidecars: wm.res.sidecars, failed: wm.res.failed }, author: metaAfter.author, thumbOk }));
    check(side.includes('Carla Mendes') && side.includes('Planetário') && rawStill === 300000, 'a raw file is not touched: a .xmp next to it gets the metadata', sideFile.split(/[\\/]/).pop());
    // undo the writing (typed code): the JPEG is again the very same bytes, the .xmp made goes to the Recycle Bin
    const hist = await js(`${S}.host.ops.history()`);
    const unw = await op('undo', { opId: wm.res?.opId });
    const jpgUndone = fs.readFileSync(md.jpg.path);
    const again = await js(`${S}.host.ops.prepare('undo', { opId: ${wm.res?.opId} }).then(() => 'accepted', () => 'refused')`);
    const metaUndone = await readMetadata(md.jpg.path, 'jpg', 1, jpgUndone.length);
    const sideUndone = fs.existsSync(sideFile) ? fs.readFileSync(sideFile, 'utf8') : null;
    check(hist.find((o) => o.id === wm.res?.opId)?.undoable && unw.res?.ok && unw.res.restored === 3 && jpgUndone.equals(jpgBefore) && sideUndone === sideBefore && (jpgSideFile === sideFile || !fs.existsSync(jpgSideFile))
      && metaUndone.author !== 'Carla Mendes' && again === 'refused',
      'undo the writing: the JPEG is byte for byte as before, the .xmp is again what it was (or goes, if the writing made it) — one shared by the raw file and its JPEG back step by step; once only', JSON.stringify({ res: unw.res, same: jpgUndone.equals(jpgBefore), side: sideUndone === sideBefore, had: sideBefore !== null, again }));
    if (fs.existsSync(sideFile)) fs.renameSync(sideFile, sideFile + '.e2e-done');
    // selecting: a click picks one; once picking (the circle), a click on the photo adds or takes it out
    const sl = await js(`(async () => {
      const lib = ${S}.library, v = window.__lionphotos.views.photos, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      ${S}.layout.openView('photos'); lib.setFilter({ query: '', labelId: 0 }); lib.clearSelection(); await wait(400);
      const ids = v.list.map((x) => x.id).filter((id) => v.tiles.has(id)).slice(0, 4);
      const click = (id) => v.tiles.get(id).dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const sel = () => [...lib.selection].sort((a, b) => a - b).join();
      const ord = (...a) => a.sort((x, y) => x - y).join();
      click(ids[0]); await wait(50); const one = sel();
      click(ids[1]); await wait(50); const replaced = sel();
      v.tiles.get(ids[2]).querySelector('.tile-check').click(); await wait(50); const circle = sel();
      click(ids[3]); await wait(50); const added = sel();
      const showing = v.scroller.classList.contains('is-selecting');
      click(ids[2]); await wait(50); const removed = sel();
      lib.clearSelection(); await wait(50);
      click(ids[0]); await wait(50); const fresh = sel();
      lib.clearSelection();
      return { ok: one === ord(ids[0]) && replaced === ord(ids[1]) && circle === ord(ids[1], ids[2]) && added === ord(ids[1], ids[2], ids[3]) && removed === ord(ids[1], ids[3]) && fresh === ord(ids[0]) && showing,
        one, replaced, circle, added, removed, fresh, showing };
    })()`);
    check(sl.ok, 'selecting: a click picks one; after the circle, clicks on photos add and take out, the selection is kept', JSON.stringify(sl));


    // plugins: install a package (typed code), export an album with it (photos rendered as JPEG, data.js,
    // the page), the page shows every photo with its file name; remove it (Recycle Bin)
    {
      const { dialog: dlg, BrowserWindow: BW } = require('electron');
      const { writeZip } = require('../src/platform/plugins/node/pluginPackage');
      const pdir = path.join(__dirname, '..', 'plugins', 'simple-gallery');
      const files = [];
      (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, e.name); if (e.isDirectory()) walk(q); else files.push({ name: path.relative(pdir, q).split(path.sep).join('/'), data: fs.readFileSync(q) }); } })(pdir);
      const pkg = path.join(OW, 'simple-gallery.lionplugin');
      fs.writeFileSync(pkg, writeZip(files));
      const expDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lionphotos-export-'));
      let next = null;
      const realOpen = dlg.showOpenDialog;
      dlg.showOpenDialog = async () => (next ? { canceled: false, filePaths: [next] } : { canceled: true, filePaths: [] });
      next = pkg;
      const pick = await js(`${S}.host.plugins.pickPackage()`);
      const ins = await op('installPlugin', { token: pick.token });
      const listed = await js(`${S}.plugins.refresh().then((l) => l.map((p) => p.id + '@' + p.version))`);
      const aid = await js(`(async () => { const L = ${S}.labels, lib = ${S}.library; const id = await L.save({ type: 'album', name: 'Export Test' });
        const its = lib.items.filter((x) => x.kind === 1).slice(0, 4); await L.link({ ids: its.map((x) => x.id), add: [id] });
        await lib.describe([its[0].id], { caption: 'Legenda exportada', alt: 'Audiodescrição exportada' });
        // adjusted in LionPhotos (the left half kept, no colour): it must be exported as it is seen here
        const jpg = its.find((x) => x.ext === 'jpg' && x.thumb === 1);
        await lib.describe([jpg.id], { adjust: { saturation: -100, crop: [0, 0, 5000, 10000] } }, { history: false });
        window.__expAdjusted = { id: jpg.id, name: jpg.name, w: jpg.w, h: jpg.h };
        // two photos with the same name in one album (a raw beside its JPEG, or two folders): asked which goes
        const twin = { ...jpg, id: -777, ext: 'cr3', name: jpg.name.replace(/\.[^.]+$/, '.CR3') };
        const P = ${S}.plugins, real = P.itemsOf.bind(P);
        P.itemsOf = (lid, w) => (lid === id ? [...real(lid, w), twin] : real(lid, w));
        const groups = P.sameNames([id]).sort((x, y) => Number(y.items.includes(twin)) - Number(x.items.includes(twin)));
        const { askSameNames, suggested } = await import(new URL('../contrib/plugins/sameNameDialog.js', location.href));
        const asked = askSameNames(${S}, groups); await new Promise((r) => setTimeout(r, 300));
        const dlg = document.querySelector('.sn-dialog');
        window.__sameNames = { groups: groups.length, two: groups[0]?.items.length, dialog: !!dlg, options: dlg?.querySelectorAll('.sn-option').length,
          suggestedAdjusted: suggested(groups[0].items).id === jpg.id, rawTag: !!dlg?.querySelector('.sn-option[data-id="-777"] .sn-tag') };
        dlg?.querySelector('.cm-actions .btn-primary').click();
        const skip = await asked; window.__sameNames.skip = [...(skip || [])];
        P.itemsOf = real;
        return id; })()`);
      const ids = await js(`${S}.plugins.itemsOf(${aid}).map((x) => x.id)`);
      next = expDir;
      const dest = await js(`${S}.host.plugins.pickDestination()`);
      const ex = await op('export', { pluginId: 'simple-gallery', dest: dest.token, collections: [{ labelId: aid, ids }], options: { size: 1600, theme: 'dark' } });
      let out = null;
      // data.js is written from the start: wait for the export to say it is finished (and its .zip)
      const finished = (d2) => { try { return /"finished": true/.test(fs.readFileSync(path.join(d2, 'data.js'), 'utf8')); } catch { return false; } };
      for (let i = 0; i < 160 && !out; i++) { await wait(250); const d = fs.readdirSync(expDir).map((n) => path.join(expDir, n)).find((d2) => fs.statSync(d2).isDirectory() && finished(d2)); if (d && fs.existsSync(`${d}.zip`)) out = d; }
      let page = {};
      if (out) {
        const data = fs.readFileSync(path.join(out, 'data.js'), 'utf8');
        const firstJpg = (() => { const d = path.join(out, 'fotos'); const sub = fs.readdirSync(d)[0]; const f = fs.readdirSync(path.join(d, sub)).find((n) => n.endsWith('.jpg')); return fs.readFileSync(path.join(d, sub, f)); })();
        const w = new BW({ show: false, webPreferences: { sandbox: true } });
        await w.loadFile(path.join(out, 'index.html'));
        await wait(300);
        page = await w.webContents.executeJavaScript(`({ cards: document.querySelectorAll('.card').length, files: [...document.querySelectorAll('.card .file')].map((e) => e.textContent), dark: document.body.classList.contains('dark'), alt: [...document.querySelectorAll('.card img')].map((i) => i.alt), loaded: [...document.querySelectorAll('.card img')].filter((i) => i.complete && i.naturalWidth > 0).length })`);
        w.destroy();
        page.jpeg = firstJpg[0] === 0xff && firstJpg[1] === 0xd8;
        page.zip = fs.existsSync(`${out}.zip`) && fs.statSync(`${out}.zip`).size > fs.statSync(path.join(out, 'data.js')).size;
        page.hasCaption = data.includes('Legenda exportada');
        // a photo that could not be rendered (a raw file without a preview) is listed without a picture
        page.withImage = JSON.parse(data.replace(/^window\.LIONPHOTOS_EXPORT = /, '').replace(/;\s*$/, '')).collections[0].items.filter((i) => i.image).length;
        // the adjusted photo went as it is seen in LionPhotos: cropped to its left half
        const adj = await js('window.__expAdjusted');
        const exported = JSON.parse(data.replace(/^window\.LIONPHOTOS_EXPORT = /, '').replace(/;\s*$/, '')).collections[0].items.find((i) => i.file === adj.name);
        page.adjusted = { was: adj.w / adj.h, is: exported ? exported.imageWidth / exported.imageHeight : 0 };
        page.adjustedOk = !!exported && Math.abs(page.adjusted.is - page.adjusted.was / 2) < 0.02;
        await js(`${S}.library.describe([${adj.id}], { adjust: null }, { history: false })`);
      }
      check(page.adjustedOk, 'a plugin export draws an adjusted photo as it is seen in LionPhotos (its crop)', JSON.stringify(page.adjusted));
      const sn = await js('window.__sameNames');
      check(sn && sn.groups >= 1 && sn.dialog && sn.options >= 2 * sn.groups && sn.suggestedAdjusted && sn.rawTag && sn.skip.length === sn.groups && sn.skip.includes(-777),
        'two photos with the same name in an album: the export asks which one goes (the raw one would go as a JPEG)', JSON.stringify(sn));
      // its tab in the activity bar, right after Projects: its page, the albums to pick; turned off, the tab goes
      const tab = await js(`(async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const bar = document.querySelector('.activitybar');
        const order = [...bar.querySelectorAll('.activity-top .activity-item')].map((b) => b.dataset.view);
        const b = bar.querySelector('[data-view="plugin:simple-gallery"]'); b.click(); await wait(200);
        const v = document.querySelector('.view-plugin');
        const title = v.querySelector('.view-title')?.textContent, cards = v.querySelectorAll('.plg-card').length;
        [...v.querySelectorAll('.plg-card')].find((c) => c.title === 'Export Test')?.querySelector('.plg-pick').click(); await wait(50);
        const btn = v.querySelector('.plg-actions .btn-primary').textContent, active = b.classList.contains('active');
        // checking a collection keeps the page where it was (a small window, scrolled down), the card drawn once
        const one = [...v.querySelectorAll('.plg-card')].find((c) => c.title === 'Export Test');
        v.style.maxHeight = '160px'; v.scrollTop = 120; await wait(50);
        const pickOne = one.querySelector('.plg-pick'); const at = v.scrollTop; pickOne.click(); await wait(80);
        const stay = { at, after: v.scrollTop, same: [...v.querySelectorAll('.plg-card')].includes(one), off: !one.classList.contains('is-on') };
        pickOne.click(); await wait(50); stay.on = one.classList.contains('is-on') && pickOne.getAttribute('aria-pressed') === 'true'; v.style.maxHeight = ''; v.scrollTop = 0;
        // which photos go (all, great and OK, only great): the count of the card and of the export follow; a
        // preview with the cover; Open goes to the album in Photos and Back returns to the plugin's page
        const P = ${S}.plugins, its = P.itemsOf(${aid}, 'all');
        await ${S}.library.setMark([its[0].id], 1); await ${S}.library.setMark([its[1].id], 2); await wait(300);
        const cardOf = () => document.querySelector('.view-plugin .plg-card[data-label="${aid}"]');
        const sub = () => cardOf().querySelector('.lbl-card-body .small')?.textContent;
        const pv = { total: its.length, all: P.itemsOf(${aid}).length };
        document.querySelector('.view-plugin .plg-which [data-which="good"]').click(); await wait(200); pv.good = P.itemsOf(${aid}).length; pv.goodText = sub(); pv.goodIds = P.collectionOf(${aid}).ids.length;
        document.querySelector('.view-plugin .plg-which [data-which="great"]').click(); await wait(200); pv.great = P.itemsOf(${aid}).length; pv.kept = cardOf().classList.contains('is-on');
        cardOf().querySelector('.plg-card-acts .link-button').click(); await wait(300);
        const dlg = document.querySelector('.plg-pv'); pv.dialog = !!dlg && !!dlg.querySelector('.plg-pv-cover img') && dlg.querySelectorAll('.plg-pv-tile').length === 1;
        dlg?.querySelector('.cm-actions .btn-primary').click(); await wait(600);
        pv.opened = ${S}.layout.activeView === 'photos' && ${S}.library.filter.labelId === ${aid} && !document.querySelector('.plg-pv');
        pv.backText = document.querySelector('.label-back-btn')?.textContent || '';
        document.querySelector('.label-back-btn').click(); await wait(500);
        pv.back = ${S}.layout.activeView === 'plugin' && !${S}.library.filter.labelId && cardOf()?.classList.contains('is-on');
        document.querySelector('.view-plugin .plg-which [data-which="all"]').click(); await wait(200); pv.allAgain = P.which === 'all';
        await ${S}.library.setMark([its[0].id, its[1].id], 0); await wait(200);

        await ${S}.plugins.setEnabled('simple-gallery', false); await wait(100);
        const gone = !document.querySelector('[data-view="plugin:simple-gallery"]'), view = ${S}.layout.activeView;
        await ${S}.plugins.setEnabled('simple-gallery', true);
        return { order, title, cards, btn, active, gone, view, stay, pv }; })()`);
      const rm = await op('removePlugin', { id: 'simple-gallery' });
      const after = await js(`${S}.plugins.refresh().then((l) => l.filter((p) => !p.builtin).length)`);
      await js(`${S}.labels.remove(${aid})`);
      dlg.showOpenDialog = realOpen;
      check(ins.res.ok && listed.includes('simple-gallery@1.0.0'), 'a plugin package installs with the typed code', JSON.stringify({ ok: ins.res.ok, listed }));
      check(ex.res.ok && out && page.cards === ids.length && page.loaded === page.withImage && page.withImage >= ids.length - 1 && page.jpeg && page.zip && page.dark && page.hasCaption && page.alt.includes('Audiodescrição exportada'),
        'export: a new folder with the page, the photos as JPEG, file names, descriptions and audio descriptions, and a .zip of it all', JSON.stringify({ n: ids.length, ...page, files: (page.files || []).slice(0, 2) }));
      check(tab.order.indexOf('plugin:claude') === tab.order.indexOf('todo') + 1 && tab.order.indexOf('plugin:simple-gallery') === tab.order.indexOf('todo') + 2 && tab.order.indexOf('todo') === tab.order.indexOf('project') + 1 && !!tab.title && tab.cards >= 1 && /1/.test(tab.btn) && tab.active && tab.gone && tab.view === 'project',
        'an installed plugin has its tab after Projects and To edit, with its page; turned off, the tab goes', JSON.stringify(tab));
      check(tab.stay.at > 0 && tab.stay.after === tab.stay.at && tab.stay.same && tab.stay.off && tab.stay.on, 'in a plugin page, checking a collection keeps the page where it was scrolled', JSON.stringify(tab.stay));
      check(tab.pv.all === tab.pv.total && tab.pv.good === 2 && tab.pv.goodIds === 2 && /2/.test(tab.pv.goodText) && tab.pv.great === 1 && tab.pv.kept && tab.pv.dialog && tab.pv.opened && tab.pv.back && tab.pv.allAgain,
        'a plugin page: which photos go (all, great and OK, great), a preview with the cover, open the album and come back', JSON.stringify(tab.pv));
      // hiding the navigation is done in the navigation: a button at the end of its title folds it to a strip
      // with the button that brings it back; the activity bar has no such button
      const fold = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.library.goHome(); s.layout.openView('album'); await wait(400);
        const side = document.querySelector('aside.sidebar'), res = { inBar: document.querySelectorAll('.activitybar .activity-small').length + document.querySelectorAll('.activitybar .activity-tools').length };
        res.open = !side.hidden && !side.classList.contains('is-collapsed') && !!side.querySelector('.side-head .side-hide');
        side.querySelector('.side-head .side-hide').click(); await wait(200);
        res.folded = !side.hidden && side.classList.contains('is-collapsed') && side.getBoundingClientRect().width < 40 && getComputedStyle(side.querySelector('.tree-wrap')).display === 'none';
        s.layout.openView('overview'); await wait(300); res.noneElsewhere = side.hidden;
        s.layout.openView('album'); await wait(300);
        side.querySelector('.side-show').click(); await wait(200);
        res.back = !side.classList.contains('is-collapsed') && side.getBoundingClientRect().width > 150;
        s.layout.openView('photos'); await wait(200);
        return res; })()`);
      check(fold.inBar === 1 && fold.open && fold.folded && fold.noneElsewhere && fold.back, 'the navigation is hidden and shown from itself (a strip when hidden), not from the activity bar', JSON.stringify(fold));
      // Places with the photos of one category chosen in the title bar and no place among them: said by name,
      // with the files and places of each of the three categories; a click goes to the one that has them
      const noPlace = await js(`(async () => { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const withPlace = lib.allItems.filter((it) => [...s.labels.of(it).ids].some((id) => s.labels.get(id)?.type === 'place'));
        const spheres = new Set(withPlace.map((it) => s.labels.sphereOf(it) || 'none'));
        const empty = ['personal', 'professional', 'none'].find((k) => !spheres.has(k));
        if (!empty || !withPlace.length) return { skipped: true };
        lib.setFilter({ sphere: empty }); s.layout.openView('place'); await wait(500);
        const v = document.querySelector('.view-labels-place'), rows = [...v.querySelectorAll('.place-spheres tr')];
        const res = { title: v.querySelector('.place-none h3')?.textContent || '', rows: rows.length, here: v.querySelector('.place-spheres tr.is-here')?.dataset.sphere === empty };
        const full = rows.find((r) => r.querySelector('button'));
        res.files = full ? parseInt(full.children[1].textContent, 10) : 0; res.expected = withPlace.filter((it) => (s.labels.sphereOf(it) || 'none') === full?.dataset.sphere).length;
        full?.querySelector('button').click(); await wait(500);
        res.went = lib.filter.sphere === full?.dataset.sphere && !document.querySelector('.view-labels-place .place-none');
        lib.setFilter({ sphere: '' }); s.layout.openView('photos'); await wait(200);
        return res; })()`);
      check(noPlace.skipped || (/has no files with places/.test(noPlace.title) && noPlace.rows === 3 && noPlace.here && noPlace.files > 0 && noPlace.files === noPlace.expected && noPlace.went),
        'Places: a category without places says so, with the files and places of each one, and goes to the one that has them', JSON.stringify(noPlace));
      // the space LionPhotos uses: thumbnails of photos and videos, previews, the catalog file — in all and by root folder
      const space = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const st = await window.host.thumbs.cacheStats();
        s.layout.openView('overview'); for (let i = 0; i < 40 && !document.querySelector('#lionphotos-space .space-table'); i++) await wait(100);
        const card = document.getElementById('lionphotos-space');
        const res = { photos: st?.photoThumbs?.count, roots: st?.byRoot?.length, file: st?.fileBytes > 0, rows: card?.querySelectorAll('.space-table tbody tr').length, big: card?.querySelector('.space-big strong')?.textContent };
        s.layout.openView('photos'); return res; })()`);
      check(space.photos > 0 && space.roots >= 1 && space.file && space.rows >= 1 && /\d/.test(space.big || ''),
        'Overview: the space used by thumbnails and previews, in all and by root folder, and the catalog file', JSON.stringify(space));
      // the credits by name in the activity bar: "About" opens who made it, the license and the version
      const about = await js(`(async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const b = document.querySelector('.activitybar .activity-about'); b?.click(); await wait(400);
        const d = document.querySelector('.about-dialog');
        const res = { label: b?.querySelector('.activity-label')?.textContent, credit: d?.querySelector('.about-credit')?.textContent || '' };
        d?.querySelector('.cm-actions .btn')?.click(); await wait(100); res.closed = !document.querySelector('.about-dialog');
        return res; })()`);
      check(about.label === 'About' && /Daniel Michelon De Carli/.test(about.credit) && about.closed, 'About, by name in the activity bar, shows the credits', JSON.stringify(about));
      // Settings › Name and logo: one's own name and logo in the title bar, with "Powered by LionPhotos" beside
      // the name (and in the window's title); About keeps LionPhotos's credits; "Back to LionPhotos" undoes it
      const brand = await js(`(async () => { try { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        document.querySelector('.activitybar .activity-tools').click(); await wait(150); document.querySelector('.tool-switch [data-view="settings"]').click(); await wait(300);
        const row = [...document.querySelectorAll('.view-settings .set-row')].find((r) => r.textContent.includes('Name and logo'));
        const res = { row: !!row, rowNow: row?.querySelector('.app-name')?.textContent };
        row.querySelector('button').click(); await wait(300);
        const d = document.querySelector('.brand-dialog');
        const name = d.querySelector('#brand-name'); name.value = 'Estúdio Lumen'; name.dispatchEvent(new Event('input'));
        res.preview = d.querySelector('.brand-preview')?.textContent;
        // a logo from an image file: fitted in a square PNG
        const c = document.createElement('canvas'); c.width = 300; c.height = 100; const g = c.getContext('2d'); g.fillStyle = '#e33'; g.fillRect(0, 0, 300, 100);
        const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
        const input = d.querySelector('input[type=file]'); const dt = new DataTransfer(); dt.items.add(new File([blob], 'logo.png', { type: 'image/png' })); input.files = dt.files;
        input.dispatchEvent(new Event('change')); await wait(500);
        res.square = d.querySelector('.brand-logo-big').src.startsWith('data:image/png');
        [...d.querySelectorAll('.cm-actions .btn')].find((b) => b.textContent === 'Save').click(); await wait(300);
        const bar = document.querySelector('.titlebar-left');
        res.bar = bar.textContent; res.logo = bar.querySelector('img').src.startsWith('data:image/png'); res.title = document.title;
        const img = bar.querySelector('img'); await img.decode(); const cv = document.createElement('canvas'); cv.width = cv.height = 160; cv.getContext('2d').drawImage(img, 0, 0);
        const px = (x, y) => [...cv.getContext('2d').getImageData(x, y, 1, 1).data];
        res.fitted = px(80, 80)[0] > 200 && px(80, 10)[3] === 0; // whole, centred, transparent around
        res.kept = JSON.parse(localStorage.getItem('lionphotos.brand') || '{}').name;
        document.querySelector('.activitybar .activity-about').click(); await wait(300);
        res.about = /LionPhotos/.test(document.querySelector('.about-dialog')?.textContent || '') && !/Estúdio Lumen/.test(document.querySelector('.about-dialog')?.textContent || '');
        document.querySelector('.about-dialog .cm-actions .btn')?.click(); await wait(100);
        // the name LionPhotos itself is not a name of one's own
        s.brand.set({ name: 'lionphotos' }); res.same = s.brand.custom === false && !document.querySelector('.titlebar-left .powered-by');
        s.brand.set({ name: 'Estúdio Lumen' });
        document.querySelector('.activitybar .activity-tools').click(); await wait(150); document.querySelector('.tool-switch [data-view="settings"]').click(); await wait(300);
        [...document.querySelectorAll('.view-settings .set-row')].find((r) => r.textContent.includes('Name and logo')).querySelector('button').click(); await wait(300);
        const d2 = document.querySelector('.brand-dialog');
        [...d2.querySelectorAll('.cm-actions .btn')].find((b) => b.textContent === 'Back to LionPhotos').click();
        [...d2.querySelectorAll('.cm-actions .btn')].find((b) => b.textContent === 'Save').click(); await wait(300);
        res.back = document.querySelector('.titlebar-left').textContent; res.backLogo = document.querySelector('.titlebar-left img').getAttribute('src');
        res.cleared = localStorage.getItem('lionphotos.brand'); res.title2 = document.title;
        return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
      check(brand.row && brand.rowNow === 'LionPhotos' && /Estúdio Lumen\s*Powered by LionPhotos/.test(brand.preview) && brand.square && /^Estúdio LumenPowered by LionPhotos$/.test(brand.bar) && brand.logo && brand.fitted
        && /Estúdio Lumen · Powered by LionPhotos/.test(brand.title) && brand.kept === 'Estúdio Lumen' && brand.about && brand.same,
        'Name and logo: one’s own in the title bar with “Powered by LionPhotos” beside it (and in the window title); the logo fitted whole; About keeps the credits', JSON.stringify(brand));
      check(brand.back === 'LionPhotos' && brand.backLogo === 'media/logo.svg' && brand.cleared === null && !/Powered/.test(brand.title2), 'Name and logo: “Back to LionPhotos” gives the name and logo back', JSON.stringify(brand));
      check(rm.res.ok && after === 0, 'a plugin is removed (Recycle Bin)', JSON.stringify({ ok: rm.res.ok, error: rm.res.error, after }));
      // the Claude plugin comes with LionPhotos: its tab in the side bar, and on its page the switch of the local
      // integration (off). The connector the Claude app starts (LionPhotos's program as Node) answers the
      // handshake and the tools itself and passes each call to LionPhotos through a local socket that exists
      // only while the switch is on, with the key in connection.json. Claude reads the catalog, sessions,
      // reduced copies and contact sheets; what it proposes waits for review and is written only when confirmed.
      {
        const netBefore = UPD.requests.length;
        const { spawn } = require('child_process');
        const MAIN = globalThis.__lionphotosMain.claude;
        const connFile = MAIN.connFile;
        // a Claude client of our own: the connector over stdio, as the Claude app starts it
        const client = () => {
          const cmd = MAIN.command;
          const ch = spawn(cmd.command, cmd.args, { env: { ...process.env, ...cmd.env }, stdio: ['pipe', 'pipe', 'pipe'] });
          let buf = ''; const waiting = new Map(); let n = 0;
          ch.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); try { const m = JSON.parse(line); waiting.get(m.id)?.(m); waiting.delete(m.id); } catch { /* not JSON */ } } });
          const rpc = (method, params) => new Promise((resolve) => { const id = ++n; waiting.set(id, resolve); ch.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); setTimeout(() => { if (waiting.delete(id)) resolve({ timeout: true }); }, 60000); });
          const tool = async (name, args = {}) => (await rpc('tools/call', { name, arguments: args })).result;
          return { rpc, tool, close: () => ch.kill() };
        };
        const textOf = (r) => (r?.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
        const res = {};
        res.listed = await js(`${S}.plugins.refresh().then((l) => { const c = l.find((p) => p.id === 'claude'); return !!c && c.builtin && c.enabled && l[0].id === 'claude'; })`);
        res.tab = await js(`!!document.querySelector('.activitybar [data-view="plugin:claude"]')`);
        res.noFile = !fs.existsSync(connFile);
        const c1 = client();
        const init = await c1.rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'e2e-claude', version: '1' } });
        res.init = init.result?.serverInfo?.name === 'lionphotos' && /audio description/.test(init.result?.instructions || '');
        res.tools = (await c1.rpc('tools/list', {})).result?.tools?.length;
        const off = await c1.tool('lionphotos_overview');
        res.offMsg = off?.isError && /Allow Claude to connect|connection with Claude is off/.test(textOf(off));
        // the page: the switch, off; turned on with a click
        const page = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
          document.querySelector('.activitybar [data-view="plugin:claude"]').click(); await wait(400);
          const root = document.querySelector('.cld-bar').parentElement;
          const r = { label: root.querySelector('.cld-switch')?.textContent, checked: root.querySelector('[data-act=allow]').checked, status: root.querySelector('.cld-status')?.dataset.status };
          root.querySelector('[data-act=allow]').click(); await wait(700);
          r.after = document.querySelector('.cld-status')?.dataset.status; r.setup = !!document.querySelector('.cld-setup');
          return r; })()`);
        res.page = page;
        res.file = fs.existsSync(connFile) && (process.platform === 'win32' || (fs.statSync(connFile).mode & 0o077) === 0);
        // a wrong key is refused
        res.refused = await new Promise((resolve) => {
          const info = JSON.parse(fs.readFileSync(connFile, 'utf8'));
          const sock = require('net').connect(info.path, () => sock.write(JSON.stringify({ hello: true, token: 'x'.repeat(64) }) + '\n'));
          sock.on('data', (d) => { resolve(/"ok":false/.test(String(d))); sock.destroy(); });
          sock.on('error', () => resolve(false));
        });
        // Claude reads the catalog
        const ov = await c1.tool('lionphotos_overview');
        let overview = {}; try { overview = JSON.parse(textOf(ov)); } catch { /* not JSON */ }
        res.overview = { lang: overview.language, photos: overview.collection?.photos, sessions: overview.collection?.sessions };
        await wait(200);
        res.connected = await js(`document.querySelector('.cld-status')?.dataset.status`);
        const ses = JSON.parse(textOf(await c1.tool('lionphotos_list_sessions', { limit: 50 })));
        const big = ses.sessions.find((x) => x.sample_ids.length >= 3) || ses.sessions[0];
        const sheet = await c1.tool('lionphotos_contact_sheet', { ids: big.sample_ids.slice(0, 6) });
        const img = (sheet?.content || []).find((c) => c.type === 'image');
        res.sheet = !!img && img.mimeType === 'image/jpeg' && img.data.startsWith('/9j/') && /"sharpness":\d+/.test(textOf(sheet));
        const unseen = JSON.parse(textOf(await c1.tool('lionphotos_list_sessions', { only_unseen: true, limit: 100 })));
        res.unseen = unseen.total_sessions === ses.total_sessions - 1;
        const photos = await c1.tool('lionphotos_get_photos', { ids: big.sample_ids.slice(0, 2) });
        res.photos = (photos?.content || []).filter((c) => c.type === 'image').length;
        // the analysis is recorded in the photo's metadata (it goes into the file) and in the local index; the same
        // photo is not sent again unless asked (reanalyze); what Claude saw is kept here, and questions later are
        // answered from it as text, with the photos found shown on the screen only
        const two = big.sample_ids.slice(0, 2);
        res.record = await js(`(() => { const s = ${S}; return ${JSON.stringify(two)}.map((id) => JSON.parse(s.library.byId.get(id).ed || '{}').analysis || ''); })()`);
        const again1 = await c1.tool('lionphotos_get_photos', { ids: two });
        res.noRepeat = !(again1?.content || []).some((c) => c.type === 'image') && /Already analysed/.test(textOf(again1));
        const forced = await c1.tool('lionphotos_get_photos', { ids: two.slice(0, 1), reanalyze: true });
        res.reanalyze = (forced?.content || []).filter((c) => c.type === 'image').length === 1;
        await c1.tool('lionphotos_record_analysis', { items: [{ id: two[0], seen: 'Uma mulher de vestido vermelho atravessa a faixa de pedestres, vista de cima.', keywords: ['faixa', 'vestido vermelho'] }] });
        const found = await c1.tool('lionphotos_search_index', { query: 'vestido vermelho' });
        let fj = {}; try { fj = JSON.parse(textOf(found)); } catch { /* not JSON */ }
        res.search = { total: fj.total, first: fj.photos?.[0]?.id === two[0], noImage: !(found?.content || []).some((c) => c.type === 'image'), shownFlag: fj.shown_to_the_person_in_lionphotos };
        await wait(400);
        res.shown = await js(`(() => ({ view: ${S}.layout.activeView, n: document.querySelector('.cld-shown')?.dataset.shown, index: document.querySelector('[data-index]')?.dataset.index }))()`);
        const sp = await c1.tool('lionphotos_show_photos', { ids: big.sample_ids.slice(0, 3), title: 'Pedido de teste' });
        res.showTool = /nothing was sent/.test(textOf(sp)) && await js(`document.querySelector('.cld-shown')?.dataset.shown === '3'`);
        const fileInfo = await js(`${S}.host.library.details(${two[0]})`).catch(() => null);
        res.analysisInfo = !!fileInfo;
        // what to propose: photos without a description, without a place, not marked great
        const list = JSON.parse(textOf(await c1.tool('lionphotos_list_photos', { scope: 'without_description', limit: 100 }))).photos;
        const bare = list.filter((x) => !x.has.headline && !x.has.caption);
        const target = bare[0]; const albumIds = bare.slice(1, 4).map((x) => x.id);
        const noPlace = bare.filter((x) => !x.place).slice(0, 2).map((x) => x.id);
        const notGreat = bare.find((x) => x.mark !== 'great' && x.id !== target.id);
        const pd = await c1.tool('lionphotos_propose_descriptions', { items: [{ id: target.id, headline: 'Entre colunas, a serra ao fundo', caption: 'Uma tarde na varanda.', alt: 'Uma mulher de vestido longo caminha por uma varanda de colunas claras.', keywords: ['varanda', 'colunas'] }] });
        res.proposedText = /Nothing is written until the person confirms/.test(textOf(pd));
        await c1.tool('lionphotos_propose_albums', { albums: [{ name: 'E2E Claude Album', photo_ids: albumIds, description: 'Feito pelo Claude', reason: 'mesma sessão' }] });
        await c1.tool('lionphotos_propose_places', { items: [{ photo_ids: noPlace, place: 'E2E Serra', confidence: 'medium', reason: 'paisagem' }] });
        await c1.tool('lionphotos_propose_labels', { items: [{ photo_ids: albumIds.slice(0, 1), label: 'E2E Rejected Label' }] });
        await c1.tool('lionphotos_propose_keywords', { items: [{ photo_ids: albumIds.slice(0, 2), keywords: ['sessao-e2e'] }] });
        await c1.tool('lionphotos_propose_best', { items: [{ id: notGreat.id, reason: 'a mais nítida' }] });
        await wait(300);
        // what the later checks count is put back afterwards
        const tagsBefore = await js(`${S}.labels.ofType('tag').map((l) => l.id)`);
        const restore = await js(`(() => { const s = ${S}; return ${JSON.stringify([target.id, ...albumIds, notGreat.id])}.map((id) => { const x = s.library.byId.get(id); return { id, cap: x.cap || '', alt: x.alt || '', ed: x.ed || null, mark: x.mark || 0 }; }); })()`);
        const rv = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
          const it = s.library.byId.get(${target.id});
          const r = { before: it.cap || '', tabs: [...document.querySelectorAll('.cld-tabs [data-tab]')].map((b) => b.dataset.tab + ':' + b.textContent.replace(/\\D+/g, '')).join(',') };
          // a description edited, then confirmed
          const card = document.querySelector('.cld-card[data-key="describe:${target.id}"]');
          const cap = card.querySelector('[data-field=caption]'); cap.value = 'Uma tarde na varanda (editada).'; cap.dispatchEvent(new Event('input'));
          card.querySelector('[data-act=ok]').click(); await wait(400);
          r.cap = it.cap; r.alt = it.alt; r.kw = (JSON.parse(it.ed || '{}').keywords || []).join(',');
          const open = async (tab) => { document.querySelector('.cld-tabs [data-tab=' + tab + ']').click(); await wait(150); };
          await open('album'); document.querySelector('.cld-card [data-act=ok]').click(); await wait(500);
          const al = s.labels.ofType('album').find((l) => l.name === 'E2E Claude Album');
          r.album = al ? s.library.items.filter((x) => s.labels.of(x).ids.has(al.id)).length : 0;
          await open('place'); document.querySelector('.cld-card [data-act=ok]').click(); await wait(500);
          const pl = s.labels.ofType('place').find((l) => l.name === 'E2E Serra');
          r.place = pl ? s.library.items.filter((x) => s.labels.of(x).ids.has(pl.id)).length : 0;
          await open('label'); document.querySelector('.cld-card [data-act=no]').click(); await wait(300);
          r.noLabel = !s.labels.ofType('tag').some((l) => l.name === 'E2E Rejected Label');
          await open('keywords'); document.querySelector('[data-act=all]').click(); await wait(500);
          r.kwGroup = ${JSON.stringify(albumIds.slice(0, 2))}.every((id) => (JSON.parse(s.library.byId.get(id).ed || '{}').keywords || []).includes('sessao-e2e'));
          await open('best'); document.querySelector('.cld-card [data-act=ok]').click(); await wait(400);
          r.great = s.library.byId.get(${notGreat.id}).mark === 1;
          r.left = s.claude.review.length; r.empty = !!document.querySelector('.cld-empty');
          r.progress = document.querySelector('.cld-progress')?.dataset.seen;
          // a photo of a card enlarged, under the bordeaux bar
          return r; })()`);
        res.review = rv;
        // asked from LionPhotos itself: the scope (dates of a session not analysed yet), what to fill in (no audio
        // description, no albums), Claude Code run with only the LionPhotos tools, its steps on the page
        const other = ses.sessions.find((x) => x.session !== big.session && x.photos >= 2 && x.date);
        const here = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
          const box = () => document.querySelector('.cld-ask-box');
          for (let i = 0; i < 40 && !/test/.test(box()?.querySelector('.cld-ask-hint')?.textContent || ''); i++) await wait(100);
          const r = { hint: box().querySelector('.cld-ask-hint').textContent };
          box().querySelector('[data-scope=dates]').click(); await wait(150);
          for (const k of ['from', 'to']) { const i = box().querySelector('[data-act=' + k + ']'); i.value = ${JSON.stringify(other.date)}; i.dispatchEvent(new Event('change')); await wait(80); }
          r.count = Number(box().querySelector('[data-count]').dataset.count);
          for (const k of ['alt', 'albums']) { box().querySelector('[data-fill=' + k + '] input').click(); await wait(50); }
          box().querySelector('[data-act=ask]').click();
          for (let i = 0; i < 150 && box().dataset.ask !== 'done' && box().dataset.ask !== 'failed'; i++) await wait(100);
          r.state = box().dataset.ask; r.text = box().querySelector('.cld-job-text')?.textContent || '';
          r.error = box().querySelector('.cld-job-error')?.textContent || '';
          // how far it went: the bar and the photos looked at, as thumbnails
          const pg = box().querySelector('.cld-prog');
          r.prog = pg ? { looked: Number(pg.dataset.looked), bar: !!pg.querySelector('[role=progressbar]'), pics: pg.querySelectorAll('.cld-prog-past .cld-prog-pic').length } : null;
          const d = s.claude.review.filter((x) => x.kind === 'describe');
          r.described = d.length; r.noAlt = d.every((x) => !x.alt); r.headline = d.every((x) => x.headline === 'Fake headline');
          r.noAlbum = !s.claude.review.some((x) => x.kind === 'album');
          r.notes = [...s.claude.index.values()].filter((x) => x.notes === 'Fake: a test session.').length;
          for (const x of [...s.claude.review]) s.claude.reject(x.key);
          return r; })()`);
        res.here = here;
        check(/Claude Code test/.test(here.hint) && here.count >= other.photos && here.state === 'done' && /Analysed 2 photos/.test(here.text) && /Not asked for/.test(here.text)
          && here.described === 2 && here.noAlt && here.headline && here.noAlbum && here.notes === 2 && here.prog?.looked === 2 && here.prog.bar && here.prog.pics === 2,
        'asked from LionPhotos: the scope chosen (dates), the fields checked (no audio description, no albums), Claude Code run with the LionPhotos tools only, its steps, progress (bar and thumbnails of the photos looked at) and summary on the page', JSON.stringify({ ...here, date: other.date, photos: other.photos }));
        // without Claude Code: said plainly (a warning with what to do), "Ask Claude" disabled with the reason
        // next to it; the request can be copied for the Claude app instead (its photos and fields then hold for
        // the app's conversation, until cancelled); a request that needs a sign-in offers to open Claude Code
        const noCode = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
          const box = () => document.querySelector('.cld-ask-box');
          const host = s.claude.host; s.claude.host = { ...host, claude: { ...host.claude, findCode: async () => ({ found: false }) } };
          s.claude.job = null; await s.claude.findCode(); s.claude.host = host; document.querySelector('[data-scope=all]')?.click(); await wait(250);
          const ask = box().querySelector('[data-act=ask]');
          const r = { alert: !!box().querySelector('.cld-alert[data-code=missing]'), title: box().querySelector('.cld-alert-title')?.textContent || '',
            cmd: box().querySelector('.cld-alert-cmd code')?.textContent || '', disabled: ask.disabled, why: ask.title, whyLine: box().querySelector('[data-why]')?.dataset.why,
            findAgain: !!box().querySelector('.cld-alert [data-act=findAgain]') };
          try { navigator.clipboard.writeText = async (x) => { r.copied = x; }; } catch {}
          box().querySelector('[data-act=prepare]').click(); await wait(200);
          r.prepared = Number(box().querySelector('[data-prepared]')?.dataset.prepared || 0);
          r.chosen = s.claude.chosen?.length || 0; r.fills = [...(s.claude.fills || [])].sort().join(',');
          r.prompt = s.claude.promptFor([...s.claude.fills], 50, { app: true });
          s.claude.job = { running: false, steps: 1, tools: [], texts: [], result: null, error: 'signIn' }; await s.claude.findCode(); await wait(250);
          r.signIn = !!box().querySelector('[data-act=signIn]');
          s.claude.job = null; await s.claude.findCode(); await wait(100);
          return r; })()`);
        const appAlbum = textOf(await c1.tool('lionphotos_propose_albums', { albums: [{ name: 'E2E Not Asked', photo_ids: [target.id] }] }));
        const appList = JSON.parse(textOf(await c1.tool('lionphotos_list_photos', { scope: 'chosen', limit: 5 })) || '{}');
        noCode.appRefused = /Not asked for/.test(appAlbum); noCode.appList = appList.total ?? appList.photos?.length;
        noCode.cancelled = await js(`(async () => { const s = ${S}; document.querySelector('[data-act=unprepare]').click(); await new Promise((r) => setTimeout(r, 150));
          return !s.claude.prepared && !s.claude.fills && !document.querySelector('[data-prepared]'); })()`);
        res.noCode = noCode;
        check(noCode.alert && /not found/.test(noCode.title) && /claude\.ai\/install/.test(noCode.cmd) && noCode.disabled && /not found/.test(noCode.why) && noCode.whyLine === 'noCode' && noCode.findAgain
          && noCode.prepared > 0 && noCode.chosen === noCode.prepared && /scope: "chosen"/.test(noCode.copied || '') && !/nobody can answer/.test(noCode.prompt) && !/albums|alt/.test(noCode.fills)
          && noCode.appRefused && noCode.appList > 0 && noCode.cancelled && noCode.signIn,
        'without Claude Code: a warning says so with what to do, "Ask Claude" says why it is off; the request can be copied for the Claude app (its photos and fields hold until cancelled); a request that needs a sign-in offers to open Claude Code', JSON.stringify({ ...noCode, prompt: undefined, copied: (noCode.copied || '').slice(0, 80) }));
        // the review seen large: under the title bar; beside the photo the suggestion (editable) with Confirm ·
        // Refuse, which go on to the next one (the last one closes), the marks, the category, labels, albums, people
        const two2 = bare.filter((x) => x.id !== target.id).slice(5, 7).map((x) => x.id);
        const ed2 = await js(`${S}.library.byId.get(${two2[0]})?.ed || null`);
        await c1.tool('lionphotos_propose_descriptions', { items: two2.map((id, i) => (i === 0 ? { id, keywords: ['e2e palavra'] } : { id, headline: `E2E large ${i}`, caption: 'E2E.' })) });
        const lbv = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
          document.querySelector('.cld-tabs [data-tab=describe]')?.click(); await wait(300);
          const key = s.claude.review.find((x) => x.kind === 'describe' && x.id === ${two2[0]})?.key;
          document.querySelector('.cld-card[data-key="' + key + '"] .cld-pic').click(); await wait(800);
          const lb = document.querySelector('.cld-lb');
          const r = { top: lb.getBoundingClientRect().top, first: lb.querySelector('.cld-lb-review')?.dataset.key === key,
            fields: lb.querySelectorAll('.cld-lb-review [data-field]').length, marks: lb.querySelectorAll('[data-mark]').length,
            sphere: !!lb.querySelector('.ip-sphere'), rows: [...lb.querySelectorAll('.cld-lb-side .ip-lr')].map((x) => x.dataset.kind).join(',') };
          // skip and back, nothing written; the keywords as labels (one added in the field)
          lb.querySelector('[data-act=nextSug]').click(); await wait(500);
          r.skipped = document.querySelector('.cld-lb-review')?.dataset.key !== key && s.claude.review.some((x) => x.key === key);
          document.querySelector('[data-act=prevSug]').click(); await wait(500);
          r.back = document.querySelector('.cld-lb-review')?.dataset.key === key;
          r.chips = [...document.querySelectorAll('.cld-lb-review .cld-kw .sel-chip-name')].map((x) => x.textContent).join(',');
          const kf = document.querySelector('.cld-lb-review .cld-kw input'); kf.value = 'e2e outra'; kf.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(100);
          document.querySelector('.cld-lb-answer [data-act=ok]').click(); await wait(900);
          const tagsOf = (id) => [...s.labels.of(s.library.byId.get(id)).ids].map((x) => s.labels.get(x)).filter((l) => l?.type === 'tag').map((l) => l.name);
          r.labels = tagsOf(${two2[0]}).filter((n) => /^e2e/.test(n)).sort().join(',');
          r.keywords = (JSON.parse(s.library.byId.get(${two2[0]}).ed || '{}').keywords || []).filter((n) => /^e2e/.test(n)).sort().join(',');
          r.next = document.querySelector('.cld-lb-review')?.dataset.key !== key && !!document.querySelector('.cld-lb-review');
          const mk = document.querySelector('.cld-lb [data-mark=ok]'); mk.click(); await wait(400);
          r.marked = s.library.byId.get(Number(document.querySelector('.cld-lb-review').dataset.key.split(':')[1]))?.mark === 2 || document.querySelector('.cld-lb [data-mark=ok]').getAttribute('aria-pressed') === 'true';
          document.querySelector('.cld-lb [data-mark=ok]').click(); await wait(400);
          // the panel is made wider by its edge (here with the keyboard), and the photo is fitted again
          const side = document.querySelector('.cld-lb-side'), w0 = side.getBoundingClientRect().width;
          document.querySelector('.cld-lb-main > .ip-resizer').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); await wait(200);
          r.wider = Math.round(side.getBoundingClientRect().width - w0) === 20;
          document.querySelector('.cld-lb-main > .ip-resizer').dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); await wait(100);
          // Edit: the viewer with its panel over it; closing it comes back to the review
          document.querySelector('.cld-lb [data-act=edit]').click(); await wait(900);
          r.edit = s.viewer.isOpen && document.querySelector('.cld-lb').hidden && !!document.querySelector('.viewer .vw-info:not([hidden])');
          r.backs = !!document.querySelector('.viewer .vw-bar > .vw-back') && !!document.querySelector('.cld-lb .cld-bar .cld-lb-back') && !!document.querySelector('.cld-lb .cld-bar [data-act=edit]') && !document.querySelector('.cld-lb-foot-panel [data-act=edit]');
          document.querySelector('.viewer .vw-back').click(); await wait(500);
          r.editBack = !document.querySelector('.cld-lb').hidden && !!document.querySelector('.cld-lb-answer [data-act=no]');
          document.querySelector('.cld-lb-answer [data-act=no]').click(); await wait(500);
          r.closed = !document.querySelector('.cld-lb');
          return r; })()`).catch((e) => ({ err: String(e) }));
        res.lbv = lbv;
        await js(`${S}.library.describe([${two2[0]}], { edits: { keywords: (JSON.parse(${JSON.stringify(ed2 || '{}')}).keywords || []) } }, { history: false }).then(() => true)`);
        check(lbv.backs && lbv.wider && lbv.edit && lbv.editBack && lbv.skipped && lbv.back && lbv.chips === 'e2e palavra' && lbv.labels === 'e2e outra,e2e palavra' && lbv.keywords === 'e2e outra,e2e palavra'
          && lbv.top >= 30 && lbv.first && lbv.fields >= 1 && lbv.marks === 3 && lbv.sphere && lbv.rows === 'tag,album,person' && lbv.next && lbv.marked && lbv.closed,
          'Claude, a suggestion seen large: under the title bar, its fields with Confirm · Refuse going on to the next one (Previous · Skip without writing; Edit opens the viewer and its < Back comes back; the panel resizes), keywords as labels (written as keywords too), marks, category, labels, albums and people beside the photo', JSON.stringify(lbv));
        // the confirmed description is not asked again (its fields are no longer empty)
        const again = textOf(await c1.tool('lionphotos_propose_descriptions', { items: [{ id: target.id, caption: 'outra' }] }));
        res.notAgain = /0 suggestion/.test(again);
        await js(`(async () => { const s = ${S};
          for (const r of ${JSON.stringify(restore)}) {
            const ed = JSON.parse(r.ed || '{}');
            await s.library.describe([r.id], { caption: r.cap, alt: r.alt, edits: { headline: ed.headline || '', keywords: ed.keywords || [] } }, { history: false });
            await s.library.setMark([r.id], r.mark);
          }
          for (const l of [...s.labels.ofType('album'), ...s.labels.ofType('place')]) if (l.name === 'E2E Claude Album' || l.name === 'E2E Serra') await s.labels.remove(l.id);
          // the labels the confirmed keywords made
          for (const l of s.labels.ofType('tag')) if (!${JSON.stringify(tagsBefore)}.includes(l.id)) await s.labels.remove(l.id);
          // the analysis records of the test go too (later checks count what is waiting to be written to files)
          const analysed = s.library.items.filter((x) => JSON.parse(x.ed || '{}').analysis).map((x) => x.id);
          if (analysed.length) await s.library.describe(analysed, { edits: { analysis: '' } }, { history: false });
          return true; })()`);
        // adding LionPhotos to the Claude app (typed code): the other connector stays; a copy is kept
        const add = await op('claudeAddToApp', {});
        const cfg = JSON.parse(fs.readFileSync(CLAUDE_CONFIG, 'utf8'));
        res.add = add.res.ok && cfg.mcpServers.other?.command === 'other' && cfg.theme === 'dark' && cfg.mcpServers.lionphotos?.env?.ELECTRON_RUN_AS_NODE === '1'
          && cfg.mcpServers.lionphotos.args.includes('--connect') && fs.existsSync(CLAUDE_CONFIG + '.bak');
        // turned off: the door closes
        await js(`(async () => { document.querySelector('[data-act=allow]').click(); await new Promise((r) => setTimeout(r, 500)); return true; })()`);
        res.closed = !fs.existsSync(connFile);
        const after = await c1.tool('lionphotos_overview');
        res.closedMsg = !!after?.isError;
        c1.close();
        // the plugin turned off in Settings: the tab goes
        await js(`${S}.plugins.setEnabled('claude', false)`); await wait(200);
        res.tabOff = await js(`!document.querySelector('.activitybar [data-view="plugin:claude"]')`);
        await js(`${S}.plugins.setEnabled('claude', true)`); await wait(200);
        check(res.listed && res.tab && res.noFile && res.init && res.tools === 14 && res.offMsg && /Turn on local integration with the Claude client/.test(res.page.label || '') && res.page.checked === false
          && res.page.status === 'off' && res.page.after === 'waiting' && res.page.setup && res.file && res.refused,
        'the Claude plugin: its tab in the side bar; the local integration off until its switch is turned on; the connector answers and refuses a wrong key', JSON.stringify({ ...res, review: undefined }));
        check(res.record.every((r) => /^Claude · \d{4}-\d\d-\d\d \d\d:\d\d · LionPhotos \d+\.\d+\.\d+ · e2e-claude$/.test(r)) && res.noRepeat && res.reanalyze
          && res.search.total >= 1 && res.search.first && res.search.noImage && res.search.shownFlag && res.shown.view === 'plugin' && Number(res.shown.n) >= 1 && Number(res.shown.index) >= 2 && res.showTool,
        'each analysis is recorded in the photo\'s metadata (Claude, date, LionPhotos version) and in the local index; a photo is not sent again unless asked; questions are answered from the index as text, the photos shown on the screen only',
        JSON.stringify({ record: res.record, noRepeat: res.noRepeat, reanalyze: res.reanalyze, search: res.search, shown: res.shown, showTool: res.showTool }));
        check(res.overview.lang === 'en' && res.overview.photos > 10 && res.overview.sessions > 2 && res.connected === 'connected' && res.sheet && res.unseen && res.photos === 2,
          'Claude reads the catalog through the connector: overview, sessions, a contact sheet (sessions seen are remembered), reduced copies', JSON.stringify({ overview: res.overview, connected: res.connected, sheet: res.sheet, unseen: res.unseen, photos: res.photos }));
        check(res.proposedText && rv.before === '' && /describe:1/.test(rv.tabs) && /album:1/.test(rv.tabs) && rv.cap === 'Uma tarde na varanda (editada).' && /varanda/.test(rv.alt || '') && /varanda,colunas/.test(rv.kw)
          && rv.album === 3 && rv.place === 2 && rv.noLabel && rv.kwGroup && rv.great && rv.left === 0 && rv.empty && res.notAgain,
        'what Claude proposes waits for review; confirmed (edited or not) it is written — description, album created with its photos, place, keywords, Great; rejected, nothing', JSON.stringify({ ...rv, notAgain: res.notAgain }));
        check(res.add && res.closed && res.closedMsg && res.tabOff && UPD.requests.length === netBefore,
          'LionPhotos is added to the Claude app with the typed code (the other connectors stay, a copy is kept); off, the door closes; LionPhotos itself goes to no network', JSON.stringify({ add: res.add, closed: res.closed, closedMsg: res.closedMsg, tabOff: res.tabOff, requests: UPD.requests.length - netBefore }));
      }
      // a plugin can give the app its name and logo (plugin.json "brand"): shown while it is on and one's own is
      // empty; one's own goes before it; "Back to LionPhotos" leaves it; turning the plugin off takes it away
      {
        const bfiles = files.map((f) => (f.name === 'plugin.json' ? { name: f.name, data: JSON.stringify({ ...JSON.parse(f.data), id: 'brand-test', brand: { name: { en: 'Studio Plugin', 'pt-BR': 'Estúdio Plugin' }, logo: 'assets/icon.svg' } }) } : f));
        if (!bfiles.some((f) => f.name === 'assets/icon.svg')) bfiles.push({ name: 'assets/icon.svg', data: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><rect width="40" height="20" fill="#2a6"/></svg>' });
        const bpkg = path.join(OW, 'brand-test.lionplugin');
        fs.writeFileSync(bpkg, writeZip(bfiles));
        const saved = dlg.showOpenDialog;
        dlg.showOpenDialog = async () => ({ canceled: false, filePaths: [bpkg] });
        const bpick = await js(`${S}.host.plugins.pickPackage()`);
        dlg.showOpenDialog = saved;
        const bins = await op('installPlugin', { token: bpick.token });
        const pb = await js(`(async () => { try { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
          await s.plugins.refresh(); await wait(600);
          const bar = () => document.querySelector('.titlebar-left').textContent;
          const res = { on: bar(), source: s.brand.source, logo: document.querySelector('.titlebar-left img').src.startsWith('data:image/png') };
          // the dialog says where it comes from; one's own name goes before it
          document.querySelector('.activitybar .activity-tools').click(); await wait(150); document.querySelector('.tool-switch [data-view="settings"]').click(); await wait(300);
          [...document.querySelectorAll('.view-settings .set-row')].find((r) => r.textContent.includes('Name and logo')).querySelector('button').click(); await wait(300);
          let d = document.querySelector('.brand-dialog');
          res.note = !!d.querySelector('.brand-plugin') && /Studio Plugin|Simple gallery|gallery/i.test(d.querySelector('.brand-plugin').textContent);
          const n = d.querySelector('#brand-name'); n.value = 'Meu Estúdio'; n.dispatchEvent(new Event('input'));
          [...d.querySelectorAll('.cm-actions .btn')].find((b) => b.textContent === 'Save').click(); await wait(300);
          res.own = bar(); res.ownSource = s.brand.source;
          // back to LionPhotos: not the plugin's either
          s.brand.reset(); await wait(100); res.reset = bar(); res.resetSource = s.brand.source;
          s.brand.usePlugin(); await wait(100); res.again = bar();
          // the plugin turned off: LionPhotos
          await s.plugins.setEnabled('brand-test', false); await wait(600); res.off = bar(); res.offSource = s.brand.source;
          return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
        const brm = await op('removePlugin', { id: 'brand-test' });
        check(bins.res.ok && /^Studio PluginPowered by LionPhotos$/.test(pb.on) && pb.source === 'plugin' && pb.logo && pb.note
          && /^Meu EstúdioPowered by LionPhotos$/.test(pb.own) && pb.ownSource === 'own' && pb.reset === 'LionPhotos' && pb.resetSource === 'default'
          && /^Studio Plugin/.test(pb.again) && pb.off === 'LionPhotos' && pb.offSource === 'default' && brm.res.ok,
          'a plugin gives the app its name and logo while it is on; one’s own goes before it; Back to LionPhotos and turning it off take it away', JSON.stringify({ ins: bins.res.ok, ...pb }));
      }
      fs.rmSync(expDir, { recursive: true, force: true });
    }

    // projects as the whole job: its sheet (status, for whom), its albums, where the work stands
    const pj = await js(`(async () => {
      const L = ${S}.labels, lib = ${S}.library, lay = ${S}.layout, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const pid = await L.save({ type: 'project', name: 'Reportagem Campus' });
      await L.saveSheet(L.get(pid), { status: 'selecting', client: 'Agência de Notícias' });
      const its = lib.items.filter((x) => x.kind === 1 && x.ext === 'jpg').slice(0, 6);
      await L.link({ ids: its.map((x) => x.id), add: [pid] });
      const aid = await L.save({ type: 'album', name: 'Seleção Campus', parentId: pid });
      await L.link({ ids: its.slice(0, 2).map((x) => x.id), add: [aid] });
      await lib.setMark([its[0].id, its[1].id], 'great');
      lay.openView('project'); await wait(300);
      const card = [...document.querySelectorAll('.view-labels-project .lbl-card')].find((c) => c.textContent.includes('Reportagem Campus'));
      const pill = card?.querySelector('.pp-pill')?.textContent;
      const filterBtn = [...document.querySelectorAll('.pp-filter .seg')].find((b) => b.textContent.startsWith(${JSON.stringify('Delivered')}));
      filterBtn?.click(); await wait(150);
      const hiddenWhenDelivered = ![...document.querySelectorAll('.view-labels-project .lbl-card')].some((c) => c.textContent.includes('Reportagem Campus'));
      [...document.querySelectorAll('.pp-filter .seg')][0]?.click(); await wait(100);
      lib.openLabel(pid, 'project'); lay.openView('photos'); await wait(400);
      const panel = document.querySelector('.project-panel');
      const albumsShown = [...(panel?.querySelectorAll('.pp-album') || [])].map((b) => b.textContent);
      const stats = [...(panel?.querySelectorAll('.pp-stat') || [])].map((x) => x.textContent);
      lay.openView('album'); await wait(200);
      const albChip = [...document.querySelectorAll('.view-albums .alb-card')].find((c) => c.textContent.includes('Seleção Campus'))?.querySelector('.alb-project')?.textContent;
      const sheet = L.sheetOf(L.get(pid));
      await lib.setMark([its[0].id, its[1].id], 'none');
      lay.openView('photos'); lib.closeLabel();
      await L.remove(aid); await L.remove(pid);
      return { pill, hiddenWhenDelivered, panel: !!panel, albumsShown, chosen: stats.find((x) => x.startsWith('Chosen')), albChip, sheet };
    })()`);
    check(pj.panel && pj.pill === 'Selecting' && pj.hiddenWhenDelivered && pj.sheet.client === 'Agência de Notícias' && pj.albumsShown.some((x) => x.includes('Seleção Campus'))
      && /33%/.test(pj.chosen || '') && pj.albChip === 'Reportagem Campus',
      'projects: status and for whom, its albums, chosen photos, the album shows its project', JSON.stringify(pj));

    // a project without "for whom": nothing written in its place (it showed "null")
    const pjn = await js(`(async () => {
      const L = ${S}.labels, lib = ${S}.library, lay = ${S}.layout, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const pid = await L.save({ type: 'project', name: 'Sem cliente' });
      await L.link({ ids: [lib.items.find((x) => x.kind === 1).id], add: [pid] });
      lib.openLabel(pid, 'project'); lay.openView('photos'); await wait(400);
      const head = document.querySelector('.project-panel')?.firstElementChild?.textContent || '';
      lib.closeLabel(); await L.remove(pid);
      return head;
    })()`);
    check(pjn && !/null|undefined/.test(pjn), 'a project without "for whom": its panel’s header shows no "null"', JSON.stringify(pjn));

    // in a person's (project's…) photos, a photo can be taken out of it: the × on the tile, the menus
    const unl = await js(`(async () => {
      const L = ${S}.labels, lib = ${S}.library, lay = ${S}.layout, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const who = await L.save({ type: 'person', name: 'Unlink Test' });
      const two = lib.items.filter((x) => x.ext === 'jpg').slice(0, 2);
      await L.link({ ids: two.map((x) => x.id), add: [who] });
      lib.openLabel(who, 'person'); lay.openView('photos'); await wait(400);
      const before = lib.view('main').length;
      const tile = document.querySelector('.view-photos [data-id="' + two[0].id + '"]');
      const btn = tile?.querySelector('.tile-unlink');
      const title = btn?.title || '';
      btn?.click(); await wait(500);
      const after = lib.view('main').length;
      const stillOther = L.of(lib.byId.get(two[1].id)).ids.has(who), gone = !L.of(lib.byId.get(two[0].id)).ids.has(who);
      lay.openView('person'); await wait(100);
      await L.remove(who);
      return { before, after, title, stillOther, gone };
    })()`);
    check(unl.before === 2 && unl.after === 1 && unl.gone && unl.stillOther && unl.title.includes('Unlink Test'), 'the × on a photo takes it out of the person (only that one)', JSON.stringify(unl));
    check(tabs.inProject === 'project' && tabs.view === 'photos' && tabs.photos === 'photos' && tabs.closed && tabs.leftByTab,
      'a project’s photos keep the Projects tab on; Photos or another tab leaves them', JSON.stringify(tabs));

    // 9) Recycle Bin (may be unavailable on a headless Linux box)
    await js(`${S}.library.scan().then(() => true)`);
    const dupe = await js(`${S}.library.items.find((x) => x.folder === 'Backup antigo')`);
    const tr = await op('trash', { ids: [dupe.id] });
    check(tr.res.ok && (tr.res.removed === 1 ? !fs.existsSync(dupe.path) : true), 'trash moves the file to the Recycle Bin', tr.res.removed ? '' : `(no Recycle Bin here: ${tr.res.failed?.length} failed)`);
    // the Recycle Bin history (Tools): every file sent, where from and its size; what the Limbo freed
    const dupe2 = await js(`${S}.library.items.find((x) => x.folder === 'Backup antigo' && x.id !== ${dupe.id})`);
    await js(`${S}.library.setMark([${dupe2.id}], 'reject').then(() => true)`);
    const tr2 = await op('trash', { ids: [dupe2.id] });
    await js(`${S}.library.removeItems(${JSON.stringify(tr2.res.removedIds || [])}); true`);
    if (tr2.res.removed === 1) {
      const th = await js(`(async () => {
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const rows = await ${S}.operations.trashHistory();
        ${S}.layout.openView('trash');
        for (let i = 0; i < 50 && !document.querySelector('.th-stat.th-main'); i++) await wait(100);
        const main = document.querySelector('.th-stat.th-main .th-stat-value')?.textContent || '';
        const tableRows = document.querySelectorAll('.view-trash .th-table:not(.th-root-table) tbody tr').length;
        document.querySelector('.th-chip:nth-child(2)')?.click(); await wait(100);
        const limboRows = document.querySelectorAll('.view-trash .th-table:not(.th-root-table) tbody tr').length;
        // by root folder: one row per root and the total; a click shows only that root
        const rootRows = [...document.querySelectorAll('.th-root-table tbody tr')];
        const root = { rows: rootRows.length, total: !!document.querySelector('.th-root-table tfoot .th-root-total'), first: rootRows[0]?.dataset.root };
        rootRows[0]?.querySelector('.th-root-name').click(); await wait(150);
        root.on = document.querySelector('.th-root.is-on')?.dataset.root === root.first;
        document.querySelector('.th-root-total .th-root-name').click(); await wait(100);
        root.back = !!document.querySelector('.th-root-total.is-on');
        ${S}.layout.openView('photos');
        return { n: rows.length, first: rows[0], main, tableRows, limboRows, root };
      })()`);
      check(th.n >= 2 && th.first.from === 'limbo' && th.first.size === dupe2.size && th.first.path === dupe2.path && /\d/.test(th.main) && th.tableRows >= 2 && th.limboRows === 1,
        'Recycle Bin history: each file with its size and origin; the space the Limbo freed; a filter by origin', JSON.stringify(th));
      check(th.root.rows >= 1 && th.root.total && th.root.on && th.root.back,
        'Recycle Bin history by root folder: a row per root and all together; a click shows only one', JSON.stringify(th.root));
    }

    // 10) marks: set without opening, toggled by the same key, kept by a new scan
    const mids = await js(`${S}.library.view().slice(0, 3).map((x) => x.id)`);
    await js(`(async () => { const L = ${S}.library; await L.setMark([${mids[0]}], 'great'); await L.setMark([${mids[1]}, ${mids[2]}], 'reject'); await L.setMark([${mids[2]}], 'reject'); return true; })()`);
    await js(`${S}.library.scan().then(() => true)`);
    const mc = await js(`${S}.library.markCounts()`);
    check(mc.great === 1 && mc.reject === 1, 'marks are kept by a new scan (and the same mark again clears it)', JSON.stringify(mc));
    const lim = await js(`({ inPhotos: ${S}.library.view().some((x) => x.id === ${mids[1]}), inLimbo: ${S}.library.view('limbo').map((x) => x.id) })`);
    check(!lim.inPhotos && lim.inLimbo.length === 1 && lim.inLimbo[0] === mids[1], 'a delete candidate leaves Photos and waits in the Limbo');

    // 10b) in the list, a row updated in place (marked) stays where it was
    const rowPos = await js(`(async () => {
      const v = window.__lionphotos.views; ${S}.layout.openView('photos'); v.photos.mode = 'list'; v.photos.render();
      await new Promise((r) => setTimeout(r, 300));
      const row = [...document.querySelectorAll('.list-row')][5];
      const id = +row.dataset.id; const before = row.style.transform;
      await ${S}.library.setMark([id], 'ok'); await new Promise((r) => setTimeout(r, 200));
      const after = document.querySelector('.list-row[data-id="' + id + '"]').style.transform;
      await ${S}.library.setMark([id], 'ok'); v.photos.mode = 'grid'; v.photos.render();
      return { before, after };
    })()`);
    check(rowPos.before && rowPos.before === rowPos.after, 'a marked row stays in its place in the list', `${rowPos.before} → ${rowPos.after}`);

    // 12) rename a folder from the tree: items keep their rows (thumbnail, marks), then undo
    await js(`${S}.library.scan().then(() => true)`);
    await idle();
    const top = 'Viagens';
    await js(`${S}.library.setMark([${S}.library.items.find((x) => x.folder.startsWith('Viagens')).id], 'ok').then(() => true)`);
    const inFolder = await js(`${S}.library.items.filter((x) => x.folder === ${JSON.stringify(top)} || x.folder.startsWith(${JSON.stringify(top)} + ${S}.library.sep)).map((x) => ({ id: x.id, thumb: x.thumb, mark: x.mark || 0 }))`);
    const rn = await op('renameFolder', { folder: top, name: 'Viagens renomeada' });
    await js(`${S}.library.scan().then(() => true)`);
    await idle();
    const inNew = await js(`${S}.library.items.filter((x) => x.folder === 'Viagens renomeada' || x.folder.startsWith('Viagens renomeada' + ${S}.library.sep)).map((x) => ({ id: x.id, thumb: x.thumb, mark: x.mark }))`);
    const keptIds = inFolder.every((b) => inNew.some((a) => a.id === b.id && a.thumb === b.thumb && (a.mark || 0) === b.mark));
    check(rn.res.ok && fs.existsSync(path.join(FOLDER, 'Viagens renomeada')) && !fs.existsSync(path.join(FOLDER, top)) && inNew.length === inFolder.length && keptIds && inFolder.some((b) => b.mark),
      'renaming a folder keeps every item (thumbnail, marks)', `${inNew.length}/${inFolder.length}`);
    const un = await op('undo', { opId: rn.res.opId });
    check(un.res.ok && fs.existsSync(path.join(FOLDER, top)) && !fs.existsSync(path.join(FOLDER, 'Viagens renomeada')), 'undo gives the folder its name back');
    const bad = await js(`${S}.host.ops.prepare('renameFolder', { folder: ${JSON.stringify(top)}, name: 'a/b' }).then(() => 'accepted', (e) => 'refused')`);
    check(bad === 'refused', 'a name with a separator is refused');

    // 13a) start page and "N selected" → the item, even when the filters hide it
    const hid = await js(`(() => { const L = ${S}.library; const it = L.view().at(-1); const y = L.years().find((x) => x !== new Date(it.taken || it.mtime).getFullYear()); L.setSelection([it.id]); L.setFilter({ year: y, query: 'zzz' }); ${S}.layout.openView('photos'); return it.id; })()`);
    await wait(200);
    await js(`document.querySelector('.view-photos .selbar-count').click(); true`);
    await wait(400);
    const rv = await js(`(() => { const el = document.querySelector('.view-photos [data-id="${hid}"]'); const b = el?.getBoundingClientRect(); return { view: ${S}.layout.activeView, shown: !!b && b.top >= 0 && b.bottom <= innerHeight, focused: !!el?.classList.contains('is-focused') }; })()`);
    check(rv.view === 'photos' && rv.shown && rv.focused, 'clicking “1 selected” in the header shows the item, clearing the filters that hid it', JSON.stringify(rv));
    await js(`${S}.library.clearSelection(); ${S}.library.setFilter({ year: ${S}.library.years()[0], mark: 'great', query: 'x' }); ${S}.layout.openView('photos'); true`);
    await wait(200);
    await js(`document.querySelector('.view-photos .crumb-home').click(); true`);
    check(await js(`${S}.library.isHome && ${S}.layout.activeView === 'photos'`), 'Start shows the whole collection without filters');
    await js(`${S}.library.clearSelection(); true`);

    // 13b) personal / professional: the whole app shows only the sphere chosen in the title bar
    const sp = await js(`(async () => { const Lb = ${S}.labels, L = ${S}.library;
      const pers = Lb.sphere('personal').id;
      await Lb.link({ folders: ['Família'], set: [{ type: 'sphere', labelId: pers }] });
      const fam = L.allItems.filter((x) => x.folder.startsWith('Família')).length;
      const other = L.allItems.find((x) => !x.folder.startsWith('Família'));
      const who = await Lb.save({ type: 'pet', name: 'Rex' }); await Lb.link({ ids: [other.id], add: [who] });
      L.setFilter({ sphere: 'personal' });
      const r = { fam, items: L.items.length, folders: [...L.tree.root.children.keys()], petHidden: !Lb.ofType('pet').some((l) => l.id === who) };
      L.setFilter({ sphere: '' });
      r.back = L.items.length === L.allItems.length && Lb.ofType('pet').some((l) => l.id === who);
      await Lb.remove(who);
      await Lb.link({ folders: ['Família'], set: [{ type: 'sphere', labelId: null }] });
      return r; })()`);
    check(sp.items === sp.fam && sp.folders.join() === 'Família' && sp.petHidden && sp.back, 'personal / professional: only that sphere’s photos, folders and labels; All shows everything', JSON.stringify(sp));

    // 13c) People: the face recognition card is there (switch, Index now — or why this computer cannot)
    await js(`${S}.layout.openView('person'); true`);
    await wait(600);
    const fc = await js(`({ card: !!document.querySelector('.view-labels-person .rec-dock [data-act=indexBoth]'), sw: !!document.querySelector('.view-labels-person .rec-dock [data-act=again]'), tiles: !!document.querySelector('.view-labels-person .people-circles, .view-labels-person .alb-grid, .view-labels-person .empty-state'), state: ${S}.faces.state })`);
    check(fc.card && fc.sw && fc.tiles && fc.state.auto === false, 'People: the recognition in the top right corner (Analyse, Analyse again), the people in circles (or as album tiles); automatic off by default', fc.state.support ? (fc.state.support.supported ? 'supported' : `not supported here: ${fc.state.support.reason}`) : '');
    // 13c') a person's faces: taking one out (×) keeps the page where it was, even when the faces above
    // change (new suggestions) — the one after it takes its place
    const zp = await js(`(async () => {
      const F = ${S}.faces, pid = await ${S}.labels.save({ type: 'person', name: 'Zé Faces' });
      await ${S}.labels.link({ folders: ['Família'], add: [pid] });
      let list = Array.from({ length: 90 }, (_, i) => ({ id: 900000 + i, mediaId: 0, status: 2 }));
      F.person = async () => list.slice();
      F.people = () => new Map([[pid, { personId: pid, confirmed: list.filter((f) => f.status === 2), suggested: list.filter((f) => f.status === 1) }]]);
      F.reject = async (ids) => {
        list = [...Array.from({ length: 14 }, (_, i) => ({ id: 950000 + i, mediaId: 0, status: 1 })), ...list.filter((f) => !ids.includes(f.id))];
        await ${S}.labels.refresh();
      };
      window.__zp = pid;
      ${S}.layout.openView('person');
      return pid; })()`);
    await wait(700);
    // People and pets opens to the faces in circles (the suggestions waiting on each); the mosaic is a click away
    const zc = await js(`(async () => {
      const view = document.querySelector('.view-labels-person');
      const c = view.querySelector('.people-circle[data-person="' + window.__zp + '"]');
      const r = { circles: view.querySelectorAll('.people-circles .people-circle').length, face: !!c?.querySelector('.cv-face-pic img'), pending: !!c?.querySelector('.people-circle-pending'),
        modes: [...view.querySelectorAll('.coll-mode button')].map((b) => b.title).join() };
      [...view.querySelectorAll('.coll-mode button')].find((b) => b.title === 'Mosaic').click(); await new Promise((res) => setTimeout(res, 400));
      r.mosaic = !!document.querySelector('.view-labels-person .person-tile');
      return r; })()`);
    check(zc.circles >= 1 && zc.face && !zc.pending && zc.modes.startsWith('Faces,Mosaic') && zc.mosaic,
      'People and pets opens to the faces in circles (a yellow count only where suggestions wait); the mosaic is one click away', JSON.stringify(zc));
    const zr = await js(`(async () => {
      const view = document.querySelector('.view-labels-person');
      const card = [...view.querySelectorAll('.person-tile')].find((c) => c.textContent.includes('Zé Faces'));
      // like an album: the card opens the person's photos, under the People tab
      card.querySelector('.alb-open').click();
      await new Promise((r) => setTimeout(r, 400));
      const asProject = { view: ${S}.layout.activeView, label: ${S}.library.filter.labelId === window.__zp, tab: document.querySelector('.activity-item.active')?.dataset.view };
      // and from there, "Check faces" leads to their faces
      const check = [...document.querySelectorAll('.label-back button')].find((b) => b.textContent.includes('Check faces'));
      check?.click();
      await new Promise((r) => setTimeout(r, 500));
      asProject.faces = !!check && ${S}.layout.activeView === 'person' && !${S}.library.filter.labelId && !!view.querySelector('.face-tile');
      view.scrollTop = Math.round(view.scrollHeight / 2);
      await new Promise((r) => setTimeout(r, 100));
      const vt = view.getBoundingClientRect().top;
      const tile = [...view.querySelectorAll('.face-tile')].find((el) => el.getBoundingClientRect().top > vt + 60);
      const next = tile.nextElementSibling.dataset.face, before = tile.getBoundingClientRect().top;
      tile.querySelector('.face-act.no').click();
      await new Promise((r) => setTimeout(r, 900));
      const now = view.querySelector('.face-tile[data-face="' + next + '"]');
      const r = { asProject, suggested: view.querySelectorAll('.face-tile.is-suggested').length, before: Math.round(before), after: now ? Math.round(now.getBoundingClientRect().top) : null, top: view.scrollTop };
      delete ${S}.faces.person; delete ${S}.faces.people; delete ${S}.faces.reject;
      await ${S}.labels.remove(window.__zp);
      return r; })()`);
    check(zr.asProject.view === 'photos' && zr.asProject.label && zr.asProject.tab === 'photos' && zr.asProject.faces,
      'a person opens like a project: their photos under People; “Check faces” leads to their faces', JSON.stringify(zr.asProject));
    check(zr.suggested === 14 && zr.after !== null && Math.abs(zr.after - zr.before) <= 1, 'taking a face out of a person keeps the page in place', JSON.stringify(zr));

    await js(`${S}.layout.openView('pet'); true`);
    await wait(600);
    const pc = await js(`({ card: !!document.querySelector('.view-labels-pet .rec-dock [data-act=indexBoth]'), state: ${S}.pets.state })`);
    check(pc.card && pc.state.auto === false, 'Pets shows pet recognition, automatic off by default');
    await js(`${S}.layout.openView('photos'); true`);

    // 13c'') right mouse button → Open with → a program of this computer gets the selected photo
    if (process.platform === 'linux') {
      const ow = await js(`(async () => {
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        ${S}.layout.openView('photos');
        const jpg = (el) => { const x = ${S}.library.byId.get(Number(el.dataset.id)); return !!x && !/^(dng|cr2|cr3|nef|arw|orf|rw2|raf)$/i.test(x.ext); };
        for (let i = 0; i < 30 && ![...document.querySelectorAll('.view-photos [data-id]')].some(jpg); i++) await wait(100);
        const n = document.querySelectorAll('.view-photos [data-id]').length;
        if (![...document.querySelectorAll('.view-photos [data-id]')].some(jpg)) return { menu: false, tiles: n, filter: JSON.stringify(${S}.library.filter) };
        const tile = [...document.querySelectorAll('.view-photos [data-id]')].find(jpg);
        const it = ${S}.library.byId.get(Number(tile.dataset.id)) || null;
        tile.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 300 }));
        await wait(900); // the first time, the programs are being found
        document.querySelector('.ctx-menu')?.remove();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        tile.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 300 }));
        await wait(600);
        const item = [...document.querySelectorAll('.ctx-item')].find((b) => b.querySelector('.ctx-label')?.textContent === 'Open with');
        if (!item) return { menu: false };
        item.dispatchEvent(new MouseEvent('mouseenter'));
        await wait(100);
        const labels = [...document.querySelectorAll('.ctx-menu')].at(-1) ? [...[...document.querySelectorAll('.ctx-menu')].at(-1).querySelectorAll('.ctx-label')].map((x) => x.textContent) : [];
        const fake = [...document.querySelectorAll('.ctx-item')].find((b) => b.querySelector('.ctx-label')?.textContent === 'Fake Editor');
        fake?.click();
        return { menu: true, labels, path: it?.path, kind: it?.kind };
      })()`);
      let got = '';
      for (let i = 0; i < 40 && !got; i++) { await wait(100); got = fs.existsSync(OW_OUT) ? fs.readFileSync(OW_OUT, 'utf8').trim() : ''; }
      check(ow.menu && ow.labels.includes('Fake Editor') && ow.labels.includes('Default program') && got === ow.path, 'right click → Open with → the program gets the photo', JSON.stringify({ ...ow, got }));
    }

    // 13c4) right mouse button → Add to album → an album: the selected photos go in it; next time it is checked
    const am = await js(`(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const L = ${S}.labels, lib = ${S}.library;
      ${S}.layout.openView('photos'); await wait(200);
      const aid = await L.save({ type: 'album', name: 'Menu Album' });
      const tiles = [...document.querySelectorAll('.view-photos [data-id]')].slice(0, 2);
      const ids = tiles.map((t) => Number(t.dataset.id));
      lib.setSelection(ids); await wait(100);
      const open = async () => {
        document.querySelectorAll('.ctx-menu').forEach((m) => m.remove());
        tiles[0].dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 300 })); await wait(400);
        const item = [...document.querySelectorAll('.ctx-item')].find((b) => b.querySelector('.ctx-label')?.textContent === 'Add to album');
        item?.dispatchEvent(new MouseEvent('mouseenter')); await wait(100);
        const sub = [...document.querySelectorAll('.ctx-menu')].at(-1);
        return { item: !!item, sub, labels: sub ? [...sub.querySelectorAll('.ctx-label')].map((x) => x.textContent) : [] };
      };
      const first = await open();
      [...first.sub.querySelectorAll('.ctx-item')].find((b) => b.querySelector('.ctx-label')?.textContent === 'Menu Album')?.click();
      await wait(300);
      const linked = ids.filter((id) => L.of(lib.byId.get(id)).ids.has(aid)).length;
      const again = await open();
      const checked = [...again.sub.querySelectorAll('.ctx-item')].find((b) => b.querySelector('.ctx-label')?.textContent === 'Menu Album')?.getAttribute('aria-checked');
      const firstAlbum = again.labels[1];
      document.querySelectorAll('.ctx-menu').forEach((m) => m.remove());
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      lib.clearSelection(); await L.remove(aid);
      return { item: first.item, labels: first.labels.slice(0, 3), linked, checked, firstAlbum };
    })()`);
    check(am.item && am.labels[0] === 'New album…' && am.labels.includes('Menu Album') && am.linked === 2 && am.checked === 'true' && am.firstAlbum === 'Menu Album',
      'right click → Add to album: the selection goes in; the album is then checked and listed first', JSON.stringify(am));

    // a notice with several actions keeps its text readable (the actions go under it)
    const nt = await js(`(async () => {
      ${S}.notifications.success('15 fotos exportadas para “Agência UFSM 2026-11-12 (3)”. Uma cópia de tudo está em “Agência UFSM 2026-11-12 (3).zip”.', 5000,
        [{ label: 'Abrir a página', run() {} }, { label: 'Mostrar na pasta', run() {} }, { label: 'Mostrar o .zip', run() {} }]);
      await new Promise((r) => setTimeout(r, 100));
      const toast = [...document.querySelectorAll('.toast')].at(-1);
      const text = toast.querySelector('.toast-text').getBoundingClientRect(), btns = [...toast.querySelectorAll('.toast-actions .btn')].map((b) => b.getBoundingClientRect());
      toast.remove();
      return { textW: Math.round(text.width), textH: Math.round(text.height), below: btns.every((b) => b.top >= text.bottom - 1), btns: btns.length };
    })()`);
    check(nt.textW > 250 && nt.textH < 120 && nt.below && nt.btns === 3, 'a notice with three actions keeps its text readable, the buttons under it', JSON.stringify(nt));

    // 13d) rename a file (context menu / F2): the photo keeps its row; its .xmp follows; undo
    const rf = await js(`(() => { const it = ${S}.library.allItems.find((x) => x.ext === 'jpg' && x.thumb === 1); return { id: it.id, path: it.path, name: it.name }; })()`);
    const xmp = rf.path.replace(/\.jpg$/i, '.xmp');
    fs.writeFileSync(xmp, '<x:xmpmeta/>');
    const rn3 = await op('renameFile', { id: rf.id, name: 'renomeada_teste' });
    const newPath = path.join(path.dirname(rf.path), 'renomeada_teste' + path.extname(rf.path));
    const kept = await js(`${S}.host.library.items([${rf.id}]).then((r) => r[0] && r[0].path)`);
    check(rn3.res.ok && fs.existsSync(newPath) && !fs.existsSync(rf.path) && fs.existsSync(path.join(path.dirname(rf.path), 'renomeada_teste.xmp')) && kept === newPath,
      'renaming a file keeps its row and takes its .xmp along', rn3.view.count + ' files');
    const un3 = await op('undo', { opId: rn3.res.opId });
    check(un3.res.ok && fs.existsSync(rf.path) && fs.existsSync(xmp) && !fs.existsSync(newPath), 'undo gives the file (and its .xmp) its name back');
    fs.unlinkSync(xmp);
    const badExt = await js(`${S}.host.ops.prepare('renameFile', { id: ${rf.id}, name: 'x.png' }).then(() => 'accepted', () => 'refused')`);
    check(badExt === 'refused', 'renaming cannot change the extension');
    await js(`${S}.library.scan().then(() => true)`);
    await idle();

    // 13) albums: photos from different folders, a chosen cover that follows a folder rename, a slideshow
    await js(`${S}.library.scan().then(() => true)`);
    await idle();
    const pics = await js(`(() => { try { const L = ${S}.library; const a = L.items.filter((x) => x.kind === 1 && x.thumb === 1 && x.folder.startsWith('Viagens'))[0]; const b = L.items.find((x) => x.kind === 1 && x.thumb === 1 && x !== a && !x.folder.startsWith('Viagens') && !x.mark); return [a.id, b.id, a.path]; } catch (e) { return String(e.stack); } })()`); if (!Array.isArray(pics)) throw new Error(pics);
    const albumId = await js(`${S}.labels.save({ type: 'album', name: 'Férias 2024' })`);
    await js(`${S}.labels.link({ ids: [${pics[0]}, ${pics[1]}], add: [${albumId}] }).then(() => true)`);
    await js(`${S}.labels.setCover(${albumId}, ${pics[0]}).then(() => true)`);
    const alb = await js(`(() => { try { const its = ${S}.labels.albumItems().get(${albumId}) || []; return { n: its.length, cover: ${S}.labels.coverOf(${S}.labels.get(${albumId}), its)?.id, cards: (${S}.layout.openView('album'), document.querySelectorAll('.view-albums .alb-card').length) }; } catch (e) { return { err: String(e.stack) }; } })()`);
    check(alb.n === 2 && alb.cover === pics[0] && alb.cards === 1, 'an album holds photos from different folders, with the chosen cover', JSON.stringify(alb));
    // inside the album, a right click on a photo: "Set as album cover" (the one that is the cover says so)
    const ctxCover = await js(`(async () => { try { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lib.openLabel(${albumId}, 'album'); s.layout.openView('photos'); await wait(700);
      const menu = async (id) => { document.querySelectorAll('.ctx-menu').forEach((m) => m.remove()); lib.clearSelection();
        document.querySelector('.photos-main .tile[data-id="' + id + '"]')?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 300 })); await wait(500);
        return [...document.querySelectorAll('.ctx-item')]; };
      const label = (b) => b.querySelector('.ctx-label')?.textContent;
      const res = {};
      const isCover = (await menu(${pics[0]})).find((b) => label(b) === 'Album cover'); res.marked = !!isCover && isCover.disabled;
      const set = (await menu(${pics[1]})).find((b) => label(b) === 'Set as album cover'); res.offered = !!set;
      set?.click(); await wait(600);
      const its = s.labels.albumItems().get(${albumId}) || []; res.cover = s.labels.coverOf(s.labels.get(${albumId}), its)?.id === ${pics[1]};
      document.querySelectorAll('.ctx-menu').forEach((m) => m.remove());
      await s.labels.setCover(${albumId}, ${pics[0]}); lib.goHome(); lib.clearSelection(); await wait(200);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(ctxCover.marked && ctxCover.offered && ctxCover.cover, 'inside an album, the right click sets a photo as the album cover', JSON.stringify(ctxCover));
    const rn2 = await op('renameFolder', { folder: top, name: 'Viagens 2' });
    const coverAfter = await js(`${S}.host.labels.state().then((s) => s.labels.find((l) => l.id === ${albumId}).cover)`);
    await op('undo', { opId: rn2.res.opId });
    const coverBack = await js(`${S}.host.labels.state().then((s) => s.labels.find((l) => l.id === ${albumId}).cover)`);
    check(rn2.res.ok && coverAfter.includes('Viagens 2') && coverBack === pics[2], 'the cover follows its folder when renamed (and back)', path.relative(FOLDER, coverAfter || ''));
    await js(`${S}.library.scan().then(() => true)`);
    await idle();
    const show = await js(`(async () => { const v = ${S}.viewer; v.seconds = 0.4; window.__lionphotos.views.album.slideshow(${albumId}); const first = v.index; const playing = v.playing; await new Promise((r) => setTimeout(r, 600)); const moved = v.index !== first || v.list.length < 2; const n = v.list.length; v.close(); return { playing, moved, n }; })()`);
    check(show.playing && show.moved && show.n === 2, 'an album plays as a slideshow that advances by itself', JSON.stringify(show));
    // To edit: the pencil on an album's cover puts it at the end of the list, with its place on the cover; the
    // list is reordered by its buttons, Alt+↑ and dragging; Done takes the pencil off; an album opened from it
    // goes Back to it, and the order is in the catalog
    const todo = await js(`(async () => { try { const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const proj = await L.save({ type: 'project', name: 'Projeto Lápis' });
      const empty = await L.save({ type: 'album', name: 'Álbum Lápis' });
      s.layout.openView('album'); await wait(300);
      const pin = document.querySelector('.view-albums .alb-card[data-album="${albumId}"] .todo-pin');
      const hidden = !!pin && !pin.classList.contains('is-on') && !pin.textContent.trim();
      pin.click(); await wait(400);
      const pinOn = document.querySelector('.view-albums .alb-card[data-album="${albumId}"] .todo-pin.is-on')?.textContent;
      await L.setTodo(proj, true); await L.setTodo(empty, true);
      s.layout.openView('todo'); await wait(300);
      const names = () => [...document.querySelectorAll('.view-todo .todo-item .todo-name')].map((b) => b.textContent);
      const res = { hidden, pinOn, first: names().join('|'), badge: document.querySelector('.activity-todo .activity-badge')?.textContent };
      // the last to the top (its button)
      document.querySelectorAll('.view-todo .todo-item')[2].querySelector('.todo-actions .icon-button').click(); await wait(400);
      res.top = names().join('|');
      // Alt+↓ on the first row
      const r0 = document.querySelector('.view-todo .todo-item'), movedId = r0.dataset.id; r0.focus();
      r0.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true })); await wait(400);
      res.alt = names().join('|'); res.focused = document.activeElement?.dataset?.id === movedId;
      // dragging the last one onto the first one's top half
      const rows = () => [...document.querySelectorAll('.view-todo .todo-item')];
      const dt = new DataTransfer(), last = rows()[2], firstRow = rows()[0], box = firstRow.getBoundingClientRect();
      last.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt }));
      firstRow.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt, clientY: box.top + 4 }));
      res.line = firstRow.classList.contains('drop-before');
      firstRow.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientY: box.top + 4 })); await wait(400);
      res.drag = names().join('|');
      const state = await s.host.labels.state();
      res.saved = state.labels.filter((l) => l.todo != null).sort((a, b) => a.todo - b.todo).map((l) => l.name).join('|');
      // an album opened from the list: Back says To edit, the tab lit is To edit
      const albumRow = rows().find((r) => r.dataset.id === '${albumId}');
      albumRow.querySelector('.todo-open').click(); await wait(500);
      res.back = document.querySelector('.label-back-btn')?.textContent || '';
      res.tab = document.querySelector('.activity-item.active')?.dataset.view;
      res.barPin = !!document.querySelector('.label-back .todo-row-pin.is-on');
      document.querySelector('.label-back-btn').click(); await wait(400);
      res.backView = s.layout.activeView;
      // Done
      rows().find((r) => r.dataset.id === String(empty)).querySelector('.todo-done').click(); await wait(400);
      res.done = names().join('|'); res.badge2 = document.querySelector('.activity-todo .activity-badge')?.textContent;
      for (const id of [${albumId}, proj]) await L.setTodo(id, false);
      await L.remove(proj); await L.remove(empty);
      res.empty = !!document.querySelector('.view-todo .empty-state');
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(todo.hidden && todo.pinOn === '1' && todo.first === 'Férias 2024|Projeto Lápis|Álbum Lápis' && todo.badge === '3', 'To edit: the pencil on an album cover (seen on hover) puts it first, numbered; the others follow; the tab counts them', JSON.stringify(todo));
    check(todo.top === 'Álbum Lápis|Férias 2024|Projeto Lápis' && todo.alt === 'Férias 2024|Álbum Lápis|Projeto Lápis' && todo.line && todo.drag === 'Projeto Lápis|Férias 2024|Álbum Lápis' && todo.saved === todo.drag,
      'To edit: reordered by "to the top", Alt+↓ and dragging (a line shows where), and the order is kept in the catalog', JSON.stringify(todo));
    check(/To edit/.test(todo.back) && todo.tab === 'todo' && todo.barPin && todo.backView === 'todo' && todo.done === 'Projeto Lápis|Férias 2024' && todo.badge2 === '2' && todo.empty,
      'To edit: an album opened from it goes back to it; Done takes the pencil off', JSON.stringify(todo));
    // a real click on the pencil, down the page, keeps the page where it is (the redraw used to move it:
    // the browser's scroll anchoring, with the whole page drawn again)
    const pinPage = await js(`(async () => { try { const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const its = lib.items.filter((x) => x.kind === 1 && x.thumb === 1 && !x.mark);
      const made = [];
      for (let i = 0; i < 14; i++) { const id = await L.save({ type: 'album', name: 'Rolagem ' + i }); made.push(id); await L.link({ ids: [its[i % its.length].id], add: [id] }); }
      s.layout.openView('album'); await wait(600);
      const el = document.querySelector('.view-albums');
      el.scrollTop = Math.min(900, el.scrollHeight - el.clientHeight - 50); await wait(300);
      const pin = [...el.querySelectorAll('.todo-pin')].find((p) => { const r = p.getBoundingClientRect(); return r.top > 120 && r.bottom < innerHeight - 60; });
      const r = pin.getBoundingClientRect();
      window.__pinPage = { made, top: el.scrollTop };
      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), top: el.scrollTop }; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    if (!pinPage.error) {
      win.webContents.sendInputEvent({ type: 'mouseMove', x: pinPage.x, y: pinPage.y }); await wait(200);
      win.webContents.sendInputEvent({ type: 'mouseDown', x: pinPage.x, y: pinPage.y, button: 'left', clickCount: 1 });
      win.webContents.sendInputEvent({ type: 'mouseUp', x: pinPage.x, y: pinPage.y, button: 'left', clickCount: 1 });
      await wait(900);
    }
    const pinAfter = await js(`(async () => { const s = ${S}, el = document.querySelector('.view-albums'); const res = { top: el.scrollTop, marked: s.labels.toEdit().length };
      for (const l of s.labels.toEdit()) await s.labels.setTodo(l.id, false);
      for (const id of window.__pinPage?.made || []) await s.labels.remove(id);
      return res; })()`);
    check(!pinPage.error && pinPage.top > 100 && pinAfter.marked === 1 && Math.abs(pinAfter.top - pinPage.top) < 2, 'a real click on the pencil, down the page, does not move the page', JSON.stringify({ pinPage, pinAfter }));

    // Similar photos of a day: a photo and its copy in "Backup antigo" (same day, same picture) form a group, one
    // suggested to keep; "Send to the Limbo" sends the other, after asking; undone after. And a JPEG sent to the
    // Limbo takes its raw twin along (an option of the dialog).
    const sim = await js(`(async () => { try { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      // an edited export ("IMG_….-Edit.jpg") and its original: the same picture, the same day (never twins)
      const copy = lib.allItems.find((x) => /-Edit\.jpg$/i.test(x.name) && x.thumb === 1 && !x.mark && lib.allItems.some((y) => y.folder === x.folder && y.name === x.name.replace(/-Edit\.jpg$/i, '.JPG') && y.thumb === 1 && !y.mark));
      const orig = lib.allItems.find((y) => y.folder === copy.folder && y.name === copy.name.replace(/-Edit\.jpg$/i, '.JPG'));
      lib.showDay(copy.id); s.layout.openView('photos'); await wait(400);
      document.querySelector('.titlebar .similar-btn').click(); await wait(200);
      [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.textContent.includes('Review similar photos'))?.click();
      for (let i = 0; i < 100 && !document.querySelector('.sim-group, .sim-empty'); i++) await wait(100);
      const groups = [...document.querySelectorAll('.sim-group')].map((g) => [...g.querySelectorAll('.sim-tile')].map((t) => t.title.split('\\n')[0]));
      const ours = [...document.querySelectorAll('.sim-group')].find((g) => [...g.querySelectorAll('.sim-tile')].some((t) => t.title.startsWith(copy.name)));
      const res = { groups, title: document.querySelector('.sim-title')?.textContent, best: ours?.querySelectorAll('.sim-tile.is-best').length, out: ours?.querySelectorAll('.sim-tile.is-out').length, tiles: ours?.querySelectorAll('.sim-tile').length };
      // keep only ours: the other groups keep all
      for (const g of document.querySelectorAll('.sim-group')) if (g !== ours) [...g.querySelectorAll('.sim-group-head .btn')].find((b) => b.textContent === 'Keep all').click();
      await wait(100);
      // the photo that goes has a caption the one that stays has not: offered to it first
      const nameOf = (t) => t.title.split('\\n')[0].split(' + ')[0];
      const goer = lib.allItems.find((x) => x.folder === copy.folder && x.name === nameOf(ours.querySelector('.sim-tile.is-out')));
      const keeper = lib.allItems.find((x) => x.folder === copy.folder && x.name === nameOf(ours.querySelector('.sim-tile.is-best')));
      const capsBefore = [goer.cap || '', keeper.cap || ''];
      await lib.describe([goer.id], { caption: 'Pôr do sol visto da varanda, com a família' }, { history: false });
      if (keeper.cap) await lib.describe([keeper.id], { caption: '' }, { history: false });
      res.send = document.querySelector('.sim-foot .btn-primary').textContent;
      document.querySelector('.sim-foot .btn-primary').click();
      for (let i = 0; i < 40 && !document.querySelector('.carry-dialog'); i++) await wait(100);
      const capRow = [...document.querySelectorAll('.carry-dialog .carry-row:not(.carry-head)')].find((r) => r.querySelector('.carry-theirs span')?.textContent === 'Pôr do sol visto da varanda, com a família');
      res.carry = { field: capRow?.querySelector('.carry-field')?.textContent, title: document.querySelector('.carry-dialog h2')?.textContent, caption: capRow?.querySelector('.carry-theirs span')?.textContent, ticked: capRow?.querySelector('input')?.checked, empty: capRow?.querySelector('.carry-mine')?.textContent };
      [...document.querySelectorAll('.carry-dialog .btn')].find((b) => b.textContent === 'Take and continue')?.click();
      for (let i = 0; i < 30 && !document.querySelector('.cm-overlay .choice-dialog'); i++) await wait(100);
      res.carry.taken = lib.byId.get(keeper.id).cap;
      res.ask = document.querySelector('.cm-overlay .choice-dialog h2')?.textContent;
      const limboBefore = new Set(lib.allItems.filter((x) => x.mark === 3).map((x) => x.id));
      document.querySelector('.cm-overlay .btn-primary').click(); await wait(600);
      const gone = [copy, orig].filter((x) => (lib.byId.get(x.id).mark || 0) === 3);
      res.gone = gone.length; res.closed = !document.querySelector('.sim');
      await lib.setMark(lib.allItems.filter((x) => x.mark === 3 && !limboBefore.has(x.id)).map((x) => x.id), 'reject'); // back, twins too
      res.back = [copy, orig].every((x) => !lib.byId.get(x.id).mark);
      await lib.describe([goer.id], { caption: capsBefore[0] }, { history: false });
      await lib.describe([keeper.id], { caption: capsBefore[1] }, { history: false });

      // a JPEG with its raw twin (IMG_….JPG + IMG_….CR2 in the same folder) to the Limbo, from its menu
      const raw = lib.allItems.find((x) => x.ext === 'cr2' && !x.mark);
      const jpg = lib.allItems.find((x) => x.folder === raw.folder && x.name.toLowerCase() === raw.name.toLowerCase().replace(/cr2$/, 'jpg'));
      res.twins = lib.twinsOf([jpg]).get(jpg.id)?.map((x) => x.name);
      lib.showDay(jpg.id); s.layout.openView('photos'); await wait(400);
      const tile = document.querySelector('.view-photos .tile[data-id="' + jpg.id + '"]');
      tile.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 300 })); await wait(900);
      res.menuSimilar = !!(await window.__ctxFind('Similar photos of this day', true));
      [...document.querySelectorAll('.ctx-item')].find((b) => b.querySelector('.ctx-label')?.textContent === 'Send to the Limbo')?.click(); await wait(300);
      res.check = document.querySelector('.cm-overlay .choice-check span')?.textContent;
      res.checked = document.querySelector('.cm-overlay .choice-check input')?.checked;
      document.querySelector('.cm-overlay .btn-primary').click(); await wait(500);
      res.limbo = [jpg, raw].map((x) => lib.byId.get(x.id).mark || 0).join();
      await lib.setMark([jpg.id], 'reject'); await wait(300); // back from the Limbo: the twin comes too? (setMark alone: no)
      await lib.setMark([raw.id], 'reject'); await wait(200);
      res.after = [jpg, raw].map((x) => lib.byId.get(x.id).mark || 0).join();
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(sim.best === 1 && sim.out === sim.tiles - 1 && sim.tiles >= 2 && /^Similar photos · /.test(sim.title || '') && /^Send \d+ to the Limbo$/.test(sim.send || '') && /similar photos? to the Limbo\?$/.test(sim.ask || '')
      && sim.gone === sim.tiles - 1 && sim.closed && sim.back,
      'Similar photos: a photo and its copy of the same day form a group with one suggested to keep; the others go to the Limbo after asking', JSON.stringify(sim));
    check(/says? \d+ things? that the one that stays does not$/.test(sim.carry?.title || '') && sim.carry?.caption === 'Pôr do sol visto da varanda, com a família' && !!sim.carry?.field && sim.carry?.ticked
      && sim.carry?.taken === 'Pôr do sol visto da varanda, com a família',
      'before the Limbo: what the photo that goes says and the one that stays does not (a caption), side by side and ticked, is taken to the one that stays', JSON.stringify(sim.carry));
    check(sim.twins?.length === 1 && /\.CR2$/i.test(sim.twins[0]) && sim.menuSimilar && /Also send the RAW or JPG/.test(sim.check || '') && sim.checked === true && sim.limbo === '3,3' && sim.after === '0,0',
      'a JPEG sent to the Limbo takes its raw twin along (an option of the dialog, on by default)', JSON.stringify(sim));
    // the same from the Photos bar without a day: the photos shown (the whole collection, here), across days
    const simAll = await js(`(async () => { try { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      s.library.setFilter({ day: '', year: 0, folder: '', recursive: true }); s.layout.openView('photos'); await wait(400);
      const btn = document.querySelector('.titlebar .similar-btn');
      const near = btn?.previousElementSibling?.classList.contains('stack-switch');
      btn.click(); await wait(250);
      const barMenu = [...document.querySelectorAll('.ctx-menu .ctx-item')].map((x) => x.textContent.trim());
      const menuSens = [...document.querySelectorAll('.ctx-menu .ctx-custom .sens-end')].map((x) => x.textContent).join('|');
      const review = async () => { if (!document.querySelector('.ctx-menu')) { document.querySelector('.titlebar .similar-btn').click(); await wait(250); } [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.textContent.includes('Review similar photos'))?.click(); };
      await review();
      for (let i = 0; i < 150 && !document.querySelector('.sim-group, .sim-empty'); i++) await wait(100);
      const res = { near, label: btn.textContent, barMenu: barMenu.join('|'), menuSens, popup: btn.getAttribute('aria-haspopup'), title: document.querySelector('.sim-title')?.textContent, groups: document.querySelectorAll('.sim-group').length,
        prevHidden: document.querySelector('.sim-title-row .icon-button')?.hidden, meta: document.querySelector('.sim-group-meta')?.textContent };
      // compare: in the order of the group (the earlier of the two on the left), the best named on its side, the other one active
      const g = document.querySelector('.sim-group');
      const tiles = [...g.querySelectorAll('.sim-tile')];
      const names = tiles.map((x) => x.title.split('\\n')[0]);
      const b = tiles.findIndex((x) => x.classList.contains('is-best'));
      const o = (b + 1) % tiles.length, l = Math.min(b, o), r = Math.max(b, o);
      [...g.querySelectorAll('.sim-group-head .btn')][0].click(); await wait(500);
      const sides = [...document.querySelectorAll('.cmp-side')];
      const cn = sides.map((x) => x.querySelector('.cmp-name')?.textContent || '?');
      const tagAt = sides.findIndex((x) => x.querySelector('.cmp-tag'));
      const actAt = sides.findIndex((x) => x.classList.contains('is-active'));
      const strip = document.querySelectorAll('.cmp-thumb').length;
      res.cmp = { names, b, cn, tagAt, actAt, strip, ok: strip === tiles.length && sides.length === 2 && names[l].includes(cn[0]) && names[r].includes(cn[1]) && tagAt === (b === l ? 0 : 1) && actAt === 1 - tagAt };
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(300);
      // the selection of groups: clear it, pick one group, and Send applies to it only; Select all again
      const sendBtn = () => document.querySelector('.sim-foot .btn-primary');
      const selBtn = (label) => [...document.querySelectorAll('.sim-selbar .btn')].find((b) => b.textContent === label);
      res.sel = { all: sendBtn().textContent, label: document.querySelector('.sim-pick-label')?.textContent };
      selBtn('Clear selection').click(); await wait(150);
      res.sel.none = [sendBtn().textContent, sendBtn().disabled, document.querySelectorAll('.sim-group.is-unpicked').length === document.querySelectorAll('.sim-group').length];
      const g0 = document.querySelector('.sim-group');
      const goesIn0 = g0.querySelectorAll('.sim-tile.is-out').length;
      g0.querySelector('.sim-pick').click(); await wait(150);
      res.sel.one = [sendBtn().textContent, goesIn0, document.querySelector('.sim-pick-label')?.textContent];
      selBtn('Select all').click(); await wait(150);
      res.sel.back = sendBtn().textContent === res.sel.all;
      // the group says how many photos it has; a photo's menu: choose it as the best (kept in the catalog)
      const first = (sel) => [...document.querySelectorAll('.sim-group')].find((x) => x.querySelector('.sim-tile')?.title.split('\\n')[0] === names[0]);
      const grp = () => first();
      res.count = grp()?.querySelector('.sim-count')?.textContent;
      const other = 1 - Math.min(b, 1);
      grp().querySelectorAll('.sim-menu')[other].click(); await wait(250);
      res.menu = [...document.querySelectorAll('.ctx-menu .ctx-item')].map((x) => x.textContent.trim());
      [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.textContent.includes('Set as the best')).click(); await wait(400);
      res.bestNow = [...grp().querySelectorAll('.sim-tile')].findIndex((x) => x.classList.contains('is-best')) === other;
      const otherId = s.library.items.find((x) => x.name === names[other].split(' + ')[0])?.id;
      res.bestKept = (await s.host.library.similarChoices()).best.includes(otherId);
      // "Not the same": the group goes, and stays gone; the notice's undo brings it back
      const groupsBefore = document.querySelectorAll('.sim-group').length;
      grp().querySelector('.sim-apart').click(); await wait(500);
      res.apartGone = !grp() && document.querySelectorAll('.sim-group').length === groupsBefore - 1;
      res.apartKept = (await s.host.library.similarChoices()).apart.length;
      const toast = [...document.querySelectorAll('.toast')].find((x) => x.textContent.includes('no longer a group'));
      res.apartToast = !!toast;
      document.querySelector('.sim-close')?.click(); await wait(300);
      await review();
      for (let i = 0; i < 150 && !document.querySelector('.sim-group, .sim-empty'); i++) await wait(100);
      await wait(200);
      res.stillGone = !grp();
      toast?.querySelector('.toast-actions button')?.click(); await wait(400);
      document.querySelector('.sim-close')?.click(); await wait(300);
      await review();
      for (let i = 0; i < 150 && !document.querySelector('.sim-group, .sim-empty'); i++) await wait(100);
      await wait(200);
      res.undone = !!grp() && (await s.host.library.similarChoices()).apart.length === 0;
      document.querySelector('.sim-close')?.click(); await wait(200);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(simAll.near && simAll.label === 'Similar photos' && simAll.popup === 'menu' && simAll.barMenu === 'Only stacks|Review similar photos…|Why are these (not) stacked?' && simAll.menuSens === 'Almost the same|Alike' && simAll.title === 'Similar photos among those shown' && simAll.groups >= 1 && simAll.prevHidden && /\d{4}/.test(simAll.meta || ''),
      '"Similar photos ▾" beside the switch "Stack photos": a menu with the sensitivity (Almost the same … Alike), Only stacks, Review similar photos… (the photos shown, across days: dated groups, no day arrows) and Why (not) stacked', JSON.stringify(simAll));
    check(/^1 of \d+ groups selected$/.test(simAll.sel?.one?.[2] || '') && simAll.sel?.none?.[0] === 'Select a group' && simAll.sel?.none?.[1] && simAll.sel?.none?.[2]
      && simAll.sel?.one?.[0] === (simAll.sel.one[1] === 1 ? 'Send 1 to the Limbo' : `Send ${simAll.sel.one[1]} to the Limbo`) && simAll.sel?.back,
      'similar photos: a checkbox on each group, Select all and Clear selection; sending to the Limbo applies to the groups selected only', JSON.stringify(simAll.sel));
    check(simAll.cmp?.ok, 'comparing a group of similar photos keeps the order of the group, names the best on its side and starts on the other photo', JSON.stringify(simAll.cmp));
    // "Keep only the suggested" (a group, or the groups selected): the others go to the Limbo at once, no question;
    // the notice undoes it
    const kb = await js(`(async () => { try {
      const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lib.setFilter({ day: '', year: 0, folder: '', recursive: true }); s.layout.openView('photos'); await wait(300);
      document.querySelector('.titlebar .similar-btn').click(); await wait(250);
      [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.textContent.includes('Review similar photos'))?.click();
      for (let i = 0; i < 150 && !document.querySelector('.sim-group, .sim-empty'); i++) await wait(100);
      const grp = document.querySelector('.sim-group');
      if (!grp) return { none: true };
      const n = Number((grp.querySelector('.sim-count')?.textContent.match(/\d+/) || [0])[0]);
      const before = lib.allItems.filter((x) => x.mark === 3).length;
      const btn = grp.querySelector('.sim-keep-best');
      const res = { n, title: btn?.title, label: btn?.textContent };
      btn.click();
      for (let i = 0; i < 30 && !document.querySelector('.carry-dialog') && lib.allItems.filter((x) => x.mark === 3).length === before; i++) await wait(100);
      res.asked = !!document.querySelector('.carry-dialog');
      if (res.asked) { [...document.querySelectorAll('.carry-dialog .cm-actions button')].find((b) => /Go without taking/.test(b.textContent))?.click(); await wait(500); }
      for (let i = 0; i < 30 && lib.allItems.filter((x) => x.mark === 3).length === before; i++) await wait(100);
      res.noConfirm = !document.querySelector('.cm-overlay .cm-dialog');
      res.sent = lib.allItems.filter((x) => x.mark === 3).length - before;
      const toast = [...document.querySelectorAll('.toast')].reverse().find((x) => /went to the Limbo/.test(x.textContent));
      res.toast = !!toast;
      toast?.querySelector('.toast-actions button')?.click(); await wait(600);
      res.undone = lib.allItems.filter((x) => x.mark === 3).length === before;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(300);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(kb.none || (kb.label === 'Keep only the suggested' && /sends the others to the Limbo now/.test(kb.title || '') && kb.sent >= 1 && kb.noConfirm && kb.toast && kb.undone),
      '"Keep only the suggested": the others of the group go to the Limbo at once (no question; what they have is offered first when there is something), the notice undoes it', JSON.stringify(kb));
    check(simAll.count === '2 photos' && ['Set as the best', 'Keep only this one: the other one to the Limbo', 'Make single', 'Compare side by side'].every((x) => simAll.menu?.includes(x)) && simAll.bestNow && simAll.bestKept,
      'a group of similar photos says how many it has; each photo has a menu (best, keep only it, take it out, compare); the best chosen is kept in the catalog', JSON.stringify({ count: simAll.count, menu: simAll.menu, bestNow: simAll.bestNow, bestKept: simAll.bestKept }));
    check(simAll.apartGone && simAll.apartKept >= 1 && simAll.apartToast && simAll.stillGone && simAll.undone,
      '"Not the same" (alike pictures of different people): the group goes and is not formed again; the notice undoes it', JSON.stringify({ apartGone: simAll.apartGone, apartKept: simAll.apartKept, toast: simAll.apartToast, stillGone: simAll.stillGone, undone: simAll.undone }));
    // the dialog of labels: the albums found as one types (those chosen stay), Enter chooses the one found or names a new one
    const lbf = await js(`(async () => { try { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      for (const n of ['Praia de Torres', 'Praia do Rosa', 'Serra Gaúcha']) if (!s.labels.ofType('album').some((l) => l.name === n)) await s.labels.save({ type: 'album', name: n });
      const it = lib.allItems.find((x) => x.kind === 1);
      (await import('/src/workbench/contrib/labels/labelsDialog.js')).showLabelsDialog(s, { ids: [it.id], title: it.name });
      await wait(300);
      const field = document.querySelector('.labels-dialog .lbl-add[data-label-type="album"]');
      const shown = () => [...field.closest('.lbl-chips').querySelectorAll('.lbl-chip')].filter((c) => !c.hidden).map((c) => c.textContent);
      const res = { placeholder: field.placeholder };
      field.value = 'praia'; field.dispatchEvent(new Event('input')); await wait(50);
      res.found = shown().filter((x) => !x.startsWith('Férias'));
      res.foundAll = shown();
      field.value = 'serra ga'; field.dispatchEvent(new Event('input')); await wait(50);
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(200);
      res.chosen = [...document.querySelectorAll('.labels-dialog .lbl-chip.on')].map((c) => c.textContent);
      res.cleared = document.querySelector('.labels-dialog .lbl-add[data-label-type="album"]').value === '' && document.activeElement?.dataset?.labelType === 'album';
      document.querySelector('.labels-dialog .btn-secondary').click(); await wait(150);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(lbf.placeholder === 'Find or add an album' && lbf.found?.length === 2 && lbf.found.every((x) => /Praia/.test(x)) && lbf.chosen?.includes('Serra Gaúcha') && lbf.cleared,
      'labels dialog: one field finds the albums as one types (the chips filtered), Enter chooses the only one found (or names a new one)', JSON.stringify(lbf));
    // "Why (not) grouped?": two photos of a group and a photo of another scene, each beside the next
    const why = await js(`(async () => { try { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const a = lib.allItems.find((x) => x.name === 'IMG_1014-Edit.jpg'), b = lib.allItems.find((x) => x.name === 'IMG_1014.JPG');
      const c = lib.allItems.find((x) => x.kind === 1 && x.thumb === 1 && /^IMG_/.test(x.name) && Math.abs((x.taken || x.mtime) - (b.taken || b.mtime)) > 3600e3);
      // the menu of two photos selected has it
      lib.setFilter({ day: '', year: 0, folder: '', recursive: true, kind: 'image' }); s.layout.openView('photos'); await wait(400);
      const tiles = [...document.querySelectorAll('.view-photos .tile[data-id]')].slice(0, 2);
      lib.setSelection(tiles.map((x) => Number(x.dataset.id))); await wait(100);
      tiles[0].dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 300 })); await wait(500);
      const item = await window.__ctxFind('Why are these (not) stacked?');
      const res = { menu: !!item };
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(200);
      lib.setFilter({ kind: 'all' }); await wait(200);
      (await import('/src/workbench/contrib/similar/similarExplain.js')).showWhyGrouped(s, [a, b, c]);
      for (let i = 0; i < 60 && !document.querySelector('.why-row'); i++) await wait(100);
      const rows = [...document.querySelectorAll('.why-row')];
      res.rows = rows.length;
      res.first = rows[0]?.querySelector('.why-verdict')?.textContent;
      res.second = rows[1]?.querySelector('.why-verdict')?.textContent;
      res.facts = rows[1]?.querySelector('.why-facts')?.textContent;
      document.querySelector('.why-dialog .btn-primary')?.click(); await wait(200);
      lib.clearSelection();
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(why.menu && why.rows === 2 && /In the same stack\.|Together with the sensitivity at/.test(why.first || '') && /Not together at any level\.|Together with the sensitivity at/.test(why.second || '') && /Picture.*alike.*Time.*apart.*People/.test(why.facts || ''),
      '"Why are these (not) stacked?" (two or more photos selected): each beside the next, how alike, how far apart in time, the people, and at which level they would be together', JSON.stringify(why));
    // "Group similar photos", beside "Similar photos": each group as its best photo, a stack with how many; the
    // stack opens its group; side by side, the space bar says whether a photo stays or goes
    const st = await js(`(async () => { try { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lib.setFilter({ day: '', year: 0, folder: '', recursive: true }); s.layout.openView('photos'); await wait(300);
      const allBefore = lib.viewAll('main').length;
      // a switch "Group photos", and beside it the menu "Similar photos ▾"
      const sw = () => document.querySelector('.titlebar .stack-switch input');
      const simMenu = async (label) => { document.querySelector('.titlebar .similar-btn').click(); await wait(250); [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.textContent.includes(label))?.click(); await wait(500); };
      const res = { label: document.querySelector('.titlebar .stack-switch')?.textContent, near: document.querySelector('.titlebar .stack-switch')?.nextElementSibling?.classList.contains('similar-btn'), allBefore,
        startAll: sw()?.checked === false };
      sw().click();
      for (let i = 0; i < 200 && !document.querySelector('.view-photos .tile-stack'); i++) await wait(100);
      const badge = document.querySelector('.view-photos .tile-stack');
      res.badge = badge?.textContent; res.title = badge?.title; res.on = sw()?.checked === true && sw()?.closest('.tb-switch').classList.contains('on');
      // how many items, and how many stacks and single photos
      { const v = lib.view('main').filter((x) => x.kind === 1); const nS = v.filter((x) => s.similar.stackOf(x.id)).length;
        res.meta = document.querySelector('.view-photos .crumb-meta')?.textContent || '';
        // said once, in the status bar: the bar of Photos keeps only how many items it shows (1.82.3)
        res.metaOk = /^[0-9,]+ items · [0-9.,]+ [KMGT]?B$/.test(res.meta) && nS > 0; }
      await wait(200);
      res.bar = document.querySelector('.statusbar .status-left')?.textContent || '';
      { const m = res.bar.match(/([0-9,]+) stacks? · ([0-9,]+) single photos? · ([0-9,]+) unique photos? \\(probable total\\)/);
        const n = (x) => Number(String(x).replace(/,/g, ''));
        res.barOk = /[0-9,]+ photos · [0-9,]+ videos? · /.test(res.bar) && !!m && n(m[1]) > 0 && n(m[3]) === n(m[1]) + n(m[2]); }
      // the status bar says the stacks of what Photos shows now: after a search and back, the same as the bar of Photos (1.82.1)
      { const counts = (txt) => (txt.match(/([0-9,]+) stacks? · ([0-9,]+) single photos?/) || []).slice(1).map((x) => x.replace(/,/g, '')).join('/');
        const both = () => [counts(document.querySelector('.statusbar .status-left')?.textContent || ''), ((x) => x ? x.groups + '/' + (x.photos - x.grouped) : '')(s.similar.summary)];
        lib.setFilter({ query: 'IMG_1014' }); await wait(600);
        const narrow = both();
        lib.setFilter({ query: '' }); await wait(600);
        const back = both();
        res.follow = { narrow, back };
        res.followOk = narrow[0] === narrow[1] && back[0] === back[1] && back[0] !== narrow[0] && !!back[0]; }
      await wait(300);
      res.status = document.querySelector('.view-photos .stack-status:not([hidden])')?.textContent;
      res.lineSlider = !!document.querySelector('.view-photos .stack-status .sens-range');
      res.shown = lib.view('main').length; res.all = lib.viewAll('main').length;
      res.tileHasBadge = !!badge?.closest('.tile');
      // off and on again (1.83.2): the switch and the line under the bar follow the click at once, and the stacks
      // come back (they stayed off, the switch drawn off, while the main process was slow to answer)
      { sw().click(); await wait(300);
        const off = { tiles: document.querySelectorAll('.view-photos .tile-stack:not(.tile-stack-pair)').length, hidden: document.querySelector('.view-photos .stack-status')?.hidden };
        sw().click();
        const at = { on: sw().closest('.tb-switch').classList.contains('on'), status: !document.querySelector('.view-photos .stack-status')?.hidden };
        let back = false; for (let i = 0; i < 30 && !(back = !!document.querySelector('.view-photos .tile-stack:not(.tile-stack-pair)')); i++) await wait(100);
        res.again = { off, at, back, reading: !!s.similar.progress }; }
      // the raw files come with their group (RAW and how many on it), and a raw twin behind its JPEG
      const withRaw = lib.view('main').find((x) => s.similar.stackOf(x.id)?.raws > 0);
      res.rawCount = withRaw && s.similar.stackOf(withRaw.id).raws;
      const rawTile = withRaw && document.querySelector('.view-photos .tile[data-id="' + withRaw.id + '"]');
      rawTile?.scrollIntoView({ block: 'center' }); await wait(300);
      res.rawOnStack = document.querySelector('.view-photos .tile[data-id="' + withRaw?.id + '"] .tile-raw')?.textContent;
      const shownIds = new Set(lib.view('main').map((x) => x.id));
      const twins = lib.twinsOf(lib.view('main'));
      res.twinBoth = [...twins].filter(([id, ts]) => ts.some((x) => shownIds.has(x.id))).length;
      res.twinsBefore = (() => { const all = lib.viewAll('main'); const ids = new Set(all.map((x) => x.id)); return [...lib.twinsOf(all)].filter(([, ts]) => ts.some((x) => ids.has(x.id))).length; })();
      // a RAW + JPEG shown as one: "RAW+JPG" on it, the two files named; the RAW edited, it is the one shown
      // (a RAW + JPEG alone: the one in a stack said apart from the others of it, for the test)
      let apartPairs = [];
      if (!lib.view('main').some((x) => { const r = s.similar.rawsBehind(x.id); return r && !r.group; })) {
        const st0 = lib.view('main').map((x) => s.similar.stackOf(x.id)).find((g) => g && g.units.some((u) => u.files.length > 1));
        const u0 = st0?.units.find((u) => u.files.length > 1);
        if (u0) {
          apartPairs = u0.files.flatMap((f) => st0.units.filter((u) => u !== u0).flatMap((u) => u.files.map((o) => [f.id, o.id])));
          await s.similar.setApart(apartPairs, true); s.similar.regroupNow(); await wait(600);
        }
      }
      const pairTop = lib.view('main').find((x) => { const r = s.similar.rawsBehind(x.id); return r && !r.group; });
      res.pairFound = !!pairTop;
      if (pairTop) {
        document.querySelector('.view-photos .tile[data-id="' + pairTop.id + '"]')?.scrollIntoView({ block: 'center' }); await wait(300);
        const pb = document.querySelector('.view-photos .tile[data-id="' + pairTop.id + '"] .tile-pair');
        res.pairLabel = pb?.textContent; res.pairTitle = (pb?.title || '').split('\\n')[0];
        // the little stack too, with its two files; a click puts them side by side
        const ps = document.querySelector('.view-photos .tile[data-id="' + pairTop.id + '"] .tile-stack-pair');
        res.pairStack = ps?.textContent; res.pairStackTitle = ps?.title;
        ps?.click(); await wait(700);
        res.pairOpened = !!document.querySelector('.viewer');
        // in the viewer: its files in the strip below, the kind of each, the cover marked; "Set as the best" in a file's menu
        const strip = document.querySelector('.viewer .vw-stack');
        res.pairStrip = { shown: !!strip && !strip.hidden, label: strip?.querySelector('.vw-stack-label')?.textContent, thumbs: strip?.querySelectorAll('.vw-pair-thumb').length || 0,
          exts: [...(strip?.querySelectorAll('.vw-pair-ext') || [])].map((x) => x.textContent).sort().join('|'), cover: strip?.querySelectorAll('.vw-stack-best').length || 0 };
        const other = strip?.querySelectorAll('.vw-pair-thumb')[1];
        other?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 300 })); await wait(250);
        const useCover = [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.textContent.includes('Set as the best'));
        res.pairStrip.menu = useCover ? (useCover.disabled ? 'disabled' : 'on') : 'none';
        if (useCover && !useCover.disabled) {
          useCover.click(); await wait(800);
          res.pairStrip.chosen = s.similar.choices.best.size > 0 && lib.view('main').some((x) => x.id !== pairTop.id && s.similar.pairOf(x.id)?.files.some((f) => f.id === pairTop.id));
        } else document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        await wait(150);
        s.viewer.close(); await wait(300);
        // the cover back to the JPEG, as before
        if (res.pairStrip.chosen) { await s.similar.setPairCover(pairTop.id); await wait(500); }
        const raw = (lib.twinsOf([pairTop]).get(pairTop.id) || []).find((x) => x.ext !== pairTop.ext);
        res.rawReadable = raw?.thumb === 1;
        if (raw && res.rawReadable) {
          await lib.describe([raw.id], { adjust: { exposure: 0.3 } }, { history: false });
          for (let i = 0; i < 30 && !lib.view('main').some((x) => x.id === raw.id); i++) await wait(100);
          res.editedShown = lib.view('main').some((x) => x.id === raw.id) && !lib.view('main').some((x) => x.id === pairTop.id);
          await lib.describe([raw.id], { adjust: { exposure: 0 } }, { history: false });
          for (let i = 0; i < 30 && lib.view('main').some((x) => x.id === raw.id); i++) await wait(100);
          res.jpegBack = lib.view('main').some((x) => x.id === pairTop.id);
        }
      }
      if (apartPairs.length) { await s.similar.setApart(apartPairs, false); s.similar.regroupNow(); await wait(600); }
      // the viewer: the photos of the group in a strip below the one shown; a click shows another of them
      badge.closest('.tile').dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); await wait(600);
      const strip = document.querySelector('.viewer .vw-stack:not([hidden])');
      res.vwThumbs = strip?.querySelectorAll('.vw-stack-thumb').length;
      res.vwLabel = strip?.querySelector('.vw-stack-label')?.textContent;
      const other = strip?.querySelector('.vw-stack-thumb:not(.is-shown)');
      const otherName = other?.title.split(' + ')[0];
      other?.click(); await wait(500);
      res.vwPicked = s.viewer.current?.name === otherName && !!document.querySelector('.viewer .vw-stack-thumb.is-shown');
      res.vwOpen = document.querySelector('.viewer .vw-stack-open')?.textContent;
      // × in the strip: the photo out of the group (the strip has one photo less), and undone
      res.vwRemove = document.querySelector('.viewer .vw-stack-remove')?.title;
      const before = document.querySelectorAll('.viewer .vw-stack-thumb').length;
      // a photo that is not the one standing for the group
      const cells = [...document.querySelectorAll('.viewer .vw-stack-cell')];
      const gone = cells.find((c) => !c.querySelector('.vw-stack-best')) || cells.at(-1);
      const goneName = gone.querySelector('.vw-stack-thumb').title;
      gone.querySelector('.vw-stack-remove').click(); await wait(800);
      const after = [...document.querySelectorAll('.viewer .vw-stack:not([hidden]) .vw-stack-thumb')].map((x) => x.title);
      res.vwRemoved = !after.includes(goneName) && (before > 2 ? after.length === before - 1 : after.length === 0);
      res.vwAfter = { before, after: after.length };
      [...document.querySelectorAll('.toast')].find((x) => x.textContent.includes('out of the stack'))?.querySelector('.toast-actions button')?.click(); await wait(1200);
      // a thumbnail's menu (right button): "Make single"
      document.querySelector('.viewer .vw-stack-thumb')?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 600, clientY: 600 })); await wait(300);
      res.vwMenu = [...document.querySelectorAll('.ctx-menu .ctx-item')].map((x) => x.textContent.trim()).join('|');
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(200);
      s.viewer.close(); await wait(200);
      badge.click();
      for (let i = 0; i < 100 && !document.querySelector('.sim-group, .sim-empty'); i++) await wait(100);
      res.groupTitle = document.querySelector('.sim-title')?.textContent; res.groups = document.querySelectorAll('.sim-group').length; res.tiles = document.querySelectorAll('.sim-group .sim-tile').length;
      res.who = document.querySelector('.sim-who')?.textContent;
      // the sensitivity, a slider from "Almost the same" to "Alike"; × on a photo: out of the group
      res.slider = [...document.querySelectorAll('.sim-levels .sens-end')].map((x) => x.textContent).join('|') + ':' + document.querySelector('.sim-levels .sens-range')?.value;
      res.removeTitle = document.querySelector('.sim-cell .sim-remove')?.title;
      [...document.querySelectorAll('.sim-group-head .btn')][0].click(); await wait(400);
      res.keep0 = document.querySelector('.cmp-side.is-active .cmp-keep')?.textContent;
      res.out0 = document.querySelectorAll('.cmp-thumb.is-out').length;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); await wait(200);
      res.keep1 = document.querySelector('.cmp-side.is-active .cmp-keep')?.textContent;
      res.out1 = document.querySelectorAll('.cmp-thumb.is-out').length;
      res.more = !!document.querySelector('.cmp-side .cmp-more');
      res.hint = document.querySelector('.cmp-hint')?.textContent;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(300);
      res.outAfter = document.querySelectorAll('.sim-group .sim-tile.is-out').length;
      document.querySelector('.sim-close')?.click(); await wait(200);
      // Only groups (in the menu): every photo shown stands for a group; no chip, the button is marked
      await simMenu('Only stacks');
      res.onlyShown = lib.view('main').length;
      res.onlyAll = lib.view('main').every((it) => !!s.similar.stackOf(it.id)) && document.querySelectorAll('.view-photos .tile').length === document.querySelectorAll('.view-photos .tile .tile-stack').length;
      res.onlyChip = !![...document.querySelectorAll('.view-photos .filter-chip')].find((c) => c.textContent.includes('Only stacks'));
      res.onlyMarked = !!document.querySelector('.titlebar .similar-btn.is-active .similar-only');
      res.noOldSwitch = !document.querySelector('.view-photos .stack-only') && !document.querySelector('.view-photos .stack-mode');
      await simMenu('Only stacks');
      res.onlyBack = lib.view('main').length === res.shown && s.similar.mode === 'stacks';
      // Filters › Type no longer has it (one place for it)
      document.querySelector('.view-photos .filters-btn').click(); await wait(250);
      res.noMenuItem = ![...document.querySelectorAll('.ctx-menu .ctx-item')].some((x) => /Grouped photos|Only groups|Only stacks/.test(x.textContent));
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(200);
      sw().click(); await wait(500);
      res.metaOff = !/stack/.test(document.querySelector('.view-photos .crumb-meta')?.textContent || '');
      res.barOff = !/stack/.test(document.querySelector('.statusbar .status-left')?.textContent || '');
      res.off = !document.querySelector('.view-photos .tile-stack') && lib.view('main').length === allBefore;
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(st.metaOk && st.metaOff && st.barOk && st.barOff && st.followOk, 'Stack photos on: beside how many items (in the bar of Photos and in the status bar, bottom left), how many stacks and single photos, and their sum as the probable total of unique photos; off, only the items', JSON.stringify({ meta: st.meta, ok: st.metaOk, off: st.metaOff, bar: st.bar, barOk: st.barOk, barOff: st.barOff, follow: st.follow }));
    check(st.label === 'Stack photos' && st.startAll && st.near && st.on && Number(st.badge) >= 2 && st.tileHasBadge && /^\d+ similar photos: open the stack$/.test(st.title || '') && st.shown < st.all && st.all === st.allBefore && st.off && !st.status && /stack/.test(st.bar || ''),
      'the switch "Stack photos", beside "Similar photos ▾": on, it shows each group as its best photo with a stack and how many it holds (the count of Photos unchanged), a line under the bar saying what is done and what came of it; off, every photo again', JSON.stringify(st));
    { const g = st.again || {};
      check(g.off?.tiles === 0 && g.off?.hidden === true && g.at?.on && g.back,
        'stacks off and on again: the switch and the line under the bar follow the click at once, and the stacks come back', JSON.stringify(g)); }
    check(st.onlyShown > 0 && st.onlyShown < st.shown && st.onlyAll && !st.onlyChip && st.onlyMarked && st.onlyBack && st.noOldSwitch && st.noMenuItem,
      'Only stacks (in the menu of "Similar photos"): only the groups, each as its best photo, the button marked, no chip nor filter for it; again in the menu, every photo grouped again', JSON.stringify({ onlyShown: st.onlyShown, shown: st.shown, onlyAll: st.onlyAll, chip: st.onlyChip, marked: st.onlyMarked, back: st.onlyBack, noOldSwitch: st.noOldSwitch, noMenuItem: st.noMenuItem }));
    check(st.pairStack === '2' && st.pairStackTitle === '2 files of the same photo (RAW+JPG): open' && st.pairOpened
      && st.pairStrip?.shown && st.pairStrip.label === '2 files of the same photo' && st.pairStrip.thumbs === 2 && st.pairStrip.exts === 'CR2|JPG' && st.pairStrip.cover === 1 && st.pairStrip.menu !== 'none' && (st.pairStrip.menu !== 'on' || st.pairStrip.chosen),
      'Photos stacked: a RAW and its JPEG shown as one have the little stack too (2); opened, the viewer has its files in the strip below (the kind of each, the cover marked) and "Set as the best" in a file\'s menu', JSON.stringify({ stack: st.pairStack, title: st.pairStackTitle, opened: st.pairOpened, strip: st.pairStrip }));
    check(st.pairLabel === 'RAW+JPG' && st.pairTitle === '2 files of the same photo (shown as one):' && (!st.rawReadable || (st.editedShown && st.jpegBack)),
      'Photos stacked: a RAW and its JPEG shown as one say "RAW+JPG" (the two files named); the RAW edited, it is the one shown, and back', JSON.stringify({ found: st.pairFound, label: st.pairLabel, title: st.pairTitle, rawReadable: st.rawReadable, editedShown: st.editedShown, jpegBack: st.jpegBack }));
    check(st.rawOnStack === `RAW${st.rawCount}` && st.twinBoth === 0 && st.twinsBefore > 0,
      'Photos grouped: a group holding raw files says RAW and how many; a raw file alone with its JPEG stays behind it (one photo)', JSON.stringify({ rawOnStack: st.rawOnStack, rawCount: st.rawCount, twinBoth: st.twinBoth, twinsBefore: st.twinsBefore }));
    check(/^Almost the same\|Alike:\d+$/.test(st.slider || '') && !st.lineSlider && st.removeTitle === 'Remove photo from the group' && st.vwRemove === 'Remove photo from the stack' && st.vwRemoved && /^Make single\|Set as the best/.test(st.vwMenu || ''),
      'the sensitivity as a slider (Almost the same … Alike), in the menu of "Similar photos" and in the group (no longer on the line under the bar); × on a photo of a group (and of the viewer\'s strip): "Remove photo from the group"; a thumbnail\'s menu: "Make single"', JSON.stringify({ slider: st.slider, line: st.lineSlider, remove: st.removeTitle, vwRemove: st.vwRemove, vwRemoved: st.vwRemoved, vwMenu: st.vwMenu }));
    check(st.vwThumbs === Number(st.badge) && st.vwLabel === `${st.badge} similar photos` && st.vwPicked && st.vwOpen === 'Choose what stays',
      'the viewer, Photos grouped: the photos of the group in a strip below the one shown (as in Google Photos); a click shows another of them', JSON.stringify({ thumbs: st.vwThumbs, label: st.vwLabel, picked: st.vwPicked, open: st.vwOpen }));
    check(st.groups === 1 && st.tiles === Number(st.badge) && /^A stack of \d+ similar photos$/.test(st.groupTitle || '') && st.keep0 === 'Goes to the Limbo' && st.keep1 === 'Stays' && st.out1 === st.out0 - 1 && st.more && /^Space: stays or goes/.test(st.hint || '') && st.outAfter === st.out0 - 1,
      'the stack opens its group; side by side, as in a phone\'s burst: the space bar says whether a photo stays or goes (the strip and the group follow), and the photo\'s menu is there', JSON.stringify(st));
    // the viewer on a stack: a photo of it sent to the Limbo (asked as always) stays in the strip, marked as gone,
    // and the next photo of the stack shows; the stack stays on the screen; its menu brings it back
    const vl = await js(`(async () => { try { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lib.setFilter({ day: '', year: 0, folder: '', recursive: true }); s.layout.openView('photos'); lib.clearSelection();
      if (!s.similar.active) s.similar.setMode('stacks');
      for (let i = 0; i < 80 && !lib.view('main').some((x) => (s.similar.stackOf(x.id)?.count || 0) >= 3); i++) await wait(100);
      const list = lib.view('main');
      const at = list.findIndex((x) => (s.similar.stackOf(x.id)?.count || 0) >= 3);
      if (at < 0) return { none: true };
      const st = s.similar.stackOf(list[at].id);
      s.viewer.open(list, at); await wait(500);
      const res = { count: st.count, strip0: document.querySelectorAll('.viewer .vw-stack-cell').length };
      // ↓ ↑: the photos of the stack, one after the other (as a click on the strip)
      const idx = () => [...document.querySelectorAll('.viewer .vw-stack-thumb')].findIndex((b) => b.classList.contains('is-shown'));
      const i0 = idx(), key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      key('ArrowUp'); await wait(300); const i1 = idx();
      // B: the one shown is the best of the stack (the ✦ moves to it); then the first best again
      const best0 = s.similar.groupOf(list[at].id)?.top;
      key('b'); await wait(600);
      const bestNow = s.similar.groupOf(list[at].id)?.top, shownNow = s.viewer.current?.id;
      const bestMarked = [...document.querySelectorAll('.viewer .vw-stack-thumb')].findIndex((b) => b.querySelector('.vw-stack-best')) === idx();
      key('ArrowDown'); await wait(300); const i2 = idx();
      key('b'); await wait(600);
      res.keys = { i0, i1, i2, ok: i1 === (i0 + 1) % st.count && i2 === i0 && s.viewer.index === at,
        best: { best0, bestNow, shownNow, marked: bestMarked, back: s.similar.groupOf(list[at].id)?.top === best0,
          ok: bestNow !== best0 && st.units.some((u) => u.rep.id === bestNow && u.files.some((f) => f.id === shownNow)) && bestMarked && s.similar.groupOf(list[at].id)?.top === best0 } };
      const shown0 = s.viewer.current.id;
      document.querySelector('.viewer .mark-btn.mark-reject').click(); await wait(300);
      res.asked = !!document.querySelector('.cm-dialog');
      document.querySelector('.cm-dialog .btn-primary')?.click(); await wait(900);
      res.gone = (lib.byId.get(shown0)?.mark || 0) === 3;
      res.open = !!document.querySelector('.viewer');
      res.strip = document.querySelectorAll('.viewer .vw-stack-cell').length;
      res.marked = document.querySelectorAll('.viewer .vw-stack-cell.is-limbo').length;
      res.next = s.viewer.current?.id !== shown0 && st.units.some((u) => u.files.some((f) => f.id === s.viewer.current?.id));
      res.shownCell = !!document.querySelector('.viewer .vw-stack-cell:not(.is-limbo) .vw-stack-thumb.is-shown');
      // its menu: back from the Limbo
      document.querySelector('.viewer .vw-stack-cell.is-limbo .vw-stack-thumb')?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 300 })); await wait(250);
      const back = [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.textContent.includes('Bring back to Photos'));
      res.backItem = !!back; back?.click(); await wait(700);
      res.back = (lib.byId.get(shown0)?.mark || 0) !== 3;
      s.viewer.close(); await wait(300);
      s.similar.setMode('all'); await wait(400);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(vl.none || vl.keys?.ok, 'the viewer on a stack: ↑ the next photo of the stack, ↓ the one before (round the strip below), the photo of the list unchanged', JSON.stringify(vl.keys || vl));
    check(vl.none || vl.keys?.best?.ok, 'the viewer on a stack: B sets the photo shown as the best of the stack (the ✦ moves to it)', JSON.stringify(vl.keys?.best || vl));
    check(vl.none || (vl.asked && vl.gone && vl.open && vl.strip === vl.strip0 && vl.marked === 1 && vl.next && vl.shownCell && vl.backItem && vl.back),
      'the viewer on a stack: a photo sent to the Limbo (asked as always) stays in the strip, marked as gone, the next photo of the stack shows and the stack stays; its menu brings it back', JSON.stringify(vl));
    // "Stack photos" (Ctrl+G, as in Lightroom): photos selected put in one stack by hand, whatever they look like;
    // kept in the catalog; "Unstack" (Ctrl+Shift+G) undoes it, and the notice's undo brings it back
    const man = await js(`(async () => { try { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lib.setFilter({ day: '', year: 0, folder: '', recursive: true }); s.layout.openView('photos'); await wait(300);
      const imgs = lib.view('main').filter((x) => x.kind === 1 && !x.mark && x.thumb === 1);
      const a = imgs[0], b = imgs.at(-1);
      const res = { off: !s.similar.active, apart: Math.abs(a.taken - b.taken) > 86400e3 || a.folder !== b.folder };
      lib.setSelection([a.id, b.id]); await wait(150);
      const tile = document.querySelector('.view-photos .tile[data-id="' + a.id + '"]');
      tile?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 400, clientY: 400 })); await wait(300);
      const item = await window.__ctxFind('Stack the selected');
      res.item = item?.querySelector('.ctx-label')?.textContent.trim();
      item?.click();
      for (let i = 0; i < 60 && !s.similar.groupOf(a.id); i++) await wait(100);
      await wait(300);
      const g = s.similar.groupOf(a.id);
      res.on = s.similar.active; res.together = !!g && g === s.similar.groupOf(b.id); res.count = g?.count;
      res.badge = s.similar.stackOf(g?.top)?.count === 2 && lib.view('main').some((x) => x.id === g?.top);
      res.kept = ((await s.host.library.similarChoices()).stacks || []).filter(([id]) => id === a.id || id === b.id).length;
      const toast = [...document.querySelectorAll('.toast')].find((x) => x.textContent.includes('photos stacked'));
      res.toast = !!toast;
      // Ctrl+Shift+G on the photo standing for the stack: unstacked
      lib.setSelection([g.top]); await wait(100);
      document.querySelector('.view-photos .vs-scroller').dispatchEvent(new KeyboardEvent('keydown', { key: 'G', ctrlKey: true, shiftKey: true, bubbles: true })); await wait(600);
      res.unstacked = s.similar.groupOf(a.id) !== s.similar.groupOf(b.id) && ((await s.host.library.similarChoices()).stacks || []).length === 0;
      const toast2 = [...document.querySelectorAll('.toast')].find((x) => x.textContent.includes('Stack undone'));
      res.toast2 = !!toast2;
      toast2?.querySelector('.toast-actions button')?.click(); await wait(600);
      res.back = !!s.similar.groupOf(a.id) && s.similar.groupOf(a.id) === s.similar.groupOf(b.id);
      // Ctrl+G with one photo: nothing, a word on what to do
      const alone = lib.view('main').find((x) => x.kind === 1 && !x.mark && !s.similar.groupOf(x.id));
      lib.setSelection([alone.id]); await wait(100);
      document.querySelector('.view-photos .vs-scroller').dispatchEvent(new KeyboardEvent('keydown', { key: 'g', ctrlKey: true, bubbles: true })); await wait(300);
      res.few = [...document.querySelectorAll('.toast')].some((x) => x.textContent.includes('Select 2 or more photos'));
      // tidy: unstack, grouping off
      lib.setSelection([a.id]); await s.similar.unstackPhotos([a]); lib.clearSelection();
      s.similar.setMode('all'); await wait(400);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(man.off && man.apart && man.item === 'Stack the selected' && man.on && man.together && man.count === 2 && man.badge && man.kept === 2 && man.toast && man.unstacked && man.toast2 && man.back && man.few,
      '"Stack photos" (menu and Ctrl+G): two photos far apart put in one stack by hand (stacking turned on, kept in the catalog); Ctrl+Shift+G unstacks it, the notice brings it back; one photo alone: a word on what to do', JSON.stringify(man));
    // a label taken off a photo standing for a stack goes off the whole stack (the photos behind it would
    // otherwise keep it and show up alone); no two labels of a kind with the same name
    const stk = await js(`(async () => { try { const s = ${S}, lib = s.library, L = s.labels, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      s.layout.openView('photos'); lib.setFilter({ day: '', year: 0, folder: '', recursive: true, labelId: 0, query: '' }); await wait(300);
      const pool = lib.view('main').filter((x) => x.kind === 1 && !s.similar.groupOf(x.id) && !(x.mark || 0));
      const [a, b] = [pool[3], pool[pool.length - 4]];
      const tag = await L.save({ type: 'tag', name: 'E2E stacked tag' });
      await L.link({ ids: [a.id, b.id], add: [tag] });
      s.similar.setMode('stacks'); await wait(300);
      await s.similar.stackPhotos([a, b]);
      for (let i = 0; i < 60 && !s.similar.groupOf(a.id); i++) await wait(100);
      const g = s.similar.groupOf(a.id); const res = { stacked: !!g && g === s.similar.groupOf(b.id) };
      lib.setSelection([g.top]); await wait(500);
      const x = [...document.querySelectorAll('.ip-tags .sel-chip-x')].find((e) => (e.title || '').includes('E2E stacked tag'));
      res.chip = !!x; x?.click(); await wait(500);
      res.offBoth = !L.of(a).ids.has(tag) && !L.of(b).ids.has(tag);
      lib.setSelection([a.id]); await s.similar.unstackPhotos([a]); lib.clearSelection();
      // the same name again: the label there is; another renamed to it: refused
      res.same = (await L.save({ type: 'tag', name: 'e2e STACKED tag' })) === tag;
      const other = await L.save({ type: 'tag', name: 'E2E other tag' });
      try { await L.save({ id: other, type: 'tag', name: 'E2E Stacked Tag' }); res.renamed = true; } catch { res.renamed = false; }
      res.kinds = (await L.save({ type: 'album', name: 'E2E stacked tag' })) !== tag;
      res.count = L.ofType('tag').filter((l) => /stacked tag/i.test(l.name)).length;
      for (const id of [tag, other, ...L.ofType('album').filter((l) => l.name === 'E2E stacked tag').map((l) => l.id)]) await L.remove(id);
      s.similar.setMode('all'); await wait(300);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(stk.stacked && stk.chip && stk.offBoth && stk.same && stk.renamed === false && stk.kinds && stk.count === 1,
      'a label taken off the photo standing for a stack goes off every photo of the stack; a label made with a name there is (any case) is the one there is, renaming one to it is refused, another kind may share it', JSON.stringify(stk));
    // to the Limbo, a photo in a stack: this photo alone or the whole stack — the photo large, the stack's
    // photos small under it
    const lst = await js(`(async () => { try { const s = ${S}, lib = s.library, sim = s.similar, v = window.__lionphotos.views, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      s.layout.openView('photos'); lib.setFilter({ day: '', year: 0, folder: '', recursive: true, labelId: 0, query: '' }); await wait(300);
      try { localStorage.removeItem('lionphotos.limbo.stack'); } catch {}
      sim.setMode('stacks'); await wait(300);
      const pool = lib.view('main').filter((x) => x.kind === 1 && x.thumb === 1 && !sim.groupOf(x.id) && !(x.mark || 0));
      const three = [pool[2], pool[5], pool[pool.length - 3]];
      await sim.stackPhotos(three);
      for (let i = 0; i < 60 && !sim.groupOf(three[0].id); i++) await wait(100);
      const g = sim.groupOf(three[0].id); const res = { stacked: !!g && g.units.length === 3 };
      const ask = async () => { lib.setSelection([sim.groupOf(three[0].id).top]); await wait(200); v.photos.scroller.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true })); await wait(400); return document.querySelector('.limbo-stack'); };
      const inLimbo = () => three.filter((x) => (lib.byId.get(x.id).mark || 0) === 3).length;
      let d = await ask();
      res.dialog = !!d; res.big = !!d?.querySelector('img.limbo-stack-big'); res.cells = d?.querySelectorAll('.limbo-stack-cell').length;
      res.mine = d?.querySelectorAll('.limbo-stack-cell.is-mine').length; res.dimmed = d?.querySelectorAll('.limbo-stack-cell.is-out').length;
      const radios = d ? [...d.querySelectorAll('.limbo-stack-opt input')] : [];
      res.defaultOne = radios[0]?.checked === true;
      d?.querySelector('.btn-primary').click(); await wait(500);
      res.onlyOne = inLimbo();
      lib.setMark(three.map((x) => x.id).filter((id) => (lib.byId.get(id).mark || 0) === 3), 0); await wait(500);
      await sim.stackPhotos(three); await wait(600);
      d = await ask();
      const r2 = d ? [...d.querySelectorAll('.limbo-stack-opt input')] : [];
      r2[1]?.click(); await wait(100);
      res.litAll = d?.querySelectorAll('.limbo-stack-cell.is-out').length === 0;
      d?.querySelector('.btn-primary').click(); await wait(500);
      res.whole = inLimbo();
      res.pref = localStorage.getItem('lionphotos.limbo.stack');
      lib.setMark(three.map((x) => x.id), 0); await wait(400);
      lib.setSelection([three[0].id]); await sim.unstackPhotos(three).catch(() => {}); lib.clearSelection();
      try { localStorage.removeItem('lionphotos.limbo.stack'); } catch {}
      sim.setMode('all'); await wait(300);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(lst.stacked && lst.dialog && lst.big && lst.cells === 3 && lst.mine === 1 && lst.dimmed === 2 && lst.defaultOne && lst.onlyOne === 1 && lst.litAll && lst.whole === 3 && lst.pref === 'all',
      'to the Limbo, a photo in a stack: asked — this photo alone (as it comes) or the whole stack — with the photo large and the photos of the stack small under it; the answer is kept', JSON.stringify(lst));
    // the viewer's editing panel: the same sections; typing in a field does not reach the viewer's keys; a
    // photo moved to a category the filter does not show stays in view, greyed, with a note naming it
    const vw = await js(`(async () => {
      const v = ${S}.viewer, lib = ${S}.library, L = ${S}.labels, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const its = lib.items.filter((x) => x.kind === 1 && x.ext === 'jpg').slice(0, 3);
      await L.link({ ids: its.map((x) => x.id), set: [{ type: 'sphere', labelId: L.sphere('professional').id }] }); await wait(300);
      lib.setFilter({ sphere: 'professional' }); await wait(400);
      const list = lib.items.filter((x) => its.some((y) => y.id === x.id));
      v.open(list, 0); await wait(400);
      if (document.querySelector('.vw-info')?.hidden) document.querySelector('.vw-edit').click();
      for (let i = 0; i < 30 && !document.querySelector('.vw-info .ip-sec'); i++) await wait(100);
      document.querySelectorAll('.vw-info .ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click());
      const secs = [...document.querySelectorAll('.vw-info .ip-sec')].map((x) => x.dataset.sec).join();
      const id = v.current.id;
      const head = document.querySelector('.vw-info .desc-input[data-desc="headline"]');
      head.focus(); head.value = 'Visto no visualizador';
      head.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
      head.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const stayed = v.current.id === id && !document.querySelector('.cm-overlay');
      head.blur(); await wait(300);
      const headline = JSON.parse(lib.byId.get(id).ed || '{}').headline;
      [...document.querySelectorAll('.vw-info .ip-seg-btn')].find((b) => b.classList.contains('sphere-personal'))?.click(); await wait(900);
      const after = { current: v.current?.id === id, out: !!document.querySelector('.vw-title.vw-out'), note: document.querySelector('.vw-out-note:not([hidden])')?.textContent || '', inFilter: lib.items.some((x) => x.id === id) };
      v.close();
      await lib.describe([id], { edits: { headline: '' } });
      lib.setFilter({ sphere: '' });
      await L.link({ ids: its.map((x) => x.id), set: [{ type: 'sphere', labelId: null }] }); await wait(300);
      return { secs, stayed, headline, ...after };
    })()`);
    check(/^organize,adjust,describe,place,file$/.test(vw.secs) && vw.stayed && vw.headline === 'Visto no visualizador' && vw.current && vw.out && /Personal photos/.test(vw.note) && !vw.inFilter,
      'viewer editing panel: same sections, typing stays in the field, a photo moved out of the filter stays in view, greyed, with a note naming its category', JSON.stringify(vw));
    // adjusting in the viewer: drawn over the photo (no file made), letting go does not load the photo again (it
    // never shows unadjusted), the zoom follows; Ctrl+Z puts it back the same way
    const va = await js(`(async () => {
      const v = ${S}.viewer, lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const list = lib.items.filter((x) => x.kind === 1 && x.ext === 'jpg');
      const it = list[1];
      await lib.describe([it.id], { adjust: { contrast: 30 } });
      v.open(list, 1);
      for (let i = 0; i < 50 && !document.querySelector('.vw-stage canvas.vw-adjusted'); i++) await wait(100);
      if (document.querySelector('.vw-info')?.hidden) document.querySelector('.vw-edit').click();
      for (let i = 0; i < 30 && !document.querySelector('.vw-info .ip-adj-range'); i++) await wait(100);
      document.querySelectorAll('.vw-info .ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click());
      const img = document.querySelector('.vw-stage img.vw-media');
      const shown = !!document.querySelector('.vw-stage canvas.vw-adjusted') && !img.classList.contains('vw-hold');
      const range = document.querySelector('.vw-info .ip-adj-range[data-adjust="contrast"]');
      range.value = '60'; range.dispatchEvent(new Event('input')); await wait(150);
      range.dispatchEvent(new Event('change')); await wait(700);
      const same = document.querySelector('.vw-stage img.vw-media') === img && !!document.querySelector('.vw-stage canvas.vw-adjusted');
      const aj = lib.byId.get(it.id).aj;
      document.querySelector('.vw-zoom-pct').click(); await wait(100);
      const c = document.querySelector('.vw-stage canvas.vw-adjusted');
      const follows = c && Math.abs(parseFloat(c.style.width) - img.offsetWidth) < 2;
      document.activeElement?.blur();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await lib.describe([it.id], { adjust: null });
      return { shown, same, aj, follows };
    })()`);
    check(va.shown && va.same && va.aj === '{"contrast":60}' && va.follows,
      'adjusting in the viewer: drawn over the photo, letting go keeps the same photo (no reload, no unadjusted flash), the zoom follows', JSON.stringify(va));
    // crop and straighten: the editor over the viewer; a social shape (4:5), straightened 3°; Apply keeps it in
    // the catalog (not in the file); the viewer shows the cropped photo; the thumbnail follows; Ctrl+Z undoes it
    const cr = await js(`(async () => {
      const v = ${S}.viewer, lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const list = lib.items.filter((x) => x.kind === 1 && x.ext === 'jpg');
      const it = list[0];
      const bytesBefore = it.size;
      v.open(list, 0);
      for (let i = 0; i < 40 && !document.querySelector('.vw-stage img.vw-media.loaded'); i++) await wait(100);
      const button = !!document.querySelector('.vw-crop');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', bubbles: true }));
      for (let i = 0; i < 40 && !document.querySelector('.crop-ed'); i++) await wait(100);
      const ed = v.cropEditor;
      const opened = !!ed && !!document.querySelector('.crop-ed canvas.crop-canvas') && document.querySelectorAll('.crop-social').length >= 8;
      document.querySelector('.crop-social[data-ratio="igPortrait"]').click();
      const r45 = (ed.crop[2] * ed.src.width) / (ed.crop[3] * ed.src.height);
      ed.setAngle(3);
      const out = document.querySelector('.crop-out').textContent;
      // a key of the viewer does not act behind the editor
      const idx = v.index;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const stayed = v.index === idx;
      document.querySelector('.crop-apply').click();
      for (let i = 0; i < 60 && !(lib.byId.get(it.id).aj || '').includes('crop'); i++) await wait(100);
      const aj = JSON.parse(lib.byId.get(it.id).aj || '{}');
      let shapeOk = false;
      for (let i = 0; i < 60; i++) { const img = document.querySelector('.vw-stage img.vw-media.loaded'); if (img && img.src.startsWith('blob:') && Math.abs(img.naturalWidth / img.naturalHeight - 0.8) < 0.01) { shapeOk = true; break; } await wait(100); }
      const thumb = await new Promise((res) => { const im = new Image(); im.onload = () => res(Math.abs(im.naturalWidth / im.naturalHeight - 0.8) < 0.02); im.onerror = () => res(false); im.src = ${S}.adjust.storedUrl(it, aj); });
      const fileSame = lib.byId.get(it.id).size === bytesBefore;
      v.close(); await wait(100);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })); await wait(600);
      const undone = !(lib.byId.get(it.id).aj || '').includes('crop');
      await lib.describe([it.id], { adjust: null });
      return { button, opened, r45: Math.round(r45 * 1000) / 1000, out, stayed, aj, shapeOk, thumb, fileSame, undone };
    })()`);
    check(cr.button && cr.opened && Math.abs(cr.r45 - 0.8) < 0.002 && /4:5/.test(cr.out) && cr.stayed && cr.aj.angle === 30 && Array.isArray(cr.aj.crop) && cr.shapeOk && cr.thumb && cr.fileSame && cr.undone,
      'crop and straighten: Instagram 4:5 and 3°, kept in the catalog, the viewer and the thumbnail show the cropped photo, the file untouched, Ctrl+Z undoes it', JSON.stringify(cr));
    // the editing tools: groups (light, colour, detail, effects); clarity/texture/sharpness need the graphics
    // card (greyed with a note without one); Auto; a preset; before/after (Y); the eyedropper
    const et = await js(`(async () => {
      const v = ${S}.viewer, lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const list = lib.items.filter((x) => x.kind === 1 && x.ext === 'jpg');
      const it = list[2];
      await lib.describe([it.id], { adjust: null });
      localStorage.setItem('lionphotos.adjustGroups', JSON.stringify({ light: true, color: true, detail: true, effects: true }));
      v.open(list, 2);
      for (let i = 0; i < 40 && !document.querySelector('.vw-stage img.vw-media.loaded'); i++) await wait(100);
      if (document.querySelector('.vw-info')?.hidden) document.querySelector('.vw-edit').click();
      for (let i = 0; i < 30 && !document.querySelector('.vw-info .ip-adj-group'); i++) await wait(100);
      document.querySelectorAll('.vw-info .ip-sec[data-open="0"] .ip-sec-h').forEach((b) => b.click());
      const groups = [...document.querySelectorAll('.vw-info .ip-adj-group')].map((g) => g.dataset.group).join();
      const fast = ${S}.adjust.fast;
      const clar = document.querySelector('.vw-info .ip-adj-range[data-adjust="clarity"]');
      const detailOk = fast ? !clar.disabled : clar.disabled && !!document.querySelector('.vw-info .ip-adj-gpu');
      const sliders = document.querySelectorAll('.vw-info .ip-adj-range').length;
      document.querySelector('.vw-info .ip-auto').click();
      for (let i = 0; i < 40 && !('exposure' in JSON.parse(lib.byId.get(it.id).aj || '{}')); i++) await wait(100);
      const auto = JSON.parse(lib.byId.get(it.id).aj || '{}');
      // a preset
      localStorage.setItem('lionphotos.adjustPresets', JSON.stringify([{ name: 'Quente', values: { temperature: 40, vibrance: 20 } }]));
      await wait(200);
      document.querySelector('.vw-info .ip-presets').click(); await wait(100);
      [...document.querySelectorAll('.ctx-item')].find((b) => b.textContent.includes('Quente'))?.click();
      for (let i = 0; i < 40 && JSON.parse(lib.byId.get(it.id).aj || '{}').temperature !== 40; i++) await wait(100);
      const preset = JSON.parse(lib.byId.get(it.id).aj || '{}');
      // before / after
      for (let i = 0; i < 40 && !document.querySelector('.vw-stage canvas.vw-adjusted'); i++) await wait(100);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'y', bubbles: true })); await wait(150);
      const split = !!document.querySelector('.vw-stage .vw-split') && /inset/.test(document.querySelector('.vw-stage canvas.vw-adjusted')?.style.clipPath || '');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'y', bubbles: true })); await wait(100);
      const splitOff = !document.querySelector('.vw-stage .vw-split');
      // the eyedropper: a click on the photo sets the white balance
      document.querySelector('.vw-info .ip-eyedrop').click(); await wait(50);
      const picking = document.querySelector('.vw-stage').classList.contains('vw-picking');
      const img = document.querySelector('.vw-stage img.vw-media'), r = img.getBoundingClientRect();
      const x = r.left + r.width * 0.5, y = r.top + r.height * 0.85;
      img.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 3, button: 0, clientX: x, clientY: y, bubbles: true }));
      img.dispatchEvent(new PointerEvent('pointerup', { pointerId: 3, button: 0, clientX: x, clientY: y, bubbles: true }));
      for (let i = 0; i < 40 && JSON.parse(lib.byId.get(it.id).aj || '{}').temperature === 40; i++) await wait(100);
      const picked = JSON.parse(lib.byId.get(it.id).aj || '{}');
      const stillPicking = document.querySelector('.vw-stage').classList.contains('vw-picking');
      const zoomed = v.scale > 0;
      v.close();
      await lib.describe([it.id], { adjust: null });
      return { groups, fast, detailOk, sliders, auto, preset, split, splitOff, picking, picked, stillPicking, zoomed };
    })()`);
    check(et.groups === 'light,color,curves,detail,lens,effects' && et.detailOk && et.sliders >= 14 && 'exposure' in et.auto && et.preset.temperature === 40 && et.preset.vibrance === 20
      && et.split && et.splitOff && et.picking && !et.stillPicking && !et.zoomed && et.picked.temperature !== 40,
      'editing tools: light, colour, curves, detail, lens, effects; detail needs the graphics card; Auto; a preset; before/after; the eyedropper', JSON.stringify(et));
    // an album that mixes categories: an icon for each next to its name; opened with "personal" in the title
    // bar it shows all its photos, a professional one with a pink border, one without category grey
    const mx = await js(`(async () => {
      const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const its = lib.items.filter((x) => x.kind === 1).slice(0, 6).map((x) => x.id);
      const id = await L.save({ type: 'album', name: 'Misturado' });
      await L.link({ ids: its, add: [id] });
      await L.link({ ids: its.slice(0, 3), set: [{ type: 'sphere', labelId: L.sphere('personal').id }] });
      await L.link({ ids: its.slice(3, 5), set: [{ type: 'sphere', labelId: L.sphere('professional').id }] });
      await wait(500);
      lib.setFilter({ sphere: 'personal' }); await wait(300);
      s.layout.openView('album'); await wait(400);
      const card = document.querySelector('.alb-card[data-album="' + id + '"] .sph-icons')?.dataset.spheres || '';
      // the side bar lists the albums by year, in alphabetical order; a click opens one
      const side = document.querySelector('aside.sidebar');
      for (let i = 0; i < 30; i++) { const y = side.querySelector('.tree-row[aria-expanded="false"]'); if (!y) break; y.click(); }
      const names = [...side.querySelectorAll('.tree-row')].filter((r) => !r.hasAttribute('aria-expanded')).map((r) => r.querySelector('.tree-label').textContent);
      const tree = { mode: side.dataset.mode, shown: !side.hidden, years: side.querySelectorAll('.tree-row[aria-expanded]').length, has: names.includes('Misturado') };
      [...side.querySelectorAll('.tree-row .tree-label')].find((e) => e.textContent === 'Misturado')?.closest('.tree-row').click(); await wait(400);
      tree.opened = lib.filter.labelId === id && s.layout.activeView === 'photos' && side.querySelector('.tree-row.selected .tree-label')?.textContent === 'Misturado' && !side.hidden;
      lib.openLabel(id, 'album'); s.layout.openView('photos'); await wait(600);
      const shown = lib.view().length;
      const pink = document.querySelectorAll('.view-photos .tile.sph-out-other, .view-photos .list-row.sph-out-other').length;
      const grey = document.querySelectorAll('.view-photos .tile.sph-out-none, .view-photos .list-row.sph-out-none').length;
      const head = document.querySelector('.label-back-what .sph-icons')?.dataset.spheres || '';
      lib.setSelection([its[0]]); await wait(100);
      const badge = !!document.querySelector('.selection-bar:not([hidden]) .selbar-badge') && !!document.querySelector('.selection-bar .selbar-unalbum');
      lib.clearSelection();
      s.photos?.backFromLabel?.();
      lib.setFilter({ labelId: 0, sphere: '' });
      // "only photos in no album"
      const albumIds = new Set(L.labels.filter((l) => l.type === 'album').map((l) => l.id));
      const free = lib.view().filter((x) => ![...(lib.assignmentOf(x)?.ids || [])].some((i) => albumIds.has(i))).length;
      await wait(200);
      // in "Filters" (1.82.0), with a chip while on
      document.querySelector('.view-photos .filters-btn').click(); await wait(250);
      (await window.__ctxFind('Only photos in no album', true))?.click(); await wait(300);
      const noAlbum = { n: lib.view().length, free, none: !lib.view().some((x) => its.includes(x.id)), chip: [...document.querySelectorAll('.view-photos .filter-chip')].some((c) => c.textContent.includes('Only photos in no album')) };
      lib.setFilter({ noAlbum: false });
      await L.link({ ids: its, set: [{ type: 'sphere', labelId: null }] });
      await L.remove?.(id);
      await wait(300);
      return { card, head, shown, pink, grey, badge, noAlbum, tree };
    })()`);
    check(mx.tree.mode === 'folders' && mx.tree.shown && mx.tree.years > 0 && mx.tree.has && mx.tree.opened,
      'the side bar of Albums: by year, the album opened from it and marked while its photos are shown', JSON.stringify(mx.tree));
    check(mx.card === 'personal professional none' && mx.head === mx.card && mx.shown === 6 && mx.pink === 2 && mx.grey === 1 && mx.badge && mx.noAlbum.n === mx.noAlbum.free && mx.noAlbum.none && mx.noAlbum.n > 0,
      'an album mixing categories: an icon per category; under "personal" it shows all its photos, the professional ones pink, the uncategorized grey; the selection bar stands out; the filter “only photos in no album”', JSON.stringify(mx));
    // what the photos show, read from their thumbnails (here: three photos, on the processor)
    process.env.LIONPHOTOS_RECOGNIZE_LIMIT = '3';
    await js(`host.scenes.start().then(() => true)`);
    let sceneState = null;
    for (let i = 0; i < 240; i++) { sceneState = await js(`host.scenes.state()`); if (!sceneState.running && sceneState.photos >= 3) break; await wait(500); }
    const sceneTags = await js(`host.scenes.tags()`);
    const tagLines = sceneTags.split('\n').filter(Boolean);
    check(tagLines.length === 3 && tagLines.every((l) => /^\d+ (\d+:\d+(,\d+:\d+)*)?;(\d+:\d+(,\d+:\d+)*)?$/.test(l)) && sceneState.photos === 3,
      'what the photos show: read from the thumbnails, kept as a few bytes per photo', JSON.stringify({ tagLines, photos: sceneState?.photos, backend: sceneState?.backend, error: sceneState?.error }));
    // and their content (the content model, when this build has one: models/ is made by tools/models/build.py)
    if (fs.existsSync(path.join(__dirname, '..', 'models', 'tinyclip', 'vision.onnx'))) {
      const lines = (await js(`host.scenes.content()`)).split('\n').filter(Boolean);
      check(lines.length === 3 && lines.every((l) => /^\d+ [a-zA-Z]+:\d+(,[a-zA-Z]+:\d+)*$/.test(l)) && sceneState.content?.photos === 3 && !sceneState.content?.error,
        'what the photos show, from the content model (on the processor): the closest categories of each photo', JSON.stringify({ lines, content: sceneState.content }));
      // the search finds a photo by what it shows, in the app's language (Photos and the title bar's search)
      const [mid, cats] = lines[0].split(' ');
      const top = cats.split(',').map((x) => x.split(':')).find(([, p]) => Number(p) >= 6);
      if (top) {
        const r = await js(`(async () => {
          const s = ${S};
          await s.content.refresh();
          const name = s.content.name('${top[0]}');
          s.library.setFilter({ query: name });
          const ids = s.library.view('main').map((i) => i.id);
          s.library.setFilter({ query: '' });
          const gsRows = (() => { const g = document.querySelector('.gs-input'); g.focus(); g.value = name; g.dispatchEvent(new Event('input')); return null; })();
          await new Promise((r) => setTimeout(r, 200));
          const groups = [...document.querySelectorAll('.gs-group')].map((e) => e.textContent);
          const row = [...document.querySelectorAll('.gs-row')].some((e) => e.textContent.includes(name));
          document.querySelector('.gs-input').value = ''; document.querySelector('.gs-input').blur();
          s.library.setSelection([${mid}]);
          return { name, has: ids.includes(${mid}), n: ids.length, shows: s.content.of(s.library.byId.get(${mid})), groups, row, translated: name !== 'content.cat.${top[0]}' };
        })()`);
        check(r.has && r.translated && r.row && r.groups.length > 1, 'searching by what a photo shows (its category name in the app’s language) finds it, in Photos and in the title bar', JSON.stringify(r));
      }
    }
    // people and pets: one tab, one card; "Index now" looks at each photo once for both (the faces' page finds
    // the pets too — the pets' own page is never opened)
    {
      const M = globalThis.__lionphotosMain;
      const ui = await js(`(async () => { const s = ${S}; s.layout.openView('person'); await new Promise((r) => setTimeout(r, 400));
        const v = document.querySelector('.activitybar');
        return { petTab: !!v.querySelector('[data-view="pet"]'), switch: [...document.querySelectorAll('.people-switch .seg')].filter((b) => b.offsetParent).map((b) => b.dataset.type).join(','),
          index: !!document.querySelector('[data-act=indexBoth]'), lit: v.querySelector('[data-view="photos"]')?.classList.contains('active') && document.querySelector('.coll-switch [data-view="person"]')?.classList.contains('active') }; })()`);
      // the side bar lists the people and the pets, with a search field over them
      ui.side = await js(`(async () => { const s = ${S}; const w = (ms) => new Promise((r) => setTimeout(r, ms));
        const id = await s.labels.save({ type: 'person', name: 'Zuleica Side' }); await w(300);
        const f = document.querySelector('.sidebar .side-search-input'); const rows = () => [...document.querySelectorAll('.sidebar .people-row')].map((r) => r.textContent);
        const before = rows().some((x) => x.includes('Zuleica Side'));
        f.value = 'zulei'; f.dispatchEvent(new Event('input')); await w(150);
        const only = rows(); f.value = ''; f.dispatchEvent(new Event('input'));
        await s.labels.remove(id); await w(200);
        return { field: !!f, before, only: only.length === 1 && only[0].includes('Zuleica Side') }; })()`);
      await js(`(async () => { const s = ${S}; [...document.querySelectorAll('.people-switch [data-type=pet]')].find((b) => b.offsetParent).click(); await new Promise((r) => setTimeout(r, 300)); return true; })()`);
      ui.petLit = await js(`(() => { const s = ${S}; return s.layout.activeView === 'pet' && document.querySelector('.activitybar [data-view="photos"]')?.classList.contains('active') && document.querySelector('.coll-switch [data-view="person"]')?.classList.contains('active'); })()`);
      process.env.LIONPHOTOS_RECOGNIZE_LIMIT = '3';
      await js(`(async () => { [...document.querySelectorAll('[data-act=indexBoth]')].find((b) => b.offsetParent).click(); return true; })()`);
      let st = null;
      for (let i = 0; i < 360; i++) { st = await js(`Promise.all([host.faces.state(), host.pets.state()])`); if (!st[0].running && !st[1].running && st[0].photos >= 3 && st[1].photos >= 3) break; await wait(500); }
      delete process.env.LIONPHOTOS_RECOGNIZE_LIMIT;
      ui.faces = st[0].photos; ui.pets = st[1].photos; ui.joint = M.pets.joint || 0; ui.petPage = !!M.pets.host; ui.err = st[0].error || st[1].error || null;
      // "Analyse again": who-is-who worked out again, nothing confirmed lost
      const again = await js(`Promise.all([host.faces.reanalyze(), host.pets.reanalyze()])`);
      ui.again = again.every((r) => Number.isInteger(r?.changed));
      await js(`(async () => { const s = ${S}; s.layout.openView('photos'); return true; })()`);
      check(!ui.petTab && ui.switch === 'person,pet' && ui.index && ui.lit && ui.petLit && ui.faces >= 3 && ui.pets >= 3 && ui.joint >= 1 && !ui.err && ui.again && ui.side.field && ui.side.before && ui.side.only,
        'people and pets in one tab (a switch between them, one recognition card); each photo looked at once for both — the pets found by the faces’ page', JSON.stringify(ui));
    }
    // Labels: circles whose area follows the photos (or a list); the side bar lists them, most photos
    // first, with a search field
    {
      const tg = await js(`(async () => { const s = ${S}, L = s.labels, w = (ms) => new Promise((r) => setTimeout(r, ms));
        const free = s.library.items.filter((x) => x.kind === 1 && x.thumb === 1 && (x.mark || 0) !== 3 && !L.of(x).ids.length);
        const ims = free.length >= 6 ? free : s.library.view().filter((x) => x.kind === 1);
        const made = [];
        for (const [n, k] of [['E2E big a', 6], ['E2E big b', 5], ['E2E big c', 4]]) { const id = await L.save({ type: 'tag', name: n }); made.push(id); await L.link({ ids: ims.slice(0, k).map((x) => x.id), add: [id] }); }
        const one = await L.save({ type: 'tag', name: 'E2E one' }); made.push(one); await L.link({ ids: [ims[0].id], add: [one] });
        s.layout.openView('tag'); await w(800);
        const v = document.querySelector('.view-tags');
        const modes = [...v.querySelectorAll('.coll-mode .view-mode-btn')].length;
        const aria = [...v.querySelectorAll('svg.tag-bubbles .tag-bubble')].map((x) => x.getAttribute('aria-label') || '');
        const mine = ['E2E big a', 'E2E big b', 'E2E big c', 'E2E one'].every((n) => aria.some((a) => a.startsWith(n + ' ')));
        const r = (n) => { const g = [...v.querySelectorAll('.tag-bubble')].find((x) => (x.getAttribute('aria-label') || '').startsWith(n + ' ')); return g ? g.getBoundingClientRect().width : 0; };
        const bigger = r('E2E big a') > r('E2E big c') && r('E2E big c') > r('E2E one');
        const top = v.querySelector('.tag-bubble.is-top') ? 1 : 0, tiles = v.querySelectorAll('.tag-tile, .alb-grid').length;
        v.querySelectorAll('.coll-mode .view-mode-btn')[1].click(); await w(400);
        const rows = document.querySelectorAll('.view-tags .coll-list > *').length;
        document.querySelectorAll('.view-tags .coll-mode .view-mode-btn')[0].click(); await w(400);
        const side = [...document.querySelectorAll('.sidebar [data-tag]')].map((x) => x.textContent);
        const order = side.findIndex((x) => x.includes('E2E big a')) < side.findIndex((x) => x.includes('E2E big c'));
        const f = document.querySelector('.sidebar .side-search-input'); f.value = 'e2e big b'; f.dispatchEvent(new Event('input')); await w(100);
        const found = [...document.querySelectorAll('.sidebar [data-tag]')].map((x) => x.textContent);
        f.value = ''; f.dispatchEvent(new Event('input'));
        for (const id of made) await L.remove(id);
        s.layout.openView('photos'); await w(200);
        return { modes, mine, bigger, top, tiles, rows, order, search: found.length === 1 && found[0].includes('E2E big b') }; })()`);
      check(tg.modes === 2 && tg.mine && tg.bigger && tg.top && !tg.tiles && tg.rows >= 4 && tg.order && tg.search,
        'Labels as circles (the area by the photos, the biggest in the middle) or a list — nothing else; the side bar lists them most photos first, with a search', JSON.stringify(tg));
    }
    delete process.env.LIONPHOTOS_RECOGNIZE_LIMIT;
    // the country of a photo from its GPS position, worked out on this computer (Rome → IT, at sea → nothing)
    {
      const M = globalThis.__lionphotosMain;
      const rows = M.library.db.db.prepare("SELECT id FROM media WHERE root_id = ? AND kind = 1 LIMIT 3").all(M.library.rootId).map((r) => r.id);
      const setGps = M.library.db.db.prepare("UPDATE media SET meta = json_set(coalesce(meta, '{}'), '$.gps', json(?)) WHERE id = ?");
      setGps.run(JSON.stringify({ lat: 41.9028, lon: 12.4964 }), rows[0]);
      setGps.run(JSON.stringify({ lat: -29.6842, lon: -53.8069 }), rows[1]);
      setGps.run(JSON.stringify({ lat: -20, lon: -20 }), rows[2]);
      const out = await js(`host.library.countries()`);
      const got = Object.fromEntries(out.split('\n').filter(Boolean).map((l) => l.split(' ')).map(([i, c]) => [Number(i), c]));
      check(got[rows[0]] === 'IT' && got[rows[1]] === 'BR' && !got[rows[2]], 'the country of a photo from its GPS position, on this computer', JSON.stringify(got));
      // Places from the photos: the city of the GPS position, and the place written in LionPhotos (a fourth photo)
      const fourth = M.library.db.db.prepare("SELECT id FROM media WHERE root_id = ? AND kind = 1 AND id NOT IN (?, ?, ?) LIMIT 1").get(M.library.rootId, ...rows).id;
      M.library.db.db.prepare("UPDATE media SET meta_edit = json(?) WHERE id = ?").run(JSON.stringify({ city: 'Assisi', country: 'Itália' }), fourth);
      const pl = await js(`(async () => {
        const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        await L.refresh(); s.layout.openView('place'); await wait(300);
        const auto = L.autoPlaces().map((l) => l.auto + ':' + l.name + ':' + (l.state || '')).sort();
        const view = document.querySelector('.view-labels-place');
        const countries = [...view.querySelectorAll('.place-country-name')].map((b) => b.textContent);
        const cards = [...view.querySelectorAll('.place-auto .lbl-name')].map((b) => b.textContent);
        const editable = view.querySelectorAll('.place-auto .lbl-actions .icon-button').length;
        // on the world map: a pin per place (Rome, Santa Maria, Assisi), drawn here
        // the strip at the top (the world with the places) opens the map
        const strip = { shown: !!view.querySelector('.place-strip .pm-preview canvas'), text: view.querySelector('.place-strip-bar')?.textContent || '' };
        view.querySelector('.place-strip')?.click(); await wait(800);
        strip.opened = [...view.querySelectorAll('.view-mode-btn')].find((b) => b.title === 'Map')?.classList.contains('active') || false;
        const map = { pins: Number(document.querySelector('.view-labels-place .pm')?.dataset.pins || 0), note: document.querySelector('.place-map-note')?.textContent || '' };
        [...document.querySelectorAll('.view-labels-place .view-mode-btn')][0].click(); await wait(200);
        // a country opens its photos
        const italy = L.autoPlaces().find((l) => l.auto === 'country' && l.cc === 'IT');
        lib.openLabel(italy.id, 'place'); s.layout.openView('photos'); await wait(300);
        const shown = lib.view().length, bar = document.querySelector('.label-back-name')?.textContent;
        const noRename = !document.querySelector('.label-back .icon-button[aria-label="Rename"], .label-back .icon-button[title="Edit name and description"]');
        lib.closeLabel(); s.layout.openView('photos');
        return { auto, countries, cards, editable, shown, bar, noRename, map, strip };
      })()`);
      check(pl.auto.includes('city:Rome:Lazio') && pl.auto.includes('city:Santa Maria:Rio Grande do Sul') && pl.auto.includes('city:Assisi:') && pl.auto.includes('country:Italy:')
        && pl.countries.includes('Italy') && pl.countries.includes('Brazil') && pl.cards.includes('Rome') && pl.editable === 0 && pl.shown === 2 && pl.bar === 'Italy' && pl.map.pins >= 2 && /on the map/.test(pl.map.note)
        && pl.strip.shown && /See on the map/.test(pl.strip.text) && /2 countries/.test(pl.strip.text) && pl.strip.opened,
        'places from the photos: the city of the GPS position and the place written in LionPhotos, by country, and on the world map (opened from the strip at the top); they open their photos; not editable', JSON.stringify(pl));
      M.library.db.db.prepare("UPDATE media SET meta_edit = NULL WHERE id = ?").run(fourth);
      M.library.db.db.prepare("UPDATE media SET meta = json_remove(meta, '$.gps') WHERE id IN (?, ?, ?)").run(...rows);
      await js(`${S}.labels.refresh().then(() => true)`);
    }
    // album suggestions: events named by their folders and dates; one created with a new name; not suggested again
    const sg = await js(`(async () => {
      const s = ${S}, L = s.labels, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      s.layout.openView('album'); await wait(300);
      const btn = [...document.querySelectorAll('.view-albums .lbl-create button')].find((b) => b.textContent.includes('Suggest albums'));
      btn.click();
      for (let i = 0; i < 60 && !document.querySelector('.view-albums .sug-row, .view-albums .sug .empty-state'); i++) await wait(100);
      const rows = [...document.querySelectorAll('.view-albums .sug-row')];
      const names = rows.map((r) => r.querySelector('.sug-name').value);
      const content = document.querySelector('.view-albums .sug-content')?.textContent || '';
      const chips = rows.map((r) => [...r.querySelectorAll('.sug-chip')].map((c) => c.textContent).join('+'));
      // keep the first, renamed; leave the others out
      const first = rows[0];
      const key = first?.dataset.key;
      for (const b of document.querySelectorAll('.view-albums .sug-section-head button')) if (b.textContent === 'Choose none') b.click();
      await wait(50);
      const row = document.querySelector('.view-albums .sug-row[data-key="' + key + '"]');
      const cb = row.querySelector('input[type=checkbox]'); cb.checked = true; cb.dispatchEvent(new Event('change'));
      const input = row.querySelector('.sug-name'); input.value = 'Sugerido E2E'; input.dispatchEvent(new Event('input'));
      const before = Number((row.querySelector('.sug-meta .muted').textContent.match(/^([\\d,.]+)/) || [])[1]?.replace(/[,.]/g, ''));
      // the preview: all its photos bigger; one left out
      row.querySelector('.sug-see').click(); await wait(200);
      const tiles = document.querySelectorAll('.sug-pv .sug-pv-tile');
      const pv = { tiles: tiles.length };
      tiles[1].click(); await wait(50);
      pv.out = document.querySelectorAll('.sug-pv .sug-pv-tile.is-out').length;
      [...document.querySelectorAll('.sug-pv .sug-pv-head button')].find((b) => b.textContent === 'Done').click(); await wait(150);
      pv.closed = !document.querySelector('.sug-pv');
      const row2 = document.querySelector('.view-albums .sug-row[data-key="' + key + '"]');
      const createLabel = document.querySelector('.view-albums .reorg-foot .btn-primary').textContent;
      const count = Number((row2.querySelector('.sug-meta .muted').textContent.match(/^([\\d,.]+)/) || [])[1]?.replace(/[,.]/g, ''));
      pv.ok = pv.tiles === before && pv.out === 1 && pv.closed && count === before - 1 && /1 left out/.test(row2.querySelector('.sug-meta .muted').textContent);
      document.querySelector('.view-albums .reorg-foot .btn-primary').click();
      for (let i = 0; i < 50 && document.querySelector('.view-albums .sug'); i++) await wait(100);
      await wait(300);
      const made = L.ofType('album').find((a) => a.name === 'Sugerido E2E');
      const madeCount = made ? (L.albumItems().get(made.id) || []).length : 0;
      // again: the album made is not suggested any more
      btn.isConnected ? btn.click() : [...document.querySelectorAll('.view-albums .lbl-create button')].find((b) => b.textContent.includes('Suggest albums')).click();
      for (let i = 0; i < 60 && !document.querySelector('.view-albums .sug-row, .view-albums .sug .empty-state'); i++) await wait(100);
      const again = [...document.querySelectorAll('.view-albums .sug-row')].map((r) => r.dataset.key);
      [...document.querySelectorAll('.view-albums .sug .reorg-head-actions button')].find((b) => b.textContent === 'Close').click(); await wait(100);
      if (made) await L.remove(made.id);
      s.layout.openView('photos');
      const located = await host.library.countries();
      return { pv, names, chips: chips.slice(0, 4), content: content.slice(0, 120), createLabel, count, madeCount, againHas: again.includes(key), closed: !document.querySelector('.view-albums .sug'), located: typeof located };
    })()`);
    check(sg.pv?.ok && sg.names.length >= 2 && sg.names.some((n) => /Gramado/.test(n)) && sg.located === 'string' && sg.createLabel === 'Create 1 album' && sg.madeCount === sg.count && sg.count > 0 && !sg.againHas && sg.closed,
      'album suggestions: events named by their folders; the preview (one photo left out); one created with a new name and its photos; not suggested again', JSON.stringify(sg));
    // two albums merged into one from the album card (the catalog only), then the merge undone from the notice
    const mg = await js(`(async () => {
      const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const per = new Map(); for (const x of lib.allItems) if (x.folder && x.kind === 1) per.set(x.folder, (per.get(x.folder) || 0) + 1);
      const [f1, f2] = [...per].sort((a, b) => b[1] - a[1]).map((e) => e[0]);
      const a = await L.save({ type: 'album', name: 'Junta A' }), b = await L.save({ type: 'album', name: 'Junta B' });
      await L.link({ folders: [f1], add: [a] });
      await L.link({ folders: [f2], add: [b] });
      const shared = lib.allItems.find((x) => x.folder === f1);
      await L.link({ ids: [shared.id], add: [b] });
      const n = (id) => (L.albumItems().get(id) || []).length;
      const na = n(a), nb = n(b);
      s.layout.openView('album'); await wait(300);
      // the card: the name and one line, the slideshow on the cover; the rest in its ⋯ menu
      const card = document.querySelector('.view-albums .alb-card[data-album="' + a + '"]');
      const look = { name: card.querySelector('.alb-name')?.textContent, meta: card.querySelector('.alb-meta')?.textContent, when: card.querySelector('.alb-eyebrow')?.textContent, play: !!card.querySelector('.alb-play'), buttons: card.querySelectorAll('button').length, cols: document.querySelector('.view-albums').dataset.cols, h: Math.round(card.getBoundingClientRect().height) };
      card.querySelector('.alb-more').click(); await wait(100);
      look.menu = [...document.querySelectorAll('.ctx-menu .ctx-item')].map((x) => x.textContent.trim());
      [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.textContent.includes('Merge with another album')).click(); await wait(150);
      const dlg = document.querySelector('.mrg-dialog');
      dlg.querySelector('.alb-pick[data-album="' + b + '"] input').click(); await wait(30);
      const prefilled = dlg.querySelector('.mrg-name input').value;
      const summary = dlg.querySelector('.mrg-summary').textContent;
      const name = dlg.querySelector('.mrg-name input'); name.value = 'Junta AB'; name.dispatchEvent(new Event('input'));
      dlg.querySelector('.cm-actions .btn-primary').click(); await wait(500);
      const merged = { gone: !L.get(a), name: L.get(b)?.name, count: n(b), card: !document.querySelector('.view-albums .alb-card[data-album="' + a + '"]') };
      const toast = [...document.querySelectorAll('.toast')].find((x) => /Junta A/.test(x.textContent));
      [...toast.querySelectorAll('.toast-actions .btn')].find((x) => x.textContent === 'Undo').click(); await wait(500);
      const back = L.ofType('album').find((x) => x.name === 'Junta A');
      const undone = { a: back ? n(back.id) : -1, b: n(b), name: L.get(b)?.name };
      for (const id of [back?.id, b]) if (id) await L.remove(id);
      s.layout.openView('photos');
      return { na, nb, prefilled, summary, merged, undone, look };
    })()`);
    check(mg.merged.gone && mg.merged.card && mg.merged.name === 'Junta AB' && mg.merged.count === mg.na + mg.nb - 1 && mg.prefilled === 'Junta B'
      && /1 item already in both/.test(mg.summary) && mg.undone.a === mg.na && mg.undone.b === mg.nb && mg.undone.name === 'Junta B'
      && mg.look.name === 'Junta A' && mg.look.meta === mg.na + ' items' && /^[A-Z][a-z]{2} /.test(mg.look.when) && !/[.]/.test(mg.look.when) && Number(mg.look.cols) >= 1 && mg.look.h > 100 && mg.look.play && mg.look.buttons === 4 && mg.look.menu.length === 8 && mg.look.menu.includes('Mark to edit'),
      'album cards: a mosaic, the period, the name and the count on the cover, the slideshow and a ⋯ menu; albums merged from it: the union under the name given, the other one gone; undo gives both back', JSON.stringify(mg));
    // Highlights: only the albums with photos marked great or OK, one row each, the chosen photos one after the
    // other; opening one shows its chosen photos only, and the mark filter goes back when it is closed
    const hl = await js(`(async () => {
      const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const per = new Map(); for (const x of lib.allItems) if (x.folder && x.kind === 1) per.set(x.folder, (per.get(x.folder) || 0) + 1);
      const folder = [...per].sort((a, b) => b[1] - a[1])[0][0];
      const its = lib.items.filter((x) => x.folder === folder && x.kind === 1);
      await lib.setMark(its.map((x) => x.id), 0);
      const id = await L.save({ type: 'album', name: 'Destaque', notes: 'As melhores fotos da visita.' });
      const none = await L.save({ type: 'album', name: 'Sem escolhidas' });
      // the same leading photo in another album, with no description: one row, this one smaller under it
      const twin = await L.save({ type: 'album', name: 'Destaque curto' });
      await L.link({ ids: [its[0].id], add: [twin] });
      // the same chosen photos in a third album: it leads with another of them (a different photo in each row)
      const other = await L.save({ type: 'album', name: 'Destaque dois' });
      await L.link({ ids: its.slice(0, 3).map((x) => x.id), add: [other] });
      await L.link({ ids: its.map((x) => x.id), add: [id] });
      await L.link({ ids: [its[5].id], add: [none] });
      await lib.setMark([its[0].id], 'great'); await lib.setMark([its[1].id, its[2].id], 'ok');
      // the first chosen photo edited in black and white: shown as edited, not as the file is
      await lib.describe([its[0].id], { adjust: { saturation: -100 } }, { history: false });
      try { localStorage.setItem('lionphotos.mode.album', 'showcase'); } catch {}
      s.layout.openView('album'); await wait(400);
      const v = document.querySelector('.view-albums');
      const rows = [...v.querySelectorAll('.sc-row')];
      const row = rows.find((r) => r.querySelector('.sc-name').textContent === 'Destaque');
      const src = row?.querySelector('.sc-photo img')?.getAttribute('src') || '';
      const lead = (name) => rows.find((r) => r.querySelector('.sc-name').textContent === name)?.querySelector('.sc-photo img')?.dataset.item;
      const out = { leads: [lead('Destaque'), lead('Destaque dois')], also: [...(row?.querySelectorAll('.sc-also-name') || [])].map((b) => b.textContent), desc: row?.querySelector('.sc-desc')?.textContent || '', names: rows.map((r) => r.querySelector('.sc-name').textContent), counter: row?.querySelector('.sc-counter')?.textContent, marks: row?.querySelector('.sc-marks')?.textContent, img: src, edited: !src.startsWith('lionthumb://t/') };
      row.querySelector('.sc-nav .sc-nav-btn:last-child').click(); await wait(100);
      out.next = row.querySelector('.sc-counter').textContent;
      row.querySelector('.sc-open').click(); await wait(500);
      out.filter = { mark: lib.filter.mark, label: lib.filter.labelId === id, shown: lib.view().length };
      // inside the album: its highlights — the chosen photos, large, one per row — and back to the grid
      lib.setFilter({ mark: '' }); await wait(300);
      const pv = document.querySelector('.view-photos');
      window.__lionphotos.views.photos.setViewMode('spot'); await wait(400);
      out.inside = { rows: pv.querySelectorAll('.sc-photo-row').length, grid: !!pv.querySelector('.vs-scroller')?.offsetParent, title: pv.querySelector('.sc-photo-row .sc-name')?.textContent || '', day: pv.querySelector('.sc-photo-row .sc-eyebrow')?.textContent || '' };
      window.__lionphotos.views.photos.setViewMode('grid'); await wait(300);
      out.inside.back = !!pv.querySelector('.vs-scroller')?.offsetParent && !pv.querySelector('.sc-photo-row');
      try { localStorage.removeItem('lionphotos.labelHighlights'); } catch {}
      lib.closeLabel(); out.after = lib.filter.mark;
      try { localStorage.setItem('lionphotos.mode.album', 'grid'); } catch {}
      await lib.setMark(its.slice(0, 3).map((x) => x.id), 0);
      await lib.describe([its[0].id], { adjust: { saturation: 0 } }, { history: false });
      for (const x of [id, none, twin, other]) await L.remove(x);
      s.layout.openView('photos');
      return out;
    })()`);
    check(hl.names.includes('Destaque') && !hl.names.includes('Sem escolhidas') && !hl.names.includes('Destaque curto') && hl.also.join() === 'Destaque curto' && hl.leads[0] && hl.leads[1] && hl.leads[0] !== hl.leads[1] && /melhores fotos/.test(hl.desc) && hl.counter === '1 / 3' && hl.next === '2 / 3' && /1.*2.*of/.test(hl.marks) && hl.img && hl.edited
      && hl.filter.mark === 'picks' && hl.filter.label && hl.filter.shown === 3 && hl.after === ''
      && hl.inside.rows === 3 && !hl.inside.grid && hl.inside.title && /\d/.test(hl.inside.day) && hl.inside.back,
      'highlights: only the albums with photos marked great or OK, one row each with its chosen photos one after the other (a photo in several albums leads one row only: the fuller description gets it, another album leads with another chosen photo, and one with no other goes smaller under it), an edited photo as edited (black and white stays black and white); opening shows only them, and closing gives the filter back; inside the album its highlights too, large, and back to the grid', JSON.stringify(hl));
    // albums in an even grid: every cover the same size
    const ev = await js(`(async () => {
      const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const made = [];
      for (const n of ['Grade A', 'Grade B', 'Grade C', 'Grade D', 'Grade E']) { const id = await L.save({ type: 'album', name: n }); made.push(id); await L.link({ ids: lib.items.filter((x) => x.kind === 1).slice(made.length, made.length + 2).map((x) => x.id), add: [id] }); }
      try { localStorage.setItem('lionphotos.mode.album', 'even'); } catch {}
      s.layout.openView('album'); await wait(500);
      const tiles = [...document.querySelectorAll('.view-albums .alb-tile')].map((t) => { const r = t.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); });
      const out = { even: document.querySelector('.view-albums').classList.contains('is-even'), sizes: [...new Set(tiles)], n: tiles.length, active: document.querySelector('.view-albums .view-mode-btn.active')?.title || '' };
      try { localStorage.setItem('lionphotos.mode.album', 'grid'); } catch {}
      for (const id of made) await L.remove(id);
      s.layout.openView('photos');
      return out;
    })()`);
    check(ev.even && ev.n >= 5 && ev.sizes.length === 1 && ev.sizes[0].split('x')[0] === ev.sizes[0].split('x')[1] && ev.active === 'Even grid',
      'albums in an even grid: every cover the same size, square', JSON.stringify(ev));
    // the search of the title bar: the whole collection — albums, photos — accents aside; and, when nothing is
    // shown, what hides the photos, each with a button to take it off
    const gsr = await js(`(async () => {
      const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const its = lib.items.filter((x) => x.kind === 1).slice(0, 3);
      const id = await L.save({ type: 'album', name: 'Viagem à Itália' });
      await L.link({ ids: its.map((x) => x.id), add: [id] });
      const input = document.querySelector('.titlebar .gs-input');
      input.focus(); await wait(100);
      input.value = 'viagem a italia'; input.dispatchEvent(new Event('input')); await wait(300);
      const out = { groups: [...document.querySelectorAll('.gs-group')].map((g) => g.textContent), labels: [...document.querySelectorAll('.gs-row .gs-label')].map((r) => r.textContent), open: !document.querySelector('.gs-panel').hidden };
      const row = [...document.querySelectorAll('.gs-row')].find((r) => r.textContent.includes('Viagem à Itália'));
      row.click(); await wait(400);
      out.opened = lib.filter.labelId === id && s.layout.activeView === 'photos' && lib.view().length === 3 && document.querySelector('.gs-panel').hidden;
      // a search left on: nothing shown — said plainly, and taken off from there
      lib.setFilter({ query: 'zzzz-nada' }); await wait(300);
      const v = document.querySelector('.view-photos');
      out.why = [...v.querySelectorAll('.why-item')].map((w) => w.textContent);
      out.culprit = !!v.querySelector('.filter-chip.is-query.is-culprit') && !v.querySelector('.search-input');
      v.querySelector('.why-item .btn').click(); await wait(300);
      out.back = lib.view().length === 3 && lib.filter.query === '';
      // Ctrl+K opens it; Esc closes it
      lib.closeLabel(); s.layout.openView('photos'); await wait(200);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true })); await wait(100);
      out.ctrlK = document.activeElement === input;
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); input.blur(); await wait(100);
      await L.remove(id);
      return out;
    })()`);
    check(gsr.open && gsr.groups.includes('Albums') && gsr.labels.includes('Viagem à Itália') && gsr.opened && gsr.why.length === 1 && /zzzz-nada/.test(gsr.why[0]) && /3 items/.test(gsr.why[0]) && gsr.culprit && gsr.back && gsr.ctrlK,
      'the search of the title bar finds albums (accents aside) and opens them; nothing shown: what hides it is said, with how many come back, and taken off from there; Ctrl+K', JSON.stringify(gsr));
    // inside an album: the photos as a mosaic (wide, square, tall), back to the grid and again; the year large over its months
    const ms = await js(`(async () => {
      const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const per = new Map(); for (const x of lib.allItems) if (x.folder && x.kind === 1) per.set(x.folder, (per.get(x.folder) || 0) + 1);
      const folder = [...per].sort((a, b) => b[1] - a[1])[0][0];
      const id = await L.save({ type: 'album', name: 'Mosaico' });
      await L.link({ folders: [folder], add: [id] });
      try { localStorage.removeItem('lionphotos.albumMosaic'); } catch {}
      lib.openLabel(id, 'album'); s.layout.openView('photos'); await wait(700);
      const v = document.querySelector('.view-photos');
      const tiles = [...v.querySelectorAll('.grid-row.is-mosaic .tile')].map((x) => { const r = x.getBoundingClientRect(); return Math.round(r.width / 10) + 'x' + Math.round(r.height / 10); });
      const out = { tiles: tiles.length, sizes: new Set(tiles).size, year: v.querySelector('.grid-year .gy-label')?.textContent || '', month: v.querySelector('.grid-header .gh-label')?.textContent || '', days: v.querySelector('.grid-header .gh-days')?.textContent || '' };
      out.modes = window.__lionphotos.views.photos.viewModes.map((m) => m + (m === window.__lionphotos.views.photos.viewMode ? '*' : '')).join(' ');
      window.__lionphotos.views.photos.setViewMode('grid'); await wait(300);
      v.querySelector('.view-btn').click(); await wait(200); const zoomIn = !!document.querySelector('.ctx-menu input.zoom'); document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(100);
      out.grid = !v.querySelector('.grid-row.is-mosaic') && v.querySelectorAll('.grid-row .tile').length > 0 && zoomIn && window.__lionphotos.views.photos.viewMode === 'grid';
      window.__lionphotos.views.photos.setViewMode('mosaic'); await wait(300);
      out.back = !!v.querySelector('.grid-row.is-mosaic');
      lib.closeLabel(); s.layout.openView('photos'); await wait(200);
      // a person (as a pet, a place, a project): the same four ways, opening as the even grid; the mosaic kept for persons
      const pid = await L.save({ type: 'person', name: 'Mosaico Pessoa' });
      await L.link({ folders: [folder], add: [pid] });
      try { localStorage.removeItem('lionphotos.mosaic.person'); } catch {}
      lib.openLabel(pid, 'person'); s.layout.openView('photos'); await wait(500);
      out.person = window.__lionphotos.views.photos.viewModes.map((m) => m + (m === window.__lionphotos.views.photos.viewMode ? '*' : '')).join(' ') + (v.querySelector('.grid-row.is-mosaic') ? ' M' : '');
      window.__lionphotos.views.photos.setViewMode('mosaic'); await wait(300);
      out.personMosaic = !!v.querySelector('.grid-row.is-mosaic');
      lib.closeLabel(); s.layout.openView('photos'); await wait(200);
      out.photos = window.__lionphotos.views.photos.viewModes.join(' ') + (v.querySelector('.grid-row.is-mosaic') ? ' M' : '');
      // Photos: the mosaic too (off at first), and a photo marked Great takes the wide cell of its row
      {
        const pv = window.__lionphotos.views.photos;
        pv.setViewMode('mosaic'); await wait(400);
        out.photosMosaic = !!v.querySelector('.grid-row.is-mosaic');
        const rowEl = [...v.querySelectorAll('.grid-row.is-mosaic')].sort((a, b) => b.querySelectorAll('.tile').length - a.querySelectorAll('.tile').length)[0];
        const tiles = [...rowEl.querySelectorAll('.tile')];
        const pick = tiles[tiles.length - 1];
        const id = Number(pick?.dataset.id);
        const before = lib.byId.get(id)?.mark || 0;
        await lib.setMark([id], 1); await wait(500);
        const el = v.querySelector('.tile[data-id="' + id + '"]');
        // wider than a square of the mosaic (the narrowest tile there is)
        const ws = [...v.querySelectorAll('.grid-row.is-mosaic .tile')].map((x) => x.getBoundingClientRect().width);
        out.greatWide = el.getBoundingClientRect().width > Math.min(...ws) * 1.6;
        if (!out.greatWide) out.greatDbg = { w: Math.round(el.getBoundingClientRect().width), min: Math.round(Math.min(...ws)), cols: pv.cols };
        await lib.setMark([id], before); pv.setViewMode('grid'); await wait(300);
        try { localStorage.removeItem('lionphotos.mosaic.photos'); } catch {}
      }
      try { localStorage.removeItem('lionphotos.mosaic.person'); } catch {}
      await L.remove(pid);
      await L.remove(id);
      return out;
    })()`);
    check(ms.tiles > 3 && ms.sizes >= 2 && ms.year === '' && /\d{4}/.test(ms.month) && ms.days.length > 0 && ms.grid && ms.back && ms.modes === 'mosaic* grid list spot' && ms.person === 'mosaic grid* list spot' && ms.personMosaic && ms.photos === 'mosaic grid list' && ms.photosMosaic && ms.greatWide,
      'inside an album: the photos as a mosaic of different sizes, the even grid at a click and back, as the Albums page (mosaic, even grid, list, highlights); a person opens as the even grid, with the mosaic a click away; Photos offers the mosaic too (a photo marked Great comes out wide); a small album has its months (with the year) and their days, no large year heading', JSON.stringify(ms));
    // another album, folder or tab: the selection is cleared (Organize keeps it)
    const sc = await js(`(async () => {
      const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const per = new Map(); for (const x of lib.allItems) if (x.folder && x.kind === 1) per.set(x.folder, (per.get(x.folder) || 0) + 1);
      const [f1, f2] = [...per].sort((a, b) => b[1] - a[1]).map((e) => e[0]);
      const a = await L.save({ type: 'album', name: 'Sel A' }), b = await L.save({ type: 'album', name: 'Sel B' });
      await L.link({ folders: [f1], add: [a] }); await L.link({ folders: [f2], add: [b] });
      lib.openLabel(a, 'album'); s.layout.openView('photos'); await wait(300);
      lib.setSelection([lib.view()[0].id]);
      lib.openLabel(b, 'album'); await wait(200);
      const album = lib.selection.size;
      lib.setSelection([lib.view()[0].id]);
      s.layout.openView('album'); await wait(200);
      const tab = lib.selection.size;
      s.layout.openView('photos'); await wait(200);
      lib.setSelection([lib.view()[0].id]);
      s.layout.openView('organize'); await wait(200);
      const organize = lib.selection.size;
      s.layout.openView('photos'); await wait(200);
      lib.clearSelection();
      await L.remove(a); await L.remove(b);
      return { album, tab, organize };
    })()`);
    check(sc.album === 0 && sc.tab === 0 && sc.organize === 1, 'another album or another tab clears the selection; Organize keeps it', JSON.stringify(sc));
    // an album's cover changed from its card: the ⋯ menu, a photo picked among its own; back to the first photo
    const cv = await js(`(async () => {
      const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const per = new Map(); for (const x of lib.allItems) if (x.folder && x.kind === 1 && x.thumb === 1) per.set(x.folder, (per.get(x.folder) || 0) + 1);
      const folder = [...per].sort((a, b) => b[1] - a[1])[0][0];
      const id = await L.save({ type: 'album', name: 'Capa E2E' });
      await L.link({ folders: [folder], add: [id] });
      s.layout.openView('album'); await wait(400);
      const menu = async (label) => {
        document.querySelector('.view-albums .alb-card[data-album="' + id + '"] .alb-more').click(); await wait(100);
        [...document.querySelectorAll('.ctx-menu .ctx-item')].find((x) => x.textContent.includes(label)).click(); await wait(250);
      };
      await menu('Change cover');
      const cells = [...document.querySelectorAll('.cov-dialog .cov-cell')];
      const first = cells.find((c) => c.classList.contains('is-chosen'))?.dataset.id;
      cells[2].click(); await wait(50);
      const want = Number(cells[2].dataset.id);
      document.querySelector('.cov-dialog .cm-actions .btn-primary').click(); await wait(400);
      const list = L.albumItems().get(id) || [];
      const chosen = L.coverOf(L.get(id), list)?.id;
      await menu('Change cover');
      const auto = !!document.querySelector('.cov-dialog .cov-auto');
      document.querySelector('.cov-dialog .cov-auto').click(); await wait(400);
      const back = L.get(id).cover;
      await L.remove(id);
      s.layout.openView('photos');
      return { cells: cells.length, first: Number(first), want, chosen, auto, back: back || null };
    })()`);
    check(cv.cells > 2 && cv.chosen === cv.want && cv.want !== cv.first && cv.auto && cv.back === null,
      'album cover: changed from the card’s ⋯ menu to a photo of the album; “First photo” goes back to the automatic one', JSON.stringify(cv));
    // an album made from a folder: its photos can be taken out of it one by one (the folder stays in it)
    const fx = await js(`(async () => {
      const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const per = new Map(); for (const x of lib.items) if (x.folder && x.kind === 1) per.set(x.folder, (per.get(x.folder) || 0) + 1);
      const folder = [...per].sort((a, b) => b[1] - a[1])[0][0];
      const id = await L.save({ type: 'album', name: 'Da pasta' });
      await L.link({ folders: [folder], add: [id] }); await wait(200);
      const inside = () => lib.allItems.filter((x) => L.of(x).ids.has(id));
      const before = inside().length;
      const out = inside().slice(0, 2);
      lib.openLabel(id, 'album'); s.layout.openView('photos'); await wait(400);
      lib.setSelection(out.map((x) => x.id)); await wait(100);
      document.querySelector('.selection-bar .selbar-unalbum').click(); await wait(500);
      const after = inside().length;
      const gone = out.every((x) => !L.of(x).ids.has(id));
      // put back in the album: in again
      await L.link({ ids: [out[0].id], add: [id] }); await wait(200);
      const back = L.of(out[0]).ids.has(id);
      lib.setFilter({ labelId: 0 });
      await L.remove(id); await wait(200);
      return { before, after, gone, back };
    })()`);
    check(fx.before > 2 && fx.after === fx.before - 2 && fx.gone && fx.back,
      'an album made from a folder: photos taken out one by one (the folder stays), and put back in', JSON.stringify(fx));
    // add to an album: all the albums, the personal or the professional ones
    const ap = await js(`(async () => {
      const lib = ${S}.library, L = ${S}.labels, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const it = lib.items.find((x) => x.kind === 1);
      const counts = { all: L.albumsIn('').length, personal: L.albumsIn('personal').length, professional: L.albumsIn('professional').length };
      const v = ${S}.viewer;
      v.open([it], 0); await wait(200);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
      for (let i = 0; i < 20 && !document.querySelector('.alb-dialog'); i++) await wait(50);
      const seg = [...document.querySelectorAll('.alb-dialog .alb-seg .ip-seg-btn')].map((b) => b.dataset.show);
      const rows = () => document.querySelectorAll('.alb-dialog .alb-pick input[type=radio]').length;
      const allRows = rows();
      document.querySelector('.alb-dialog .ip-seg-btn[data-show="professional"]').click(); await wait(50);
      const proRows = rows();
      document.querySelector('.alb-dialog .ip-seg-btn[data-show=""]').click(); await wait(50);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(50);
      const closed = !document.querySelector('.alb-dialog');
      v.close();
      return { counts, seg: seg.join('|'), allRows, proRows, closed };
    })()`);
    check(ap.seg === '|personal|professional' && ap.allRows === ap.counts.all + 1 && ap.proRows === ap.counts.professional + 1 && ap.closed,
      'add to an album: all the albums, the personal or the professional ones', JSON.stringify(ap));
    // add to an album, with many albums: a field finds one by name (accents ignored); none found: a new one with that name
    const af = await js(`(async () => {
      const lib = ${S}.library, L = ${S}.labels, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const made = [];
      for (const n of ['Busca 1', 'Busca 2', 'Busca 3', 'Busca 4', 'Busca 5', 'Busca 6', 'Busca 7', 'Formatura Ária']) made.push(await L.save({ type: 'album', name: n }));
      const it = lib.items.find((x) => x.kind === 1);
      const v = ${S}.viewer;
      v.open([it], 0); await wait(200);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
      for (let i = 0; i < 20 && !document.querySelector('.alb-dialog'); i++) await wait(50);
      await wait(120);
      const box = document.querySelector('.alb-dialog .alb-search');
      const focused = document.activeElement === box;
      const rows = () => [...document.querySelectorAll('.alb-dialog .alb-pick input[type=radio]')];
      box.value = 'aria'; box.dispatchEvent(new Event('input')); await wait(50);
      const found = rows().length, picked = rows().find((r) => r.checked)?.closest('.alb-pick')?.textContent || '';
      box.value = 'zzz nada'; box.dispatchEvent(new Event('input')); await wait(50);
      const none = rows().length, newName = document.querySelector('.alb-dialog .alb-pick-text .text-input')?.value;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(50);
      v.close();
      for (const id of made) await L.remove(id);
      return { box: !!box, focused, found, picked, none, newName };
    })()`);
    check(af.box && af.focused && af.found === 2 && /Formatura Ária/.test(af.picked) && af.none === 1 && af.newName === 'zzz nada',
      'add to an album: a field finds the album by name (accents ignored) and picks it; a name not found becomes a new album', JSON.stringify(af));
    // zoom in the viewer: the slider, + / −, the wheel at the mouse, Z and Ctrl+0
    const zm = await js(`(async () => {
      const v = ${S}.viewer, lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const list = lib.items.filter((x) => x.kind === 1 && x.ext === 'jpg');
      v.open(list, 0);
      for (let i = 0; i < 40 && !document.querySelector('.vw-stage img.vw-media.loaded'); i++) await wait(100);
      const img = document.querySelector('.vw-stage img.vw-media.loaded');
      const range = document.querySelector('.vw-zoom-range'), pct = () => document.querySelector('.vw-zoom-pct').textContent;
      const fitPct = pct(), fitActive = document.querySelector('.vw-zoom-pct').classList.contains('active');
      range.value = range.max; range.dispatchEvent(new Event('input')); await wait(50);
      const maxScale = v.scale, width = parseInt(img.style.width), zoomed = document.querySelector('.vw-stage').classList.contains('zoomed');
      const key = (k, ctrl) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, ctrlKey: !!ctrl, bubbles: true }));
      key('0', true); await wait(50);
      const fitAgain = v.scale === 0 && !document.querySelector('.vw-stage').classList.contains('zoomed') && pct() === fitPct;
      key('+'); await wait(50); const plus = v.scale;
      key('0', true); await wait(50);
      key('z'); await wait(50); const actual = v.scale;
      const r = img.getBoundingClientRect();
      img.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, clientX: r.left + 10, clientY: r.top + 10, bubbles: true, cancelable: true })); await wait(50);
      const wheel = v.scale;
      // dragging a zoomed picture moves it (and the picture cannot be dragged away as a file)
      const st = document.querySelector('.vw-stage'), sl0 = st.scrollLeft, sp0 = st.scrollTop;
      const r2 = img.getBoundingClientRect(), x0 = Math.max(r2.left, 200) + 50, y0 = Math.max(r2.top, 150) + 50;
      img.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: x0, clientY: y0, bubbles: true }));
      st.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: x0 - 80, clientY: y0 - 60, bubbles: true }));
      st.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: x0 - 80, clientY: y0 - 60, bubbles: true }));
      const panned = st.scrollLeft !== sl0 || st.scrollTop !== sp0, noNativeDrag = img.getAttribute('draggable') === 'false';
      // a double click: 100 % at the point; at 100 %, back to fitting the screen
      key('0', true); await wait(50);
      const rr = img.getBoundingClientRect();
      img.dispatchEvent(new MouseEvent('dblclick', { clientX: rr.left + rr.width / 2, clientY: rr.top + rr.height / 2, bubbles: true })); await wait(50);
      const dbl100 = v.scale;
      img.dispatchEvent(new MouseEvent('dblclick', { clientX: 400, clientY: 300, bubbles: true })); await wait(50);
      const dblFit = v.scale;
      // a click with the magnifier: 100 % (after a moment); a click again: back to fitting; a double click: once
      const tap = (x, y) => { img.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 2, button: 0, clientX: x, clientY: y, bubbles: true })); img.dispatchEvent(new PointerEvent('pointerup', { pointerId: 2, button: 0, clientX: x, clientY: y, bubbles: true })); };
      const rc = img.getBoundingClientRect(), cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2;
      tap(cx, cy); await wait(350);
      const click100 = v.scale;
      tap(cx, cy); await wait(350);
      const clickFit = v.scale;
      tap(cx, cy); await wait(60); tap(cx, cy); img.dispatchEvent(new MouseEvent('dblclick', { clientX: cx, clientY: cy, bubbles: true })); await wait(350);
      const dblOnce = v.scale;
      key('0', true); await wait(50);
      const notesRow = !document.querySelector('.vw-stage .vw-chip, .vw-notes, .vw-raw-note'); // the labels are in the bar, never over the photo
      const markBefore = lib.byId.get(list[0].id).mark || 0;
      v.close();
      return { fitPct, fitActive, maxScale, width, natural: img.naturalWidth, zoomed, fitAgain, plus, actual, wheel, panned, noNativeDrag, dbl100, dblFit, click100, clickFit, dblOnce, notesRow, markBefore };
    })()`);
    check(zm.fitActive && /%$/.test(zm.fitPct) && zm.maxScale > 3.99 && zm.zoomed && Math.abs(zm.width - zm.natural * zm.maxScale) <= 1 && zm.fitAgain
      && zm.plus > 0 && zm.actual === 1 && zm.wheel > 1 && zm.panned && zm.noNativeDrag && zm.dbl100 === 1 && zm.dblFit === 0 && zm.markBefore === 0,
      'viewer zoom: the slider up to 400 %, Ctrl+0 fits, + zooms in, Z actual size, the wheel zooms, dragging pans, a double click 100 % ↔ fit (Ctrl+0 does not mark)', JSON.stringify(zm));
    check(zm.click100 === 1 && zm.clickFit === 0 && zm.dblOnce === 1 && zm.notesRow, 'viewer: a click with the magnifier zooms to 100 % and back; a double click zooms once; the notes share one row', JSON.stringify(zm));
    await js(`${S}.labels.link({ ids: [${pics[1]}], remove: [${albumId}] }).then(() => true)`);
    check((await js(`(${S}.labels.albumItems().get(${albumId}) || []).length`)) === 1, 'a photo taken out of an album leaves only the album');

    // reorganize the collection (1.24.0): the proposal from the folders as they are (nothing moves), reviewed in
    // Tools › Organize; applied with the typed code it moves whole folders on the disk (documents too), the
    // albums go along; undo puts everything back
    {
      fs.writeFileSync(path.join(FOLDER, 'Viagens', 'Gramado 2023', 'roteiro.txt'), 'roteiro');
      const before = new Set(fs.readdirSync(FOLDER));
      const ro = await js(`(async () => {
        const lay = ${S}.layout, v = window.__lionphotos.views.organize, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        lay.openView('organize'); await wait(300);
        const btn = [...document.querySelectorAll('.reorg-intro .btn-primary')][0];
        if (!btn) return { intro: false };
        btn.click();
        for (let i = 0; i < 100 && !document.querySelector('.reorg-sections'); i++) await wait(100);
        const res = v.reorg;
        if (!res) return { intro: true, analyzed: false };
        const sections = [...document.querySelectorAll('.reorg-section > summary strong')].map((x) => x.textContent);
        const tree = [...document.querySelectorAll('.reorg-tree > ul > li .reorg-tree-name')].map((x) => x.textContent);
        const groups = res.groups.map((g) => ({ key: g.key, kind: g.kind, reason: g.reason, src: g.src, from: g.from, dest: g.dest, count: g.count }));
        // leave one out: its checkbox
        const off = res.groups.find((g) => g.kind === 'event' && g.src && /Natal/.test(g.src));
        if (off) { const st = v.reorgState.get(off.key); st.on = false; }
        window.__lpProgress = 0; window.__lpBar = false;
        const offP = ${S}.host.ops.onProgress(() => { window.__lpProgress++; if (document.querySelector('.cm-progress:not([hidden]) .cm-progress-bar')) window.__lpBar = true; });
        const apply = document.querySelector('.reorg-foot .btn-primary');
        apply.click();
        let box = null;
        for (let i = 0; i < 60 && !(box = document.querySelector('.cm-overlay .cm-code')); i++) await wait(100);
        if (!box) return { intro: true, analyzed: true, sections, tree, groups, code: false };
        const code = [...box.querySelectorAll('span')].map((x) => x.textContent).join('');
        const input = document.querySelector('.cm-overlay .cm-input');
        input.value = code; input.dispatchEvent(new Event('input'));
        document.querySelector('.cm-overlay .cm-actions .btn-primary').click();
        for (let i = 0; i < 100 && v.reorg; i++) await wait(100);
        await wait(800);
        const hist = await ${S}.host.ops.history();
        offP();
        return { intro: true, analyzed: true, sections, tree, groups, off: off?.src || null, closed: !v.reorg, opId: hist.find((o) => o.kind === 'reorganize')?.id || null, progress: window.__lpProgress, bar: window.__lpBar };
      })()`);
      const moved = (ro.groups || []).filter((g) => g.kind !== 'keep' && g.src && g.src !== ro.off);
      const at = (rel) => fs.existsSync(path.join(FOLDER, ...rel.split('/')));
      const gramado = (ro.groups || []).find((g) => /Gramado/.test(g.src || ''));
      check(ro.progress > 0 && ro.bar, 'reorganize: the dialog shows the progress while the folders move', JSON.stringify({ progress: ro.progress, bar: ro.bar }));
      check(ro.analyzed && ro.sections.length >= 2 && ro.tree.length >= 2 && moved.length >= 2, 'reorganize: the proposal (sections and the tree after) from the folders as they are', JSON.stringify({ sections: ro.sections, tree: ro.tree, groups: (ro.groups || []).map((g) => `${g.kind}:${g.src || g.from}→${g.dest}`) }));
      check(ro.opId && ro.closed && moved.every((g) => at(g.dest) && !at(g.src)) && (!ro.off || at(ro.off)) && gramado && at(gramado.dest + '/roteiro.txt'),
        'reorganize applied with the typed code: whole folders on the disk in their new places (documents too); the one left out stays', JSON.stringify({ moved: moved.map((g) => `${g.src}→${g.dest}:${at(g.dest)}`), off: ro.off }));
      const count = await js(`${S}.library.items.length`);
      const un = ro.opId ? await op('undo', { opId: ro.opId }) : null;
      const after = new Set(fs.readdirSync(FOLDER));
      check(un?.res?.ok && moved.every((g) => at(g.src)) && [...after].every((n) => before.has(n) || n.startsWith('.')) && fs.existsSync(path.join(FOLDER, 'Viagens', 'Gramado 2023', 'roteiro.txt'))
        && (await js(`${S}.library.items.length`)) === count, 'reorganize undone: every folder back, no folder left behind, the same items', JSON.stringify({ res: un?.res, extra: [...after].filter((n) => !before.has(n)) }));
      fs.rmSync(path.join(FOLDER, 'Viagens', 'Gramado 2023', 'roteiro.txt'), { force: true });
      await js(`${S}.library.scan().then(() => { ${S}.layout.openView('photos'); return true; })`);
    }

    // a long run can be stopped: what was moved stays (and can be undone); the folders left empty go
    {
      const ids = await js(`${S}.library.items.filter((x) => x.kind === 1).map((x) => x.id)`);
      const view = await js(`${S}.host.ops.prepare('organize', ${JSON.stringify({ ids, pattern: 'year' })})`);
      const res = await js(`(() => { const p = ${S}.host.ops.commit(${JSON.stringify(view.id)}, ${JSON.stringify(view.code)}); setTimeout(() => ${S}.host.ops.cancelRun(), 0); return p; })()`);
      check(res.ok && res.cancelled && res.moved < view.count && /pastas com nome|named folders/.test(view.note || ''), 'organize by year on everything: warned that events get mixed; stopped, it moved only part of the files', JSON.stringify({ moved: res.moved, total: view.count, note: view.note }));
      const un = res.opId ? await op('undo', { opId: res.opId }) : null;
      check(un?.res?.ok && un.res.restored === res.moved, 'what was moved before stopping is undone', JSON.stringify(un?.res));
      await js(`${S}.library.scan().then(() => true)`);
    }

    // Delete outside the Limbo: to the Limbo with a plain confirmation (no typed code); in the Limbo: the typed code
    const lb = await js(`(async () => {
      const lib = ${S}.library, lay = ${S}.layout, v = window.__lionphotos.views, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lay.openView('photos'); lib.setFilter({ query: '', labelId: 0, sphere: '' }); await wait(300);
      const it = v.photos.list.find((x) => x.kind === 1 && !x.mark);
      lib.setSelection([it.id]); v.photos.scroller.focus();
      v.photos.scroller.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true })); await wait(300);
      const plain = !!document.querySelector('.cm-overlay') && !document.querySelector('.cm-overlay .cm-code');
      [...document.querySelectorAll('.cm-overlay .btn')].find((b) => !b.classList.contains('btn-secondary'))?.click(); await wait(400);
      const inLimbo = (lib.byId.get(it.id).mark || 0) === 3;
      lay.openView('limbo'); await wait(300);
      lib.setSelection([it.id]); v.limbo.scroller.focus();
      v.limbo.scroller.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true })); await wait(400);
      const code = !!document.querySelector('.cm-overlay .cm-code');
      document.querySelector('.cm-overlay .btn-secondary')?.click(); await wait(300);
      await lib.setMark([it.id], 0); lib.clearSelection(); lay.openView('photos');
      return { plain, inLimbo, code, stillThere: lib.byId.has(it.id) };
    })()`);
    check(lb.plain && lb.inLimbo && lb.code && lb.stillThere, 'Delete: to the Limbo with a plain confirmation; from the Limbo to the Recycle Bin with the typed code', JSON.stringify(lb));

    // HEIC/HIF: the viewer opens them at full size (decoded by the thumbnail engine); an HDR (PQ) one becomes an
    // ordinary picture — its thumbnail and its full size are not grey
    {
      const hd = path.join(FOLDER, 'HEIF');
      fs.mkdirSync(hd, { recursive: true });
      for (const n of ['sdr.heic', 'pq.heic']) fs.copyFileSync(path.join(__dirname, 'fixtures', n), path.join(hd, n));
      // a phone's HEIC copied with a .JPG name: its thumbnail is made from what it is, not what it is called
      fs.copyFileSync(path.join(__dirname, 'fixtures', 'sdr.heic'), path.join(hd, 'IMG_HEIC.JPG'));
      await js(`${S}.library.scan().then(() => true)`);
      await idle();
      const hf = await js(`(async () => {
        const v = ${S}.viewer, lib = ${S}.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        for (let i = 0; i < 100 && lib.items.filter((x) => x.ext === 'heic' && x.thumb === 1).length < 2; i++) await wait(200);
        const list = lib.items.filter((x) => x.ext === 'heic').sort((a, b) => a.name.localeCompare(b.name));
        const out = {};
        for (const [i, it] of list.entries()) {
          v.open(list, i);
          let img = null;
          for (let k = 0; k < 150 && !(img = document.querySelector('.vw-stage img.vw-media.loaded')); k++) await wait(100);
          const c = document.createElement('canvas'); c.width = 8; c.height = 8;
          const ctx = c.getContext('2d');
          if (img) ctx.drawImage(img, 0, 0, 8, 8);
          const px = img ? ctx.getImageData(0, 0, 8, 8).data : [];
          let top = 0, bottom = 0;
          for (let x = 0; x < 8; x++) { top += px[x * 4] || 0; bottom += px[(56 + x) * 4] || 0; }
          const t = new Image(); t.crossOrigin = 'anonymous'; t.src = ${S}.thumbs.thumbUrl(it); await t.decode().catch(() => {});
          const tc = document.createElement('canvas'); tc.width = 8; tc.height = 8; tc.getContext('2d').drawImage(t, 0, 0, 8, 8);
          const tp = tc.getContext('2d').getImageData(0, 0, 8, 8).data;
          out[it.name] = { full: img ? img.naturalWidth + 'x' + img.naturalHeight : null, src: img?.src.split('/')[2], top: Math.round(top / 8), bottom: Math.round(bottom / 8), thumbBottom: tp[(56 + 4) * 4], unsupported: !!document.querySelector('.vw-note') };
          v.close();
        }
        return out;
      })()`);
      const sdr = hf['sdr.heic'] || {}, pq = hf['pq.heic'] || {};
      const renamed = await js(`(async () => { const lib = ${S}.library; for (let i = 0; i < 100; i++) { const it = lib.items.find((x) => x.name === 'IMG_HEIC.JPG'); if (it?.thumb) return it.thumb; await new Promise((r) => setTimeout(r, 200)); } return lib.items.find((x) => x.name === 'IMG_HEIC.JPG')?.thumb ?? 'missing'; })()`);
      check(renamed === 1, 'a HEIC named .JPG gets its thumbnail (decoded by what it is, not by its name)', String(renamed));
      await new Promise((r) => setTimeout(r, 500));
      const heifDisk = (() => { try { return fs.readdirSync(path.join(require('electron').app.getPath('userData'), 'cache', 'heif')).length; } catch { return 0; } })();
      // the PQ ramp goes from 0.2 to 0.75 of the code: shown as is its bottom (the diffuse white and above) would be
      // about 190 grey; made ordinary it is near white, and its top (dark tones) stays dark
      check(sdr.full === '1200x800' && sdr.src === 'heif' && !sdr.unsupported && pq.full === '1200x800' && pq.bottom > 225 && pq.top < 60 && pq.thumbBottom > 225 && heifDisk >= 2,
        'HEIC/HIF in the viewer at full size, kept on disk for the next time; an HDR (PQ) photo made ordinary — full size and thumbnail', JSON.stringify({ ...hf, heifDisk }));
    }

    // 1.82.5: a field filled in the panel (the city…) draws it again — it stays where it was scrolled to
    const keepTop = await js(`(async () => { try { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const pv = window.__lionphotos.views.photos;
      lib.setFilter({ day: '', year: 0, folder: '', recursive: true, labelId: 0, query: '' }); s.layout.openView('photos'); await wait(300);
      if (!pv.infoOpen) document.querySelector('.view-photos .info-toggle')?.click();
      try { localStorage.setItem('lionphotos.panel.tab', 'all'); } catch {} // every section: tall enough to scroll
      const imgs = lib.view('main').filter((x) => x.kind === 1).slice(0, 3);
      const panel = document.querySelector('.view-photos .info-panel .ip-main');
      const one = async (ids) => { lib.setSelection(ids); await wait(700); panel.scrollTop = panel.scrollHeight; await wait(100); const at = panel.scrollTop; pv.rerenderInfo(); await wait(700); return [at, panel.scrollTop]; };
      const single = await one([imgs[0].id]);
      const many = await one(imgs.map((x) => x.id));
      lib.setSelection([imgs[1].id]); await wait(700);
      const other = panel.scrollTop;
      lib.clearSelection(); try { localStorage.setItem('lionphotos.panel.tab', 'all'); } catch {}
      return { single, many, other }; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(keepTop.single?.[0] > 0 && keepTop.single[0] === keepTop.single[1] && keepTop.many?.[0] > 0 && keepTop.many[0] === keepTop.many[1] && keepTop.other === 0,
      'the panel drawn again for the same photo or selection (a field filled) stays where it was scrolled to; another photo starts at the top', JSON.stringify(keepTop));

    // 1.82.4: no face or pet recognition on this computer — the stacks go on by likeness, and Photos says so quietly
    const whoOff = await js(`(async () => { try { const s = ${S}, lib = s.library, sim = s.similar, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lib.setFilter({ day: '', year: 0, folder: '', recursive: true, labelId: 0, query: '' }); lib.clearSelection(); s.layout.openView('photos');
      const mode = sim.mode; sim.setMode('stacks'); await wait(600);
      const before = { off: sim.whoOff.join(), note: !!document.querySelector('.view-photos .stack-note') };
      // held for the whole check: news of the recognition (it may be looking at photos right now) would put the
      // real state back in the middle of it
      const real = { faces: s.faces.state, pets: s.pets.state };
      for (const k of ['faces', 'pets']) Object.defineProperty(s[k], 'state', { configurable: true, enumerable: true,
        get: () => ({ ...real[k], support: { supported: false, reason: 'gpu', detail: 'WebGL: off' } }), set: (v) => { real[k] = v; } });
      sim.regroupNow(); await wait(900);
      const note = document.querySelector('.view-photos .stack-note');
      const res = { before, off: sim.whoOff.join(), note: note?.textContent || '', title: note?.title || '', stacks: !!document.querySelector('.view-photos .tile-stack'), who: sim.whoCounts() };
      for (const k of ['faces', 'pets']) Object.defineProperty(s[k], 'state', { configurable: true, enumerable: true, writable: true, value: real[k] });
      sim.regroupNow(); await wait(600);
      res.back = !document.querySelector('.view-photos .stack-note');
      sim.setMode(mode); await wait(300);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(whoOff.before?.off === '' && !whoOff.before.note && whoOff.off === 'face,pet' && /could not be used on this computer/.test(whoOff.note) && /still stacked/.test(whoOff.note) && /WebGL/.test(whoOff.title)
      && whoOff.stacks && whoOff.who?.known === 0 && whoOff.back,
      'no face or pet recognition on this computer: they are not used for the stacks, photos still stack by likeness, and a quiet line says so (the reason on hover)', JSON.stringify(whoOff));

    // 1.82.0: a calmer Photos screen, one menu for a selection, and Organize by one road for the whole collection
    const calm = await js(`(async () => { try { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
      lib.setFilter({ day: '', year: 0, folder: '', recursive: true, labelId: 0 }); lib.clearSelection(); s.layout.openView('photos'); await wait(400);
      const tb = document.querySelector('.view-photos .photos-toolbar');
      const res = { switches: [...document.querySelectorAll('.titlebar-tools .tb-switch')].map((x) => x.textContent.trim()), similar: !!document.querySelector('.titlebar-tools .similar-btn'), sort: !!tb.querySelector('.sort-btn'), zoom: !!tb.querySelector('input.zoom') };
      const imgs = lib.view('main').filter((x) => x.kind === 1 && !x.mark).slice(0, 2);
      lib.setSelection(imgs.map((x) => x.id)); await wait(300);
      const bar = document.querySelector('.view-photos .selection-bar');
      res.bar = [...bar.querySelectorAll('button')].map((b) => b.className.match(/selbar-[a-z]+|more-btn|limbo-send/)?.[0]).filter(Boolean).join(' ');
      res.limboLast = bar.lastElementChild?.classList.contains('limbo-send');
      const top = () => [...document.querySelector('.ctx-menu').querySelectorAll(':scope > .ctx-item')].map((b) => b.querySelector('.ctx-label')?.firstChild?.textContent).filter(Boolean);
      bar.querySelector('.more-btn').click(); await wait(300);
      res.more = top();
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(150);
      const tile = document.querySelector('.view-photos .tile[data-id="' + imgs[0].id + '"]');
      tile.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 300 })); await wait(300);
      res.ctx = top().slice(1);
      const rename = await window.__ctxFind('Rename…', true);
      res.renameWhy = rename?.disabled && rename.querySelector('.ctx-why')?.textContent;
      res.byDate = !!(await window.__ctxFind('Move to folders by date…', true));
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(150);
      res.corner = [...tile.querySelectorAll('.tile-actions button')].length;
      // Organize with nothing selected: the folder tools wait for a selection
      lib.clearSelection(); s.layout.openView('organize'); await wait(500);
      const run = [...document.querySelectorAll('.view-organize .organize-grid .btn-primary')][0];
      res.locked = run.disabled && /Select photos first/.test(run.textContent) && !!document.querySelector('.view-organize .org-pick-first') && !!document.querySelector('.view-organize .reorg-hero .reorg-badge');
      // everything selected, by month: a choice first; "Reorganize" opens its proposal, nothing moves
      s.layout.openView('photos'); await wait(200);
      lib.setSelection(lib.view('main').map((x) => x.id)); await wait(200);
      s.layout.openView('organize'); await wait(500);
      document.querySelector('.view-organize .org-patterns .seg')?.click(); await wait(300);
      const before = (await s.host.ops.history()).length;
      [...document.querySelectorAll('.view-organize .organize-grid .btn-primary')][0].click();
      let dlg = null; for (let i = 0; i < 60 && !(dlg = document.querySelector('.mix-dialog')); i++) await wait(100);
      res.mix = dlg ? { title: dlg.querySelector('h2')?.textContent, rows: dlg.querySelectorAll('.mix-row').length, code: !!document.querySelector('.cm-code, .code-input, input.cm-code-input') } : null;
      dlg?.querySelector('.mix-opt.is-rec').click();
      for (let i = 0; i < 80 && !document.querySelector('.view-organize .reorg-tree, .view-organize .reorg-groups, .view-organize .reorg-group'); i++) await wait(100);
      res.reorg = !!document.querySelector('.view-organize .reorg-tree, .view-organize .reorg-groups, .view-organize .reorg-group');
      res.nothingRan = (await s.host.ops.history()).length === before;
      document.querySelector('.view-organize .reorg-close, .view-organize .reorg-head .btn-secondary')?.click(); await wait(200);
      lib.clearSelection(); s.layout.openView('photos'); await wait(200);
      return res; } catch (e) { return { error: String(e?.stack || e) }; } })()`);
    check(calm.switches?.length === 1 && /Stack photos/.test(calm.switches[0]) && calm.similar && !calm.sort && !calm.zoom,
      'Photos bar: "Stack photos" and "Similar photos" as they were; sort, size and grid/list under "View"; "Only photos in no album" in Filters', JSON.stringify(calm));
    check(calm.bar === 'selbar-clear selbar-count selbar-compare more-btn' && !calm.limboLast && calm.corner === 0,
      'the selection band: Compare and More (Mark, Album, Export and the Limbo are in "More"); no Limbo nor "show in folder" in a tile\'s corner', JSON.stringify(calm));
    check(calm.more?.join('|') === calm.ctx?.join('|') && (calm.more || []).filter((x) => x !== 'Open with').join('|') === 'Open|Mark|Add to album|Category|Labels…|Compare side by side|Similar photos|File|Export photos…|Send to the Limbo',
      'one menu: "More" and the right click list the same actions in the same order', JSON.stringify({ more: calm.more, ctx: calm.ctx }));
    check(calm.renameWhy === 'Rename works on one file at a time' && calm.byDate, 'File ▸ holds what changes the disk; a disabled item says why (Rename with 2 photos)', JSON.stringify(calm));
    check(calm.locked, 'Organize: with nothing selected, Folders by date and Move wait for a selection; Reorganize is marked as the road for the whole collection', JSON.stringify(calm));
    check(calm.mix?.rows > 0 && /event folder/.test(calm.mix.title || '') && !calm.mix.code && calm.reorg && calm.nothingRan,
      'Organize by month mixing events: a choice before the typed code; "Reorganize the collection" opens its proposal and nothing moves', JSON.stringify(calm));

    // the .xmp sidecars kept in step (1.81.0): turned on with the typed code; a change here reaches the sidecar on its
    // own, one made in another program comes back; changed on both sides, the person chooses
    {
      const M = globalThis.__lionphotosMain;
      const xd = path.join(FOLDER, 'XMP');
      fs.mkdirSync(xd, { recursive: true });
      fs.copyFileSync(md.jpg.path, path.join(xd, 'xmp-one.jpg'));
      const sideX = path.join(xd, 'xmp-one.xmp');
      await js(`${S}.library.scan().then(() => true)`);
      const xid = await id('xmp-one.jpg');
      const refused = await js(`${S}.host.ops.prepare('xmpSyncOn', {}).then((v) => ${S}.host.ops.commit(v.id, 'ZZZ')).then((r) => (r?.ok ? 'accepted' : 'refused'), () => 'refused')`);
      const on = await op('xmpSyncOn', {});
      const st0 = await js(`${S}.xmp.status`);
      await js(`${S}.library.describe([${xid}], { caption: 'XMP e2e' }).then(() => true)`);
      let sideText = '';
      for (let i = 0; i < 40 && !(sideText = fs.existsSync(sideX) ? fs.readFileSync(sideX, 'utf8') : '').includes('XMP e2e'); i++) await wait(200);
      check(refused === 'refused' && on.res?.xmp && on.view?.code && st0.enabled && sideText.includes('XMP e2e'),
        'xmp: turned on only with the typed code; a description written here reaches the .xmp next to the photo on its own', JSON.stringify({ refused, res: on.res, st0, side: sideText.slice(0, 80) }));
      await wait(30);
      fs.writeFileSync(sideX, sideText.replace('XMP e2e', 'XMP from Lightroom'));
      await js(`${S}.xmp.check().then(() => true)`);
      let cap = '';
      for (let i = 0; i < 25 && (cap = await js(`${S}.library.byId.get(${xid})?.cap || ''`)) !== 'XMP from Lightroom'; i++) await wait(200);
      check(cap === 'XMP from Lightroom', 'xmp: a description changed in the .xmp by another program comes back to the catalog and to what is shown', cap);
      // changed on both sides: a conflict, chosen in the dialog
      M.library.db.setDescriptions([xid], { caption: 'catalog side', alt: null, author: null });
      M.library.db.db.exec('DELETE FROM xmp_dirty');
      await wait(30);
      fs.writeFileSync(sideX, fs.readFileSync(sideX, 'utf8').replace('XMP from Lightroom', 'file side'));
      await js(`${S}.xmp.check().then(() => true)`);
      const cf = await js(`(async () => {
        const x = ${S}.xmp, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        ${S}.layout.openView('sync'); await wait(300);
        const card = !!document.querySelector('.xmp-card .tb-switch.on');
        const btn = document.querySelector('.xmp-card .xmp-resolve');
        const conflicts = x.status.conflicts;
        btn?.click();
        let dlg = null;
        for (let i = 0; i < 30 && !(dlg = document.querySelector('.xmp-dialog')); i++) await wait(100);
        const rows = dlg ? dlg.querySelectorAll('.xmp-row:not(.carry-head)').length : 0;
        const both = dlg ? [...dlg.querySelectorAll('.xmp-choice')].map((c) => c.textContent).join('|') : '';
        dlg?.querySelector('input[value=file]')?.click();
        dlg?.querySelector('.cm-actions .btn-primary')?.click();
        for (let i = 0; i < 30 && document.querySelector('.xmp-dialog'); i++) await wait(100);
        await wait(300);
        ${S}.layout.openView('photos');
        return { card, conflicts, rows, both, after: x.status.conflicts, cap: ${S}.library.byId.get(${xid})?.cap };
      })()`);
      const sideAfter = fs.readFileSync(sideX, 'utf8');
      check(cf.card && cf.conflicts === 1 && cf.rows === 1 && cf.both === 'catalog side|file side' && cf.after === 0 && cf.cap === 'file side' && sideAfter.includes('file side'),
        'xmp: changed on both sides, nothing is overwritten until the person chooses (Sync with the master page, conflicts dialog); the choice goes to both', JSON.stringify(cf));
      await js(`${S}.xmp.off().then(() => true)`);
      await js(`${S}.library.describe([${xid}], { caption: 'after off' }).then(() => true)`);
      await wait(2600);
      check(!(await js(`${S}.xmp.status.enabled`)) && fs.readFileSync(sideX, 'utf8').includes('file side'), 'xmp: turned off, nothing more is written to the sidecars');
    }

    // ---- Sync and Backup (1.129.0): a file LionPhotos sent to the Recycle Bin in the source and that the
    // destination still has (the same content, under another name) — told in the analysis, then asked: to the
    // destination's Limbo too (marked in its catalog, nothing deleted); the other copy stays as it is
    {
      const MST = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-e2e-del-'));
      await js(`(async () => { const s = ${S}; s.layout.openView('photos'); s.library.setFilter({ folder: '', recursive: true, year: 0, day: '', labelId: 0, mark: '', query: '', category: '', kind: 'all', noAlbum: false, conflict: false }); await new Promise((r) => setTimeout(r, 300)); return true; })()`);
      const pick = await js(`(() => { const all = ${S}.library.allItems || ${S}.library.items; const n = new Map(); for (const x of all) n.set(x.size, (n.get(x.size) || 0) + 1); return ${S}.library.items.filter((x) => x.kind === 1 && /^jpe?g$/i.test(x.ext) && !(x.mark || 0) && n.get(x.size) === 1).slice(-2).map((x) => ({ id: x.id, path: x.path, name: x.name })); })()`);
      fs.mkdirSync(path.join(MST, 'Kept'), { recursive: true });
      pick.forEach((x, i) => fs.copyFileSync(x.path, path.join(MST, 'Kept', `copy${i}-${x.name}`)));
      fs.writeFileSync(path.join(MST, 'own.txt'), 'the destination’s own');
      const tr = await op('trash', { ids: [pick[0].id] });
      if (tr.res.removed === 1) {
        const del = await js(`(async () => {
          const s = ${S}, w = (ms) => new Promise((r) => setTimeout(r, ms));
          s.sync.set({ master: ${JSON.stringify(MST)}, source: s.library.root, exact: false });
          s.layout.openView('sync'); await w(200); s.sync.analyze();
          for (let k = 0; k < 300 && !s.sync.result; k++) await w(100);
          await w(300);
          const d = s.sync.result?.deleted;
          const r = { count: d?.count, rel: d?.files?.[0]?.rel, sure: d?.files?.[0]?.sure, note: !!document.querySelector('.view-sync .sy-deleted') };
          const asked = s.sync.askDeleted(d, { master: ${JSON.stringify(MST)} }); await w(300);
          r.dialog = document.querySelector('.choice-dialog h2')?.textContent;
          [...document.querySelectorAll('.choice-dialog .cm-actions .btn')].find((b) => /Limbo/.test(b.textContent)).click();
          r.ok = await asked;
          s.sync.set({ master: '', source: s.library.root });
          return r; })()`);
        let cat = { items: {} };
        try { cat = JSON.parse(fs.readFileSync(path.join(MST, '.lionphotos', 'catalog.json'), 'utf8')); } catch { /* not written */ }
        const r0 = `Kept/copy0-${pick[0].name}`, r1 = `Kept/copy1-${pick[1].name}`;
        check(del.count === 1 && del.rel === r0 && del.sure && del.note && del.ok && /still in the destination/.test(del.dialog || '') && cat.items[r0]?.mark === 3 && !cat.items[r1]?.mark,
          'Sync and Backup: a file deleted in the source by LionPhotos and still in the destination is told, then asked — and goes to the destination’s Limbo', JSON.stringify({ ...del, mark: cat.items[r0] }));
      } else check(true, 'Sync and Backup: deleted in the source (no Recycle Bin here)');
      fs.rmSync(MST, { recursive: true, force: true });
    }

    // ---- Sync with the master (1.112.0): another folder's photos copied into the master, in the same subfolders;
    // what was made of them (an album, marks, descriptions, adjustments) merged into the master's catalog; a photo
    // edited differently on both sides keeps both editions — a warning triangle, the most recent in use, the
    // differences side by side
    {
      const SRC = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-e2e-sync-'));
      const root = await js(`${S}.library.root`);
      await js(`(async () => { const s = ${S}; s.layout.openView('photos'); s.library.setFilter({ folder: '', recursive: true, year: 0, day: '', labelId: 0, mark: '', query: '', category: '', kind: 'all', noAlbum: false, conflict: false }); s.similar.setMode('all'); await new Promise((r) => setTimeout(r, 400)); return true; })()`);
      const [A, B] = await js(`(() => { const s = ${S}, lib = s.library; return lib.items.filter((x) => x.kind === 1 && /^jpe?g$/i.test(x.ext) && x.thumb === 1 && !(x.mark || 0) && !x.cap && !x.alt && !x.by && !x.aj && !x.ed && !x.ev && !s.labels.of(x).ids.size && !s.similar.pairOf(x.id)).slice(0, 2).map((x) => ({ id: x.id, path: x.path, name: x.name })); })()`);
      for (const x of [A, B]) x.rel = path.relative(root, x.path).split(path.sep).join('/');
      // the master's own edition of A, made now
      await js(`${S}.library.describe([${A.id}], { caption: 'from the master', adjust: { exposure: 10 } }).then(() => true)`);
      fs.mkdirSync(path.join(SRC, 'Copia'), { recursive: true });
      fs.mkdirSync(path.join(SRC, 'Novas', 'sub'), { recursive: true });
      fs.copyFileSync(A.path, path.join(SRC, 'Copia', 'a.jpg'));
      fs.copyFileSync(B.path, path.join(SRC, 'Copia', 'b.jpg'));
      fs.writeFileSync(path.join(SRC, 'Novas', 'sub', 'extra.jpg'), Buffer.concat([fs.readFileSync(A.path), Buffer.from('LIONPHOTOS-E2E-SYNC')]));
      const now = Date.now();
      fs.mkdirSync(path.join(SRC, '.lionphotos'));
      fs.writeFileSync(path.join(SRC, '.lionphotos', 'catalog.json'), JSON.stringify({
        format: 1, updatedAt: now, rev: 1,
        labels: [{ uid: 'e2esyncalbum0001', type: 'album', name: 'E2E sync album', parent: null, notes: null, created: now, info: null, cover: null }],
        links: [['e2esyncalbum0001', 'file', 'Copia/b.jpg'], ['e2esyncalbum0001', 'file', 'Novas/sub/extra.jpg']],
        items: {
          'Copia/a.jpg': { caption: 'from the laptop', adjust: { exposure: 40 }, at: now + 3600000 },
          'Copia/b.jpg': { mark: 2, at: now },
          'Novas/sub/extra.jpg': { mark: 1, caption: 'new one', at: now },
        },
      }));
      const an = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.sync.set({ master: s.library.root, source: ${JSON.stringify(SRC)}, exact: false });
        // the other folder has no content index yet: its card says so, and the analysis makes its place
        s.layout.openView('sync'); await s.sync.loadIndexState(); await wait(300);
        const missingBefore = [...document.querySelectorAll('.view-sync .bk-slot .sy-index-missing')].map((x) => x.closest('.bk-slot').classList.contains('sy-source') ? 'source' : 'master').join();
        await s.sync.analyze();
        await wait(300);
        const missingAfter = document.querySelectorAll('.view-sync .bk-slot .sy-index-missing').length;
        const r = s.sync.result;
        if (!r) return { err: s.sync.error };
        s.layout.openView('sync'); await wait(500);
        const v = document.querySelector('.view-sync');
        return { copy: r.copy.count, files: r.copy.files.map((f) => f.rel), freshFolders: r.copy.freshFolders, sub: v.querySelector('.sy-copy .bk-tile-sub')?.textContent, already: r.already.count, elsewhere: r.already.elsewhere,
          conflicts: r.catalog.conflicts, fields: r.catalog.conflictList[0]?.fields.join(), newer: r.catalog.conflictList[0]?.newer, brought: r.catalog.adopted + r.catalog.merged, labelsNew: r.catalog.labelsNew,
          masterOpen: r.masterOpen, pending: s.sync.pending, session: r.session,
          tab: (() => { const b = document.querySelector('.activitybar .activity-sync'); return !!b && b.classList.contains('active') && b.previousElementSibling?.dataset.view === 'limbo' && /Sync & Backup/.test(b.textContent) && ![...document.querySelectorAll('.tool-tab')].some((x) => /Sync/.test(x.textContent)); })(),
          roles: [...v.querySelectorAll('.bk-slot .sy-role')].map((x) => x.textContent + ':' + parseFloat(getComputedStyle(x).fontSize)).join(),
          tiles: v.querySelectorAll('.sy-tile').length, counts: [...v.querySelectorAll('.sy-tile .bk-tile-count')].map((x) => x.textContent).join(), go: v.querySelector('.sy-sim')?.disabled === false && !v.querySelector('.sy-go'),
          missingBefore, missingAfter,
          route: [...v.querySelectorAll('.sy-list .sy-route .bk-group-name')].map((x) => x.textContent).join(' → '), routeNew: !!v.querySelector('.sy-list .sy-route .sy-tag-new'),
          order: [...v.querySelectorAll('.bk-slots .bk-slot')].map((x) => x.classList.contains('sy-source') ? 'source' : 'master').join('>'),
          slotName: v.querySelector('.bk-slot.sy-source .bk-slot-name')?.textContent,
          folders: [...v.querySelectorAll('.bk-slot .sy-folder')].map((x) => [x.querySelector('.sy-folder-name')?.textContent, !!x.querySelector('.sy-folder-icon svg'), x.querySelector('.sy-folder-kind')?.textContent].join('|')).join(';'),
          rows: v.querySelectorAll('.sy-list .bk-row').length }; })()`);
      check(an.copy === 1 && an.files?.join() === 'Novas/sub/extra.jpg' && an.freshFolders === 1 && an.sub === 'into 1 folder · 1 of them new' && an.already === 2 && an.elsewhere === 2 && an.conflicts === 1 && an.fields === 'caption,adjust' && an.newer === 'source'
        && an.brought === 2 && an.labelsNew === 1 && an.masterOpen && an.pending && an.tab && an.roles === 'Source folder:22,Destination folder:22' && an.tiles === 4 && an.counts === '1,2,2,1' && an.go && an.rows === 1 && an.order === 'source>master' && an.slotName === 'Selected folder' && an.folders === `${path.basename(SRC)}|true|This computer;${path.basename(root)}|true|This computer` && an.missingBefore.split(',').includes('source') && an.missingAfter === 0 && an.route === `${path.basename(SRC)} › Novas › sub → ${path.basename(root)} › Novas › sub` && an.routeNew,
        'Sync with the master, analysed (only reads): the photo the master lacks (to its own subfolders), the ones it has elsewhere, the edits and the album to bring, and the photo edited differently on both sides', JSON.stringify(an));
      // first a simulation (1.115.0): the report of what the sync will do, kept in the history, with nothing copied or
      // written; the photos the master keeps in other folders are recognised by their content; then "Sync for real"
      const simu = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.layout.openView('sync'); await wait(200);
        document.querySelector('.view-sync .sy-sim')?.click();
        for (let i = 0; i < 80 && !(s.sync.report && s.sync.report.simulated); i++) await wait(100);
        await wait(300);
        const card = document.querySelector('.view-sync .sy-report'), r = s.sync.report;
        const text = (rel) => [...(card?.querySelector('.sy-rep-row[data-rel="' + rel + '"]')?.querySelectorAll('.sy-rep-changes li') || [])].map((x) => x.textContent).join(' | ');
        return { sim: !!r?.simulated, title: card?.querySelector('.pc-title')?.textContent, note: !!card?.querySelector('.sy-sim-note'), go: !!card?.querySelector('.sy-sim-go') && !!document.querySelector('.view-sync .sy-run .sy-go'),
          totals: r?.totals, fresh: text('Novas/sub/extra.jpg'), a: text(${JSON.stringify(A.rel)}), b: text(${JSON.stringify(B.rel)}),
          freshThumb: !!card?.querySelector('.sy-rep-row[data-rel="Novas/sub/extra.jpg"] .sy-rep-thumb'), tag: card?.querySelector('.sy-rep-row .bk-tags')?.textContent,
          history: s.sync.history.length, histSim: await (async () => { document.querySelector('.view-sync .sy-history-btn')?.click(); await wait(250); const x = !!document.querySelector('.view-sync .sy-history-sim'); document.querySelector('.view-sync .sy-history-back')?.click(); await wait(150); return x; })(), pending: s.sync.pending, canRun: s.sync.canRunAfterSimulation }; })()`);
      check(simu.sim && simu.title === 'Simulation of the sync' && simu.note && simu.go && simu.totals?.copied === 1 && simu.totals.synced === 2 && simu.totals.conflicts === 1 && simu.totals.simulated === 1
        && /Will be copied to “Novas\/sub”/.test(simu.fresh) && /Mark: Great/.test(simu.fresh) && simu.tag === 'Goes to the master'
        && /In the other folder at “Copia\/a\.jpg”/.test(simu.a) && /Editing conflict in .*both editions will be kept/.test(simu.a) && /In the other folder at “Copia\/b\.jpg”/.test(simu.b) && /Mark: OK/.test(simu.b)
        && simu.history === 1 && simu.histSim && simu.pending && simu.canRun && !fs.existsSync(path.join(root, 'Novas', 'sub', 'extra.jpg')),
        'Sync with the master, simulated first: the report of what it will do (copies, edits, conflicts, photos the master keeps in other folders found by content), nothing copied, then "Sync for real"', JSON.stringify(simu));
      const run = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const v = await s.host.ops.prepare('syncMaster', { session: ${JSON.stringify(an.session)} });
        const bad = await s.host.ops.commit(v.id, 'ZZZ');
        s.sync.syncing = { session: ${JSON.stringify(an.session)}, done: 0, failed: 0, total: v.count, bytesDone: 0, bytesTotal: v.bytes, masterOpen: true };
        const r = await s.host.ops.commit(v.id, v.code);
        for (let i = 0; i < 300 && !s.sync.last; i++) await wait(100);
        for (let i = 0; i < 100 && s.library.byId.get(${A.id})?.ev !== 1; i++) await wait(100);
        await wait(800);
        return { title: v.title, count: v.count, wrong: bad.ok === false, ok: r.ok, last: s.sync.last }; })()`);
      const copied = path.join(root, 'Novas', 'sub', 'extra.jpg');
      check(run.wrong && run.ok && run.count === 1 && /Sync with the master/.test(run.title) && fs.existsSync(copied) && fs.readFileSync(copied).equals(fs.readFileSync(path.join(SRC, 'Novas', 'sub', 'extra.jpg')))
        && fs.existsSync(path.join(SRC, 'Novas', 'sub', 'extra.jpg')) && run.last?.copied === 1 && run.last.failed === 0 && run.last.conflicts === 1 && run.last.adopted + run.last.merged === 2 && run.last.labelsNew === 1,
        'Sync with the master, run with the typed code: the missing photo is copied into the same subfolders (checked, the original left where it is), then the catalogs are merged', JSON.stringify(run));
      // the report of the sync (1.113.0): on the page when it ends and kept in the history — a chart of the photos new in
      // the master and of the ones it already had that got something, then each photo with a small thumbnail and all
      // it got; a click shows it large, with the way to its editing
      const rep = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.layout.openView('sync');
        for (let i = 0; i < 80 && !document.querySelector('.view-sync .sy-report'); i++) await wait(100);
        // the merged catalog read back by the open collection (the photo with two editions flagged): may take a while
        for (let i = 0; i < 300 && s.library.byId.get(${A.id})?.ev !== 1; i++) await wait(100);
        await wait(400);
        const v = document.querySelector('.view-sync'), card = v.querySelector('.sy-report'), r = s.sync.report;
        if (!card || !r) return { err: 'no report', last: s.sync.last };
        const row = (rel) => card.querySelector('.sy-rep-row[data-rel="' + rel + '"]');
        const text = (el) => (el ? [...el.querySelectorAll('.sy-rep-changes li')].map((x) => x.textContent).join(' | ') : null);
        const fresh = row('Novas/sub/extra.jpg'), ra = row(${JSON.stringify(A.rel)}), rb = row(${JSON.stringify(B.rel)});
        const res = { totals: r.totals, id: r.id, saved: (await s.host.sync.history()).map((x) => [x.id, x.totals.copied, x.totals.synced, x.totals.conflicts].join()).join(';'),
          title: card.querySelector('.pc-title')?.textContent, chart: [...card.querySelectorAll('.sy-nest .sy-nest-n')].map((x) => x.textContent).join(), circles: card.querySelectorAll('.sy-nest circle.sy-nest-c').length,
          labels: [...card.querySelectorAll('.sy-nest .sy-nest-l')].map((x) => x.textContent).join('|'), nestTotal: card.querySelector('.sy-nest .sy-nest-total')?.textContent,
          petals: [...card.querySelectorAll('.sy-wheel .sy-petal:not(.is-empty)')].map((g) => g.dataset.kind + ':' + g.querySelector('.sy-petal-n').textContent).sort().join(),
          rows: card.querySelectorAll('.sy-rep-row').length, segs: [...card.querySelectorAll('.sy-rep-seg')].map((x) => x.textContent).join('|'),
          fresh: text(fresh), freshTags: fresh?.querySelector('.bk-tags')?.textContent, freshName: fresh?.querySelector('.sy-rep-name')?.textContent, freshFolder: fresh?.querySelector('.sy-rep-folder')?.textContent,
          a: text(ra), aTags: ra?.querySelector('.bk-tags')?.textContent, diff: !!ra?.querySelector('.sy-rep-diff'), b: text(rb), bTags: rb?.querySelector('.bk-tags')?.textContent,
          created: [...card.querySelectorAll('.sy-rep-labels .bk-tag')].map((x) => x.textContent).join(), see: !!card.querySelector('.sy-conflict-note .sy-see'),
        };
        // the history: a page of its own, from the button beside the title (1.123.0), with Back
        document.querySelector('.view-sync .sy-history-btn')?.click(); await wait(250);
        res.historyBtn = document.querySelector('.view-sync .sy-history-btn')?.textContent;
        res.history = v.querySelectorAll('.sy-history-row').length; res.historyRow = v.querySelector('.sy-history-row .sy-history-counts')?.textContent;
        res.historyHidesReport = !document.querySelector('.view-sync .sy-report');
        res.map = [...document.querySelectorAll('.view-sync .sy-map-row')].map((x) => !!x.querySelector('.sy-map-station') + '/' + !!x.querySelector('.sy-map-ring')).join(); res.scales = !!document.querySelector('.view-sync .sy-scales');
        document.querySelector('.view-sync .sy-history-back')?.click(); await wait(250);
        res.historyBack = !document.querySelector('.view-sync .sy-history') && !!document.querySelector('.view-sync .sy-report');
        // the thumbnails: small, the photo's own
        const img = fresh?.querySelector('.sy-rep-thumb img');
        for (let i = 0; i < 60 && !card.isConnected; i++) await wait(50);
        res.thumbs = [...document.querySelectorAll('.view-sync .sy-rep-thumb')].length; res.thumbSize = ra?.querySelector('.sy-rep-thumb')?.getBoundingClientRect().width;
        res.thumbA = (ra?.querySelector('.sy-rep-thumb img')?.getAttribute('src') || '').startsWith('lionthumb://t/${A.id}?');
        // a petal of the wheel, and a ring of the circles, open their photos as a gallery (1.122.0)
        const galleryOf = async (el) => { el?.dispatchEvent(new MouseEvent('click', { bubbles: true })); for (let i = 0; i < 50 && !document.querySelector('.view-sync .sy-gallery .sy-gallery-tile'); i++) await wait(100);
          const list = [...document.querySelectorAll('.view-sync .sy-gallery .sy-gallery-tile')].map((x) => x.dataset.rel).sort().join(); document.querySelector('.view-sync .sy-gallery-back')?.click(); await wait(200); return list; };
        res.byMark = await galleryOf(document.querySelector('.view-sync .sy-wheel .sy-petal[data-kind="mark"]'));
        res.byConflict = await galleryOf(document.querySelector('.view-sync .sy-nest g.is-pick[data-set="conflict"]'));
        res.byNew = await galleryOf(document.querySelector('.view-sync .sy-nest circle.is-pick[data-set="new"]'));
        res.allAgain = document.querySelectorAll('.view-sync .sy-rep-row').length;
        res.calendar = document.querySelectorAll('.view-sync .sy-cal-grid td:not(.is-empty)').length; res.calendarSum = [...document.querySelectorAll('.view-sync .sy-cal-grid td:not(.is-empty)')].reduce((a, x) => a + Number(x.textContent), 0);
        // a month of the calendar opens its photos as a gallery, with Back; so does a label it made
        document.querySelector('.view-sync .sy-cal-cell')?.click();
        for (let i = 0; i < 50 && !document.querySelector('.view-sync .sy-gallery .sy-gallery-tile'); i++) await wait(100);
        res.galMonth = [...document.querySelectorAll('.view-sync .sy-gallery .sy-gallery-tile')].map((x) => x.dataset.rel).join();
        res.galImg = !!document.querySelector('.view-sync .sy-gallery .sy-gallery-tile img');
        document.querySelector('.view-sync .sy-gallery-back')?.click(); await wait(200);
        res.galBack = !document.querySelector('.view-sync .sy-gallery') && !!document.querySelector('.view-sync .sy-cal');
        document.querySelector('.view-sync .sy-label-chip')?.click();
        for (let i = 0; i < 50 && !document.querySelector('.view-sync .sy-gallery .sy-gallery-tile'); i++) await wait(100);
        res.galLabel = [...document.querySelectorAll('.view-sync .sy-gallery .sy-gallery-tile')].map((x) => x.dataset.rel).sort().join();
        res.galTitle = document.querySelector('.view-sync .sy-gallery .pc-title')?.textContent;
        document.querySelector('.view-sync .sy-gallery .sy-gallery-tile')?.click(); await wait(500);
        res.galViewer = s.viewer.isOpen; s.viewer.close(); await wait(200);
        document.querySelector('.view-sync .sy-gallery-back')?.click(); await wait(200);
        // only the conflicts, then all again
        [...document.querySelectorAll('.view-sync .sy-rep-seg')][3]?.click(); await wait(200);
        res.onlyConflicts = [...document.querySelectorAll('.view-sync .sy-rep-row')].map((x) => x.dataset.rel).join();
        [...document.querySelectorAll('.view-sync .sy-rep-seg')][1]?.click(); await wait(200);
        res.onlyNew = [...document.querySelectorAll('.view-sync .sy-rep-row')].map((x) => x.dataset.rel).join();
        [...document.querySelectorAll('.view-sync .sy-rep-seg')][0]?.click(); await wait(200);
        // a click on the thumbnail: the photo large, in the viewer (which has Edit), the others of the report beside it
        document.querySelector('.view-sync .sy-rep-row[data-rel="Novas/sub/extra.jpg"] .sy-rep-thumb')?.click(); await wait(600);
        res.viewer = s.viewer.isOpen && s.viewer.current?.name === 'extra.jpg'; res.viewerList = document.querySelector('.viewer')?.textContent.includes('/ 3');
        res.edit = [...document.querySelectorAll('.viewer button')].some((b) => /Edit/.test(b.textContent));
        s.viewer.close(); await wait(300);
        // closed, and opened again from the history
        document.querySelector('.view-sync .sy-rep-close')?.click(); await wait(200);
        res.closed = !document.querySelector('.view-sync .sy-report');
        document.querySelector('.view-sync .sy-history-btn')?.click(); await wait(250);
        document.querySelector('.view-sync .sy-history-row')?.click();
        for (let i = 0; i < 40 && !document.querySelector('.view-sync .sy-report'); i++) await wait(100);
        res.reopened = document.querySelector('.view-sync .sy-report')?.dataset.report === String(r.id) && document.querySelectorAll('.view-sync .sy-rep-row').length;
        return res; })()`);
      check(!rep.err && rep.totals?.copied === 1 && rep.totals.synced === 2 && rep.totals.conflicts === 1 && rep.totals.failed === 0 && rep.saved === `${rep.id},1,2,1;${simu.reportId ?? rep.id - 1},1,2,1`
        && rep.title === 'Sync report' && rep.chart === '1,1,1' && rep.circles === 4 && rep.labels === 'new, copied to the master|synced, no conflict|with an editing conflict' && rep.nestTotal === '3 in the other folder' && rep.history === 2 && /^History2$/.test(rep.historyBtn || '') && rep.historyHidesReport && rep.historyBack && /1 new · 2 synced.*1 conflict/.test(rep.historyRow || ''),
        'the report of a sync, on the page when it ends and kept in the history: the photos of the other folder as nested circles (new in the master / synced / with a conflict)', JSON.stringify(rep));
      check(rep.rows === 3 && rep.segs === 'All3|New1|Synced2|Conflicts1' && rep.freshName === 'extra.jpg' && rep.freshFolder === 'Novas/sub' && rep.freshTags === 'New in the master'
        && /Copied to “Novas\/sub”/.test(rep.fresh || '') && /Mark: Great/.test(rep.fresh) && /Photo description: new one/.test(rep.fresh) && /Album: E2E sync album/.test(rep.fresh)
        && rep.aTags === 'SyncedEditing conflict' && /Editing conflict in Photo description, Adjustments: both editions kept/.test(rep.a || '') && rep.diff && rep.see
        && rep.bTags === 'Synced' && /Mark: OK/.test(rep.b || '') && /Album: E2E sync album/.test(rep.b) && rep.created === 'E2E sync album'
        && rep.petals === 'album:2,mark:2,text:1' && rep.byMark === [`${B.rel}`, 'Novas/sub/extra.jpg'].sort().join() && rep.byConflict === A.rel && rep.byNew === 'Novas/sub/extra.jpg' && rep.allAgain === 3 && rep.calendar >= 1 && rep.calendarSum === 1 && rep.map === 'true/true,true/true' && !rep.scales,
        'the report lists each photo with its file name and folder and all it got; a wheel of what they got filters the list; a calendar of when the new photos were taken; the history as a line map', JSON.stringify(rep));
      check(rep.galMonth === 'Novas/sub/extra.jpg' && rep.galImg && rep.galBack && rep.galLabel === [`${B.rel}`, 'Novas/sub/extra.jpg'].sort().join() && rep.galTitle === 'E2E sync album' && rep.galViewer,
        'a month of the calendar and a label made open their photos as a gallery (thumbnails, the viewer on a click), with Back', JSON.stringify(rep));
      check(rep.thumbs === 3 && rep.thumbSize <= 72 && rep.thumbA && rep.onlyConflicts === A.rel && rep.onlyNew === 'Novas/sub/extra.jpg' && rep.viewer && rep.viewerList && rep.edit && rep.closed && rep.reopened === 3,
        'in the report each photo has a small thumbnail; a click shows it large in the viewer, with Edit; the list filters by new, synced and conflicts; a report closed opens again from the history', JSON.stringify(rep));
      const got = await js(`(async () => { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const a = lib.byId.get(${A.id}), b = lib.byId.get(${B.id});
        const extra = lib.items.find((x) => x.name === 'extra.jpg');
        const album = s.labels.ofType('album').find((l) => l.name === 'E2E sync album');
        const ed = await lib.editionsOf(${A.id});
        const res = { a: { ev: a.ev, cap: a.cap, exposure: a.aj ? JSON.parse(a.aj).exposure : null }, b: b.mark, extra: extra ? { folder: extra.folder, mark: extra.mark, cap: extra.cap } : null,
          album: !!album && !!extra && s.labels.of(extra).ids.has(album.id) && s.labels.of(b).ids.has(album.id) && !s.labels.of(a).ids.has(album.id),
          other: ed.others.map((o) => [o.from, o.data.caption, o.data.adjust?.exposure].join('/')).join(), inUse: ed.current.from, count: lib.conflictCount() };
        // in Photos: the filter, the triangle on the thumbnail, the editions side by side
        lib.setFilter({ conflict: true }); s.layout.openView('photos'); await wait(800);
        res.shown = lib.view().map((x) => x.id).join() === String(${A.id});
        res.chip = [...document.querySelectorAll('.view-photos .filter-chip')].some((c) => /Editing conflicts/.test(c.textContent));
        const badge = document.querySelector('.view-photos .tile .tile-conflict');
        res.badge = !!badge;
        badge?.click();
        let dlg = null; for (let i = 0; i < 40 && !(dlg = document.querySelector('.editions-dialog')); i++) await wait(100);
        res.cols = dlg?.querySelectorAll('.ed-col').length; res.current = dlg?.querySelector('.ed-col.is-current .ed-from')?.textContent;
        res.fields = dlg ? [...dlg.querySelectorAll('.ed-row:not(.ed-row-head) .ed-field')].map((x) => x.textContent).join('|') : '';
        res.values = dlg ? [...dlg.querySelectorAll('.ed-row:not(.ed-row-head)')].map((r) => [...r.querySelectorAll('.ed-value')].map((x) => x.textContent).join('~')).join('|') : '';
        res.pics = dlg?.querySelectorAll('.ed-pic').length;
        dlg?.querySelector('.ed-use')?.click(); await wait(700);
        res.swapped = lib.byId.get(${A.id}).cap; res.stillOpen = !!document.querySelector('.editions-dialog .ed-col.is-current');
        res.currentAfter = document.querySelector('.editions-dialog .ed-col.is-current .ed-from')?.textContent;
        const settle = document.querySelector('.editions-dialog .ed-settle');
        settle?.click(); await wait(150); res.armed = !!settle?.classList.contains('is-armed') && lib.byId.get(${A.id}).ev === 1;
        settle?.click(); await wait(700);
        res.settled = { ev: lib.byId.get(${A.id}).ev, open: !!document.querySelector('.editions-dialog'), cap: lib.byId.get(${A.id}).cap, shown: lib.view().length };
        lib.setFilter({ conflict: false });
        s.layout.openView('sync'); await wait(400);
        // the report keeps telling of the conflict, without the ways to what is already settled
        res.last = !!document.querySelector('.view-sync .sy-report .sy-conflict-note') && !document.querySelector('.view-sync .sy-report .sy-see') && !document.querySelector('.view-sync .sy-report .sy-rep-diff');
        return res; })()`);
      check(got.a.ev === 1 && got.a.cap === 'from the laptop' && got.a.exposure === 40 && got.inUse === path.basename(SRC) && got.other === `${path.basename(root)}/from the master/10` && got.count === 1
        && got.b === 2 && got.extra?.mark === 1 && got.extra.cap === 'new one' && got.extra.folder === path.join('Novas', 'sub') && got.album,
        'Sync with the master, merged: the new photo comes with its mark and description, the album with its photos, a mark where the master had none; the photo edited on both sides shows the most recent edition and keeps the master\'s beside it', JSON.stringify(got));
      check(got.shown && got.chip && got.badge && got.cols === 2 && got.pics === 2 && got.current === `From “${path.basename(SRC)}”` && got.fields === 'Adjustments · Exposure|Photo description' && got.values === '+40~+10|from the laptop~from the master'
        && got.swapped === 'from the master' && got.stillOpen && got.currentAfter === `From “${path.basename(root)}”` && got.armed && got.settled.ev === 0 && !got.settled.open && got.settled.cap === 'from the master' && got.settled.shown === 0 && got.last,
        'an editing conflict: a filter and a warning triangle in Photos; the editions side by side with only what differs; the other one can be used; settling it (asked twice) leaves one edition', JSON.stringify(got));
      // synced again: nothing to copy, and the conflict that was settled does not come back
      const again = await js(`(async () => { const s = ${S}; await s.sync.analyze(); const r = s.sync.result; return r ? { copy: r.copy.count, already: r.already.count, conflicts: r.catalog.conflicts, brought: r.catalog.adopted + r.catalog.merged, labelsNew: r.catalog.labelsNew, settled: r.catalog.settled, pending: s.sync.pending, fromIndex: r.stats.fromIndex, quickRead: r.stats.quickRead, index: await s.host.contentIndex.status() } : { err: s.sync.error }; })()`);
      const indexDir = path.join(root, '.lionphotos', 'index');
      again.indexFiles = fs.existsSync(indexDir) ? fs.readdirSync(indexDir) : [];
      check(again.copy === 0 && again.already === 3 && again.conflicts === 0 && again.brought === 0 && again.labelsNew === 0 && again.settled === 1 && again.pending === false,
        'Sync with the master, again: nothing left to bring, and the conflict already settled is not raised again', JSON.stringify(again));
      // the content index (1.116.0): what the first analysis worked out is kept in the master's own folder
      // (.lionphotos/index, this computer's journal); the next analysis takes it from there instead of reading
      check(again.indexFiles.some((n) => n.endsWith('.jsonl')) && again.fromIndex > 0 && again.index?.total > 0 && again.index.writable !== false,
        'the content index: kept in the collection\'s folder (one journal per computer), and a second analysis reads from it instead of the photos', JSON.stringify(again));
      // "Redo the indexing" (1.118.0): the other folder's index lost half way (here: all of it) is made again, file by file
      fs.rmSync(path.join(SRC, '.lionphotos', 'index'), { recursive: true, force: true });
      const redo = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.layout.openView('sync'); await wait(200);
        const btn = document.querySelector('.view-sync .sy-reindex');
        const res = { button: btn?.textContent, enabled: btn ? !btn.disabled : false };
        btn?.click();
        for (let i = 0; i < 300 && !s.sync.reindexing; i++) await wait(20);
        for (let i = 0; i < 600 && s.sync.reindexing; i++) await wait(100);
        await wait(300);
        res.done = !s.sync.reindexing; res.result = s.sync.result;
        return res; })()`);
      const { FolderIndex } = require('../src/platform/library/node/folderIndex');
      const srcIndex = new FolderIndex(SRC, { machine: 'e2e-check' }).load();
      redo.entries = srcIndex.size;
      redo.has = ['Copia/a.jpg', 'Copia/b.jpg', 'Novas/sub/extra.jpg'].every((rel) => { const st = fs.statSync(path.join(SRC, rel)); const e = srcIndex.lookup(rel, st.size, Math.round(st.mtimeMs)); return e?.fresh && /^[0-9a-f]{64}$/.test(e.h || ''); });
      check(redo.button === 'Redo the indexing' && redo.enabled && redo.done && redo.has && redo.entries === 3 && redo.result === null,
        '"Redo the indexing": a folder whose index was lost gets it back (every file with its full hash), the analysis is asked again', JSON.stringify(redo));
      // paused (1.120.0): stopped now and kept — the page offers to continue it, even after the app (or the computer)
      // was turned off; continuing finishes it, and nothing is left to continue
      const pause = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.layout.openView('sync'); await wait(100);
        const running = s.host.contentIndex.rebuild([${JSON.stringify(SRC)}]);
        await s.host.contentIndex.pauseRebuild();
        await running.catch(() => null);
        const state = await s.host.contentIndex.rebuildState();
        await s.sync.forgetReindex(); s.sync.reindexPaused = null;
        return { state }; })()`);
      // a pause kept from an earlier session (as if the computer had been turned off): the page offers to continue
      const resume = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const running = s.host.contentIndex.rebuild([${JSON.stringify(SRC)}]);
        await s.host.contentIndex.pauseRebuild(); await running.catch(() => null);
        s.sync.reindexPaused = await s.host.contentIndex.rebuildState(); s.layout.openView('sync'); s.sync.set({}); await wait(300);
        const banner = document.querySelector('.view-sync .sy-reindexing.is-paused');
        const res = { banner: !!banner, title: banner?.querySelector('strong')?.textContent, buttons: [...(banner?.querySelectorAll('button') || [])].map((b) => b.textContent).join('|') };
        banner?.querySelector('.sy-reindex-resume')?.click();
        for (let i = 0; i < 40 && !s.sync.reindexing; i++) await wait(25);
        for (let i = 0; i < 600 && s.sync.reindexing; i++) await wait(100);
        await wait(300);
        res.after = await s.host.contentIndex.rebuildState(); res.bannerAfter = !!document.querySelector('.view-sync .sy-reindexing.is-paused');
        return res; })()`);
      check(pause.state?.paused === true && pause.state.left?.length === 1 && resume.banner && /^Indexing paused in/.test(resume.title || '') && resume.buttons === 'Continue|Discard' && resume.after === null && !resume.bannerAfter,
        'redoing the indexing can be paused and continued later (the pause is kept, as after turning the computer off)', JSON.stringify({ pause, resume }));
      // the copies kept (2.1.0): the pair analysed and synced is listed on top of the page, in step, with "Check again"
      const pr = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.layout.openView('sync'); s.sync.set({}); await wait(250);
        const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
        const before = s.sync.pairsBehind;
        const pair = s.sync.pairs.find((p) => same(p.source, ${JSON.stringify(SRC)}) && same(p.master, s.library.root));
        const row = document.querySelector('.view-sync .sy-pair');
        const r = { pair: !!pair, checked: !!pair?.checkedAt, synced: !!pair?.syncedAt, missing: pair?.missing, rows: document.querySelectorAll('.view-sync .sy-pair').length,
          text: row?.textContent || '', check: !!row?.querySelector('button') };
        // one behind (as if photos were added to the source): the tab's badge counts it
        s.sync.pairs.unshift({ source: '/e2e/elsewhere', master: '/e2e/backup', checkedAt: Date.now(), missing: 4, bytes: 4e6, edits: 0, deleted: 0 }); s.sync.set({}); await wait(200);
        r.before = before; r.behind = s.sync.pairsBehind; r.badge = document.querySelector('.activity-item[data-view="sync"] .activity-badge')?.textContent || '';
        r.behindRow = [...document.querySelectorAll('.view-sync .sy-pair')].some((e) => /4 photos still to copy/.test(e.textContent));
        s.sync.forgetPair(s.sync.pairs[0]); await wait(100); r.after = s.sync.pairsBehind;
        // the marks as Lightroom reads them, on the XMP card
        r.xmp = document.querySelector('.view-sync .xmp-marks')?.textContent || '';
        return r; })()`);
      check(pr.pair && pr.checked && pr.synced && pr.missing === 0 && pr.rows >= 1 && /In step/.test(pr.text) && pr.check && pr.behind === pr.before + 1 && pr.badge === String(pr.behind) && pr.behindRow && pr.after === pr.before,
        'the copies kept: each source → destination listed with how it stood (in step, or so many photos still to copy), "Check again" one click away, the tab\'s badge counting those behind', JSON.stringify(pr));
      check(!pr.xmp || (pr.xmp.includes('Great = ★★★★★ in Lightroom') && pr.xmp.includes('Limbo = rejected in Lightroom')),
        'the XMP card says how the marks are written for Lightroom (Great = 5 stars, OK = 3, Limbo = rejected)', pr.xmp);
      // as it was
      await js(`(async () => { const s = ${S}; const album = s.labels.ofType('album').find((l) => l.name === 'E2E sync album'); if (album) await s.labels.remove(album.id);
        await s.library.describe([${A.id}], { caption: '', adjust: null }); await s.library.setMark([${B.id}], 0); s.sync.set({ source: '' }); s.layout.openView('photos'); return true; })()`);
      fs.rmSync(path.join(root, 'Novas'), { recursive: true, force: true });
      fs.rmSync(SRC, { recursive: true, force: true });
      await js(`${S}.library.scan().then(() => true)`);
    }
    // ------------------------------------------------------------------ triage, faces in a queue, tidying labels (2.1.0)
    {
      await js(`(async () => { const s = ${S}; s.viewer.close?.(); s.layout.openView('photos'); s.library.setFilter({ folder: '', recursive: true, year: 0, day: '', labelId: 0, mark: '', query: '', category: '', kind: 'all', noAlbum: false, conflict: false }); await new Promise((r) => setTimeout(r, 300)); return true; })()`);
      const tri = await js(`(async () => { const s = ${S}, V = window.__lionphotos.views, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
        const three = lib.items.filter((x) => x.kind === 1 && !(x.mark || 0)).slice(0, 3).map((x) => x.id);
        const r = { button: document.querySelector('.view-photos .triage-btn, .triage-btn')?.textContent || '' };
        lib.setSelection(three);
        V.photos.startTriage(); await wait(400);
        const order = s.viewer.list.map((x) => x.id); three.sort((p, q) => order.indexOf(p) - order.indexOf(q));
        const vw = document.querySelector('.viewer');
        r.on = !!vw?.classList.contains('vw-triage-on'); r.first = s.viewer.current?.id === three[0];
        r.bar = vw?.querySelector('.vw-triage-count')?.textContent || '';
        r.tip = vw?.querySelector('.mark-btn.mark-great')?.title || '';
        key('1'); await wait(500); r.second = s.viewer.current?.id === three[1]; r.bar2 = vw?.querySelector('.vw-triage-count')?.textContent || '';
        key('2'); await wait(500); r.third = s.viewer.current?.id === three[2];
        key(' '); await wait(500);
        r.closed = !s.viewer.isOpen; r.toast = [...document.querySelectorAll('.toast')].map((e) => e.textContent).join('|');
        r.marks = three.map((id) => lib.byId.get(id)?.mark || 0);
        await lib.setMark(three, 0); lib.clearSelection();
        return r; })()`);
      check(tri.button === 'Triage' && tri.on && tri.first && tri.bar === '0 of 3 reviewed' && tri.second && tri.bar2 === '1 of 3 reviewed' && tri.third && tri.closed
        && tri.marks.join() === '1,2,0' && /Triage done: 1 great, 1 OK, 0 in the Limbo\.\s*1 left without a mark\./.test(tri.toast),
        'triage: the selection one photo at a time, a mark (1, 2) takes to the next, Space skips, at the end what was done', JSON.stringify(tri));
      check(tri.tip.includes('Great = ★★★★★ in Lightroom'), 'the mark buttons say how Lightroom reads the mark (Great = 5 stars)', tri.tip);
      // the queue of faces: people with suggestions, most photos first; Enter confirms all of one and goes on
      const fq = await js(`(async () => { const s = ${S}, V = window.__lionphotos.views, L = s.labels, f = s.faces, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const big = await L.save({ type: 'person', name: 'Queue Big' }), small = await L.save({ type: 'person', name: 'Queue Small' });
        const ids = s.library.items.filter((x) => x.kind === 1).slice(0, 3).map((x) => x.id);
        await L.link({ ids: ids.slice(0, 2), add: [big] }); await L.link({ ids: ids.slice(2), add: [small] });
        // suggestions as the recognition would give them (the model is not run here)
        const sug = new Map([[big, [{ id: 9001 }, { id: 9002 }]], [small, [{ id: 9003 }]]]);
        const people = f.people.bind(f), assign = f.assign.bind(f), got = [];
        f.people = () => { const m = new Map(people()); for (const [id, list] of sug) m.set(id, { confirmed: [], ...(m.get(id) || {}), suggested: list }); return m; };
        f.assign = async (faceIds, o) => { got.push([o.personId, faceIds.length]); sug.set(o.personId, []); };
        const r = {};
        try {
          s.layout.openView('person'); await wait(200);
          V.person.startQueue(); await wait(300);
          r.bar = document.querySelector('.face-queue')?.textContent || ''; r.firstBig = /Person 1 of 2/.test(r.bar);
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(300);
          r.bar2 = document.querySelector('.face-queue')?.textContent || '';
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(300);
          r.ended = !document.querySelector('.face-queue'); r.got = got; r.toast = [...document.querySelectorAll('.toast')].map((e) => e.textContent).join('|');
        } finally { f.people = people; f.assign = assign; await L.remove(big); await L.remove(small); s.layout.openView('photos'); }
        return r; })()`);
      check(fq.firstBig && /Person 2 of 2/.test(fq.bar2) && fq.ended && JSON.stringify(fq.got.map((g) => g[1])) === '[2,1]' && /Queue done: 3 faces confirmed\./.test(fq.toast),
        'faces in a queue: a person at a time, most photos first, Enter confirms all the suggestions and goes on, at the end how many', JSON.stringify(fq));
      // tidying labels: the same word twice joined into one; a label of one photo made an album; another taken off
      const tc = await js(`(async () => { const s = ${S}, L = s.labels, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const ids = lib.items.filter((x) => x.kind === 1).slice(0, 6).map((x) => x.id);
        const a = await L.save({ type: 'tag', name: 'Praia' }), b = await L.save({ type: 'tag', name: 'praias' });
        const one = await L.save({ type: 'tag', name: 'Solitária' }), two = await L.save({ type: 'tag', name: 'Zzz único' });
        await L.link({ ids: ids.slice(0, 3), add: [a] }); await L.link({ ids: ids.slice(3, 5), add: [b] });
        await L.link({ ids: [ids[5]], add: [one] }); await L.link({ ids: [ids[4]], add: [two] });
        s.layout.openView('tag'); await wait(300);
        const r = { open: document.querySelector('.tc-open')?.textContent || '' };
        document.querySelector('.tc-open')?.click(); await wait(300);
        const dlg = document.querySelector('.tag-cleanup');
        const row = dlg && [...dlg.querySelectorAll('.tc-row[data-group]')].find((e) => e.dataset.group.split(',').map(Number).sort().join() === [a, b].sort().join());
        r.group = !!row; r.why = row?.querySelector('.tc-why')?.textContent || '';
        if (row) { row.querySelector('.tc-target').value = String(a); row.querySelector('.tc-join').click(); await wait(500); }
        r.joined = !L.ofType('tag').some((l) => l.id === b) && ids.slice(0, 5).every((id) => L.of(lib.byId.get(id)).ids.has(a));
        const rowOne = document.querySelector('.tag-cleanup .tc-row[data-small="' + one + '"]');
        rowOne?.querySelector('.tc-album')?.click(); await wait(500);
        const album = L.ofType('album').find((l) => l.name === 'Solitária');
        r.album = !!album && !L.ofType('tag').some((l) => l.id === one) && L.of(lib.byId.get(ids[5])).ids.has(album.id);
        const rowTwo = document.querySelector('.tag-cleanup .tc-row[data-small="' + two + '"]');
        rowTwo?.querySelector('.tc-drop')?.click(); await wait(500);
        r.dropped = !L.ofType('tag').some((l) => l.id === two) && !!lib.byId.get(ids[4]);
        document.querySelector('.tag-cleanup')?.closest('.cm-overlay')?.remove();
        for (const l of [...L.ofType('tag'), ...L.ofType('album')]) if (['Praia', 'praias', 'Solitária', 'Zzz único'].includes(l.name)) await L.remove(l.id);
        s.layout.openView('photos');
        return r; })()`);
      check(/Tidy up labels/.test(tc.open) && tc.group && tc.why === 'The same word' && tc.joined && tc.album && tc.dropped,
        'tidying labels: the same word twice joined into one (its photos keep it), a label of one photo made an album, another taken off (the photo stays)', JSON.stringify(tc));
    }
    // ------------------------------------------------------------------ stop the scan, resume from where it stopped (2.3.0)
    {
      const ps = await js(`(async () => { const s = ${S}, lib = s.library, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        s.layout.openView('photos'); await wait(100);
        await lib.scan(); // settled first: the count a whole scan gives
        const root = lib.root, all = lib.allItems.length;
        const r = { all, menuLevels: false };
        // no levels of subfolders any more: the whole tree is read
        document.querySelector('.side-collection').click(); await wait(400);
        r.menuLevels = [...document.querySelectorAll('.ctx-item .ctx-label')].some((e) => /level/i.test(e.textContent));
        document.body.click(); document.querySelector('.ctx-menu')?.remove(); await wait(100);
        // stopped right after it starts: the folders not read are kept
        const p = lib.scan(); lib.cancel(); await p;
        r.paused = lib.paused; r.bar = !!document.querySelector('.scan-paused') && !!document.querySelector('.side-resume');
        r.barText = document.querySelector('.scan-paused')?.textContent || '';
        r.kept = lib.allItems.length; // nothing taken off the catalog by a stopped scan
        // opened again: it does not start over on its own, the stop is still there
        await lib.open(root); await wait(300);
        r.reopened = !!lib.paused && lib.state === 'idle' && !!document.querySelector('.side-resume');
        const ids = lib.allItems.map((x) => x.id).sort().join(); r.catalog = lib.allItems.length; // what the catalog holds
        document.querySelector('.side-collection').click(); await wait(400);
        r.menuResume = [...document.querySelectorAll('.ctx-item .ctx-label')].some((e) => e.firstChild?.textContent === 'Resume');
        document.body.click(); document.querySelector('.ctx-menu')?.remove(); await wait(100);
        document.querySelector('.side-resume').click(); await wait(100);
        for (let i = 0; i < 100 && lib.state !== 'idle'; i++) await wait(100);
        r.after = lib.allItems.length; r.same = lib.allItems.map((x) => x.id).sort().join() === ids; r.done = !lib.paused && !document.querySelector('.scan-paused');
        r.summary = lib.summary && { cancelled: lib.summary.cancelled, removed: lib.summary.removed, files: lib.summary.files };
        return r; })()`);
      check(!ps.menuLevels && ps.paused && ps.paused.left > 0 && ps.bar && /Scan stopped/.test(ps.barText) && ps.kept === ps.all && ps.reopened && ps.menuResume
        && ps.done && ps.after === ps.catalog && ps.same && ps.summary && !ps.summary.cancelled && ps.summary.removed === 0 && ps.summary.files >= ps.catalog,
        'the scan stopped and resumed: no subfolder levels (the whole tree), Stop keeps where it was (also after opening the folder again), Resume goes on from there and nothing is lost', JSON.stringify(ps));
    }
    // ------------------------------------------------------------------ a nickname for the folder (2.2.0)
    {
      const nn = await js(`(async () => { const s = ${S}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const item = (text) => [...document.querySelectorAll('.ctx-item')].find((e) => e.querySelector('.ctx-label')?.firstChild?.textContent === text);
        const menu = async () => { document.querySelector('.side-collection').click(); await wait(400); };
        s.layout.openView('photos'); await wait(200);
        const root = s.library.root, base = root.split(/[\\\\/]/).filter(Boolean).pop();
        const r = { before: document.querySelector('.side-collection-name')?.textContent };
        await menu(); item('Give a nickname…')?.click(); await wait(200);
        const input = document.querySelector('.choice-dialog input.text-input'); r.prefill = input?.value;
        input.value = 'Agency Drive'; input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(400);
        r.after = document.querySelector('.side-collection-name')?.textContent; r.title = document.title;
        r.tip = document.querySelector('.side-collection')?.title || '';
        r.kept = (await window.host.library.roots()).find((x) => x.path === root)?.nickname;
        s.layout.openView('sync'); s.sync.set({}); await wait(300);
        r.sync = [...document.querySelectorAll('.view-sync .sy-folder-name, .view-sync .sy-pair-names strong')].some((e) => e.textContent === 'Agency Drive');
        s.layout.openView('photos'); await wait(200);
        // another folder of the list: its pencil, before its path, names it without opening it (2.2.1)
        // another folder on the list: one of the subfolders opened once on its own, then the folder again
        if (!(await window.host.library.roots()).some((x) => x.path !== root && !x.hidden)) {
          const sub = root + s.library.sep + s.library.allItems.find((x) => x.folder && !/[\\/]/.test(x.folder)).folder;
          await s.library.open(sub); for (let i = 0; i < 100 && s.library.state !== 'idle'; i++) await wait(100);
          await s.library.open(root); for (let i = 0; i < 100 && s.library.state !== 'idle'; i++) await wait(100);
        }
        const other = (await window.host.library.roots()).find((x) => x.path !== root && !x.hidden);
        if (other) {
          await menu();
          const row = [...document.querySelectorAll('.ctx-item')].find((e) => e.querySelector('.ctx-label')?.firstChild?.textContent === other.path);
          const pen = row?.querySelector('.ctx-action'); r.penBefore = !!pen && pen.compareDocumentPosition(row.querySelector('.ctx-label')) === Node.DOCUMENT_POSITION_FOLLOWING;
          pen?.click(); await wait(250);
          const inp = document.querySelector('.choice-dialog input.text-input'); r.penOpen = s.library.root === root && !!inp;
          if (inp) { inp.value = 'Other Disk'; inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(400); }
          r.penKept = (await window.host.library.roots()).find((x) => x.path === other.path)?.nickname;
          await menu(); r.penShown = [...document.querySelectorAll('.ctx-item .ctx-label')].some((e) => e.firstChild?.textContent === 'Other Disk' && e.querySelector('.ctx-info')?.getAttribute('aria-label') === 'Folder address: ' + other.path);
          // the names start on the same line, on the left (2.3.1): with a nickname or not
          const lefts = [...document.querySelectorAll('.ctx-item.has-action .ctx-label')].map((e) => Math.round(e.getBoundingClientRect().left));
          r.aligned = lefts.length > 0 && new Set(lefts).size === 1;
          const tip = [...document.querySelectorAll('.ctx-item .ctx-label')].find((e) => e.firstChild?.textContent === 'Other Disk')?.querySelector('.ctx-info-tip');
          r.tip = tip?.textContent || '';
          document.body.click(); await wait(100);
          await window.host.library.nameRoot(other.path, '');
        } else r.noOther = true;
        await menu(); r.head = document.querySelector('.ctx-item.ctx-static .ctx-info')?.getAttribute('aria-label') === 'Folder address: ' + root && !document.querySelector('.ctx-item.ctx-static').disabled; r.change = !!item('Change the nickname…');
        item('Take off the nickname')?.click(); await wait(400);
        r.off = document.querySelector('.side-collection-name')?.textContent; r.base = base;
        r.gone = (await window.host.library.roots()).find((x) => x.path === root)?.nickname ?? null;
        document.querySelectorAll('.toast').forEach((e) => e.remove());
        return r; })()`);
      check(nn.prefill === nn.base && nn.before === nn.base && nn.after === 'Agency Drive' && /^Agency Drive — /.test(nn.title) && nn.tip.includes(nn.base) && nn.kept === 'Agency Drive'
        && nn.sync && nn.head && nn.change && nn.off === nn.base && nn.gone === null && nn.penBefore && nn.penOpen && !nn.noOther && nn.penKept === 'Other Disk' && nn.penShown && nn.aligned && /Folder address/.test(nn.tip),
        'a nickname for the folder: given from its menu (or from the pencil before another folder of the list, without opening it), shown in the side bar, the window title and Sync (the path in the tooltip and under it in the menu), kept in the catalog, taken off again', JSON.stringify(nn));
    }
  } catch (err) {
    console.error(err);
    failures++;
    failed.push(`the script stopped: ${String(err?.stack || err).slice(0, 600)}`);
    if (process.env.GITHUB_ACTIONS) console.log(`::error title=e2e stopped::${String(err?.message || err).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`);
  }
  // the checks that failed, again at the end (where a log is read)
  console.log(failures ? `\n${failures} check(s) failed:\n${failed.map((f) => `  FAIL  ${f}`).join('\n')}` : '\nall checks passed');
  app.exit(failures ? 1 : 0);
});
