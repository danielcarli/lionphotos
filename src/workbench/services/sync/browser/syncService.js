/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// "Sync with the master": the two folders chosen (remembered between sessions), the analysis (only reads) and
// the sync itself — the copies (typed code, in the background, each one checked), then the catalogs merged.
import { Emitter } from '../../../../base/common/event.js';
import { t, tn } from '../../../../base/common/nls.js';
import { formatBytes, formatNumber } from '../../../../base/common/format.js';

const KEY = 'lionphotos.sync';
const PAIRS_KEY = 'lionphotos.syncPairs';
const clean = (err) => String(err?.message || err).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');

export class SyncService {
  #onDidChange = new Emitter();
  onDidChange = this.#onDidChange.event;
  status = 'idle';   // idle | running | done
  progress = null;
  result = null;     // the analysis
  error = null;
  syncing = null;    // { done, failed, total, bytesDone, bytesTotal, merging } while it runs
  last = null;       // what the last sync brought
  history = [];      // the syncs made before, newest first
  report = null;     // the report on the page (the last sync's, or one of the history)
  simulated = null;  // the analysis whose simulation was made: the real sync comes after it
  indexState = {};   // folder → { has, canMake }: has it its content index yet?
  sources = {};      // folder → { kind: local|external|cloud|network, service? }: where it is
  reindexing = null; // { name, stage, done, total } while the folders' indexes are redone
  reindexPaused = null; // a redoing paused (or cut by the app closing): { folders, left, name, done, total, at }

