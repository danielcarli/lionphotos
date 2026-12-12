/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The library in the main process: opens a folder, shows what the catalog already knows about it at
// once (with its thumbnails), and then refreshes it with a scan that only reads file metadata.
const { app } = require('electron');
const { sourcesOf, sourcesNow, warmSources } = require('../node/sourceKind');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { LibraryDatabase, LIST_KEYS, META_EDIT_KEYS, ADJUST_KEYS } = require('../node/libraryDatabase');

/**
 * The shape of an edited photo, checked (see geometry.js in the window): rot 0/90/180/270, angle in tenths of
 * a degree (±450), crop [x, y, w, h] in ten-thousandths, inside the picture. 0: not changed (removed).
 */
function geometryPatch(p) {
  const out = {};
  if ('rot' in p) { const n = Math.round(Number(p.rot) / 90) * 90; out.rot = Number.isFinite(n) ? ((n % 360) + 360) % 360 : 0; }
  if ('angle' in p) { const n = Math.round(Number(p.angle)); out.angle = Number.isFinite(n) ? Math.max(-450, Math.min(450, n)) : 0; }
  if ('crop' in p) {
    const c = Array.isArray(p.crop) && p.crop.length === 4 ? p.crop.map((v) => Math.round(Number(v))) : null;
    const ok = c && c.every((v) => Number.isFinite(v) && v >= 0 && v <= 10000) && c[2] >= 20 && c[3] >= 20 && c[0] + c[2] <= 10000 && c[1] + c[3] <= 10000;
    out.crop = ok && !(c[0] === 0 && c[1] === 0 && c[2] === 10000 && c[3] === 10000) ? c : 0;
  }
  return out;
}
/**
 * The lens correction of a photo, checked (see lens.js in the window): on (1) or off, the profile's name
 * (Lensfun's "maker|model", at most 200 characters), the photo's focal length and aperture (tenths) and crop
 * factor (hundredths), how much of each correction, and the corrections by hand (-100 to 100). 0 or '': removed.
 */
function lensPatch(p) {
  const out = {};
  const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : 0; };
  if ('lens' in p) out.lens = p.lens ? 1 : 0;
  if ('lensId' in p) out.lensId = typeof p.lensId === 'string' ? p.lensId.slice(0, 200) : 0;
  if ('lensF' in p) out.lensF = int(p.lensF, 0, 100000);
  if ('lensN' in p) out.lensN = int(p.lensN, 0, 1000);
  if ('lensC' in p) out.lensC = int(p.lensC, 0, 2000);
  // the profile's amounts, and the corrections by hand (distortion, perspective, scale, corners, fringes)
  for (const k of ['lensDist', 'lensVig', 'lensCa', 'manDist', 'manVert', 'manHorz', 'manScale', 'manVig', 'manMid', 'manCaR', 'manCaB']) if (k in p) out[k] = int(p[k], -100, 100);
  return out;
}
const { CatalogReader } = require('../node/catalogReader');
const { scanMedia } = require('../node/scanner');
const { Emitter } = require('../../../base/node/event');
const { t } = require('../../nls/common/nls');

const DELTA_MAX = 4000; // more changes than this: the whole list is sent

/** Curves as the catalog keeps them (the window's adjust/common/curves.js): sound points, straight channels out. */
function curvesPatch(cv) {
  if (!cv || typeof cv !== 'object') return 0;
  const out = {};
  for (const ch of ['rgb', 'r', 'g', 'b']) {
    if (!Array.isArray(cv[ch])) continue;
    const byX = new Map();
    for (const p of cv[ch].slice(0, 64)) {
      if (!Array.isArray(p)) continue;
      const x = Math.round(Number(p[0])), y = Math.round(Number(p[1]));
      if (Number.isFinite(x) && Number.isFinite(y)) byX.set(Math.max(0, Math.min(255, x)), Math.max(0, Math.min(255, y)));
    }
    const pts = [...byX].sort((a, b) => a[0] - b[0]).slice(0, 16);
    if (pts.length >= 2 && pts.some(([x, y]) => x !== y)) out[ch] = pts;
  }
  return Object.keys(out).length ? out : 0;
}

class LibraryMainService {
  #onDidOpen = new Emitter();
  #onDidScan = new Emitter();
  onDidOpen = this.#onDidOpen.event;
  onDidScan = this.#onDidScan.event;

  constructor() {
    const file = path.join(app.getPath('userData'), 'library.sqlite');
    this.db = new LibraryDatabase(file);
    // the big reads (every item, the collections) on a thread of their own: never a frozen window
    this.reader = new CatalogReader(file);
    this.currentRoot = null;
    this.rootId = null;
    this.scanToken = 0;
    this.scanning = false;
  }

