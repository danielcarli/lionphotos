// The content index kept in a collection's folder (src/platform/library/node/folderIndex.js), and its use by the
// comparison of folders (Sync with the master): several computers on the same disk, a disk pulled out in the
// middle of a write, paths written differently by each system, dates moved by another time zone.
//   node tools/test-folder-index.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const { FolderIndex, normRel, readLines } = require('../src/platform/library/node/folderIndex');
const { compareFolders } = require('../src/platform/backup/node/folderCompare');
const { partialHash, fullHash } = require('../src/platform/duplicates/node/duplicateFinder');

let failed = 0;
const check = (label, ok, extra) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) { failed++; if (extra !== undefined) console.log('     ', JSON.stringify(extra)); } };

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-index-'));
  const root = path.join(tmp, 'Master');
  fs.mkdirSync(path.join(root, '.lionphotos'), { recursive: true });
  let clock = 1000;
  const now = () => ++clock;
  const A = new FolderIndex(root, { machine: 'laptop-aaaa', now }).load();
  const B = new FolderIndex(root, { machine: 'desktop-bbbb', now }).load();

  // ---- writing, each computer its own journal
  A.put('Trip\\2024\\a.jpg', { size: 100, mtime: 5000, q: 'Q1', h: 'H1' });
  A.put('Trip/2024/b.jpg', { size: 200, mtime: 6000, q: 'Q2' });
  await A.flush();
  check('a computer writes only its own journal, in the folder', fs.existsSync(path.join(root, '.lionphotos', 'index', 'laptop-aaaa.jsonl')) && !fs.existsSync(path.join(root, '.lionphotos', 'index', 'desktop-bbbb.jsonl')));
  B.load();
  check('another computer reads it', B.lookup('Trip/2024/a.jpg', 100, 5000)?.h === 'H1' && B.lookup('Trip/2024/b.jpg', 200, 6000)?.q === 'Q2');
  B.put('Trip/2024/b.jpg', { size: 200, mtime: 6000, h: 'H2' });
  await B.flush();
  A.load();
  const b = A.lookup('Trip/2024/b.jpg', 200, 6000);
  check('what one computer adds to a line, the other sees (the quick hash kept, the full one added)', b?.q === 'Q2' && b?.h === 'H2' && b.by === 'desktop-bbbb', b);

  // ---- the same path written by every system
  const nfd = 'Fe\u0301rias/C\u0327a\u0303o.jpg';   // as macOS may give it
  A.put(nfd, { size: 300, mtime: 7000, h: 'H3' });
  check('paths: "\\" or "/", NFC or NFD, any case — the same line', A.lookup('FÉRIAS\\ção.JPG'.replace('ção', 'Ção'), 300, 7000)?.h === 'H3' && normRel('a\\b//c') === 'a/b/c');

  // ---- size and date
  check('a different size: nothing known (the file changed)', A.lookup('Trip/2024/a.jpg', 101, 5000) === null);
  check('within 2 s (FAT/exFAT dates): fresh', A.lookup('Trip/2024/a.jpg', 100, 5000 + 1500)?.fresh === true);
  const moved = A.lookup('Trip/2024/a.jpg', 100, 5000 + 3 * 3600000);
  check('the same size, the date moved by hours (another time zone): known, but to be checked', moved && moved.fresh === false && moved.h === 'H1');
  check('…the same quick hash keeps it, with the new date', A.confirm('Trip/2024/a.jpg', 100, 5000 + 3 * 3600000, 'Q1') === 'H1' && A.lookup('Trip/2024/a.jpg', 100, 5000 + 3 * 3600000)?.fresh === true);
  check('…another quick hash does not', A.confirm('Trip/2024/b.jpg', 200, 99999, 'QX') === null);

  // ---- a disk pulled out in the middle of a line
  await A.flush();
  fs.appendFileSync(path.join(root, '.lionphotos', 'index', 'laptop-aaaa.jsonl'), '{"p":"Trip/cut.jpg","s":1');
  const C = new FolderIndex(root, { machine: 'third-cccc', now }).load();
  check('a line cut short is skipped, the rest is read', C.lookup('Trip/2024/a.jpg', 100, 5000 + 3 * 3600000)?.h === 'H1' && C.size === 3, C.size);
  A.load(); // the computer that was cut starts again: its next line goes on a line of its own

  // ---- gone, and folded into the base
  A.drop('Trip/2024/b.jpg');
  await A.flush();
  B.load();
  check('a file gone leaves every computer\'s index', B.lookup('Trip/2024/b.jpg', 200, 6000) === null);
  B.put('Trip/late.jpg', { size: 50, mtime: 1, h: 'HL' });
  await B.flush();
  await A.compact();
  const dir = path.join(root, '.lionphotos', 'index');
  check('folding: a base is written, this computer\'s journal emptied, the other\'s left alone',
    fs.existsSync(path.join(dir, 'base.jsonl')) && !fs.existsSync(path.join(dir, 'laptop-aaaa.jsonl')) && fs.existsSync(path.join(dir, 'desktop-bbbb.jsonl')) && !fs.readdirSync(dir).some((n) => n.endsWith('.tmp')), fs.readdirSync(dir));
  const D = new FolderIndex(root, { machine: 'fourth-dddd', now }).load();
    check('…and nothing is lost (the other computer\'s late line is in the base too)', D.lookup('Trip/late.jpg', 50, 1)?.h === 'HL' && D.lookup('Trip/2024/a.jpg', 100, 5000 + 3 * 3600000)?.h === 'H1' && !D.lookup('Trip/2024/b.jpg', 200, 6000)
    && readLines(path.join(dir, 'base.jsonl')).some((l) => l.p === 'Trip/late.jpg'));

  // ---- a folder that is not a collection (no .lionphotos), or cannot be written
  const plain = path.join(tmp, 'Card');
  fs.mkdirSync(plain);
  const P = new FolderIndex(plain, { machine: 'laptop-aaaa', now, retry: false }).load();
  P.put('x.jpg', { size: 1, mtime: 1, h: 'h' });
  await P.flush();
  check('a folder with no catalog folder of its own is left untouched (nothing created in it)', !fs.existsSync(path.join(plain, '.lionphotos')) && P.writable !== true && !P.pending.length);

  // ---- the comparison of folders with the indexes: what they know is not read
  const m = path.join(tmp, 'M'), s = path.join(tmp, 'S');
  for (const d of [m, s]) fs.mkdirSync(path.join(d, '.lionphotos'), { recursive: true });
  const big = (n) => Buffer.concat([Buffer.alloc(300000, n), Buffer.from(`photo-${n}`)]);
  fs.mkdirSync(path.join(m, 'Old'), { recursive: true }); fs.mkdirSync(path.join(s, 'New'), { recursive: true });
  fs.writeFileSync(path.join(m, 'Old', 'one.jpg'), big(1));
  fs.writeFileSync(path.join(s, 'New', 'uno.jpg'), big(1));          // the same photo, another folder and name
  fs.writeFileSync(path.join(s, 'New', 'dos.jpg'), big(2));          // only on the other side…
  fs.writeFileSync(path.join(m, 'Old', 'other.jpg'), Buffer.concat([Buffer.alloc(300000, 9), Buffer.from('photo-2')])); // …with a twin size here
  const run = async (idx) => {
    const look = (f) => idx[f.side].lookup(f.rel, f.size, f.mtime);
    return compareFolders({ master: m, backup: s, cache: {
      get: (f) => { const e = look(f); return e?.fresh ? e.h : null; },
      quick: (f) => { const e = look(f); return e?.fresh ? e.q : null; },
      stale: (f) => { const e = look(f); return e && !e.fresh ? e : null; },
    } });
  };
  const im = new FolderIndex(m, { machine: 'x', now }).load(), is = new FolderIndex(s, { machine: 'x', now }).load();
  const first = await run({ m: im, b: is });
  check('compared with no index: the files of the same size are read', first.stats.fromIndex === 0 && first.stats.quickRead >= 3 && first.both.length === 1 && first.onlyBackup.length === 1, first.stats);
  // what it worked out, kept in each folder's index (as Sync with the master does)
  for (const f of [...first.quick, ...first.fresh]) (f.path.startsWith(m) ? im : is).put(path.relative(f.path.startsWith(m) ? m : s, f.path), { size: f.size, mtime: f.mtime, q: f.q || null, h: f.hash || null });
  await im.flush(); await is.flush();
  const second = await run({ m: new FolderIndex(m, { machine: 'y', now }).load(), b: new FolderIndex(s, { machine: 'y', now }).load() });
  check('compared again, by another computer, with the indexes: nothing is read, the same result', second.stats.quickRead === 0 && second.stats.fullRead === 0 && second.stats.fromIndex >= 3
    && second.both.length === 1 && second.both[0].backup[0].rel.endsWith('uno.jpg') && second.onlyBackup.length === 1, second.stats);
  // the other disk read in another time zone: every date moved by an hour
  for (const d of [m, s]) for (const sub of ['Old', 'New']) { const dd = path.join(d, sub); if (!fs.existsSync(dd)) continue; for (const n of fs.readdirSync(dd)) { const f = path.join(dd, n); const st = fs.statSync(f); fs.utimesSync(f, st.atime, new Date(st.mtimeMs + 3600000)); } }
  const third = await run({ m: new FolderIndex(m, { machine: 'z', now }).load(), b: new FolderIndex(s, { machine: 'z', now }).load() });
  check('dates moved by an hour: only the quick hashes are read again (no full read), the same result', third.stats.fullRead === 0 && third.stats.quickRead >= 3 && third.both.length === 1 && third.onlyBackup.length === 1, third.stats);
  const real = await fullHash(path.join(m, 'Old', 'one.jpg'), () => {}, () => false);
  check('the full hash kept in the index is the file\'s SHA-256', new FolderIndex(m, { machine: 'w', now }).load().lookup('Old/one.jpg', fs.statSync(path.join(m, 'Old', 'one.jpg')).size, Math.round(fs.statSync(path.join(m, 'Old', 'one.jpg')).mtimeMs))?.h === real);
  check('quick hash = first and last 64 KB with the size (a cheap read)', (await partialHash(path.join(s, 'New', 'uno.jpg'), fs.statSync(path.join(s, 'New', 'uno.jpg')).size)).length === 64);
  // ---- the time left (the estimate shown while indexing)
  const { Eta } = require('../src/platform/library/node/eta');
  const eta = new Eta();
  check('no estimate before enough was measured', eta.left(100, 1e9) === null);
  for (let i = 0; i < 40; i++) eta.add(10e6, 10 + 100);   // 10 MB in 110 ms: about 100 MB/s, 10 ms a file
  const left = eta.left(100, 1e9);                         // 100 files, 1 GB still to read
  check('the estimate follows the bytes and the files left (about 11 s here)', left > 8000 && left < 14000, left);
  check('nothing left: no time left', eta.left(0, 0) === 0);
  eta.add(1e9, 600000);                                    // a slow file (a disk waking up) moves it, not by its whole weight
  check('one slow file moves the estimate, smoothed', eta.left(100, 1e9) > left && eta.left(100, 1e9) < 600000, eta.left(100, 1e9));

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(failed ? `${failed} check(s) failed` : 'all folder index checks passed');
  process.exit(failed ? 1 : 0);
})();
