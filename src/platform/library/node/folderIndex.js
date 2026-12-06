/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The content index of a collection, kept in its own folder (.lionphotos/index) so it travels with it: an
// external disk used by several computers brings, to each one, what the others already worked out.
//
// One line a file: { p: path in the folder ('/', NFC), s: size, m: date (ms), q: quick hash (first and last
// 64 KB), h: SHA-256 of the whole file, by: the computer that worked it out, at: when }. A line { p, x: 1, at }
// says the file is gone.
//
// Never two computers writing the same file: each one only ADDS lines to its own journal
// (index/<computer>.jsonl). From time to time a computer folds everything into index/base.jsonl (written under a
// temporary name, then put in place in one step) and then empties its own journal — never another's. A disk
// pulled out in the middle loses at most the last line of a journal, which is skipped when read.
//
// A line is trusted while the file keeps its size and date. A different size: the line is dropped (the file
// changed). The same size and another date — a FAT/exFAT disk read in another time zone, a copy that did not keep
// the date — the line is kept if the quick hash of the file (128 KB read) is still the same.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const DIR = '.lionphotos';
const SUB = 'index';
const BASE = 'base.jsonl';
const SAME_TIME_MS = 2000;      // FAT/exFAT keep dates to 2 s
const FLUSH_MS = 3000;          // lines written at most this long after they are known…
const FLUSH_LINES = 300;        // …or as soon as there are this many
const COMPACT_LINES = 4000;     // a journal this long is folded into the base

/** The folder's own spelling of a path, the same on every system: '/' between parts, Unicode NFC. */
function normRel(rel) { return String(rel).split(/[\\/]+/).filter(Boolean).join('/').normalize('NFC'); }
/** The key a path is found by (Windows and macOS do not tell case apart). */
const keyOf = (rel) => normRel(rel).toLowerCase();

/** This computer, as the index names it: its name and a short hash (two computers with the same name differ). */
function machineId() {
  const name = os.hostname().replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'computer';
  const tag = crypto.createHash('sha1').update(`${os.hostname()}\n${os.homedir()}\n${os.userInfo().username || ''}`).digest('hex').slice(0, 8);
  return `${name}-${tag}`;
}

/** The lines of a .jsonl file; a line cut in the middle (a disk pulled out) is skipped. */
function readLines(file) {
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch { return []; }
  const out = [];
  for (const line of text.split('\n')) {
    if (!line) continue;
    try { const e = JSON.parse(line); if (e && typeof e.p === 'string') out.push(e); } catch { /* cut short */ }
  }
  return out;
}

class FolderIndex {
  /**
   * @param {string} root the collection's folder
   * @param {{ machine?: string, now?: () => number }} [opts]
   */
  constructor(root, opts = {}) {
    this.root = root;
    this.machine = opts.machine || machineId();
    this.now = opts.now || Date.now;
    this.dir = path.join(root, DIR, SUB);
    this.journal = path.join(this.dir, `${this.machine}.jsonl`);
    this.map = new Map();      // key → line
    this.pending = [];         // lines not written yet
    this.journalLines = 0;
    this.timer = null;
    this.writing = Promise.resolve();
    this.writable = null;      // decided on the first write
    this.loaded = false;
    this.retry = opts.retry !== false;   // lines kept for a later write while the catalog folder is not there yet
  }

  /** Reads the base and every computer's journal; the newest line of a file wins. */
  load() {
    this.map.clear();
    const files = [];
    try { for (const n of fs.readdirSync(this.dir)) if (n.endsWith('.jsonl')) files.push(n); } catch { /* no index yet */ }
    files.sort((a, b) => (a === BASE ? -1 : b === BASE ? 1 : a.localeCompare(b)));
    for (const n of files) {
      const lines = readLines(path.join(this.dir, n));
      if (n === `${this.machine}.jsonl`) {
        this.journalLines = lines.length;
        // the last write of this computer was cut (a disk pulled out): the next line starts on a line of its own
        try { const fd = fs.openSync(path.join(this.dir, n), 'r'); const size = fs.fstatSync(fd).size; const b = Buffer.alloc(1); if (size) fs.readSync(fd, b, 0, 1, size - 1); fs.closeSync(fd); this.torn = size > 0 && b[0] !== 10; } catch { this.torn = false; }
      }
      for (const e of lines) this.#take(e);
    }
    this.loaded = true;
    return this;
  }

