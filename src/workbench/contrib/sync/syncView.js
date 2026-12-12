/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// "Sync with the master": a master folder and another folder (any disks). What the other has and the master
// has not goes to the master — the photos, into the same subfolders, and what was made of them in LionPhotos
// (albums, people, labels, marks, descriptions, adjustments). A photo edited differently on each side keeps
// both editions: an editing conflict, shown with a warning triangle, the most recent edition in use.
import { folderLabel, onDidChangeNames } from '../../browser/folderNames.js';
import { pageIntro } from '../../browser/pageIntro.js';
import { h, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t, tn } from '../../../base/common/nls.js';
import { formatBytes, bytesParts, formatNumber, formatDate, formatDateTime, formatEta } from '../../../base/common/format.js';
import { ViewPane } from '../../browser/viewPane.js';
import { fieldLabel, fieldValue, showEditions } from '../photos/editionsDialog.js';
import { LABEL_ICON } from '../../services/labels/browser/labelsService.js';
import { sourceIcon, sourceName, sourceTitle } from '../../browser/folderSource.js';
import { portableCard } from './portableCard.js';
import { xmpCard, openConflicts } from './xmpCard.js';
import { nestChart, kindWheel, kindsOf, kindName, captureCalendar, historyScales, historyMap } from './syncCharts.js';

const folderName = (p) => folderLabel(p);
/** "about 25 min left" — or "estimating…" until enough was measured, "less than a minute" at the end. */
function etaText(p) {
  if (p.etaMs == null) return t('sync.eta.estimating');
  const time = formatEta(p.etaMs);
  return time ? t(p.more ? 'sync.eta.leftFolder' : 'sync.eta.left', { time }) : t('sync.eta.lessMinute');
}

const PAGE = 400;
const REPORT_PAGE = 120;
const GALLERY_PAGE = 300;

export class SyncView extends ViewPane {
  tab = 'copy';
  shown = PAGE;
  repFilter = 'all';  // the report's list: all | new | synced | conflicts
  repShown = REPORT_PAGE;
  repId = 0;

  constructor(services) {
    super(services, 'sync');
    this.sync.onDidChange(() => this.invalidate());
    onDidChangeNames(() => this.invalidate());
    // the collection's catalog in its folder, and its metadata in .xmp files (they were on the Backup page)
    this.portable?.onDidChange(() => this.invalidate());
    this.xmp?.onDidChange(() => this.invalidate());
    if (this.xmp) this.xmp.resolver = () => openConflicts(services);
    // a report on the page: its thumbnails come as they are made, its conflicts go as they are settled
    this.library.onDidUpdateItems(() => { if (this.sync.report) this.invalidate(); });
    // …and the merged catalog read back (a new set of items): the conflicts can be seen from the report
    this.library.onDidChangeData(() => { if (this.sync.report) this.invalidate(); });
  }