  registerChannels(ipc) {
    ipc.handle('library:open', (e, root) => this.open(root));
    ipc.handle('library:scan', (e, opts) => this.scan(e.sender, opts || {}));
    ipc.handle('library:cancel', () => { this.scanToken++; return true; });
    ipc.handle('library:inspect', (e, p) => this.inspect(p));
    // the country of the photos with a GPS position (album suggestions): "id CC" per line
    ipc.handle('library:countries', () => (this.rootId ? this.reader.countries(this.rootId).catch(() => '') : ''));
    // the countries' borders, for the map of the places (read once, kept)
    ipc.handle('geo:shapes', () => (this.shapes ||= JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'geo', 'node', 'countryShapes.json'), 'utf8'))));
    ipc.handle('library:places', () => (this.rootId ? this.reader.places(this.rootId).catch(() => '') : ''));
    ipc.handle('library:items', (e, ids) => this.db.listByIds((ids || []).map(Number).filter(Number.isInteger)));
    ipc.handle('library:details', (e, id) => this.db.details(Number(id)));
    // the folders opened before, each with where it is (this computer's disk, an external one, a cloud drive, the network)
    // (what the system says of its disks is asked in the background: the menu of folders never waits for it —
    // on Windows it takes a PowerShell call of a second or two — except, briefly, the very first time)
    ipc.handle('library:roots', async () => {
      const rows = await this.reader.roots().catch(() => this.db.roots());
      const paths = rows.map((r) => r.path);
      const where = sourcesNow(paths)
        || await Promise.race([sourcesOf(paths), new Promise((r) => setTimeout(() => r(null), 300))]).catch(() => null)
        || new Map();
      return rows.map((r) => ({ ...r, source: where.get(r.path) || null }));
    });
    ipc.handle('library:contentVectors', (_e, mediaIds) => this.db.contentVectors(Array.isArray(mediaIds) ? mediaIds.map(Number).filter(Number.isInteger) : []));
    // what the photos look like (stacks, similar photos): read on the reading thread — at launch, thousands of
    // them on a cold disk kept the main process (and so the window's resizing) busy for a moment
    ipc.handle('library:similarFeatures', (_e, mediaIds) => {
      const ids = Array.isArray(mediaIds) ? mediaIds.map(Number).filter(Number.isInteger) : [];
      return this.reader.similarFeatures(ids).catch(() => this.db.similarFeatures(ids));
    });
    ipc.handle('library:saveSimilarFeatures', (_e, rows) => this.db.saveSimilarFeatures(Array.isArray(rows) ? rows.map((r) => ({ id: Number(r?.id), data: r?.data })) : []));
    ipc.handle('library:similarChoices', () => (this.rootId ? this.db.similarChoices(this.rootId) : { apart: [], best: [], stacks: [] }));
    ipc.handle('library:similarApart', (_e, pairs, apart) => this.db.setSimilarApart(Array.isArray(pairs) ? pairs.filter(Array.isArray).map((p) => p.map(Number)) : [], apart !== false));
    ipc.handle('library:similarStack', (_e, rows) => this.db.setSimilarStack(Array.isArray(rows) ? rows.filter(Array.isArray).map(([id, stack]) => [Number(id), stack == null ? null : Number(stack)]) : []));
    ipc.handle('library:similarBest', (_e, id, group) => this.db.setSimilarBest(id == null ? null : Number(id), Array.isArray(group) ? group.map(Number) : []));
    // a folder off the list of folders opened before (its catalog kept), or back on it
    ipc.handle('library:nameRoot', (_e, rootPath, nickname) => (typeof rootPath === 'string' ? this.db.nameRoot(rootPath, typeof nickname === 'string' ? nickname : '') : false));
    ipc.handle('library:hideRoot', (_e, rootPath, hidden) => (typeof rootPath === 'string' ? this.db.hideRoot(rootPath, hidden !== false) : false));
    // asked at start (in the background), so the first list opens at once (Windows: one PowerShell call)
    warmSources();
    // marks (great / OK / candidate to delete) change only the catalog, never a file: no confirmation code
    ipc.handle('library:mark', (e, ids, mark) => {
      const list = (Array.isArray(ids) ? ids : []).map(Number).filter((id) => Number.isInteger(id) && id > 0).slice(0, 200000);
      if (![0, 1, 2, 3].includes(mark) || this.db.closed) return [];
      return this.db.setMark(list, mark);
    });
    // a photo's editions (an editing conflict kept by "Sync with the master"): see them, use another, settle it —
    // only the catalog changes
    const oneId = (id) => (Number.isInteger(Number(id)) && Number(id) > 0 && !this.db.closed ? Number(id) : 0);
    ipc.handle('library:editions', (_e, id) => (oneId(id) ? this.db.editionsOf(oneId(id)) : null));
    ipc.handle('library:useEdition', (_e, id, index) => (oneId(id) && Number.isInteger(index) && index >= 0 ? this.db.useEdition(oneId(id), index) : []));
    ipc.handle('library:dropEditions', (_e, id) => (oneId(id) ? this.db.dropEditions(oneId(id)) : []));
    // a photo's description, audio description and author: only the catalog changes, no confirmation code
    ipc.handle('library:describe', (e, ids, patch) => {
      const list = (Array.isArray(ids) ? ids : []).map(Number).filter((id) => Number.isInteger(id) && id > 0).slice(0, 200000);
      const text = (v, max) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : null);
      if (this.db.closed || !patch || typeof patch !== 'object') return [];
      let rows = this.db.setDescriptions(list, { caption: text(patch.caption, 4000), alt: text(patch.alt, 4000), author: text(patch.author, 160) });
      // headline, place, keywords, instructions…: only the keys known, as text (keywords: a short list)
      if (patch.edits && typeof patch.edits === 'object') {
        const edits = {};
        for (const [k, max] of Object.entries(META_EDIT_KEYS)) {
          if (!(k in patch.edits)) continue;
          const v = patch.edits[k];
          if (k === 'keywords') edits[k] = Array.isArray(v) ? [...new Set(v.map((w) => text(w, max)).filter(Boolean))].slice(0, 50) : [];
          else edits[k] = text(v, max) ?? '';
        }
        if (Object.keys(edits).length) rows = this.db.setMetaEdits(list, edits);
      }
      // the basic adjustments: known keys, whole numbers from -100 to 100; null takes them all off
      if ('adjust' in patch) {
        let adj = null;
        if (patch.adjust && typeof patch.adjust === 'object') {
          adj = {};
          for (const k of ADJUST_KEYS) if (k in patch.adjust) { const n = Math.round(Number(patch.adjust[k])); adj[k] = Number.isFinite(n) ? Math.max(-100, Math.min(100, n)) : 0; }
          Object.assign(adj, geometryPatch(patch.adjust));
          // develop mode of a raw photo: on (1) or off
          if ('raw' in patch.adjust) adj.raw = patch.adjust.raw ? 1 : 0;
          Object.assign(adj, lensPatch(patch.adjust));
          // the curves: up to 16 points [x, y] (0–255) per channel; straight ones left out, none takes them off
          if ('curves' in patch.adjust) adj.curves = curvesPatch(patch.adjust.curves);
        }
        rows = this.db.setAdjust(list, adj);
      }
      return rows;
    });
  }

  /** Opens a folder: returns what the catalog knows about it right away (empty for a new folder). */
  async open(root) {
    if (typeof root !== 'string' || !root) throw new Error(t('main.library.errors.noFolder'));
    root = path.resolve(root);
    const st = await fs.promises.stat(root).catch(() => null);
    if (!st?.isDirectory()) throw new Error(t('main.library.errors.notFolder', { folder: root }));
    this.scanToken++; // a scan of another folder stops
    this.currentRoot = root;
    const info = this.db.rootInfo(root);
    this.rootId = info?.id ?? null;
    const rootId = this.rootId;
    if (this.currentRoot !== root) return { root, stale: true }; // another folder was opened meanwhile
    this.#onDidOpen.fire({ root, rootId });
    // the items are fetched by the window itself (lionmedia://catalog/list): read on the catalog thread and
    // handed over as bytes, they never go through the main process as one big message
    return { root, ...this.#items(rootId), keys: LIST_KEYS, lastScanAt: info?.last_scan_at || null, sep: path.sep, paused: LibraryMainService.#pausedInfo(this.db.pausedOf(root)) };
  }

  /** What the window shows of a stopped scan: how far it went, how many folders are left. */
  static #pausedInfo(p) {
    return p ? { files: p.files || 0, dirs: p.dirs || 0, left: p.queue.length, folder: p.rel || '', at: p.at || 0 } : null;
  }

  /** Where the window gets a collection's items: a URL it fetches (or none, for an empty collection). */
  #items(rootId) {
    return rootId ? { itemsUrl: `lionmedia://catalog/list?root=${rootId}&n=${++this.listSeq}` } : { itemsJson: '[]' };
  }

  listSeq = 0;

  /** The items of a collection as UTF-8 JSON bytes, for lionmedia://catalog/list. */
  async listBytes(rootId) {
    try { return await this.reader.listBuffer(rootId); } catch (err) {
      console.warn('catalog reader:', err.message);
      return new TextEncoder().encode(JSON.stringify(this.db.list(rootId).map((r) => LIST_KEYS.map((k) => r[k] ?? null)))).buffer;
    }
  }

  /** Every item of a collection, read on the catalog thread (on the main process if that thread fails). */
  async #listJson(rootId) {
    try { return await this.reader.listJson(rootId); } catch (err) {
      console.warn('catalog reader:', err.message);
      return JSON.stringify(this.db.list(rootId).map((r) => LIST_KEYS.map((k) => r[k] ?? null)));
    }
  }

  /**
   * Scans the opened folder. Files whose size and date did not change keep their thumbnail.
   * The whole tree of the folder is read. Stopped, the folders not read yet are kept, and `resume` goes on from them.
   * @param {{ folder?: string, resume?: boolean }} opts
   *   folder: refresh only this subfolder of the opened folder (and its subfolders); '' = the whole opened folder
   */
  async scan(sender, { folder = '', resume = false }) {
    const touched = []; // ids added or changed by this scan
    const root = this.currentRoot;
    if (!root) throw new Error(t('main.library.errors.noFolder'));
    // only inside the opened folder: a subfolder given by the UI is checked against it
    let startRel = typeof folder === 'string' ? folder.replace(/^[\\/]+|[\\/]+$/g, '') : '';
    if (startRel) {
      const abs = path.resolve(root, startRel);
      startRel = abs.startsWith(root + path.sep) ? path.relative(root, abs) : '';
    }
    const token = ++this.scanToken;
    const isCancelled = () => token !== this.scanToken;
    const { rootId, seq, resumed } = this.db.beginScan(root, { resume: !!resume });
    if (resumed) startRel = resumed.rel || '';
    this.rootId = rootId;
    this.scanning = true;
    const counts = { added: 0, changed: 0, unchanged: 0 };
    const send = (p) => { if (!sender.isDestroyed()) sender.send('library:progress', p); };
    let result;
    try {
      result = await scanMedia(root, {
        startRel,
        resume: resumed?.queue || null,
        isCancelled,
        onBatch: (records) => {
          if (this.db.closed) return; // the app is closing
          const c = this.db.recordBatch(rootId, seq, records, touched);
          counts.added += c.added; counts.changed += c.changed; counts.unchanged += c.unchanged;
        },
        onProgress: (p) => send({ ...p, ...counts }),
      });
    } finally {
      this.scanning = false;
    }
    // an interrupted scan did not see every file: nothing is removed from the library in that case
    if (this.db.closed) return { root, itemsJson: null, summary: null };
    // stopped: where it was is kept, so the scan can go on from there (also after the app is opened again)
    let paused = null;
    if (result.cancelled && result.pending?.length) {
      paused = { seq, rel: startRel, queue: result.pending, files: (resumed?.files || 0) + result.files, dirs: (resumed?.dirs || 0) + result.dirs, at: Date.now() };
      this.db.pauseScan(rootId, paused);
    }
    if (resumed) { result.files += resumed.files || 0; result.dirs += resumed.dirs || 0; }
    const { removedIds = [], reusedIds = [], ...cleanup } = result.cancelled ? { removed: 0, reused: 0 } : this.db.finishScan(rootId, seq, startRel);
    // what the window gets back: only what changed (nothing, after a refresh without changes), or the whole
    // list when much changed — sending 15 000 items costs the main process a second on a slow computer
    let items = {};
    let delta = null;
    if (this.currentRoot === root) { // otherwise another folder was opened meanwhile
      const gone = new Set(removedIds);
      const changed = [...new Set([...touched, ...reusedIds, ...this.db.takeDirty()])].filter((id) => !gone.has(id));
      if (changed.length + removedIds.length <= DELTA_MAX) delta = { rows: changed.length ? this.db.listByIds(changed) : [], removed: removedIds };
      else items = this.#items(rootId);
    }
    delete result.pending;
    const summary = { ...result, ...counts, ...cleanup, root, rootId, folder: startRel, paused: paused && LibraryMainService.#pausedInfo(paused) };
    this.#onDidScan.fire(summary);
    return { root, ...items, keys: LIST_KEYS, delta, summary };
  }

  /** Is this folder a whole disk or the home folder? Opening it means reading everything below it. */
  inspect(p) {
    if (typeof p !== 'string' || !p) return { broad: false };
    const abs = path.resolve(p);
    const driveRoot = path.parse(abs).root === abs || /^\/(Volumes|media\/[^/]+|run\/media\/[^/]+|mnt)\/[^/]+\/?$/.test(abs);
    const home = abs === os.homedir();
    return { broad: driveRoot || home, driveRoot, home };
  }

  isKnown(p) {
    const m = this.db.getByPath(p);
    return !!m && m.root_id === this.rootId;
  }

  close() {
    this.scanToken++; // a scan still running stops at its next folder
    this.reader.close();
    this.db.close();
  }
}

module.exports = { LibraryMainService };