  #take(e) {
    const k = keyOf(e.p);
    const cur = this.map.get(k);
    if (cur && (Number(cur.at) || 0) > (Number(e.at) || 0)) return;
    // a file gone stays as a mark: an older line of it, still in another computer's journal, must not bring it back
    this.map.set(k, e);
  }

  get size() { let n = 0; for (const e of this.map.values()) if (!e.x) n++; return n; }

  /**
   * What the index says of a file as it is now: { q, h, fresh } — fresh: size and date match; not fresh: only the
   * size does (the caller checks the quick hash, see `confirm`). null: nothing known, or the file changed.
   */
  lookup(rel, size, mtime) {
    const e = this.map.get(keyOf(rel));
    if (!e || e.x || e.s !== size) return null;
    return { q: e.q || null, h: e.h || null, fresh: Math.abs((Number(e.m) || 0) - mtime) <= SAME_TIME_MS, by: e.by, at: e.at };
  }

  /** The file kept its size and content (its quick hash) but not its date: the line is kept, with the new date. */
  confirm(rel, size, mtime, quick) {
    const e = this.map.get(keyOf(rel));
    if (!e || e.x || e.s !== size || !e.q || e.q !== quick) return null;
    this.put(rel, { size, mtime, q: e.q, h: e.h });
    return e.h || null;
  }

  /** What was worked out about a file (a quick hash, a full one, or both). */
  put(rel, { size, mtime, q = null, h = null }) {
    const p = normRel(rel);
    const was = this.map.get(keyOf(p));
    const old = was && !was.x ? was : null;
    // what was known stays when only part of it is new (the same file: the same size and date)
    const same = old && old.s === size && Math.abs((Number(old.m) || 0) - mtime) <= SAME_TIME_MS;
    const line = { p, s: size, m: Math.round(mtime), ...(q || (same && old.q) ? { q: q || old.q } : {}), ...(h || (same && old.h) ? { h: h || old.h } : {}), by: this.machine, at: this.now() };
    if (old && old.s === line.s && old.m === line.m && old.q === line.q && old.h === line.h) return;
    this.map.set(keyOf(p), line);
    this.#queue(line);
  }

  /** The file is not in the folder any more. */
  drop(rel) {
    const k = keyOf(rel);
    const e = this.map.get(k);
    if (!e || e.x) return;
    const line = { p: normRel(rel), x: 1, by: this.machine, at: this.now() };
    this.map.set(k, line);
    this.#queue(line);
  }

  #queue(line) {
    this.pending.push(line);
    if (this.pending.length >= FLUSH_LINES) this.flush();
    else if (!this.timer) { this.timer = setTimeout(() => { this.timer = null; this.flush(); }, FLUSH_MS); this.timer.unref?.(); }
  }

  /** Can this computer write in the folder's .lionphotos (a locked card, a read-only share cannot)? */
  #canWrite() {
    if (this.writable !== null) return this.writable;
    // no catalog folder (yet: the collection's is made after its first scan): not now, asked again later
    let isDir = false;
    try { isDir = fs.statSync(path.join(this.root, DIR)).isDirectory(); } catch { /* not there */ }
    if (!isDir) return false;
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      fs.accessSync(this.dir, fs.constants.W_OK);
      this.writable = true;
    } catch { this.writable = false; }
    return this.writable;
  }

  /** The lines not written yet, added to this computer's journal. */
  flush() {
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    if (!this.pending.length) return this.writing;
    const lines = this.pending.splice(0);
    this.writing = this.writing.then(async () => {
      if (!this.#canWrite()) {
        // kept for a later write while the folder may still get its catalog folder (not when it cannot be written)
        if (this.retry && this.writable === null && this.pending.length < 200000) { this.pending.unshift(...lines); if (!this.timer) { this.timer = setTimeout(() => { this.timer = null; this.flush(); }, 30000); this.timer.unref?.(); } }
        return;
      }
      try {
        await fs.promises.appendFile(this.journal, (this.torn ? '\n' : '') + lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
        this.torn = false;
        this.journalLines += lines.length;
      } catch { this.writable = false; return; }
      if (this.journalLines >= COMPACT_LINES) await this.compact().catch(() => {});
    });
    return this.writing;
  }

  /** The same, at once (the app is closing). */
  flushSync() {
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    if (!this.pending.length || !this.#canWrite()) { this.pending = []; return; }
    try { fs.appendFileSync(this.journal, (this.torn ? '\n' : '') + this.pending.map((l) => JSON.stringify(l)).join('\n') + '\n'); this.torn = false; } catch { /* the next session works it out again */ }
    this.pending = [];
  }

  /**
   * Everything folded into the base: the other computers' journals are read again first (they may have added
   * lines since), the base is written under a temporary name and put in place, then this computer's journal is
   * emptied. The other journals are left as they are (their computers may be writing them).
   * @param {(rel: string) => boolean} [alive] files that are still there (the others are left out of the base)
   */
  async compact(alive) {
    if (!this.#canWrite()) return false;
    const mine = this.pending.splice(0);
    const fresh = new FolderIndex(this.root, { machine: this.machine, now: this.now }).load();
    for (const l of mine) fresh.#take(l);
    for (const [k, e] of this.map) { const o = fresh.map.get(k); if (!o || (Number(o.at) || 0) < (Number(e.at) || 0)) fresh.map.set(k, e); }
    const lines = [];
    // the marks of files gone are kept a while (another computer's journal may still name them), then forgotten
    const forget = this.now() - 180 * 86400000;
    for (const e of fresh.map.values()) {
      if (e.x ? (Number(e.at) || 0) < forget : alive && !alive(e.p)) continue;
      lines.push(JSON.stringify(e));
    }
    const base = path.join(this.dir, BASE);
    const tmp = `${base}.${this.machine}.${process.pid}.tmp`;
    await fs.promises.writeFile(tmp, lines.join('\n') + (lines.length ? '\n' : ''));
    await fs.promises.rename(tmp, base);
    await fs.promises.rm(this.journal, { force: true });
    this.journalLines = 0;
    this.map = fresh.map;
    return true;
  }
}

module.exports = { FolderIndex, normRel, keyOf, machineId, readLines, DIR, SUB, BASE, SAME_TIME_MS };