  render() {
    const s = this.sync;
    const r = s.result;
    if (r && this.tab === 'copy' && !r.copy.count && r.catalog.conflicts) this.tab = 'conflicts';
    setChildren(this.element,
      this.#intro(),
      s.syncing ? this.#progress(s.syncing) : null,
      ...(this.showHistory && s.history.length ? [this.#history(s.history)] : [
        r ? this.#summary(r) : null,
        r ? this.#list(r) : null,
        s.report ? this.#report(s.report) : null]),
      portableCard(this.services),
      xmpCard(this.services));
  }

  // ------------------------------------------------------------------ choosing and analysing
  /**
   * The copies kept (2.1.0): each source → destination analysed or synced on this computer, how it stood the last
   * time — in step, or so many photos still to copy — and "Check again" (the analysis, one click), the pair's
   * folders chosen.
   */
  #pairs() {
    const s = this.sync;
    if (!s.pairs.length) return null;
    const name = folderLabel;
    const same = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
    return h('div.sy-pairs', { role: 'list', 'aria-label': t('sync.pairs.title') },
      h('div.sy-pairs-head', h('strong', t('sync.pairs.title')), h('span.small.muted', t('sync.pairs.hint'))),
      s.pairs.map((p) => {
        const cur = same(p.source, s.source) && same(p.master, s.master);
        const behind = (p.missing || 0) + (p.edits || 0) + (p.deleted || 0);
        const state = p.missing ? tn('sync.pairs.missing', p.missing, { size: formatBytes(p.bytes || 0) })
          : p.edits ? tn('sync.pairs.edits', p.edits) : p.deleted ? tn('sync.pairs.deleted', p.deleted) : t('sync.pairs.inStep');
        return h(`div.sy-pair${cur ? '.current' : ''}${behind ? '.behind' : '.ok'}`, { role: 'listitem', title: `${p.source}\n→ ${p.master}` },
          h('span.sy-pair-state', { html: icon(behind ? 'warning' : 'check', 14) }),
          h('span.sy-pair-names', h('strong', name(p.source)), h('span.sy-pair-arrow', '→'), h('strong', name(p.master))),
          h('span.sy-pair-status', state),
          h('span.sy-pair-when.small.muted', t('sync.pairs.checked', { when: formatDateTime(p.checkedAt) })),
          h('span.toolbar-spacer'),
          h('button.btn.btn-secondary.btn-sm.sy-pair-check', { disabled: s.status === 'running' || !!s.syncing, onclick: () => s.checkPair(p) }, h('span', { html: icon('refresh', 13) }), t('sync.pairs.check')),
          h('button.icon-button.sy-pair-forget', { title: t('sync.pairs.forget'), 'aria-label': t('sync.pairs.forget'), html: icon('close', 13), onclick: () => s.forgetPair(p) }));
      }));
  }

  #slot(which) {
    const s = this.sync;
    const path = s[which];
    return h(`div.bk-slot.bk-${which === 'master' ? 'master' : 'backup'}.sy-${which}`,
      // what the folder is in the sync — the first thing read on the card
      h('div.sy-role', h('span', { html: icon(which === 'master' ? 'star' : 'folderOpen', 20) }), t(which === 'master' ? 'sync.target' : 'sync.source')),
      // the folder to sync is named by what it is to this window: the collection open now, or another one chosen
      which === 'source' && path ? h('div.bk-slot-name', t(path === this.library.root ? 'sync.slot.current' : 'sync.slot.chosen')) : null,
      // the folder itself, in view: where it is (its icon: this computer, an external disk, Google Drive…), its name, its path
      path ? h('div.sy-folder', { title: [path, sourceTitle(s.sources[path])].filter(Boolean).join('\n') },
        h(`span.sy-folder-icon.is-${s.sources[path]?.kind || 'folder'}`, { html: icon(sourceIcon(s.sources[path]), 22) }),
        h('div.sy-folder-text',
          h('strong.sy-folder-name', folderName(path)),
          h('span.sy-folder-meta',
            s.sources[path] ? h('span.sy-folder-kind', sourceName(s.sources[path])) : null,
            h('span.sy-folder-path', path))))
        : h('div.bk-slot-path', t('backup.pickHint')),
      // no content index yet: the analysis makes it (in the folder's .lionphotos)
      path && s.indexState[path] && !s.indexState[path].has
        ? h('p.sy-index-missing', h('span', { html: icon('info', 13) }), t(s.indexState[path].canMake ? 'sync.index.missing' : 'sync.index.readOnly')) : null,
      h('div.btn-row',
        h('button.btn.btn-secondary.btn-sm', { onclick: () => s.pick(which) }, h('span', { html: icon('folderOpen', 13) }), path ? t('backup.change') : t('backup.choose')),
        this.library.root && this.library.root !== path && this.library.root !== s[which === 'master' ? 'source' : 'master']
          ? h('button.btn.btn-ghost.btn-sm', { onclick: () => s.set({ [which]: this.library.root }) }, t('backup.useCollection')) : null));
  }