  constructor(services) {
    this.host = services.host;
    this.library = services.library;
    this.labels = services.labels;
    this.operations = services.operations;
    this.notifications = services.notifications;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* storage unavailable */ }
    this.master = saved.master || '';
    this.source = saved.source || '';
    // with no folder chosen to sync, the collection open now (the usual case: this computer's photos to the master)
    this.library.onDidChangeState?.(() => this.#openAsSource());
    this.#openAsSource();
    this.exact = !!saved.exact;
    try { this.pairs = JSON.parse(localStorage.getItem(PAIRS_KEY) || '[]').filter((p) => p && p.source && p.master); } catch { this.pairs = []; }
    this.host.sync.onProgress((p) => { this.progress = p; this.#onDidChange.fire(); });
    this.loadHistory();
    this.loadIndexState();
    this.#loadPaused();
    this.host.contentIndex?.onRebuildProgress?.((p) => { if (this.reindexing && p.stage !== 'done') { this.reindexing = p; this.#onDidChange.fire(); } });
    // the copies run in the background: a notice with its bar shows them from any tab
    let toast = null;
    this.host.sync.onCopy((p) => {
      if (!this.syncing || p.session !== this.syncing.session) return;
      Object.assign(this.syncing, p);
      if (!p.finished && p.total) {
        const text = t('backup.copying', { done: formatNumber(p.done || 0), total: formatNumber(p.total) });
        toast ||= this.notifications.progress(text);
        toast.update(text, p.bytesTotal ? (p.bytesDone || 0) / p.bytesTotal : (p.done || 0) / p.total);
      }
      if (p.finished) { toast?.close(); toast = null; this.#finish(p); }
      this.#onDidChange.fire();
    });
  }

  #openAsSource() {
    const root = this.library.root;
    if (!this.source && root && root !== this.master) { this.source = root; this.#save(); this.#onDidChange.fire(); }
  }

  #save() {
    try { localStorage.setItem(KEY, JSON.stringify({ master: this.master, source: this.source, exact: this.exact })); } catch { /* storage unavailable */ }
  }

  set(patch) {
    Object.assign(this, patch);
    if ('master' in patch || 'source' in patch) this.loadIndexState();
    if ('master' in patch || 'source' in patch) { this.result = null; this.status = 'idle'; this.error = null; this.simulated = null; }
    this.#save();
    this.#onDidChange.fire();
  }

  async pick(which) {
    const folder = await this.host.pickFolder();
    if (folder) this.set({ [which]: folder });
  }

  swap() { this.set({ master: this.source, source: this.master }); }

  /** Has each chosen folder its content index yet? (the page says so, and the analysis makes it) */
  async loadIndexState() {
    const folders = [this.master, this.source].filter(Boolean);
    if (!folders.length || !this.host.sync.indexState) return;
    try { this.indexState = { ...this.indexState, ...(await this.host.sync.indexState(folders)) }; } catch { /* not told */ }
    try { this.sources = { ...this.sources, ...(await this.host.sync.sources(folders)) }; } catch { /* not told */ }
    this.#onDidChange.fire();
  }

  /** "Redo the indexing": both folders' content indexes brought up to date (what is right is kept). */
  async #loadPaused() {
    try { this.reindexPaused = (await this.host.contentIndex?.rebuildState?.()) || null; } catch { this.reindexPaused = null; }
    this.#onDidChange.fire();
  }

  /** Paused: stopped now, kept to be continued — later, or after the computer is turned off. */
  pauseReindex() { this.host.contentIndex.pauseRebuild(); }

  /** Continues a paused redoing, from the folder it was in (the files done are not read again). */
  resumeReindex() { if (this.reindexPaused) this.reindex(this.reindexPaused.left); }

  /** Forgets a paused redoing (what it did stays in the indexes). */
  async forgetReindex() { await this.host.contentIndex.forgetRebuild(); this.reindexPaused = null; this.#onDidChange.fire(); }

  async reindex(only = null) {
    if (this.reindexing || this.status === 'running' || this.syncing) return;
    const folders = only?.length ? only : [this.source, this.master].filter(Boolean);
    if (!folders.length) return;
    this.reindexing = { stage: 'scan', done: 0, total: 0 };
    this.#onDidChange.fire();
    try {
      const res = await this.host.contentIndex.rebuild(folders);
      const worked = res.reduce((n, r) => n + (r.worked || 0), 0), kept = res.reduce((n, r) => n + (r.kept || 0), 0);
      const stopped = res.some((r) => r.stopped);
      await this.#loadPaused();
      const readOnly = res.filter((r) => r.writable === false).map((r) => r.folder.split(/[\\/]/).filter(Boolean).pop());
      this.notifications[stopped ? 'info' : 'success'](
        [t(this.reindexPaused ? 'sync.reindex.paused' : stopped ? 'sync.reindex.stopped' : 'sync.reindex.done', { worked: formatNumber(worked), kept: formatNumber(kept) }),
          readOnly.length ? t('sync.reindex.readOnly', { folders: readOnly.join(', ') }) : ''].filter(Boolean).join(' '), 9000);
    } catch (err) {
      this.notifications.warn(clean(err));
    }
    this.reindexing = null;
    this.result = null; // compared again with the new indexes
    this.status = 'idle';
    await this.loadIndexState();
  }

  cancelReindex() { this.host.contentIndex.cancelRebuild(); }

  // ------------------------------------------------------------------ the reports
  async loadHistory() {
    try { this.history = (await this.host.sync.history()) || []; } catch { this.history = []; }
    this.#onDidChange.fire();
  }

  /** A report of the history on the page (each photo with its thumbnail, when this computer has it). */
  async openReport(id) {
    try { this.report = await this.host.sync.report(id); } catch { this.report = null; }
    this.#onDidChange.fire();
    return this.report;
  }

  closeReport() { this.report = null; this.#onDidChange.fire(); }

  /** What the other folder has that the master has not: photos, and what was made of them. Only reads. */
  async analyze() {
    if (this.status === 'running' || this.syncing || !this.master || !this.source) return;
    this.status = 'running';
    this.progress = null;
    this.error = null;
    this.report = null;
    this.#onDidChange.fire();
    try {
      const res = await this.host.sync.analyze({ master: this.master, source: this.source, exact: this.exact });
      if (res?.cancelled) this.status = this.result ? 'done' : 'idle';
      else {
        this.result = res; this.status = 'done';
        // the pair is kept, with what the analysis found: missing photos (and edits to bring), deletions
        this.#notePair(this.source, this.master, { checkedAt: Date.now(), missing: res.copy.count, bytes: res.copy.bytes,
          edits: res.catalog?.has ? res.catalog.adopted + res.catalog.merged + res.catalog.labelsNew : 0, deleted: res.deleted?.count || 0 });
      }
      this.loadIndexState(); // the analysis made the folders' content index where there was none
    } catch (err) {
      this.error = clean(err);
      this.status = 'idle';
    }
    this.progress = null;
    this.#onDidChange.fire();
  }

  cancel() { this.host.sync.cancel(); }


  /** Is there anything to bring? */
  get pending() {
    const r = this.result;
    return !!r && (r.copy.count > 0 || (r.catalog.has && (r.catalog.adopted + r.catalog.merged + r.catalog.conflicts + r.catalog.labelsNew + r.catalog.links + r.catalog.faces) > 0));
  }

  /** What the sync would do, as a report (nothing copied or written); then the real sync can be made. */
  async simulate() {
    if (!this.result || this.syncing) return;
    try {
      const r = await this.host.sync.simulate(this.result.session);
      this.simulated = r.session;
      await this.loadHistory();
      await this.openReport(r.reportId);
    } catch (err) { this.notifications.warn(clean(err)); }
  }

  /** The simulation shown is the one of the analysis on the page, and nothing changed since: the real sync may follow. */
  get canRunAfterSimulation() { return !!this.result && this.simulated === this.result.session && this.pending && !this.syncing; }

  /** The sync: asked with the typed code, then copied in the background. */
  async run() {
    if (!this.result || this.syncing) return;
    const r = await this.operations.run('syncMaster', { session: this.result.session });
    if (!r) return;
    this.syncing = { session: r.session, done: 0, failed: 0, total: r.started, bytesDone: 0, bytesTotal: r.bytes, masterOpen: this.result.masterOpen };
    if (r.started) this.notifications.info(tn('sync.started', r.started, { size: formatBytes(r.bytes) }));
    this.#onDidChange.fire();
  }

  /** The photos are in the master: its catalog gets what was made of them (after the new files are read). */
  async #finish(p) {
    const session = p.session;
    const masterOpen = !!p.masterOpen;
    this.syncing.merging = true;
    this.#onDidChange.fire();
    let res = null;
    try {
      if (masterOpen) await this.library.scan();
      res = await this.host.sync.merge(session);
      // (the open collection reads its merged catalog back by itself: portableService)
    } catch (err) {
      this.notifications.warn(t('sync.mergeFailed', { error: clean(err) }), 12000);
    }
    if (res?.error) this.notifications.warn(t('sync.mergeFailed', { error: res.error }), 12000);
    // the report of this sync, kept in the history, on the page
    if (res?.reportId) { await this.loadHistory(); await this.openReport(res.reportId); }
    this.syncing = null;
    this.result = null;
    this.status = 'idle';
    if (res) {
      this.#notePair(this.source, this.master, { checkedAt: Date.now(), syncedAt: Date.now(), missing: res.failed || 0, bytes: 0, edits: 0, deleted: res.deleted?.count || 0 });
      this.last = { ...res, masterOpen, at: Date.now(), master: this.master };
      const parts = [res.copied ? tn('sync.done', res.copied) : t('sync.doneNone')];
      if (res.adopted + res.merged) parts.push(tn('sync.doneEdits', res.adopted + res.merged));
      if (res.labelsNew) parts.push(tn('sync.doneLabels', res.labelsNew));
      if (res.conflicts) parts.push(tn('sync.doneConflicts', res.conflicts));
      if (res.failed) parts.push(tn('ops.failed', res.failed));
      if (res.failed || res.conflicts) this.notifications.warn(parts.join(' '), 12000); else this.notifications.success(parts.join(' '), 9000);
    }
    this.#onDidChange.fire();
    // files deleted in the source (by LionPhotos) that the destination still has: asked now, at the end
    if (res?.deleted?.count) await this.askDeleted(res.deleted, { master: this.last.master });
  }

  /**
   * "These files were deleted in the source folder — the destination still has them": to the destination's Limbo
   * too (marked to delete there; deleting stays the Limbo's), so the two folders stay alike. Asked at the end of
   * a sync, and from the analysis when nothing else is to be synced.
   * @param {{ id:string, count:number, bytes:number, files:{ rel:string, name:string, from:string, sure:boolean }[] }} d
   */
  async askDeleted(d, { master = this.master } = {}) {
    const { showChoiceDialog } = await import('../../../browser/choiceDialog.js');
    const folder = master ? master.split(/[\\/]/).filter(Boolean).pop() : '';
    const byName = d.files.filter((f) => !f.sure).length;
    const ok = await showChoiceDialog({
      icon: 'binQuestion', eyebrow: t('views.sync'), title: tn('sync.deleted.title', d.count),
      message: tn('sync.deleted.message', d.count, { folder, size: formatBytes(d.bytes) }),
      facts: d.files.slice(0, 6).map((f) => [f.name, t('sync.deleted.where', { from: f.from, rel: f.rel })]).concat(d.count > 6 ? [['', tn('sync.deleted.more', d.count - 6)]] : []),
      note: byName ? tn('sync.deleted.byName', byName) : null,
      confirmLabel: t('sync.deleted.confirm'), cancelLabel: t('sync.deleted.notNow'),
    });
    if (!ok) return false;
    try {
      const r = await this.host.sync.deletedToLimbo(d.id, null);
      if (r.open && r.ids?.length) await this.library.setMark(r.ids, 3);
      this.notifications.success(tn('sync.deleted.done', r.marked, { folder }), 9000);
      if (this.result?.deleted) this.result.deleted = { ...this.result.deleted, count: 0, files: [] };
      this.#onDidChange.fire();
      return true;
    } catch (err) { this.notifications.warn(clean(err), 12000); return false; }
  }

  // ------------------------------------------------------------------ the pairs kept (2.1.0)
  /**
   * Each source → destination analysed or synced here, kept with how it stood the last time: in step, or so many
   * photos still to copy — shown on top of the page, with "Check again" (the analysis, one click) and "Use".
   */
  #notePair(source, master, state) {
    if (!source || !master) return;
    const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
    const i = this.pairs.findIndex((p) => same(p.source, source) && same(p.master, master));
    const pair = { ...(i >= 0 ? this.pairs[i] : { source, master, addedAt: Date.now() }), ...state };
    if (i >= 0) this.pairs.splice(i, 1);
    this.pairs.unshift(pair);
    this.pairs = this.pairs.slice(0, 12);
    this.#savePairs();
  }

  #savePairs() {
    try { localStorage.setItem(PAIRS_KEY, JSON.stringify(this.pairs)); } catch { /* storage unavailable */ }
    this.#onDidChange.fire();
  }

  /** The pairs not in step (photos or edits still to bring), for the badge of the tab. */
  get pairsBehind() { return this.pairs.filter((p) => p.missing || p.edits || p.deleted).length; }

  /** The pair's folders chosen, and analysed at once. */
  async checkPair(p) {
    if (this.status === 'running' || this.syncing) return;
    this.set({ source: p.source, master: p.master });
    await this.analyze();
  }

  usePair(p) { this.set({ source: p.source, master: p.master }); }

  forgetPair(p) {
    this.pairs = this.pairs.filter((x) => x !== p);
    this.#savePairs();
  }

  get ready() { return !!(this.master && this.source); }
  label(which) { return this[which] ? this[which].split(/[\\/]/).filter(Boolean).pop() || this[which] : t('backup.noFolder'); }
}
