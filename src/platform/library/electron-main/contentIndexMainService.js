/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The content index of the open collection (see node/folderIndex.js): what each file IS (its hashes), kept in
// the collection's own folder so a sync, or another computer, does not have to read the photos again.
//
// Filled in two ways:
//   - free: a photo whose thumbnail was just made from the whole file (a JPEG, a PNG…) is still in the system's
//     memory, so it is hashed right away — no second read of the disk;
//   - in the background, the rest: one file at a time, only while no thumbnail is waiting, nobody is scrolling,
//     and the computer is not on battery; it can be paused. Files with a "twin" of the same size first (only
//     those can tie in a sync), then the others.
// What the catalog of this computer already knew (the hashes of Repeated files) goes into the index, and what
// the index brings (made by another computer) goes into the catalog. A file whose size changed is worked out
// again; one that only changed date is checked by its quick hash.
const fs = require('fs');
const path = require('path');
const { FolderIndex, normRel } = require('../node/folderIndex');
const { partialHash, fullHash } = require('../../duplicates/node/duplicateFinder');
const { SIDECARS } = require('../../operations/node/photoSets');
const { scanMedia } = require('../node/scanner');
const { Eta } = require('../node/eta');

const IDLE_RETRY_MS = 2500;
const WARM_MAX_BYTES = 60 * 1024 * 1024;   // the thumbnail of a picture this size read the whole file
const WARM_DECODERS = new Set(['image', 'tiff']);

