/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// "Sync with the master": two folders, one of them the master. What the other folder has and the master has
// not goes to the master:
//   1. the photos (compared by content, wherever they are — node/folderCompare.js), copied into the same
//      folders and subfolders they are in, each copy checked (SHA-256), never over an existing file;
//   2. what was made of the photos in LionPhotos — the other folder's .lionphotos catalog merged into the
//      master's (library/node/catalogMerge.js): albums, people, labels, marks, descriptions, adjustments.
//      A photo edited differently on the two sides keeps both editions (an editing conflict), the most recent
//      in use.
// Looking (analyze) only reads. Syncing is an operation with the typed code ("syncMaster"); the copies run in
// the background, and the window then asks for the catalogs to be merged (after reading the new files, when
// the master is the open collection). Nothing is ever removed from either folder.
'use strict';
const { sourcesOf } = require('../../library/node/sourceKind');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { compareFolders } = require('../node/folderCompare');
const { partialHash, fullHash, EDGE } = require('../../duplicates/node/duplicateFinder');
const { copyVerified } = require('../node/copyVerified');
const { mergeCatalogs } = require('../../library/node/catalogMerge');
const { exportCatalog, FORMAT, README } = require('../../library/node/portableCatalog');
const { t, tn, formatBytes } = require('../../nls/common/nls');

const DIR = '.lionphotos';
const PREVIEW = 8;
const LOCK_STALE_MS = 10 * 60 * 1000;
const LIST_MAX = 5000; // rows sent to the window (the counts are always whole)

const inside = (root, p) => p === root || p.startsWith(root.endsWith(path.sep) ? root : root + path.sep);
const relKey = (rel) => String(rel).split(path.sep).join('/').normalize('NFC');
const lower = (rel) => relKey(rel).toLowerCase();
const exists = (p) => fs.promises.lstat(p).then(() => true, () => false);
const readJson = async (file) => { try { return JSON.parse(await fs.promises.readFile(file, 'utf8')); } catch { return null; } };

/** A free name for `p` ("name (2).jpg"…), not taken on the disk nor by this run. */
async function uniquePath(p, taken) {
  const free = async (c) => !taken.has(c.toLowerCase()) && !(await exists(c));
  if (await free(p)) return p;
  const dir = path.dirname(p), ext = path.extname(p), base = path.basename(p, ext);
  for (let i = 2; i < 10000; i++) { const c = path.join(dir, `${base} (${i})${ext}`); if (await free(c)) return c; }
  throw new Error('no free name');
}

/** Another computer has this folder's collection open (a fresh .lionphotos/lock of another host): its name, or null. */
function foreignLock(root) {
  try {
    const file = path.join(root, DIR, 'lock');
    const lock = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!lock || lock.host === os.hostname()) return null;
    const age = Math.min(Date.now() - (Number(lock.at) || 0), Date.now() - fs.statSync(file).mtimeMs);
    return age < LOCK_STALE_MS ? String(lock.host || '?').slice(0, 80) : null;
  } catch { return null; }
}

/** A folder's catalog written (each file under a temporary name first, the previous one kept as .bak). */
async function writeFolderCatalog(root, { catalog, faces }, appVersion) {
  const dir = path.join(root, DIR);
  await fs.promises.mkdir(dir, { recursive: true });
  const put = async (name, text) => {
    const file = path.join(dir, name);
    const tmp = `${file}.${process.pid}-${Date.now()}-m.tmp`;
    await fs.promises.writeFile(tmp, text);
    if (await exists(file)) await fs.promises.copyFile(file, `${file}.bak`).catch(() => {});
    await fs.promises.rename(tmp, file);
  };
  const mark = async (name, text) => { const file = path.join(dir, name); if (!(await exists(file))) await fs.promises.writeFile(file, text).catch(() => {}); };
  await mark('README.txt', README);
  await mark('.nomedia', '');
  await mark('.metadata_never_index', '');
  if (process.platform === 'win32') execFile('attrib', ['+h', '+i', dir], { windowsHide: true }, () => {});
  await put('catalog.json', JSON.stringify(catalog));
  if (faces) await put('faces.json', JSON.stringify(faces));
  const old = await readJson(path.join(dir, 'collection.json'));
  await put('collection.json', JSON.stringify({
    app: 'LionPhotos', format: 1, id: old?.id || crypto.randomUUID(), name: path.basename(root),
    createdAt: old?.createdAt || catalog.updatedAt, updatedAt: catalog.updatedAt, updatedBy: os.hostname(), appVersion,
    files: { catalog: 'catalog.json', faces: 'faces.json' },
  }, null, 2));
}

