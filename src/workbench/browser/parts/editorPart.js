/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// Editor area: the active view, chosen in the activity bar. The tools (Overview, Repeated files,
// Organize, Backup) share a small switcher on top; Photos has its own header (path, search, filters).
// With no folder opened, it shows the welcome page (with the collections opened before).
import { h, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { formatDateTime, baseName, formatNumber } from '../../../base/common/format.js';
import { folderLabel, noteRoots } from '../folderNames.js';
import { VIEWS, TOOLS, COLLECTIONS, COLLECTION_TYPES } from '../../services/layout/browser/layoutService.js';
import { t, tn } from '../../../base/common/nls.js';
import { sourceIcon, sourceTag, sourceTitle } from '../folderSource.js';
import { POWERED_BY } from '../../services/brand/browser/brandService.js';

export class EditorPart {
  constructor(services, views) {
    Object.assign(this, services);
    this.views = views;
    this.toolbar = h('nav.tool-switch', { role: 'tablist', 'aria-label': t('views.tools') });
    // Collections: All · Albums · People and pets · Labels, on top of each of them
    this.collSwitch = h('nav.coll-switch', { role: 'tablist', 'aria-label': t('views.collections') });
    this.content = h('div.editor-content');
    this.element = h('main.part.editor', this.toolbar, this.collSwitch, this.content);
    for (const v of Object.values(views)) { v.element.hidden = true; this.content.append(v.element); }
    this.welcome = h('div.welcome');
    this.content.append(this.welcome);

    this.layout.onDidChangeView(() => this.render());
    this.library.onDidChangeData(() => this.render());
    this.duplicates.onDidChange(() => this.#renderTools());
    this.labels?.onDidChange(() => this.#renderCollections());
    this.library.onDidChangeFilter(() => this.#renderCollections());
    this.library.onDidChangeState(() => { if (!this.library.hasData) this.#renderWelcome(); });
    this.brand?.onDidChange(() => { if (!this.library.hasData) this.#renderWelcome(); });
    this.render();
  }

  render() {
    this.#renderTools();
    this.#renderCollections();
    const hasData = this.library.hasData;
    this.welcome.hidden = hasData;
    if (!hasData) this.#renderWelcome();
    for (const [id, view] of Object.entries(this.views)) {
      if (hasData && id === this.layout.activeView) view.show(); else view.hide();
    }
  }

  /** Overview · Repeated files · Organize · Backup — shown only inside the tools. */
  #renderTools() {
    const active = this.layout.activeView;
    const on = this.library.hasData && TOOLS.includes(active);
    this.toolbar.hidden = !on;
    if (!on) return;
    // drawn again only when something it shows changed: "Repeated files" reports its progress several times a
    // second, and a tab redrawn between the press and the release of a click lost that click — the tab then
    // seemed not to open while a long comparison ran
    const key = `${active}|${this.duplicates.groups.length}|${document.documentElement.lang}`;
    if (key === this.toolsKey && this.toolbar.childElementCount) return;
    this.toolsKey = key;
    setChildren(this.toolbar, VIEWS.filter((v) => TOOLS.includes(v.id)).map((v) =>
      h('button', {
        class: `tool-tab${v.id === active ? ' active' : ''}`, role: 'tab', 'aria-selected': String(v.id === active), 'data-view': v.id,
        title: `${v.label} (${v.shortcut})`, onclick: () => this.layout.openView(v.id),
      }, h('span', { html: icon(v.icon, 14) }), v.label,
      v.id === 'duplicates' && this.duplicates.groups.length ? h('span.tool-count', String(this.duplicates.groups.length)) : null)));
  }

  /**
   * All photos · Collections · Albums · People and pets · Labels · Places, with how many of each — on top of Photos
   * and of each collection's page (2.0.0: Collections is inside Photos); an album, person… opened into Photos
   * lights its kind.
   */
  #renderCollections() {
    const active = this.layout.activeView;
    const labelId = this.library.filter.labelId;
    const type = labelId ? this.labels?.get(labelId)?.type : null;
    const on = this.library.hasData && this.labels && (COLLECTIONS.includes(active) || (active === 'photos' && (!labelId || COLLECTION_TYPES.includes(type))));
    this.collSwitch.hidden = !on;
    if (!on) return;
    const n = (x) => this.labels.ofType(x).length;
    const places = this.labels.placesShown().length;
    const tabs = [
      ['photos', 'image', t('collections.allPhotos'), this.library.allItems?.length ?? this.library.items.length],
      ['collections', 'collections', t('views.collections'), n('album') + n('person') + n('pet') + n('tag') + places],
      ['album', 'album', t('views.album'), n('album')],
      ['person', 'users', t('views.person'), n('person') + n('pet')],
      ['tag', 'tag', t('views.tag'), n('tag')],
      ['place', 'pin', t('views.place'), places],
    ];
    const kind = (x) => (x === 'pet' ? 'person' : x);
    const cur = active === 'photos' ? (type ? kind(type) : 'photos') : kind(active);
    const key = `${cur}|${tabs.map((x) => x[3]).join()}|${document.documentElement.lang}`;
    if (key === this.collKey && this.collSwitch.childElementCount) return;
    this.collKey = key;
    const go = (id) => {
      if (id === 'photos') {
        if (this.library.filter.labelId) this.library.closeLabel();
        this.library.setFilter({ folder: this.library.tree?.root?.rel ?? '' });
      }
      this.layout.openView(id);
    };
    setChildren(this.collSwitch, tabs.map(([id, ic, label, count]) => {
      const v = VIEWS.find((x) => x.id === id);
      return h('button', {
        class: `coll-tab${id === cur ? ' active' : ''}`, role: 'tab', 'aria-selected': String(id === cur), 'data-view': id,
        title: `${label} (${v.shortcut})`, onclick: () => go(id),
      }, h('span', { html: icon(ic, 14) }), label, h('span.cv-count', formatNumber(count)));
    }));
  }

  async #renderWelcome() {
    const { library } = this;
    const opening = library.state === 'opening';
    const recent = noteRoots(await this.host.library.roots().catch(() => [])).filter((r) => !r.hidden);
    if (library.hasData) return;
    setChildren(this.welcome,
      h('div.welcome-inner',
        h('img.welcome-mark', { src: this.brand?.logoUrl || 'media/logo.svg', alt: t('welcome.logoAlt', { app: this.brand?.displayName || t('app.name') }) }),
        this.brand?.custom ? h('h1.welcome-own', this.brand.name) : h('h1', 'Lion', h('span', 'Photos')),
        this.brand?.custom ? h('p.welcome-powered', POWERED_BY) : null,
        h('p.welcome-tagline', t('app.tagline')),
        h('p.welcome-lead', t('welcome.lead')),
        h('div.welcome-actions',
          h('button.btn.btn-primary.btn-lg', { disabled: opening, onclick: () => this.actions.openFolder() }, h('span', { html: icon('folderOpen', 16) }), t('welcome.openFolder'))),
        recent.length ? h('div.collections',
          h('div.eyebrow', t('welcome.collections')),
          recent.slice(0, 6).map((r) => h('div.collection-row', h('button.collection', { disabled: opening, title: [r.path, sourceTitle(r.source)].filter(Boolean).join('\n'), onclick: () => library.open(r.path) },
            // where it is: this computer, an external disk, a cloud drive, the network
            h('span.collection-icon', { html: icon(sourceIcon(r.source), 18) }),
            h('span.collection-text', h('span.collection-name', folderLabel(r.path), sourceTag(r.source) ? h('span.collection-source', sourceTag(r.source)) : null), h('span.collection-path', r.path)),
            h('span.collection-meta', tn('common.items', r.count), h('br'), r.lastScanAt ? formatDateTime(r.lastScanAt) : '')),
            // off the list (its catalog stays: opened again, it comes back with everything)
            h('button.icon-button.collection-forget', { title: t('sidebar.forget'), 'aria-label': `${t('sidebar.forget')} — ${r.path}`, html: icon('close', 14),
              onclick: async () => {
                await this.host.library.hideRoot(r.path, true).catch(() => false);
                this.#renderWelcome();
                this.notifications.info(t('sidebar.forgotten', { folder: r.path }), 8000, { label: t('ops.undo'), run: () => this.host.library.hideRoot(r.path, false).then(() => this.#renderWelcome()) });
              } })))) : null,
        h('dl.shortcuts',
          ...[['Ctrl+O', t('welcome.shortcuts.openFolder')], ['F5', t('welcome.shortcuts.refresh')], ['Ctrl+1 … 9', VIEWS.map((v) => v.label).join(' · ')], ['Ctrl+F', t('welcome.shortcuts.search')]]
            .flatMap(([k, d]) => [h('dt', h('kbd', k)), h('dd', d)])),
        h('p.welcome-note', t('welcome.note'))));
  }
}