class ContentIndexMainService {
  constructor(library, thumbs, uiContents) {
    this.library = library;
    this.thumbs = thumbs;
    this.uiContents = uiContents;
    this.index = null;
    this.root = null;
    this.rootId = null;
    this.queue = [];          // media ids, in order
    this.queued = new Set();
    this.warm = [];           // just thumbnailed: hashed first, even while thumbnails are made
    this.total = 0;
    this.done = 0;
    this.busy = false;
    this.timer = null;
    this.gen = 0;
    this.disposed = false;
    this.rebuilding = false;
    this.eta = new Eta();            // the background work's pace
    this.sizes = new Map();          // id → size, of the files still queued
    this.leftBytes = 0;
    this.rebuildToken = 0;
    library.onDidOpen(({ root }) => this.#open(root));
    library.onDidScan((s) => { if (s.rootId === library.rootId && !s.folder && !s.cancelled) this.#afterScan(s.rootId); });
    // a photo's thumbnail was just made from the whole file: it is in memory now
    thumbs.onThumbMade = (row, how) => {
      if (!this.index || row.root_id !== this.rootId || !WARM_DECODERS.has(how) || row.size > WARM_MAX_BYTES) return;
      if (this.#valid(row)) return;
      this.warm.push(row.id);
      this.#kick();
    };
  }

  get db() { return this.library.db; }
  get paused() { return this.db.setting('index.paused') === '1'; }

  registerChannels(ipc) {
    ipc.handle('contentIndex:status', () => this.status());
    // "Redo the indexing" (Sync with the master): each folder's index brought up to date, file by file
    ipc.handle('contentIndex:rebuild', (e, folders) => this.rebuild(e.sender, Array.isArray(folders) ? folders : []));
    ipc.handle('contentIndex:cancelRebuild', () => { this.rebuildToken++; return true; });
    // paused: stopped now, kept to be continued later — after the computer was turned off too
    ipc.handle('contentIndex:pauseRebuild', () => { this.pausing = true; this.rebuildToken++; return true; });
    ipc.handle('contentIndex:rebuildState', () => this.rebuildState());
    ipc.handle('contentIndex:forgetRebuild', () => { this.#saveRebuild(null); return null; });
    ipc.handle('contentIndex:setPaused', (_e, on) => { this.db.setSetting('index.paused', on ? '1' : '0'); this.#kick(); this.#tell(); return this.status(); });
  }

  status() {
    const battery = onBattery();
    return {
      total: this.total, done: this.done, pending: this.queue.length + this.warm.length,
      // the work still to do, in time (only while it runs: waiting for the person does not count)
      etaMs: this.eta.left(this.queue.length + this.warm.length, this.leftBytes),
      paused: this.paused, battery, running: this.busy, entries: this.index?.size || 0,
      // false: the folder cannot be written (a locked card, a read-only share): the index stays in this computer's catalog
      writable: this.index ? this.index.writable !== false : null,
    };
  }

  /** The index of a folder: the open collection's own (live), or another one read now. */
  indexFor(root) {
    if (this.index && this.root && path.resolve(root).toLowerCase() === path.resolve(this.root).toLowerCase()) return this.index;
    return new FolderIndex(root, { retry: false }).load();
  }

  // ------------------------------------------------------------------ the collection
  #open(root) {
    this.#close();
    this.gen++;
    this.root = root;
    this.rootId = null;
    this.index = new FolderIndex(root).load();
    this.queue = []; this.queued.clear(); this.warm = []; this.total = 0; this.done = 0;
    this.#tell();
  }

  #close() {
    if (!this.index) return;
    try { this.index.flushSync(); } catch { /* worked out again next time */ }
    this.index = null;
  }

  #valid(row) { return !!row.hash && row.hash_size === row.size && row.hash_mtime === row.mtime; }

  /** After a full scan: the catalog and the index tell each other what they know; the rest is queued. */
  #afterScan(rootId) {
    if (!this.index || this.db.closed) return;
    this.rootId = rootId;
    const rows = this.db.hashRows(rootId);
    // the files gone from the folder leave the index (the edit files next to the photos, which the catalog does
    // not list, stay: a comparison of folders keeps them)
    const live = new Set(rows.map((r) => normRel(path.relative(this.root, r.path)).toLowerCase()));
    for (const [k, e] of [...this.index.map]) {
      const ext = k.slice(k.lastIndexOf('.') + 1);
      if (!e.x && !live.has(k) && !SIDECARS.has(ext)) this.index.drop(e.p);
    }
    const toCatalog = [];
    const bySize = new Map();
    const todo = [];
    for (const r of rows) {
      const rel = path.relative(this.root, r.path);
      const known = this.index.lookup(rel, r.size, r.mtime);
      if (this.#valid(r)) {
        if (!known?.h || !known.fresh) this.index.put(rel, { size: r.size, mtime: r.mtime, h: r.hash, q: known?.fresh ? known.q : null });
        continue;
      }
      if (known?.fresh && known.h) { toCatalog.push({ path: r.path, size: r.size, mtime: r.mtime, hash: known.h }); continue; }
      todo.push(r);
      bySize.set(r.size, (bySize.get(r.size) || 0) + 1);
    }
    if (toCatalog.length) { try { this.db.saveHashes(toCatalog); } catch { /* next time */ } }
    // the files with a twin of the same size first, the newest first among each
    todo.sort((a, b) => Number(bySize.get(b.size) > 1) - Number(bySize.get(a.size) > 1) || b.mtime - a.mtime);
    this.queue = todo.map((r) => r.id);
    this.sizes = new Map(todo.map((r) => [r.id, r.size]));
    this.leftBytes = todo.reduce((n, r) => n + r.size, 0);
    this.eta.reset();
    this.queued = new Set(this.queue);
    this.total = rows.length;
    this.done = rows.length - todo.length;
    this.index.flush();
    this.#tell();
    this.#kick();
  }

  // ------------------------------------------------------------------ the work, one file at a time
  #kick(delay = 0) {
    if (this.disposed || this.timer) return;
    this.timer = setTimeout(() => { this.timer = null; this.#step(); }, delay);
    this.timer.unref?.();
  }

  /** May the background work go on now? (a just-thumbnailed photo goes on anyway, unless paused) */
  #mayRun(warm) {
    if (this.paused || this.db.closed || !this.index) return false;
    if (warm) return true;
    if (onBattery()) return false;
    const s = this.thumbs.status();
    if (s.thumbPending > 0 || s.previewPending > 0) return false;
    if ((this.thumbs.holdUntil || 0) > Date.now()) return false;   // the person is scrolling
    return !this.library.scanning;
  }

  async #step() {
    if (this.busy || this.disposed) return;
    const warm = this.warm.length > 0;
    if (!warm && !this.queue.length) return;
    if (!this.#mayRun(warm)) { if (!this.paused) this.#kick(IDLE_RETRY_MS); return; }
    const id = warm ? this.warm.shift() : this.queue.shift();
    this.busy = true;
    const gen = this.gen;
    const t0 = Date.now();
    try {
      const row = this.db.get(id);
      if (row && !this.#valid(row)) { await this.#hash(row, gen); if (gen === this.gen) this.eta.add(row.size, Date.now() - t0); }
    } catch (err) {
      console.warn('content index', err?.message || err);
    } finally {
      this.busy = false;
      if (gen === this.gen && this.queued.delete(id)) { this.done++; this.leftBytes = Math.max(0, this.leftBytes - (this.sizes.get(id) || 0)); this.sizes.delete(id); }
    }
    this.#tell();
    // a breath between files: the window and the disk stay free for the person
    this.#kick(warm ? 0 : 15);
  }

  async #hash(row, gen) {
    const st = await fs.promises.stat(row.path).catch(() => null);
    if (!st || gen !== this.gen) return;
    const size = st.size;
    const mtime = Math.round(st.mtimeMs);
    if (size !== row.size || mtime !== row.mtime) return; // changed since the scan: the next scan queues it again
    const rel = path.relative(this.root, row.path);
    const known = this.index.lookup(rel, size, mtime);
    const q = await partialHash(row.path, size);
    if (gen !== this.gen) return;
    // the same size and content, another date (another time zone, a copy that did not keep it): kept
    let h = known && !known.fresh ? this.index.confirm(rel, size, mtime, q) : null;
    if (!h) h = await fullHash(row.path, () => {}, () => this.disposed || gen !== this.gen);
    if (!h || gen !== this.gen || this.db.closed) return;
    this.db.saveHashes([{ path: row.path, size, mtime, hash: h }]);
    this.index.put(rel, { size, mtime, q, h });
  }

  #tell() {
    if (this.tellTimer) return;
    this.tellTimer = setTimeout(() => {
      this.tellTimer = null;
      const ui = this.uiContents?.();
      if (!this.disposed && ui && !ui.isDestroyed()) ui.send('contentIndex:progress', this.status());
    }, 400);
    this.tellTimer.unref?.();
  }

  // ------------------------------------------------------------------ redoing the index of folders
  /**
   * Brings the content index of each folder up to date — when its indexing stopped half way (the app closed, the
   * disk was pulled out), or for a folder that is not the open collection (the master on an external disk): every
   * file is listed; a line that still matches its file (size and date, or the quick hash when only the date
   * moved) is kept; the others are worked out again; the files gone leave the index. Nothing else in the folders
   * changes. One folder, one file at a time; can be stopped (what was done is kept).
   */
  /**
   * A redoing of the indexes that did not end (paused, or the app closed in the middle): what to continue.
   * { folders, left: the folders not finished, name, done, total, at, paused }
   */
  rebuildState() {
    if (this.db.closed) return null;
    try {
      const st = JSON.parse(this.db.setting('index.rebuild') || 'null');
      if (!st || !Array.isArray(st.left) || !st.left.length) return null;
      // still running here: this is the one going on; otherwise it stopped when the app closed: paused
      return { ...st, paused: !this.rebuilding };
    } catch { return null; }
  }

  #saveRebuild(st) {
    if (this.db.closed) return;
    try { this.db.setSetting('index.rebuild', st ? JSON.stringify(st) : ''); } catch { /* only a convenience */ }
  }

  async rebuild(sender, folders) {
    if (this.rebuilding) throw new Error('busy');
    this.pausing = false;
    const token = ++this.rebuildToken;
    const stop = () => token !== this.rebuildToken || this.disposed;
    const tell = (p) => { if (!sender.isDestroyed()) sender.send('contentIndex:rebuildProgress', p); };
    this.rebuilding = true;
    const out = [];
    // kept as it goes: if it is paused, or the computer is turned off, it continues from the folder it was in
    const all = folders.slice(0, 2).filter((f) => typeof f === 'string' && path.isAbsolute(f)).map((f) => path.resolve(f));
    const state = { folders: all, left: [...all], name: '', done: 0, total: 0, at: Date.now() };
    this.#saveRebuild(state);
    let lastSave = 0;
    try {
      for (const raw of all) {
        if (typeof raw !== 'string' || !path.isAbsolute(raw)) continue;
        const root = path.resolve(raw);
        const name = path.basename(root) || root;
        Object.assign(state, { name, done: 0, total: 0 });
        if (!(await fs.promises.stat(root).catch(() => null))?.isDirectory()) { out.push({ folder: root, error: 'missing' }); state.left = state.left.filter((x) => x !== root); continue; }
        try { await fs.promises.mkdir(path.join(root, '.lionphotos', 'index'), { recursive: true }); } catch { /* read-only: worked out, not kept */ }
        const live = this.index && this.root && root.toLowerCase() === path.resolve(this.root).toLowerCase();
        const index = live ? this.index : new FolderIndex(root, { retry: false }).load();
        this.rebuildIndex = live ? null : index;
        // every file of the folder (and the edit files next to the photos)
        const files = [];
        tell({ folder: root, name, stage: 'scan', done: 0, total: 0 });
        await scanMedia(root, { maxDepth: null, extraExts: SIDECARS, isCancelled: stop, onBatch: (b) => { for (const r of b) files.push(r); },
          onProgress: () => tell({ folder: root, name, stage: 'scan', done: files.length, total: 0 }) });
        if (stop()) break;
        let kept = 0, worked = 0, failed = 0, done = 0;
        let last = 0;
        // what this folder still needs: the files its index does not know as they are now (read, the others not)
        const eta = new Eta();
        let leftFiles = 0, leftBytes = 0;
        for (const f of files) { const k = index.lookup(path.relative(root, f.path), f.size, f.mtime); if (!(k?.fresh && k.h)) { leftFiles++; leftBytes += f.size; } }
        const more = all.indexOf(root) < all.length - 1;   // another folder comes after this one
        const hashes = [];
        for (const f of files) {
          if (stop()) break;
          const rel = path.relative(root, f.path);
          const known = index.lookup(rel, f.size, f.mtime);
          try {
            if (known?.fresh && known.h) kept++;
            else {
              const t0 = Date.now();
              leftFiles--; leftBytes -= f.size;
              const q = await partialHash(f.path, f.size);
              let h = known && !known.fresh ? index.confirm(rel, f.size, f.mtime, q) : null;
              if (!h) h = await fullHash(f.path, () => {}, stop);
              if (h) { index.put(rel, { size: f.size, mtime: f.mtime, q, h }); hashes.push({ path: f.path, size: f.size, mtime: f.mtime, hash: h }); worked++; }
              eta.add(f.size, Date.now() - t0);
            }
          } catch { failed++; }
          done++;
          const now = Date.now();
          if (now - last > 200) { last = now; tell({ folder: root, name, stage: 'hash', done, total: files.length, current: f.name, etaMs: eta.left(leftFiles, leftBytes), more }); }
          if (now - lastSave > 3000) { lastSave = now; Object.assign(state, { done, total: files.length, at: now }); this.#saveRebuild(state); }
          if (hashes.length >= 200 && !this.db.closed) { try { this.db.saveHashes(hashes.splice(0)); } catch { hashes.length = 0; } }
        }
        if (hashes.length && !this.db.closed) { try { this.db.saveHashes(hashes); } catch { /* only the catalog's files keep it */ } }
        // the files gone leave the index (only after a whole pass)
        if (!stop()) {
          const present = new Set(files.map((f) => normRel(path.relative(root, f.path)).toLowerCase()));
          for (const [k, e] of [...index.map]) if (!e.x && !present.has(k)) index.drop(e.p);
        }
        await index.flush();
        await index.compact().catch(() => {});
        out.push({ folder: root, files: files.length, kept, worked, failed, done, stopped: stop(), writable: index.writable !== false });
        this.rebuildIndex = null;
        if (stop()) { Object.assign(state, { done, total: files.length, at: Date.now() }); break; }
        state.left = state.left.filter((x) => x !== root);   // this folder is finished
      }
      // finished: nothing to continue; paused (or the app closing): kept, to continue later; stopped: forgotten
      if (!state.left.length || (!this.pausing && !this.disposed)) this.#saveRebuild(null);
      else this.#saveRebuild(state);
    } finally {
      this.rebuilding = false;
      tell({ stage: 'done' });
      this.#tell();
    }
    // the open collection: what the background work still had queued may be done now
    if (this.rootId) this.#afterScan(this.rootId);
    return out;
  }

  /** What a comparison of folders worked out (Sync with the master): kept in each folder's index. */
  record(root, list) {
    if (!list?.length) return;
    const index = this.indexFor(root);
    for (const f of list) index.put(path.relative(root, f.path), { size: f.size, mtime: f.mtime, q: f.q || null, h: f.hash || null });
    if (index !== this.index) index.flush().catch(() => {});
  }

  dispose() {
    this.disposed = true;
    // a folder being indexed again (not the open collection's): what it worked out is written before closing
    try { this.rebuildIndex?.flushSync(); } catch { /* worked out again next time */ }
    clearTimeout(this.timer);
    clearTimeout(this.tellTimer);
    this.#close();
  }
}

/** On battery (Electron's power monitor; never on battery where it cannot tell). */
function onBattery() {
  try { return !!require('electron').powerMonitor?.isOnBatteryPower?.(); } catch { return false; }
}

module.exports = { ContentIndexMainService, normRel };