class SyncMainService {
  /**
   * @param {any} library @param {any} portable the open collection's folder catalog @param {any} ops the operations
   *   with the typed code @param {() => any} uiContents the window @param {string} appVersion
   */
  constructor(library, portable, ops, uiContents, appVersion = '', contentIndex = null) {
    this.library = library;
    this.contentIndex = contentIndex;   // each folder's content index: what is known there is not read again
    this.portable = portable;
    this.uiContents = uiContents;
    this.appVersion = appVersion;
    this.session = null;
    this.token = 0;
    ops.register('syncMaster', { plan: (p) => this.#plan(p || {}), run: (plan) => this.#run(plan) });
  }

  get db() { return this.library.db; }

  registerChannels(ipc) {
    ipc.handle('sync:analyze', (e, opts) => this.analyze(e.sender, opts || {}));
    ipc.handle('sync:cancel', () => { this.token++; return true; });
    ipc.handle('sync:merge', (_e, sessionId) => this.merge(sessionId));
    ipc.handle('sync:deletedToLimbo', (_e, id, rels) => this.deletedToLimbo(String(id || ''), Array.isArray(rels) ? rels : null));
    // what the sync would do, as a report, with nothing copied or written (the real sync may follow)
    ipc.handle('sync:simulate', (_e, sessionId) => this.simulate(sessionId));
    // the history of syncs and the report of one (each photo with where it is in this computer's catalog, if it is)
    // has each folder its content index (.lionphotos/index) yet? (the analysis makes it when not)
    ipc.handle('sync:indexState', (_e, folders) => Object.fromEntries((Array.isArray(folders) ? folders : []).slice(0, 4).map((f) => [f, indexState(f)])));
    // where each folder is (this computer's disk, an external disk, a cloud drive, the network): its icon on the page
    ipc.handle('sync:sources', async (_e, folders) => {
      const list = (Array.isArray(folders) ? folders : []).filter((f) => typeof f === 'string' && path.isAbsolute(f)).slice(0, 4);
      const where = await sourcesOf(list).catch(() => new Map());
      return Object.fromEntries(list.map((f) => [f, where.get(f) || null]));
    });
    // the photos of a report that a chart or a label stands for (a month, a year, a label made): a gallery
    ipc.handle('sync:reportPhotos', (_e, id, filter) => this.reportPhotos(id, filter || {}));
    ipc.handle('sync:history', () => (this.db.closed ? [] : this.db.listSyncReports()));
    ipc.handle('sync:report', (_e, id) => this.report(Number(id)));
  }

  #tell(channel, msg) { const ui = this.uiContents?.(); if (ui && !ui.isDestroyed()) ui.send(channel, msg); }

  async #folder(p) {
    if (typeof p !== 'string' || !path.isAbsolute(p)) throw new Error(t('main.backup.errors.noFolder'));
    const abs = path.resolve(p);
    const st = await fs.promises.stat(abs).catch(() => null);
    if (!st?.isDirectory()) throw new Error(t('main.backup.errors.noFolder'));
    return fs.promises.realpath(abs).catch(() => abs);
  }

  /** A folder's content index (the open collection's is the live one). */
  #index(root) {
    try { return this.contentIndex ? this.contentIndex.indexFor(root) : null; } catch { return null; }
  }