  #intro() {
    const s = this.sync;
    const p = s.progress;
    let progress = null;
    if (s.status === 'running') {
      const pct = p?.bytesTotal ? Math.min(100, Math.round((p.bytesDone / p.bytesTotal) * 100)) : null;
      const label = !p || p.stage === 'scan' ? tn('backup.stage.scan', p?.files || 0)
        : p.stage === 'quick' ? t('backup.stage.quick', { done: formatNumber(p.done), total: formatNumber(p.total) })
        : t('backup.stage.full', { pct: pct ?? 0, size: formatBytes(p.bytesTotal || 0) });
      progress = h('div.dup-progress',
        h('div.progress-bar', pct === null ? h('span.progress-indeterminate') : h('span', { style: { width: `${pct}%` } })),
        h('div.small.muted', label),
        h('button.btn.btn-secondary.btn-sm', { onclick: () => s.cancel() }, t('common.cancel')));
    }
    const intro = pageIntro('sync', t('sync.lead'), 'p.muted.bk-lead');
    return h('div.card.bk-intro.sy-intro',
      h('div.view-title-row', h('h1.view-title', t('sync.title')), intro.help,
        h('span.toolbar-spacer'),
        // the history of syncs, a page of its own (the line map and the comparison with the others)
        h(`button.btn.btn-secondary.sy-history-btn${this.showHistory ? '.active' : ''}`, { type: 'button', 'aria-pressed': String(!!this.showHistory), disabled: !s.history.length,
          title: s.history.length ? t('sync.history.hint') : t('sync.history.empty'), onclick: () => this.#toggleHistory() },
          h('span', { html: icon('history', 15) }), t('sync.history.button'), s.history.length ? h('span.sy-history-count', formatNumber(s.history.length)) : null)),
      intro.body,
      this.#pairs(),
      h('div.bk-slots',
        this.#slot('source'),
        h('span.sy-arrow', { title: t('sync.direction'), 'aria-label': t('sync.direction'), html: icon('chevronRight', 20) }),
        this.#slot('master')),
      progress || h('div.bk-run',
        h('label.checkbox', { title: t('backup.exactHint') },
          h('input', { type: 'checkbox', checked: s.exact, onchange: (e) => s.set({ exact: e.target.checked }) }), t('backup.exact')),
        h('button.btn.btn-ghost.btn-sm', { title: t('backup.swap'), disabled: !!s.syncing, onclick: () => s.swap() }, h('span', { html: icon('swap', 13) }), t('sync.swap')),
        // the folders' content indexes redone (when their indexing stopped half way): what is right is kept
        h('button.btn.btn-ghost.btn-sm.sy-reindex', { title: t('sync.reindex.title'), disabled: !(s.master || s.source) || !!s.syncing || !!s.reindexing || s.status === 'running', onclick: () => s.reindex() },
          h('span', { html: icon('refresh', 13) }), t('sync.reindex.button')),
        h('span.toolbar-spacer'),
        h('button.btn.btn-primary.sy-analyze', { disabled: !s.ready || !!s.syncing || !!s.reindexing, onclick: () => s.analyze() }, h('span', { html: icon('search', 14) }), s.result ? t('sync.analyzeAgain') : t('sync.analyze'))),
      s.reindexing ? h('div.sy-reindexing',
        h('span.spin', { html: icon('refresh', 14) }),
        h('span', s.reindexing.stage === 'scan'
          ? t('sync.reindex.listing', { folder: s.reindexing.name || '', n: formatNumber(s.reindexing.done || 0) })
          : t('sync.reindex.progress', { folder: s.reindexing.name || '', done: formatNumber(s.reindexing.done || 0), total: formatNumber(s.reindexing.total || 0) })),
        // how long it still needs (this folder; another one may follow)
        s.reindexing.stage === 'hash' ? h('strong.sy-reindex-eta', etaText(s.reindexing)) : null,
        s.reindexing.total ? h('span.sy-reindex-bar', h('i', { style: { width: `${Math.round((s.reindexing.done / s.reindexing.total) * 100)}%` } })) : null,
        // paused: kept, continued later — the computer can be turned off
        h('button.btn.btn-secondary.btn-sm.sy-reindex-pause', { onclick: () => s.pauseReindex() }, h('span', { html: icon('pause', 12) }), t('sync.reindex.pause')),
        h('button.btn.btn-ghost.btn-sm.sy-reindex-stop', { onclick: () => s.cancelReindex() }, t('sync.reindex.stop')))
        : s.reindexPaused ? h('div.sy-reindexing.is-paused',
          h('span', { html: icon('pause', 14) }),
          h('div.sy-reindex-paused-text',
            h('strong', s.reindexPaused.total ? t('sync.reindex.pausedTitle', { folder: s.reindexPaused.name || '', done: formatNumber(s.reindexPaused.done || 0), total: formatNumber(s.reindexPaused.total) })
              : t('sync.reindex.pausedListing', { folder: s.reindexPaused.name || '' })),
            h('span.small.muted', t('sync.reindex.pausedHint', { date: formatDateTime(s.reindexPaused.at) }))),
          s.reindexPaused.total ? h('span.sy-reindex-bar', h('i', { style: { width: `${Math.round(((s.reindexPaused.done || 0) / s.reindexPaused.total) * 100)}%` } })) : null,
          h('button.btn.btn-primary.btn-sm.sy-reindex-resume', { disabled: !!s.syncing || s.status === 'running', onclick: () => s.resumeReindex() }, h('span', { html: icon('play', 12) }), t('sync.reindex.resume')),
          h('button.btn.btn-ghost.btn-sm.sy-reindex-forget', { onclick: () => s.forgetReindex() }, t('sync.reindex.forget')))
        : null,
      s.error ? h('p.field-error', s.error) : null,
      h('p.small.muted.bk-safe', h('span', { html: icon('shield', 13) }), t('sync.safe')),
      h('p.small.muted.bk-safe.sy-index-note', h('span', { html: icon('layers', 13) }), t('sync.indexNote')));
  }

  #progress(c) {
    const pct = c.bytesTotal ? Math.min(100, Math.round((c.bytesDone / c.bytesTotal) * 100)) : c.merging ? 100 : 0;
    return h('div.card.bk-copying.sy-running',
      h('strong', c.merging ? t('sync.merging') : t('backup.copying', { done: formatNumber(c.done), total: formatNumber(c.total) })),
      h('div.progress-bar', c.merging ? h('span.progress-indeterminate') : h('span', { style: { width: `${pct}%` } })),
      c.merging ? null : h('span.small.muted', `${formatBytes(c.bytesDone || 0)} / ${formatBytes(c.bytesTotal || 0)}${c.current ? ' · ' + c.current : ''}`));
  }

  // ------------------------------------------------------------------ the report of a sync, and the history
  /** The photo of a report as this window has it (the master is the open collection), or null. */
  #photo(rep, it) { return it.id ? this.library.byId.get(it.id) || null : null; }   // (the ids are the open collection's)

