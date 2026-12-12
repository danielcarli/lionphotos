/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The side bar: one line for the collection (its menu: refresh, another folder, subfolder levels, show in
// the file manager), then its folders — or its dates. The folder levels and the buttons that used to fill
// the top of it are in that menu now. In Albums and Projects (and an album or project opened into Photos)
// it lists them instead, by year and by name (./sidebarLabels.js).
import { h, clear, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { formatNumber, baseName } from '../../../base/common/format.js';
import { t, tn } from '../../../base/common/nls.js';
import { sourceIcon, sourceTag, sourceTitle } from '../folderSource.js';
import { showLabelsDialog } from '../../contrib/labels/labelsDialog.js';
import { createAlbumsFromFolders } from '../../contrib/albums/folderAlbums.js';
import { showContextMenu } from '../contextMenu.js';
import { folderLabel, nicknameOf, noteRoots, setNickname, onDidChangeNames } from '../folderNames.js';
import { showTextDialog } from '../choiceDialog.js';
import { PANELS } from '../../services/layout/browser/layoutService.js';
import { datesPanel } from './sidebarPanels.js';
import { labelTreeRows, collectionTreeRows } from './sidebarLabels.js';
import { COLLECTIONS } from '../../services/layout/browser/layoutService.js';

const MAX_CHILDREN = 200;

export class SidebarPart {
  expanded = new Set(['']);
  labelOpen = new Set();

  constructor(services) {
    Object.assign(this, services);
    this.head = h('div.side-head');
    this.status = h('div.side-status');
    this.treeBody = h('div.tree', { role: 'tree' });
    this.treeWrap = h('div.tree-wrap', this.treeBody);
    this.panelBody = h('div.side-panel-wrap');
    // Hiding the navigation belongs to the navigation: a button at the end of its title hides it, leaving a
    // narrow strip with the button that brings it back (Ctrl+B does both). Only the views that have this bar
    // show either — it used to be a button in the activity bar, there in every view.
    this.hideBtn = h('button.icon-button.side-hide', { type: 'button', title: t('sidebar.hide', { key: 'Ctrl+B' }), 'aria-label': t('sidebar.hide', { key: 'Ctrl+B' }), html: icon('sidebar', 15), onclick: () => this.layout.toggleSidebar() });
    this.showBtn = h('button.side-show', { type: 'button', title: t('sidebar.show', { key: 'Ctrl+B' }), 'aria-label': t('sidebar.show', { key: 'Ctrl+B' }), 'aria-expanded': 'false', html: icon('sidebar', 15), onclick: () => this.layout.toggleSidebar() });
    this.element = h('aside.part.sidebar', this.head, this.status, this.treeWrap, this.panelBody, this.#sash(), this.showBtn);
    this.#place();
    this.layout.onDidChangePanel(() => { this.renderHead(); this.renderPanel(); });
    // the dates follow the collection, the filter and the dates read from the photos (only while shown)
    const later = () => {
      if (this.layout.sidebarPanel === 'folders' || this.#mode() !== 'folders' || this.panelTimer) return;
      this.panelTimer = setTimeout(() => { this.panelTimer = 0; this.renderPanel(); }, 120);
    };
    this.library.onDidChangeData(later);
    this.library.onDidChangeFilter(later);
    this.library.onDidChangeMarks(later);
    this.library.onDidUpdateItems(later);

    // a folder's nickname, given here or known once the folders opened before are read (2.2.0)
    onDidChangeNames(() => { this.renderHead(); this.renderTree(); });
    this.#readRoots();
    this.library.onDidChangeState(() => { this.renderHead(); this.renderControls(); });
    this.library.onDidProgress(() => this.#renderProgress());
    this.library.onDidChangeData(() => {
      if (this.lastRoot !== this.library.root) { this.lastRoot = this.library.root; this.expanded = new Set(['']); }
      this.renderHead();
      this.renderControls();
      this.renderTree();
    });
    this.library.onDidChangeFilter(() => this.renderTree());
    // the folder lit only in Photos (and the album, person… lit while open): drawn again when the page changes
    this.layout.onDidChangeView(() => { if (this.#mode() === 'folders') this.renderTree(); });
    // the view decides what it lists: the folders, or the albums or projects
    const showSide = () => {
      this.#place();
      const mode = this.#mode();
      if (mode === this.lastMode) return;
      this.lastMode = mode;
      this.renderHead(); this.renderPanel(); this.renderTree();
    };
    this.layout.onDidChangeSidebar(showSide);
    this.layout.onDidChangeView(showSide);
    this.library.onDidChangeFilter(showSide);
    this.labels.onDidChange(() => { if (this.#mode() !== 'folders') this.renderHead(); this.renderTree(); });
    // the faces on the people's rows
    for (const r of [this.faces, this.pets]) r?.onDidChange?.(() => { if (this.#mode() === 'folders') this.renderTree(); });
    this.renderHead();
    this.renderControls();
    this.renderTree();
    this.renderPanel();
  }

  /** The collection's name (a menu) and Folders · Dates. */
  /** The folders (and the dates) only make sense in Photos browsing the collection: the other views are
   *  organized their own way (albums, people, pets, places, projects, the Limbo, the tools), and so is a
   *  project, album, person, pet or place opened into Photos — its photos come from any folder. */
  #shown() { return this.layout.sidebarVisible && this.#wanted(); }

  /** Here or not (the view decides), and open or folded to its strip (the person decides). */
  #place() {
    this.element.hidden = !this.#wanted();
    this.element.classList.toggle('is-collapsed', !this.layout.sidebarVisible);
  }

  #wanted() {
    const v = this.layout.activeView;
    return this.#mode() !== 'folders' || v === 'photos' || COLLECTIONS.includes(v);
  }

  /** 'project' in Projects and with a project opened into Photos; else 'folders' (Photos and its collections: one tree). */
  #mode() {
    const v = this.layout.activeView;
    // Photos and its collections (albums, people and pets, labels, places): one tree — the folders, then the rest
    if (COLLECTIONS.includes(v)) return 'folders';
    if (v === 'project') return v;
    const id = v === 'photos' ? this.library.filter.labelId : null;
    const type = id ? this.labels.get(id)?.type : null;
    return type === 'project' ? type : 'folders';
  }

  renderHead() {
    const { library } = this;
    const panel = this.layout.sidebarPanel;
    const mode = this.#mode();
    this.element.dataset.mode = mode;
    if (mode !== 'folders') {
      const n = this.labels.ofType(mode).length;
      setChildren(this.head, h('button.side-collection.side-labels-title', { title: t(`views.${mode}`), onclick: () => this.layout.openView(mode) },
        h('span', { html: icon('layers', 15) }), h('span.side-collection-name', t(`views.${mode}`)), h('span.tree-size', n ? formatNumber(n) : '')), this.hideBtn);
      return;
    }
    setChildren(this.head,
      library.root
        ? h('button.side-collection', { title: [nicknameOf(library.root), library.root, sourceTitle(this.#sourceOf(library.root))].filter(Boolean).join('\n'), 'aria-haspopup': 'menu', onclick: (e) => this.#collectionMenu(e.currentTarget) },
            h('span.side-collection-source', { html: icon(sourceIcon(this.#sourceOf(library.root)), 14) }),
            h('span.side-collection-name', folderLabel(library.root)), h('span.side-caret', { html: icon('chevronDown', 13) }))
        : h('button.btn.btn-primary.btn-sm', { onclick: () => this.actions.openFolder() }, h('span', { html: icon('folderOpen', 14) }), t('sidebar.openFolder')),
      library.root ? h('div.side-panes', { role: 'tablist' }, PANELS.map((p) => h('button', {
        class: `side-pane${panel === p.id ? ' active' : ''}`, role: 'tab', 'aria-selected': String(panel === p.id), title: p.label, 'aria-label': p.label,
        html: icon(p.icon, 15), onclick: () => this.layout.openPanel(p.id),
      }))) : null, this.hideBtn);
  }

  /** A folder off the list of folders opened before, with an undo. */
  async #forget(folder) {
    const mark = (hidden) => { const r = this.#roots?.find((x) => x.path === folder); if (r) r.hidden = hidden ? 1 : 0; };
    mark(true);
    await this.host.library.hideRoot(folder, true).catch(() => false);
    this.notifications.info(t('sidebar.forgotten', { folder }), 8000, { label: t('ops.undo'), run: () => { mark(false); return this.host.library.hideRoot(folder, false).then(() => this.notifications.info(t('sidebar.forgetUndone', { folder }), 3000)); } });
  }

  // the folders opened before, as last read: the menu opens at once with them and they are read again behind it
  #roots = null;
  #readRoots() {
    const p = this.host.library.roots().then((rows) => { this.#roots = noteRoots(rows); return rows; });
    p.catch(() => {});
    return p;
  }

  // where the open collection is (asked once per folder; the button is drawn again when it is known)
  #source = null;
  #sourceFor = '';
  #sourceOf(root) {
    if (this.#sourceFor !== root) {
      this.#sourceFor = root;
      this.#source = null;
      this.#readRoots().then((rows) => {
        if (this.#sourceFor !== root) return;
        const s = rows.find((x) => x.path === root)?.source || null;
        if (s) { this.#source = s; this.renderHead(); } else this.#sourceFor = ''; // a folder just opened: asked again on the next drawing
      }).catch(() => { this.#sourceFor = ''; });
    }
    return this.#source;
  }

  /** A folder with a nickname shows only it; the "i" with a folder beside it says where it is (2.3.1). */
  #where(folder) {
    const nick = nicknameOf(folder);
    return nick ? { info: { title: t('folderName.where'), text: folder }, ariaLabel: `${nick} — ${folder}` } : {};
  }

  /** A nickname for the folder open ("Agência's Drive"), shown in its place wherever it is named. */
  async #nameFolder(folder) {
    const had = nicknameOf(folder);
    const res = await showTextDialog({ icon: 'rename', eyebrow: folder, title: t('folderName.title'), label: t('folderName.label'), value: had || baseName(folder), confirmLabel: t('folderName.save') });
    if (!res || res.text === had) return;
    if (!await setNickname(this.host, folder, res.text).catch(() => false)) return;
    this.renderHead();
    this.notifications.info(t('folderName.saved', { name: res.text }), 6000, { label: t('ops.undo'), run: () => setNickname(this.host, folder, had) });
  }

  async #collectionMenu(button) {
    // a second click while the list is read does not open a second menu
    if (this.menuOpening) return;
    this.menuOpening = true;
    try { await this.#openCollectionMenu(button); } finally { this.menuOpening = false; }
  }

  async #openCollectionMenu(button) {
    const { library } = this;
    const r = button.getBoundingClientRect();
    // the other folders opened before on this computer: each one a collection of its own, a click away
    const fresh = this.#readRoots();
    const roots = this.#roots || await fresh.catch(() => []);
    const others = roots.filter((x) => x.path !== library.root && !x.hidden).slice(0, 8);
    // where each folder is: this computer, an external disk, a cloud drive, the network
    const here = roots.find((x) => x.path === library.root)?.source || null;
    if (here && !this.#source) { this.#source = here; this.#sourceFor = library.root; this.renderHead(); }
    const busy = library.busy;
    showContextMenu(r.left, r.bottom + 4, [
      { label: nicknameOf(library.root) || library.root, ...this.#where(library.root), icon: sourceIcon(here), tag: sourceTag(here), title: sourceTitle(here),
        // with a nickname, a line of its own (not disabled), so its "i" answers the mouse
        ...(nicknameOf(library.root) ? { static: true } : { disabled: true }) },
      '-',
      { label: nicknameOf(library.root) ? t('folderName.change') : t('folderName.give'), icon: 'rename', run: () => this.#nameFolder(library.root) },
      ...(nicknameOf(library.root) ? [{ label: t('folderName.remove'), icon: 'close', run: async () => {
        const had = nicknameOf(library.root), folder = library.root;
        if (!await setNickname(this.host, folder, '').catch(() => false)) return;
        this.notifications.info(t('folderName.removed', { name: had }), 6000, { label: t('ops.undo'), run: () => setNickname(this.host, folder, had) });
      } }] : []),
      { label: library.filter.folder ? t('sidebar.refreshFolder') : t('sidebar.refresh'), icon: 'refresh', hint: 'F5', disabled: busy, run: () => library.refresh() },
      { label: t('sidebar.changeFolder'), icon: 'folderOpen', hint: 'Ctrl+O', disabled: busy, run: () => this.actions.openFolder() },
      // a scan stopped before: on from where it stopped (2.3.0)
      ...(library.paused && !busy ? [{ label: t('scan.resume'), icon: 'play', run: () => library.resume() }] : []),
      ...(others.length ? ['-', { label: t('sidebar.otherFolders'), disabled: true, listHead: true },
        ...others.map((x) => ({ label: nicknameOf(x.path) || x.path, ...this.#where(x.path), icon: sourceIcon(x.source), tag: sourceTag(x.source), title: sourceTitle(x.source), hint: formatNumber(x.count), disabled: busy, run: () => library.open(x.path),
          // the pencil, before the path: a nickname for it, without opening it (2.2.1)
          action: { icon: 'rename', title: nicknameOf(x.path) ? t('folderName.change') : t('folderName.give'), run: () => this.#nameFolder(x.path) },
          // the × takes it off the list (its catalog stays: opened again, it comes back with everything)
          remove: { title: t('sidebar.forget'), run: () => this.#forget(x.path) } }))] : []),
      '-',
      { label: t('common.showIn', { explorer: this.actions.explorerName }), icon: 'reveal', run: () => this.actions.revealFolder('') },
    ]);
  }

  renderPanel() {
    const id = this.#mode() === 'folders' ? this.layout.sidebarPanel : 'folders';
    this.element.dataset.panel = id;
    this.treeWrap.hidden = id !== 'folders';
    this.panelBody.hidden = id === 'folders';
    if (id === 'folders') { setChildren(this.panelBody); return; }
    const scroll = this.panelBody.scrollTop;
    setChildren(this.panelBody, !this.library.hasData ? h('p.empty-hint', t('sidebar.emptyTree')) : datesPanel(this));
    this.panelBody.scrollTop = scroll;
  }

  #sash() {
    const sash = h('div.sash', { title: t('sidebar.resize') });
    sash.addEventListener('pointerdown', (e) => {
      sash.setPointerCapture(e.pointerId);
      const startX = e.clientX;
      const startW = this.element.getBoundingClientRect().width;
      const move = (ev) => { this.element.style.width = `${Math.min(520, Math.max(200, startW + ev.clientX - startX))}px`; };
      const up = () => { sash.removeEventListener('pointermove', move); sash.removeEventListener('pointerup', up); };
      sash.addEventListener('pointermove', move);
      sash.addEventListener('pointerup', up);
    });
    return sash;
  }

  /** Only while something happens: reading the folder (with Stop), a scan stopped (with Resume), or an error. */
  renderControls() {
    const { library } = this;
    const scanning = library.state === 'scanning';
    const paused = !scanning && library.paused && library.state === 'idle' ? library.paused : null;
    this.progressEl = h('div.scan-progress', { hidden: !scanning });
    setChildren(this.status,
      scanning ? this.progressEl : null,
      scanning ? h('button.btn.btn-ghost.btn-sm.side-stop', { title: t('scan.stopTitle'), onclick: () => library.cancel() }, h('span', { html: icon('stop', 13) }), t('sidebar.stop', { key: 'Esc' })) : null,
      // stopped before the end: how far it went, and Resume from there (Refresh starts over)
      paused ? h('div.scan-paused',
        h('span.scan-paused-icon', { html: icon('pause', 14) }),
        h('div.scan-paused-text',
          h('strong', t('scan.paused')),
          h('span.muted', tn('scan.pausedFiles', paused.files, { left: tn('scan.foldersLeft', paused.left) }))),
        h('button.btn.btn-primary.btn-sm.side-resume', { title: t('scan.resumeTitle'), onclick: () => library.resume() }, h('span', { html: icon('play', 13) }), t('scan.resume'))) : null,
      library.error ? h('p.field-error', h('span', { html: icon('warning', 14) }), library.error) : null);
    this.status.hidden = !scanning && !paused && !library.error;
    this.#renderProgress();
  }

  #renderProgress() {
    const p = this.library.progress;
    if (!this.progressEl || this.library.state !== 'scanning') return;
    this.progressEl.hidden = false;
    setChildren(this.progressEl,
      h('div.progress-track', h('div.progress-indeterminate')),
      h('div.progress-stats', tn('sidebar.scanCount', p?.files || 0, { changed: formatNumber((p?.added || 0) + (p?.changed || 0)) })),
      h('div.progress-path', { title: p?.current || '' }, p?.current || ''));
  }

  // ---------------- tree ----------------
  renderTree() {
    const { library } = this;
    clear(this.treeBody);
    const mode = this.#mode();
    if (mode !== 'folders') {
      this.treeBody.append(...labelTreeRows(this, mode, this.labelOpen, () => this.renderTree()));
      return;
    }
    if (!library.hasData) {
      this.treeBody.append(h('p.empty-hint', t('sidebar.emptyTree')));
      return;
    }
    // one tree (2.0.0): a search field for the collections, the folders, then the albums, people and pets,
    // labels and places — each a group that folds
    this.collSearch ||= h('input.side-search-input', { type: 'search', placeholder: t('collections.search'), 'aria-label': t('collections.search'),
      oninput: () => this.renderTree(), onkeydown: (e) => { if (e.key === 'Escape' && this.collSearch.value) { e.stopPropagation(); this.collSearch.value = ''; this.renderTree(); } } });
    const had = document.activeElement === this.collSearch;
    const [search, ...groups] = collectionTreeRows(this, this.labelOpen, () => this.renderTree(), this.collSearch);
    this.treeBody.append(search);
    if (!this.labelOpen.has('seen:coll:folders')) { this.labelOpen.add('seen:coll:folders'); this.labelOpen.add('coll:folders'); }
    const open = this.labelOpen.has('coll:folders');
    const { root } = library.tree;
    this.treeBody.append(h('div.tree-row.cv-tree-head', { role: 'treeitem', 'aria-expanded': String(open), style: { paddingLeft: '6px' }, 'data-coll': 'folders', title: t('sidebar.folders'),
      onclick: () => { if (open) this.labelOpen.delete('coll:folders'); else this.labelOpen.add('coll:folders'); this.renderTree(); } },
      h('span.tree-twistie', { html: icon(open ? 'chevronDown' : 'chevronRight', 14) }),
      h('span.tree-icon', { html: icon('folder', 15) }),
      h('span.tree-label', t('sidebar.folders')),
      h('span.tree-size', formatNumber(root.count || 0))));
    if (open) {
      const group = h('div.cv-tree-group', { role: 'group' });
      this.treeBody.append(group);
      const at = this.treeBody;
      this.treeBody = group;
      try { this.#renderNode(root, 0, root.count || 1, true); } finally { this.treeBody = at; }
    }
    this.treeBody.append(...groups);
    if (had) this.collSearch.focus();
  }

  #renderNode(node, level, parentCount, isRoot = false) {
    const { library } = this;
    const children = [...node.children.values()].sort((a, b) => library.collator.compare(a.name, b.name));
    const hasChildren = children.length > 0;
    const open = this.expanded.has(node.rel);
    const selected = library.filter.folder === node.rel && this.layout.activeView === 'photos' && !library.filter.labelId;
    const pct = Math.round((node.count / parentCount) * 100);
    const own = this.labels.ownFolder(node.rel);

    const row = h('div.tree-row', {
      role: 'treeitem', 'aria-expanded': hasChildren ? String(open) : undefined, 'aria-selected': String(selected),
      style: { paddingLeft: `${8 + level * 12}px` },
      title: `${isRoot ? node.name : node.rel}\n${tn('common.items', node.count)}`,
      onclick: () => {
        if (hasChildren) this.expanded.add(node.rel);
        // from an album, a person… or a collection's page: the folder's photos, in Photos
        if (library.filter.labelId) library.closeLabel();
        library.setFilter({ folder: node.rel });
        if (this.layout.activeView !== 'photos') this.layout.openView('photos');
      },
      ondblclick: () => this.#toggle(node.rel),
      // the folder's actions in its menu (right click), not as icons over the row
      oncontextmenu: (e) => {
        e.preventDefault();
        const name = isRoot ? folderLabel(node.name) : node.name;
        showContextMenu(e.clientX, e.clientY, [
          { label: t('labels.forFolder'), icon: 'tag', run: () => showLabelsDialog(this, { folders: [node.rel], title: name }) },
          { label: isRoot ? t('folderAlbums.buttonTitle') : t('folderAlbums.fromFolder'), icon: 'albumAdd', run: () => createAlbumsFromFolders(this, { base: node.rel }) },
          isRoot ? null : { label: t('renameFolder.button'), icon: 'rename', run: () => this.operations.renameFolder(node.rel) },
          '-',
          { label: t('common.showIn', { explorer: this.actions.explorerName }), icon: 'reveal', run: () => this.actions.revealFolder(node.rel) },
        ].filter(Boolean));
      },
    },
      h('span.tree-twistie', {
        html: hasChildren ? icon(open ? 'chevronDown' : 'chevronRight', 14) : '',
        onclick: (e) => { e.stopPropagation(); this.#toggle(node.rel); },
      }),
      h('span.tree-icon', { html: icon(open && hasChildren ? 'folderOpen' : 'folder', 15) }),
      h('span.tree-label', isRoot ? folderLabel(node.name) : node.name),
      own.length ? h('span.tree-tag', { title: own.map((id) => this.labels.get(id)?.name).filter(Boolean).join(' · '), html: icon('tag', 12) }) : null,
      h('span.tree-size', formatNumber(node.count)),
      pct >= 2 && !isRoot ? h('span.tree-bar', { style: { width: `${pct}%` } }) : null);
    row.classList.toggle('selected', selected);
    this.treeBody.append(row);

    if (open) {
      children.slice(0, MAX_CHILDREN).forEach((c) => this.#renderNode(c, level + 1, node.count || 1));
      if (children.length > MAX_CHILDREN) {
        this.treeBody.append(h('div.tree-more', { style: { paddingLeft: `${28 + (level + 1) * 12}px` } }, tn('sidebar.moreFolders', children.length - MAX_CHILDREN)));
      }
    }
  }

  #toggle(rel) {
    this.expanded.has(rel) ? this.expanded.delete(rel) : this.expanded.add(rel);
    this.renderTree();
  }
}