  /** The hashes worked out by a comparison, kept in the index of the folder each file is in. */
  #keep(m, s, res) {
    if (!this.contentIndex) return;
    const by = new Map();
    for (const f of [...(res.quick || []), ...(res.fresh || [])]) by.set(f.path, { ...by.get(f.path), ...f });
    const mine = [], theirs = [];
    const ml = m.toLowerCase() + path.sep;
    for (const f of by.values()) (f.path.toLowerCase().startsWith(ml) ? mine : theirs).push(f);
    try { this.contentIndex.record(m, mine); this.contentIndex.record(s, theirs); } catch (err) { console.warn('content index', err?.message || err); }
  }

  /** Is this folder the collection open now? */
  #isOpen(root) { const cur = this.library.currentRoot; return !!cur && path.resolve(cur).toLowerCase() === root.toLowerCase(); }

  /**
   * The catalog a folder travels with: what its .lionphotos says — after this computer wrote what it had not
   * written yet, when the folder is the open collection (or straight from this computer's catalog, when the
   * person keeps the catalog only here).
   */
  async #catalogOf(root) {
    if (this.#isOpen(root) && this.library.rootId && !this.db.closed) {
      if (this.portable?.usable) await this.portable.flush().catch(() => {});
      else if (this.portable && !this.portable.enabled) { const out = exportCatalog(this.db.db, this.library.currentRoot, this.library.rootId); return { catalog: out.catalog, faces: out.faces }; }
    }
    const catalog = await readJson(path.join(root, DIR, 'catalog.json'));
    if (catalog && catalog.format > FORMAT) throw new Error(t('main.sync.errors.newer', { folder: path.basename(root) }));
    return { catalog, faces: catalog ? await readJson(path.join(root, DIR, 'faces.json')) : null };
  }

  // ------------------------------------------------------------------ looking (only reads)
  /** @param {{ master:string, source:string, exact?:boolean }} o */
  async analyze(sender, { master, source, exact }) {
    const m = await this.#folder(master);
    const s = await this.#folder(source);
    if (m.toLowerCase() === s.toLowerCase()) throw new Error(t('main.sync.errors.same'));
    if (inside(m.toLowerCase(), s.toLowerCase()) || inside(s.toLowerCase(), m.toLowerCase())) throw new Error(t('main.backup.errors.nested'));
    const token = ++this.token;
    const db = this.db;
    // a folder with no content index yet gets its place for one now (.lionphotos/index): as told on the page
    for (const f of [m, s]) await makeIndexDir(f, this.appVersion);
    // what each folder's own index already knows (worked out here or by another computer): not read again
    const idx = { m: this.#index(m), b: this.#index(s) };
    const look = (f) => idx[f.side]?.lookup(f.rel, f.size, f.mtime) || null;
    const res = await compareFolders({
      master: m, backup: s, exact: !!exact,
      cache: {
        get: (f) => { const e = look(f); return (e?.fresh && e.h) || (db.closed ? null : db.cachedHash(f)); },
        quick: (f) => { const e = look(f); return e?.fresh ? e.q : null; },
        stale: (f) => { const e = look(f); return e && !e.fresh ? e : null; },
      },
      onProgress: (p) => { if (!sender.isDestroyed()) sender.send('sync:progress', p); },
      isCancelled: () => token !== this.token,
    });
    if (res.cancelled) return { cancelled: true };
    if (res.fresh.length && !db.closed) { try { db.saveHashes(res.fresh); } catch { /* only files of the catalog keep it */ } }
    // what was worked out now goes into each folder's index (when the folder has a catalog folder of its own)
    this.#keep(m, s, res);

    // where each of the other folder's files is (or will be) in the master
    const map = new Map();
    const masterFolders = new Set();
    const foldersOf = (rel) => { const parts = lower(rel).split('/'); const out = []; for (let i = 1; i < parts.length; i++) out.push(parts.slice(0, i).join('/')); return out; };
    for (const g of res.both) for (const f of g.master) for (const d of foldersOf(f.rel)) masterFolders.add(d);
    for (const f of res.onlyMaster) for (const d of foldersOf(f.rel)) masterFolders.add(d);
    // a photo is the same photo by its content, wherever it is on each side: its data goes to where the master has it
    const srcOf = new Map();   // master rel (lower case) → where the other folder has it, when somewhere else
    for (const g of res.both) {
      for (const b of g.backup) {
        const same = g.master.find((x) => lower(x.rel) === lower(b.rel));
        const at = relKey((same || g.master[0]).rel);
        map.set(lower(b.rel), at);
        if (!same && !srcOf.has(lower(at))) srcOf.set(lower(at), relKey(b.rel));
      }
    }
    const copies = [];
    const taken = new Set();
    const newFolders = new Set();
    for (const f of res.onlyBackup) {
      const target = path.join(m, f.rel);
      if (!inside(m, target)) continue;
      const dst = await uniquePath(target, taken);
      taken.add(dst.toLowerCase());
      const rel = relKey(path.relative(m, dst));
      copies.push({ src: f.path, dst, rel, from: relKey(f.rel), size: f.size, name: f.name, folder: f.folder, ext: f.ext, kind: f.kind, mtime: f.mtime });
      map.set(lower(f.rel), rel);
      for (const d of foldersOf(rel)) if (!masterFolders.has(d)) newFolders.add(d);
    }

    // what the catalogs would become (nothing written)
    const theirs = await this.#catalogOf(s);
    const mine = await this.#catalogOf(m);
    if (token !== this.token) return { cancelled: true };
    const names = { master: path.basename(m) || m, source: path.basename(s) || s };
    const dry = theirs.catalog ? mergeCatalogs({ master: mine.catalog, masterFaces: mine.faces, source: theirs.catalog, sourceFaces: theirs.faces, map, newFolders, names }) : null;

    // what LionPhotos sent to the Recycle Bin in the other folder and the master still has (asked at the end) —
    // only among the master's files the other folder has nothing like (a copy still there keeps it out)
    const deleted = await this.#deletedIn(s, m, res.onlyMaster, mine.catalog, token);
    if (token !== this.token) return { cancelled: true };
    this.session = { id: crypto.randomUUID(), master: m, source: s, copies, map, newFolders, names, hasCatalog: !!theirs.catalog, done: null, preview: dry?.stats || null, srcOf, deleted,
      matched: res.both.reduce((n, g) => n + g.backup.length, 0) };
    this.deletedOffer = deleted.length ? { id: this.session.id, master: m, files: deleted } : null;
    const row = (c) => {
      const r = db.closed ? null : db.getByPath(c.src);
      const thumb = r && r.thumb_state === 1 && r.thumb_size === r.size && r.thumb_mtime === r.mtime;
      const dir = path.posix.dirname(c.rel);
      // where it is now (in the other folder) and where it goes in the master — a folder the master does not have yet is new
      return { rel: c.rel, from: c.from, name: c.name, folder: c.folder, ext: c.ext, kind: c.kind, size: c.size, mtime: c.mtime, id: r?.id ?? null, thumb: thumb ? 1 : 0, renamed: lower(c.rel) !== lower(c.from),
        freshFolder: dir !== '.' && newFolders.has(lower(dir)) };
    };
    const st = dry?.stats;
    return {
      session: this.session.id, master: m, source: s, masterOpen: this.#isOpen(m), sourceOpen: this.#isOpen(s),
      lockedBy: foreignLock(m),
      copy: {
        count: copies.length, bytes: copies.reduce((n, c) => n + c.size, 0), folders: new Set(copies.map((c) => path.dirname(c.dst))).size,
        // of the folders the copies go to, those the master does not have yet
        freshFolders: new Set(copies.map((c) => lower(path.dirname(c.rel))).filter((d) => d !== '.' && newFolders.has(d))).size,
        files: copies.slice(0, LIST_MAX).map(row),
      },
      already: { count: res.both.length, elsewhere: res.stats.elsewhere },
      onlyMaster: res.stats.onlyMasterCount,
      deleted: { id: this.session.id, count: deleted.length, bytes: deleted.reduce((n, d) => n + d.size, 0), files: deleted.slice(0, LIST_MAX), masterOpen: this.#isOpen(m) },
      catalog: st ? {
        has: true, labels: st.labels, labelsNew: st.labelsNew, links: st.links, adopted: st.adopted, merged: st.merged, known: st.known, settled: st.settled, faces: st.faces,
        conflicts: st.conflicts.length, conflictList: st.conflicts.slice(0, LIST_MAX),
      } : { has: false },
      stats: res.stats,
    };
  }

  // ------------------------------------------------------------------ the operation with the typed code
  async #plan({ session }) {
    const s = this.session;
    if (!s || s.id !== session) throw new Error(t('main.backup.errors.expired'));
    const copies = [];
    for (const c of s.copies) if (await exists(c.src) && !(await exists(c.dst))) copies.push(c);
    if (copies.length !== s.copies.length) throw new Error(t('main.backup.errors.expired'));
    if (!copies.length && !s.hasCatalog) throw new Error(t('main.sync.errors.nothing'));
    const lock = foreignLock(s.master);
    if (lock) throw new Error(t('main.sync.errors.locked', { by: lock }));
    if (this.#isOpen(s.master) && this.portable && !this.portable.usable && s.hasCatalog) throw new Error(t('main.sync.errors.catalogOff'));
    const bytes = copies.reduce((n, c) => n + c.size, 0);
    const free = await fs.promises.statfs(s.master).then((x) => x.bavail * x.bsize).catch(() => null);
    if (free !== null && free < bytes * 1.02) throw new Error(t('main.backup.errors.noSpace', { need: formatBytes(bytes), free: formatBytes(free) }));
    const folders = new Set(copies.map((c) => path.dirname(c.dst)));
    return {
      session: s.id, copies,
      view: {
        title: t('main.sync.title', { master: s.names.master }),
        message: copies.length
          ? tn('main.sync.message', copies.length, { size: formatBytes(bytes), folder: s.master, folders: tn('main.ops.organize.folders', folders.size) }) + (s.hasCatalog ? ' ' + t('main.sync.messageCatalog') : '')
          : t('main.sync.messageCatalogOnly', { folder: s.master }),
        items: copies.slice(0, PREVIEW).map((c) => ({ label: c.name, detail: '→ ' + c.rel, size: c.size })),
        more: Math.max(0, copies.length - PREVIEW),
        count: copies.length, bytes,
        confirmLabel: t('main.sync.confirm'), danger: false,
      },
    };
  }

  /** In the background, one file at a time, each copy checked against its original (SHA-256). */
  #run(plan) {
    const s = this.session;
    if (!s || s.id !== plan.session) throw new Error(t('main.backup.errors.expired'));
    const total = plan.copies.length;
    const bytesTotal = plan.copies.reduce((n, c) => n + c.size, 0);
    (async () => {
      const done = [];
      const failed = [];
      let bytesDone = 0;
      let last = 0;
      for (const c of plan.copies) {
        try {
          await copyVerified(c.src, c.dst, (n) => {
            bytesDone += n;
            const now = Date.now();
            if (now - last > 250) { last = now; this.#tell('sync:copy', { session: s.id, done: done.length, failed: failed.length, total, bytesDone, bytesTotal, current: c.name }); }
          });
          done.push({ src: c.src, dst: c.dst, rel: c.rel, from: c.from, size: c.size });
        } catch (err) {
          console.warn('sync copy', c.src, err?.message || err);
          failed.push({ name: c.name, rel: c.from, error: String(err?.message || err).slice(0, 200) });
          s.map.delete(lower(c.from)); // not in the master: what was made of it stays behind too
        }
      }
      if (done.length && !this.db.closed) {
        this.db.logOperation({ kind: 'syncMaster', root: s.master, summary: tn('main.sync.summary', done.length, { folder: s.names.master }), items: done.map(({ src, dst }) => ({ src, dst })) });
      }
      s.done = { copied: done.length, failed: failed.length, bytes: done.reduce((n, c) => n + c.size, 0) };
      s.copiedList = done;
      s.failedList = failed;
      this.#tell('sync:copy', { session: s.id, done: done.length, failed: failed.length, total, bytesDone, bytesTotal, finished: true, masterOpen: this.#isOpen(s.master) });
    })();
    return { started: total, bytes: bytesTotal, session: s.id };
  }

  // ------------------------------------------------------------------ the simulation
  /**
   * What the sync would do, kept as a report of its own (marked as a simulation): the files that would be copied,
   * where to, and what each photo would get — from the analysis, with nothing copied and nothing written in either
   * folder. The analysis stays, so the real sync can follow.
   */
  simulate(sessionId) {
    const s = this.session;
    if (!s || s.id !== sessionId) throw new Error(t('main.backup.errors.expired'));
    const sim = { ...s, done: { copied: s.copies.length, failed: 0, bytes: s.copies.reduce((n, c) => n + c.size, 0) },
      copiedList: s.copies.map((c) => ({ src: c.src, dst: null, rel: c.rel, from: c.from, size: c.size })), failedList: [] };
    const report = this.#report(sim, s.preview, '', true);
    let reportId = 0;
    if (!this.db.closed) reportId = this.db.saveSyncReport(report);
    return { reportId, session: s.id };
  }

  // ------------------------------------------------------------------ the catalogs, once the photos are there
  /**
   * The other folder's catalog merged into the master's. When the master is the open collection, the window
   * read the new files first (a photo's data is kept by where the photo is).
   * @returns {Promise<object>} what was brought: { labelsNew, links, adopted, merged, conflicts, faces, … }
   */
  async merge(sessionId) {
    const s = this.session;
    if (!s || s.id !== sessionId || !s.done) throw new Error(t('main.backup.errors.expired'));
    this.session = null;
    let st = null;
    let error = '';
    try { st = await this.#mergeCatalogs(s); } catch (err) { error = String(err?.message || err); }
    const report = this.#report(s, st, error);
    let reportId = 0;
    if (!this.db.closed) { try { reportId = this.db.saveSyncReport(report); } catch (err) { console.warn('sync report', err?.message || err); } }
    // the files deleted in the other folder that the master still has: offered to the master's Limbo now
    this.deletedOffer = s.deleted?.length ? { id: s.id, master: s.master, files: s.deleted } : null;
    return {
      deleted: this.deletedOffer ? { id: this.deletedOffer.id, count: s.deleted.length, bytes: s.deleted.reduce((n, d) => n + d.size, 0), files: s.deleted.slice(0, LIST_MAX), masterOpen: this.#isOpen(s.master) } : null,
      has: !!st, labelsNew: st?.labelsNew || 0, links: st?.links || 0, adopted: st?.adopted || 0, merged: st?.merged || 0, known: st?.known || 0, settled: st?.settled || 0,
      conflicts: st?.conflicts.length || 0, faces: st?.faces || 0, ...s.done, synced: report.totals.synced, reportId, error,
    };
  }

  /** The catalogs merged; what the merge tells (null: the other folder has no catalog). */
  async #mergeCatalogs(s) {
    if (!s.hasCatalog) return null;
    const theirs = await this.#catalogOf(s.source);
    if (!theirs.catalog) return null;
    const run = (catalog, faces) => mergeCatalogs({ master: catalog, masterFaces: faces, source: theirs.catalog, sourceFaces: theirs.faces, map: s.map, newFolders: s.newFolders, names: s.names });
    let out;
    if (this.#isOpen(s.master) && this.portable) {
      try { out = await this.portable.mergeFromOutside(run); }
      catch (err) { throw new Error(err?.code === 'PORTABLE_BUSY' ? t('main.sync.errors.catalogOff') : String(err?.message || err)); }
    } else {
      const lock = foreignLock(s.master);
      if (lock) throw new Error(t('main.sync.errors.locked', { by: lock }));
      const dir = path.join(s.master, DIR);
      const catalog = await readJson(path.join(dir, 'catalog.json'));
      if (catalog && catalog.format > FORMAT) throw new Error(t('main.sync.errors.newer', { folder: s.names.master }));
      out = run(catalog, await readJson(path.join(dir, 'faces.json')));
      out.catalog.rev = (Number(catalog?.rev) || 0) + 1;
      await writeFolderCatalog(s.master, out, this.appVersion);
    }
    return out.stats;
  }

  // ------------------------------------------------------------------ deleted in the other folder
  /**
   * The files LionPhotos sent to the Recycle Bin from the other folder (its history, Tools › Recycle Bin history)
   * that the master still has — the same file by its content (the quick hash kept when it was deleted, or the whole
   * file's when small) and size; for one deleted before 1.129.0 (no hash kept), the same size and the same name.
   * Those already in the master's Limbo are left out; so is a file that is back in the other folder.
   * @returns {Promise<{ rel:string, name:string, size:number, at:number, from:string, sure:boolean }[]>}
   */
  async #deletedIn(src, master, masterFiles, masterCatalog, token) {
    if (this.db.closed) return [];
    const sl = src.toLowerCase();
    const seen = new Set();
    const gone = [];
    for (const e of this.db.trashHistory()) {
      if (!e.path || !Number.isFinite(e.size) || !inside(sl, path.resolve(e.path).toLowerCase())) continue;
      const k = e.path.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      if (await exists(e.path)) continue;
      gone.push(e);
      if (gone.length >= 20000) break;
    }
    if (!gone.length) return [];
    const inLimbo = new Set(Object.entries(masterCatalog?.items || {}).filter(([, it]) => it?.mark === 3).map(([rel]) => lower(rel)));
    const bySize = new Map();
    for (const f of masterFiles) { if (inLimbo.has(lower(f.rel))) continue; let l = bySize.get(f.size); if (!l) bySize.set(f.size, (l = [])); l.push(f); }
    const keyOf = new Map();
    const key = async (f) => {
      if (!keyOf.has(f.path)) keyOf.set(f.path, await (f.size <= EDGE * 2 ? fullHash(f.path, () => {}, () => token !== this.token) : partialHash(f.path, f.size)).catch(() => null));
      return keyOf.get(f.path);
    };
    const out = [];
    const taken = new Set();
    for (const e of gone) {
      if (token !== this.token) return [];
      const name = path.basename(e.path).toLowerCase();
      for (const f of bySize.get(e.size) || []) {
        if (taken.has(f.path)) continue;
        const sure = !!e.q && (await key(f)) === e.q;
        if (sure || (!e.q && path.basename(f.path).toLowerCase() === name)) {
          taken.add(f.path);
          out.push({ rel: relKey(f.rel), name: path.basename(f.path), size: f.size, at: e.at, from: relKey(path.relative(src, e.path)), sure });
          break;
        }
      }
    }
    return out.sort((a, b) => b.at - a.at);
  }

  /**
   * The files deleted in the other folder, to the master's Limbo too (marked "to delete", nothing deleted): in
   * the master's catalog — or, when the master is the open collection, returned (their ids) for the window to mark.
   * @param {string[]|null} rels only these (null: all of them)
   */
  async deletedToLimbo(id, rels) {
    const o = this.deletedOffer;
    if (!o || o.id !== id) throw new Error(t('main.backup.errors.expired'));
    this.deletedOffer = null;
    const want = rels ? new Set(rels.map(lower)) : null;
    const files = o.files.filter((f) => !want || want.has(lower(f.rel)));
    if (!files.length) return { marked: 0 };
    if (this.#isOpen(o.master)) {
      const ids = this.db.closed ? [] : files.map((f) => this.db.getByPath(path.join(o.master, f.rel))?.id).filter(Boolean);
      return { marked: ids.length, ids, open: true };
    }
    const lock = foreignLock(o.master);
    if (lock) throw new Error(t('main.sync.errors.locked', { by: lock }));
    const dir = path.join(o.master, DIR);
    const catalog = (await readJson(path.join(dir, 'catalog.json'))) || { format: 1, labels: [], links: [], items: {} };
    if (catalog.format > FORMAT) throw new Error(t('main.sync.errors.newer', { folder: path.basename(o.master) }));
    catalog.items ||= {};
    const keyOf = new Map(Object.keys(catalog.items).map((k) => [lower(k), k]));
    for (const f of files) {
      const k = keyOf.get(lower(f.rel)) || f.rel;
      catalog.items[k] = { ...(catalog.items[k] || {}), mark: 3 };
    }
    catalog.updatedAt = Date.now();
    catalog.rev = (Number(catalog.rev) || 0) + 1;
    await writeFolderCatalog(o.master, { catalog, faces: await readJson(path.join(dir, 'faces.json')) }, this.appVersion);
    return { marked: files.length, open: false };
  }

  /**
   * The report of a sync: each file copied and each photo that got something, with what it got — kept in the
   * history of syncs.
   */
  #report(s, st, error, simulated = false) {
    const byRel = new Map();
    const items = [];
    for (const c of s.copiedList || []) {
      // when it was taken (the catalog's, or the file's date, which the copy keeps): the calendar of the report
      let taken = 0;
      try { taken = (!this.db.closed && ((c.dst && this.db.getByPath(c.dst)?.taken_at) || this.db.getByPath(c.src)?.taken_at)) || Math.round(fs.statSync(c.dst || c.src).mtimeMs); } catch { /* no date */ }
      const it = { rel: c.rel, copied: true, size: c.size, ...(taken ? { taken } : {}), ...(lower(c.rel) !== lower(c.from) ? { from: c.from } : {}), data: [], conflict: null, labels: [], faces: 0 };
      byRel.set(lower(c.rel), it); items.push(it);
    }
    for (const e of st?.log || []) {
      let it = byRel.get(lower(e.rel));
      if (!it) {
        const elsewhere = s.srcOf?.get(lower(e.rel));
        it = { rel: e.rel, copied: false, ...(elsewhere ? { elsewhere } : {}), data: [], conflict: null, labels: [], faces: 0 };
        byRel.set(lower(e.rel), it); items.push(it);
      }
      it.data = e.data; it.conflict = e.conflict; it.labels = e.labels; it.faces = e.faces;
    }
    items.sort((a, b) => Number(b.copied) - Number(a.copied) || a.rel.localeCompare(b.rel, undefined, { numeric: true, sensitivity: 'base' }));
    const synced = items.filter((i) => !i.copied).length;
    return {
      at: Date.now(), master: s.master, source: s.source,
      totals: {
        copied: s.done.copied, synced, conflicts: st?.conflicts.length || 0, unchanged: Math.max(0, (s.matched || 0) - synced), failed: s.done.failed,
        labelsNew: st?.labelsNew || 0, bytes: s.done.bytes, ...(simulated ? { simulated: 1 } : {}),
      },
      body: { ...(simulated ? { simulated: true } : {}), items: items.slice(0, 20000), labels: st?.added || [], failed: (s.failedList || []).slice(0, 500), ...(error ? { error } : {}), ...(st ? {} : { noCatalog: !error }) },
    };
  }

  /**
   * A report of the history, each photo with its place in this computer's catalog when it is there (its id, a
   * thumbnail): the window shows it small, and opens it large.
   */
  /** Where a photo of a report is now: in the master, or (not copied yet, or failed) where it came from. */
  #rowOf(r, it) {
    let row = this.db.getByPath(path.join(r.master, ...it.rel.split('/')));
    if (!row) {
      const from = it.copied ? it.from || it.rel : it.elsewhere;
      if (from) row = this.db.getByPath(path.join(r.source, ...from.split('/')));
    }
    return row || null;
  }

  /** The month a photo of a report was taken ('YYYY-MM'), as the calendar counts it. */
  static monthOf(row, it) {
    const when = row?.taken_at || it.taken || row?.mtime;
    if (!when) return null;
    const d = new Date(when);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  /**
   * The photos of a report for one month or one year of the calendar (the new ones), or for a label it made.
   * @param {number} id @param {{ month?:string, year?:string, label?:{ type:string, name:string }, kind?:string, set?:'new'|'synced'|'conflict' }} filter
   */
  reportPhotos(id, filter) {
    if (!Number.isInteger(id) || this.db.closed) return null;
    const r = this.db.getSyncReport(id);
    if (!r) return null;
    const out = [];
    for (const it of r.items) {
      if (out.length >= 20000) break;
      if (filter.label) {
        if (!(it.labels || []).some((l) => l.type === filter.label.type && l.name === filter.label.name)) continue;
      } else if (filter.kind) {
        if (!changeKinds(it).has(filter.kind)) continue;          // a petal of the wheel
      } else if (filter.set) {
        // a ring of the nested circles: the new ones, the synced ones with no conflict, the conflicts
        if (filter.set === 'new' ? !it.copied : filter.set === 'conflict' ? !it.conflict : it.copied || it.conflict) continue;
      } else if (!it.copied) continue;
      const row = this.#rowOf(r, it);
      if (filter.month || filter.year) {
        const m = SyncMainService.monthOf(row, it);
        if (!m || (filter.month ? m !== filter.month : m.slice(0, 4) !== String(filter.year))) continue;
      }
      const thumb = row && row.thumb_state === 1 && row.thumb_size === row.size && row.thumb_mtime === row.mtime;
      out.push({ rel: it.rel, copied: !!it.copied, conflict: !!it.conflict, id: row?.id ?? null, thumb: thumb ? 1 : 0, mtime: row?.mtime ?? 0, kind: row?.kind ?? 0, taken: row?.taken_at || it.taken || 0 });
    }
    out.sort((a, b) => (a.taken || 0) - (b.taken || 0) || a.rel.localeCompare(b.rel));
    return { items: out, masterOpen: this.#isOpen(r.master) };
  }

  report(id) {
    if (!Number.isInteger(id) || this.db.closed) return null;
    const r = this.db.getSyncReport(id);
    if (!r) return null;
    const more = Math.max(0, r.items.length - LIST_MAX);
    const kinds = {};
    const months = {};
    const items = [];
    r.items.forEach((it, i) => {
      for (const k of changeKinds(it)) kinds[k] = (kinds[k] || 0) + 1;
      // in the master; a photo not there (yet: a simulation, or a copy that failed) is looked for where it came from
      const row = i < LIST_MAX || it.copied ? this.#rowOf(r, it) : null;
      if (it.copied) {
        // the date the photo was taken, as the catalog knows it now (read after the copy), or the one kept then
        const key = SyncMainService.monthOf(row, it);
        if (key) months[key] = (months[key] || 0) + 1;
      }
      if (i >= LIST_MAX) return;
      const thumb = row && row.thumb_state === 1 && row.thumb_size === row.size && row.thumb_mtime === row.mtime;
      items.push({ ...it, id: row?.id ?? null, thumb: thumb ? 1 : 0, mtime: row?.mtime ?? 0, kind: row?.kind ?? 0 });
    });
    return { ...r, items, more, kinds, months, masterOpen: this.#isOpen(r.master) };
  }
}

/**
 * What a photo of a report got, by kind (each kind once): mark, text (descriptions, author, headline, keywords…),
 * adjust, the label types (album, project, person, pet, place, tag, sphere) and face.
 */
function changeKinds(it) {
  const out = new Set();
  for (const d of it.data || []) out.add(d.field === 'mark' ? 'mark' : d.field.startsWith('adjust.') ? 'adjust' : 'text');
  for (const l of it.labels || []) out.add(l.type);
  if (it.faces) out.add('face');
  return out;
}

/** A folder's content index: { has } — its place (.lionphotos/index) is there; { canMake } — it may be made. */
function indexState(folder) {
  if (typeof folder !== 'string' || !path.isAbsolute(folder)) return null;
  const dir = path.join(folder, DIR, 'index');
  let has = false;
  try { has = fs.statSync(dir).isDirectory(); } catch { /* none */ }
  let canMake = true;
  try { fs.accessSync(fs.existsSync(path.join(folder, DIR)) ? path.join(folder, DIR) : folder, fs.constants.W_OK); } catch { canMake = false; }
  return { has, canMake };
}

/** The place for a folder's content index (and the catalog folder's README when the folder had none). */
async function makeIndexDir(folder) {
  const top = path.join(folder, DIR);
  try {
    const fresh = !fs.existsSync(top);
    await fs.promises.mkdir(path.join(top, 'index'), { recursive: true });
    if (fresh) await fs.promises.writeFile(path.join(top, 'README.txt'), README).catch(() => {});
  } catch { /* a folder that cannot be written (a locked card): compared all the same, without an index */ }
}

module.exports = { SyncMainService, foreignLock, writeFolderCatalog, changeKinds, indexState };