  /** What a photo got, line by line. */
  #changes(rep, it) {
    const lines = [];
    const folder = it.rel.includes('/') ? it.rel.slice(0, it.rel.lastIndexOf('/')) : '';
    const name = it.rel.slice(it.rel.lastIndexOf('/') + 1);
    const sim = !!rep.simulated;
    if (it.copied) lines.push(h('li', h('span', { html: icon('copy', 12) }), folder ? t(sim ? 'sync.sim.copied' : 'sync.rep.copied', { folder }) : t(sim ? 'sync.sim.copiedRoot' : 'sync.rep.copiedRoot'), it.from ? ` — ${t(sim ? 'sync.sim.renamed' : 'sync.rep.renamed', { name })}` : ''));
    // the same photo kept in another folder on the other side: recognised by its content, its data comes here
    if (it.elsewhere) lines.push(h('li.is-elsewhere', h('span', { html: icon('folderOpen', 12) }), t('sync.rep.elsewhere', { path: it.elsewhere })));
    for (const d of it.data || []) {
      lines.push(h('li', h('span', { html: icon(d.field.startsWith('adjust.') ? 'sliders' : d.field === 'mark' ? 'star' : 'pencil', 12) }),
        h('span.sy-rep-field', d.field.startsWith('adjust.') ? `${t('adjust.title')} · ${fieldLabel(d.field)}` : fieldLabel(d.field)), ': ', h('span.sy-rep-value', d.value === true ? t('editions.value.changed') : fieldValue(d.field, d.value))));
    }
    for (const l of it.labels || []) {
      const type = t(`labels.type.${l.type}.one`);
      const sphere = l.type === 'sphere' ? t(`sphere.${l.name}`) : '';
      lines.push(h('li', h('span', { html: icon(LABEL_ICON[l.type] || 'tag', 12) }),
        h('span.sy-rep-field', type.startsWith('labels.') ? t('labels.type.tag.one') : type), ': ', h('span.sy-rep-value', sphere && !sphere.startsWith('sphere.') ? sphere : l.name)));
    }
    if (it.faces) lines.push(h('li', h('span', { html: icon('face', 12) }), tn(sim ? 'sync.sim.faces' : 'sync.rep.faces', it.faces)));
    if (it.conflict) {
      const live = this.#photo(rep, it);
      const from = it.conflict.newer === 'source' ? rep.source : rep.master;
      lines.push(h('li.is-conflict', h('span', { html: icon('warning', 12) }),
        t(sim ? 'sync.sim.conflict' : 'sync.rep.conflict', { fields: it.conflict.fields.map((f) => (f === 'adjust' ? t('adjust.title') : fieldLabel(f))).join(', '), folder: from.split(/[\\/]/).filter(Boolean).pop() || from }),
        live?.ev === 1 ? h('button.btn.btn-secondary.btn-sm.sy-rep-diff', { onclick: () => showEditions(this.services, live) }, t('sync.rep.seeDiff')) : null));
    }
    return lines;
  }

  /** The photos of a report in the viewer, from this one: large, with the way to its editing. */
  #openPhoto(rep, it, rows) {
    const live = this.#photo(rep, it);
    if (!live) { this.notifications.info(t('sync.rep.openMaster')); return; }
    const list = rows.map((x) => this.#photo(rep, x)).filter(Boolean);
    this.viewer.open(list, Math.max(0, list.indexOf(live)), null, { title: t('sync.rep.title') });
  }

  #report(rep) {
    if (this.repId !== rep.id) { this.gallery = null; this.allLabels = false; this.repId = rep.id; this.repFilter = 'all'; this.repShown = REPORT_PAGE; }
    const tt = rep.totals;
    const name = (p) => p.split(/[\\/]/).filter(Boolean).pop() || p;
    const is = { new: (i) => i.copied, synced: (i) => !i.copied, conflicts: (i) => !!i.conflict, all: () => true };
    const counts = { all: rep.items.length, new: rep.items.filter(is.new).length, synced: rep.items.filter(is.synced).length, conflicts: rep.items.filter(is.conflicts).length };
    const rows = rep.items.filter(is[this.repFilter]);
    // what the photos got, by kind (a report from 1.113.0 counts it from its list)
    const kinds = rep.kinds || rep.items.reduce((o, i) => { for (const k of kindsOf(i)) o[k] = (o[k] || 0) + 1; return o; }, {});
    const sim = !!rep.simulated;
    const nest = nestChart(tt, sim, (set, title) => this.#openGallery(rep, { set }, title)),
      wheel = kindWheel(kinds, null, (kind) => this.#openGallery(rep, { kind }, `${kindName(kind)} · ${tn('sync.chart.cal.photos', kinds[kind] || 0, { count: formatNumber(kinds[kind] || 0) })}`)), calendar = captureCalendar(rep.months, (filter, title) => this.#openGallery(rep, filter, title));
    const seg = (id, label) => h(`button.sy-rep-seg${this.repFilter === id ? '.active' : ''}`, { 'aria-pressed': String(this.repFilter === id), disabled: !counts[id] && id !== 'all',
      onclick: () => { this.repFilter = id; this.repShown = REPORT_PAGE; this.render(); } }, label, h('span.sy-rep-seg-n', formatNumber(counts[id])));
    const thumb = (it) => {
      const live = this.#photo(rep, it);
      const ok = live ? live.thumb === 1 : it.id && it.thumb;
      const ext = it.rel.includes('.') ? it.rel.slice(it.rel.lastIndexOf('.') + 1) : '';
      return h('button.sy-rep-thumb', { type: 'button', title: t('sync.rep.open'), 'aria-label': `${t('sync.rep.open')}: ${it.rel}`, onclick: () => this.#openPhoto(rep, it, rows) },
        ok ? h('img', { src: `lionthumb://t/${it.id}?v=${live?.mtime ?? it.mtime}`, alt: '', loading: 'lazy', decoding: 'async', draggable: false })
          : h('span.thumb-ph.failed', h('span.ph-ext', ext.toUpperCase())),
        it.conflict && (!live || live.ev === 1) ? h('span.sy-rep-thumb-warn', { html: icon('warning', 11) }) : null);
    };
    const row = (it) => {
      const slash = it.rel.lastIndexOf('/');
      return h(`div.sy-rep-row${it.conflict ? '.has-conflict' : ''}`, { 'data-rel': it.rel },
        thumb(it),
        h('div.sy-rep-main',
          h('div.sy-rep-head',
            h('strong.sy-rep-name', it.rel.slice(slash + 1)),
            slash > 0 ? h('span.sy-rep-folder', it.rel.slice(0, slash)) : null,
            h('span.bk-tags',
              h(`span.bk-tag.sy-tag-${it.copied ? 'new' : 'synced'}`, t(it.copied ? (rep.simulated ? 'sync.sim.tag.new' : 'sync.rep.tag.new') : (rep.simulated ? 'sync.sim.tag.synced' : 'sync.rep.tag.synced'))),
              it.conflict ? h('span.bk-tag.sy-tag-conflict', h('span', { html: icon('warning', 10) }), t('sync.rep.tag.conflict')) : null),
            it.copied && it.size ? h('span.sy-rep-size', formatBytes(it.size)) : null),
          h('ul.sy-rep-changes', this.#changes(rep, it))));
    };
    if (this.gallery?.reportId === rep.id) return this.#gallery(rep);
    return h('div.card.sy-report', { 'data-report': String(rep.id) },
      h('div.sy-rep-top',
        h(`span.sy-last-icon${sim ? '.is-sim' : ''}`, { html: icon(sim ? 'play' : 'check', 18) }),
        h('div.sy-rep-title', h('h2.pc-title', t(sim ? 'sync.sim.title' : 'sync.rep.title')),
          h('p.small.muted', h('span', formatDateTime(rep.at)), h('span', { title: rep.source }, name(rep.source)), h('span', { html: icon('arrowRight', 12) }), h('span', { html: icon('star', 11) }), h('span', { title: rep.master }, name(rep.master)))),
        h('button.btn.btn-ghost.btn-sm.sy-rep-close', { title: t('sync.rep.close'), 'aria-label': t('sync.rep.close'), onclick: () => this.sync.closeReport() }, h('span', { html: icon('close', 14) }))),
      // the photos of the other folder, nested (new / the same / synced / conflicts), and what they got
      nest || wheel ? h('div.sy-charts',
        nest ? h('section.sy-chart-box', h('div.sy-chart-head', h('strong', t('sync.chart.nest.title')), h('span.small.muted', `${t('sync.chart.nest.hint')} ${t('sync.chart.nest.click')}`)), nest) : null,
        wheel ? h('section.sy-chart-box', h('div.sy-chart-head', h('strong', t('sync.chart.wheel.title')), h('span.small.muted', t('sync.chart.wheel.hint'))), wheel) : null) : null,
      h('p.small.muted.sy-rep-also',
        [tt.bytes ? formatBytes(tt.bytes) : null, tt.unchanged ? tn('sync.rep.same', tt.unchanged) : null, tt.failed ? tn('sync.rep.failed', tt.failed) : null].filter(Boolean).join(' · ')),
      sim ? h('div.sy-sim-note',
        h('span', { html: icon('shield', 16) }),
        h('div', h('strong', t('sync.sim.note')), h('p.small.muted', t('sync.sim.noteHint'))),
        this.sync.canRunAfterSimulation && this.sync.report?.id === rep.id && this.sync.result?.source === rep.source && this.sync.result?.master === rep.master
          ? h('button.btn.btn-primary.sy-go.sy-sim-go', { onclick: () => this.sync.run() }, h('span', { html: icon('merge', 14) }), t('sync.sim.run')) : null) : null,
      rep.error ? h('p.sy-note.is-bad', h('span', { html: icon('warning', 14) }), t('sync.rep.mergeError', { error: rep.error })) : null,
      tt.conflicts ? h('div.sy-conflict-note',
        h('span.sy-conflict-icon', { html: icon('warning', 18) }),
        h('div', h('strong', tn(sim ? 'sync.sim.conflicts' : 'sync.doneConflicts', tt.conflicts)), h('p.small.muted', t(sim ? 'sync.sim.conflictsHow' : rep.masterOpen ? 'sync.conflictsHow' : 'sync.openMaster'))),
        !sim && rep.masterOpen && this.library.conflictCount() ? h('button.btn.btn-secondary.btn-sm.sy-see', { onclick: () => this.#seeConflicts() }, t('sync.seeConflicts')) : null) : null,
      calendar,
      // the labels it made: each one opens its photos; "+N" shows them all
      rep.labels?.length ? h('div.sy-rep-labels', h('span.small.muted', t(sim ? 'sync.sim.labelsNew' : 'sync.rep.labelsNew')),
        rep.labels.slice(0, this.allLabels ? rep.labels.length : 40).map((l) => h('button.bk-tag.sy-label-chip', { type: 'button', title: t('sync.gallery.open'), onclick: () => this.#openGallery(rep, { label: { type: l.type, name: l.name } }, l.name) }, l.name)),
        rep.labels.length > 40 && !this.allLabels ? h('button.bk-tag.sy-label-more', { type: 'button', onclick: () => { this.allLabels = true; this.render(); } }, `+${rep.labels.length - 40}`) : null) : null,
      (rep.failed || []).length ? h('div.sy-rep-labels', h('span.small.muted', t('sync.rep.tag.failed')), rep.failed.slice(0, 20).map((f) => h('span.bk-tag.sy-tag-conflict', { title: f.error || '' }, f.name))) : null,
      rep.items.length ? [
        h('div.sy-rep-segs', { role: 'group' }, seg('all', t('sync.rep.filter.all')), seg('new', t('sync.rep.filter.new')), seg('synced', t('sync.rep.filter.synced')), seg('conflicts', t('sync.rep.filter.conflicts'))),
        h('div.sy-rep-list', rows.slice(0, this.repShown).map(row)),
        rows.length > this.repShown || (rep.more && this.repFilter === 'all')
          ? h('button.btn.btn-secondary.dup-more', { disabled: rows.length <= this.repShown, onclick: () => { this.repShown += REPORT_PAGE * 3; this.render(); } }, tn('sync.rep.more', Math.max(0, rows.length - this.repShown) + (rep.more || 0))) : null,
      ] : h('p.muted.sy-rep-none', t('sync.rep.noChanges')));
  }

  #toggleHistory(on = !this.showHistory) {
    this.showHistory = on;
    this.render();
    requestAnimationFrame(() => this.element.querySelector(on ? '.sy-history' : '.sy-intro')?.scrollIntoView({ block: 'start' }));
  }

  // ------------------------------------------------------------------ a gallery of a report's photos
  /** The photos behind a month, a year or a label of the report, as a gallery (with the way back). */
  async #openGallery(rep, filter, title) {
    const key = JSON.stringify(filter);
    this.gallery = { reportId: rep.id, key, title, items: null, shown: GALLERY_PAGE };
    this.render();
    requestAnimationFrame(() => this.element.querySelector('.sy-gallery')?.scrollIntoView({ block: 'start' }));
    const res = await this.host.sync.reportPhotos(rep.id, filter).catch(() => null);
    if (this.gallery?.key !== key || this.gallery.reportId !== rep.id) return;
    this.gallery.items = res?.items || [];
    this.render();
  }

  #closeGallery() {
    this.gallery = null;
    this.render();
    requestAnimationFrame(() => this.element.querySelector('.sy-cal, .sy-report')?.scrollIntoView({ block: 'center' }));
  }

  #gallery(rep) {
    const g = this.gallery;
    const items = g.items || [];
    const open = (it) => {
      const live = this.#photo(rep, it);
      if (!live) { this.notifications.info(t('sync.rep.openMaster')); return; }
      const list = items.map((x) => this.#photo(rep, x)).filter(Boolean);
      this.viewer.open(list, Math.max(0, list.indexOf(live)), null, { title: g.title });
    };
    const tile = (it) => {
      const live = this.#photo(rep, it);
      const ok = live ? live.thumb === 1 : it.id && it.thumb;
      const name = it.rel.slice(it.rel.lastIndexOf('/') + 1);
      const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1) : '';
      return h('button.sy-gallery-tile', { type: 'button', title: it.rel, 'data-rel': it.rel, onclick: () => open(it) },
        ok ? h('img', { src: `lionthumb://t/${it.id}?v=${live?.mtime ?? it.mtime}`, alt: '', loading: 'lazy', decoding: 'async', draggable: false })
          : h('span.thumb-ph.failed', h('span.ph-ext', ext.toUpperCase())),
        it.conflict ? h('span.sy-rep-thumb-warn', { html: icon('warning', 11) }) : null,
        h('span.sy-gallery-name', name));
    };
    return h('div.card.sy-report.sy-gallery', { 'data-report': String(rep.id) },
      h('div.sy-gallery-head',
        h('button.btn.btn-secondary.btn-sm.sy-gallery-back', { type: 'button', onclick: () => this.#closeGallery() }, h('span', { html: icon('chevronLeft', 14) }), t('sync.gallery.back')),
        h('div.sy-gallery-title', h('h2.pc-title', g.title), h('span.muted', g.items ? tn('sync.chart.cal.photos', items.length, { count: formatNumber(items.length) }) : t('sync.gallery.loading')))),
      g.items && !items.length ? h('p.muted', t('sync.gallery.none')) : null,
      h('div.sy-gallery-grid', items.slice(0, g.shown).map(tile)),
      items.length > g.shown ? h('button.btn.btn-secondary.dup-more', { onclick: () => { g.shown += GALLERY_PAGE * 2; this.render(); } }, tn('sync.rep.more', items.length - g.shown)) : null);
  }

  /**
   * Every sync made, newest first, as a line map (the master the trunk, each folder synced with it a line coming in;
   * a click opens its report), beside the open one (or the last) against the others on parallel scales.
   */
  #history(list) {
    const open = this.sync.report?.id ?? null;
    const go = (id) => (this.showHistory = false, this.gallery = null, this.render(), this.sync.openReport(id).then(() => requestAnimationFrame(() => this.element.querySelector('.sy-report')?.scrollIntoView({ block: 'start', behavior: 'smooth' }))));
    const scales = historyScales(list, open ?? list[0]?.id);
    const chosen = list.find((r) => r.id === (open ?? list[0]?.id));
    return h('div.card.sy-history',
      h('div.sy-gallery-head',
        h('button.btn.btn-secondary.btn-sm.sy-history-back', { type: 'button', onclick: () => this.#toggleHistory(false) }, h('span', { html: icon('chevronLeft', 14) }), t('sync.gallery.back')),
        h('div.sy-gallery-title', h('h2.pc-title', t('sync.history.title')), h('span.muted', t('sync.chart.mapHint')))),
      h(`div.sy-history-body${scales ? '.has-scales' : ''}`,
        historyMap(list, open, go),
        scales ? h('section.sy-chart-box.sy-scales-box',
          h('div.sy-chart-head', h('strong', t('sync.chart.scalesTitle', { date: formatDateTime(chosen?.at) })), h('span.small.muted', t('sync.chart.scalesHint'))), scales) : null));
  }

  #seeConflicts() {
    this.library.setFilter({ folder: '', recursive: true, year: 0, day: '', labelId: 0, mark: '', query: '', category: '', kind: 'all', noAlbum: false, conflict: true });
    this.layout.openView('photos');
  }

  // ------------------------------------------------------------------ what the analysis found
  #summary(r) {
    const c = r.catalog;
    const tile = (id, tone, label, count, size, sub) => h(id ? 'button.bk-tile' : 'div.bk-tile', {
      class: `bk-tile sy-tile sy-${tone}${id && this.tab === id ? ' active' : ''}${id ? '' : ' is-static'}`,
      ...(id ? { onclick: () => { this.tab = id; this.shown = PAGE; this.render(); } } : {}) },
    h('span.eyebrow', tone === 'conflict' && count ? h('span', { html: icon('warning', 12) }) : null, label),
    h('span.bk-tile-count', formatNumber(count)),
    size ? h('span.bk-tile-size', size) : null,
    sub ? h('span.bk-tile-sub', sub) : null);
    const bytes = bytesParts(r.copy.bytes);
    const labelsNew = c.has ? c.labelsNew : 0;
    const notes = [
      r.lockedBy ? h('p.sy-note.is-bad', h('span', { html: icon('warning', 14) }), t('sync.warn.locked', { by: r.lockedBy })) : null,
      !c.has ? h('p.sy-note', h('span', { html: icon('info', 14) }), t('sync.warn.noCatalog')) : null,
      c.has && c.conflicts && !r.masterOpen ? h('p.sy-note', h('span', { html: icon('info', 14) }), t('sync.warn.masterClosed')) : null,
    ].filter(Boolean);
    return h('div.bk-summary.sy-summary',
      h('div.bk-tiles.sy-tiles',
        tile('copy', 'copy', t('sync.tile.copy'), r.copy.count, r.copy.count ? `${bytes.int}${bytes.dec} ${bytes.unit}` : '',
          r.copy.count ? tn('sync.tile.copyFolders', r.copy.folders) + (r.copy.freshFolders ? ` · ${tn('sync.tile.copyFresh', r.copy.freshFolders)}` : '') : t('sync.tile.copyNone')),
        tile(null, 'already', t('sync.tile.already'), r.already.count, '',
          r.already.elsewhere ? t('sync.tile.alreadySub', { n: formatNumber(r.already.elsewhere) }) : t('sync.tile.alreadySame')),
        tile(null, 'edits', t('sync.tile.edits'), c.has ? c.adopted + c.merged : 0, '',
          !c.has ? t('sync.tile.editsNone') : labelsNew ? tn('sync.tile.editsSub', labelsNew) : t('sync.tile.editsNoLabels')),
        tile(c.has && c.conflicts ? 'conflicts' : null, 'conflict', t('sync.tile.conflicts'), c.has ? c.conflicts : 0, '',
          c.has && c.conflicts ? t('sync.tile.conflictsSub') : t('sync.tile.conflictsNone'))),
      notes,
      // deleted in the source by LionPhotos, still in the destination: asked at the end of the sync (or now,
      // when there is nothing else to sync)
      r.deleted?.count ? h('div.sy-deleted', h('span', { html: icon('binQuestion', 16) }),
        h('span.sy-deleted-text', tn(this.sync.pending ? 'sync.deleted.noteAtEnd' : 'sync.deleted.noteNow', r.deleted.count)),
        !this.sync.pending ? h('button.btn.btn-secondary.btn-sm', { onclick: () => this.sync.askDeleted(r.deleted) }, t('sync.deleted.review')) : null) : null,
      h('div.sy-run',
        h('p.small.muted.sy-run-hint', !this.sync.pending ? t('sync.nothing') : this.sync.canRunAfterSimulation ? t('sync.sim.runHint') : t('sync.sim.hint')),
        h('span.toolbar-spacer'),
        // first a simulation (a report of what it would do, nothing touched), then the real sync
        h(`button.btn.${this.sync.canRunAfterSimulation ? 'btn-secondary' : 'btn-primary'}.sy-sim`, { disabled: !this.sync.pending || !!this.sync.syncing, onclick: () => this.sync.simulate() },
          h('span', { html: icon('play', 14) }), this.sync.simulated === r.session ? t('sync.sim.again') : t('sync.sim.button')),
        this.sync.canRunAfterSimulation ? h('button.btn.btn-primary.sy-go', { disabled: !!r.lockedBy, onclick: () => this.sync.run() },
          h('span', { html: icon('merge', 14) }), t('sync.sim.run')) : null));
  }

  #thumb(f) {
    if (f.id && f.thumb) return h('img.bk-thumb', { src: `lionthumb://t/${f.id}?v=${f.mtime}`, alt: '', loading: 'lazy', decoding: 'async' });
    return h('span.bk-thumb.thumb-ph.failed', h('span.ph-ext', String(f.ext || '').toUpperCase()));
  }

  #list(r) {
    const conflicts = this.tab === 'conflicts';
    let groups;
    let total;
    if (conflicts) {
      const list = r.catalog.conflictList || [];
      total = list.length;
      groups = [h('div.bk-group', list.slice(0, this.shown).map((c) => h('div.bk-row.sy-conflict-row', { title: c.rel },
        h('span.bk-thumb.sy-warn', { html: icon('warning', 16) }),
        h('span.bk-name', c.rel),
        h('span.bk-tags', c.fields.slice(0, 4).map((f) => h('span.bk-tag', this.#fieldName(f))), c.fields.length > 4 ? h('span.bk-tag', `+${c.fields.length - 4}`) : null),
        h('span.bk-size'),
        h('span.bk-date.sy-newer', t('sync.newer', { folder: c.newer === 'source' ? this.sync.label('source') : this.sync.label('master') })))))];
    } else {
      const files = r.copy.files;
      total = files.length;
      // grouped by the folder each photo is in now (the folder to sync), with the folder of the master it goes to
      const byFolder = new Map();
      const dirOf = (rel) => (rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : '');
      for (const f of files.slice(0, this.shown)) { const k = `${dirOf(f.from || f.rel)}\n${dirOf(f.rel)}`; (byFolder.get(k) || byFolder.set(k, []).get(k)).push(f); }
      const s = this.sync;
      const here = s.source === this.library.root ? t('sync.slot.current') : s.label('source');
      const place = (base, folder) => [base, ...(folder ? folder.split('/') : [])].join(' › ');
      groups = [...byFolder].map(([key, list]) => {
        const [from, to] = key.split('\n');
        return h('div.bk-group',
          h('div.bk-group-head.sy-route',
            h('span.sy-route-from', { title: s.source ? `${s.source}${from ? '/' + from : ''}` : '' },
              h('span.sy-route-label', t('sync.list.from')), h('span', { html: icon(sourceIcon(s.sources[s.source]), 13) }), h('span.bk-group-name', place(here, from))),
            h('span.sy-route-arrow', { html: icon('arrowRight', 13) }),
            h('span.sy-route-to', { title: s.master ? `${s.master}${to ? '/' + to : ''}` : '' },
              h('span.sy-route-label', t('sync.list.to')), h('span', { html: icon(sourceIcon(s.sources[s.master]), 13) }), h('span.bk-group-name', place(s.label('master'), to)),
              list[0].freshFolder ? h('span.bk-tag.sy-tag-new', t('sync.list.newFolder')) : null),
            h('span.muted.sy-route-n', tn('common.items', list.length))),
          list.map((f) => h('div.bk-row', { title: `${f.from || f.rel} → ${f.rel}` },
            this.#thumb(f),
            h('span.bk-name', (f.from || f.rel).slice((f.from || f.rel).lastIndexOf('/') + 1),
              f.renamed ? h('span.sy-renamed-to', ` → ${f.rel.slice(f.rel.lastIndexOf('/') + 1)}`) : null),
            f.renamed ? h('span.bk-tags', h('span.bk-tag.elsewhere', { title: t('sync.renamedTitle') }, t('sync.renamed'))) : h('span'),
            h('span.bk-size', formatBytes(f.size)),
            h('span.bk-date', formatDate(f.mtime)))));
      });
    }
    return h('div.card.bk-list.sy-list',
      h('div.bk-list-head', h('strong', t(conflicts ? 'sync.list.conflicts' : 'sync.list.copy')), h('span.muted', t(conflicts ? 'sync.list.conflictsHint' : 'sync.list.copyHint'))),
      total
        ? h('div.bk-groups', groups)
        : h('div.empty-state', h('span', { html: icon('check', 26) }), h('p.muted', t('sync.tile.copyNone'))),
      total > this.shown ? h('button.btn.btn-secondary.dup-more', { onclick: () => { this.shown += PAGE; this.render(); } }, tn('backup.more', total - this.shown)) : null);
  }

  /** A field of a photo's data, as the app calls it (mark, description, adjustments…). */
  #fieldName(f) {
    const named = (key, fallback) => { const v = t(key); return v === key ? fallback : v; };
    if (f === 'mark') return t('marks.label');
    if (f === 'adjust') return t('adjust.title');
    if (f === 'credit') return t('describe.author');
    if (f.startsWith('edit.')) return named(`describe.${f.slice(5)}`, f.slice(5));
    return named(`describe.${f}`, f);
  }
}
