/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// Collections (1.126.0): albums, people and pets, labels and places behind one tab. This is its first page, "All":
// one search for the three, one button to make any of them, the faces waiting for a check, then a shelf of
// each in the form that suits it — people and pets as round faces, albums as covers, labels as cards with
// a few of their photos, places likewise (those the photos say they were taken in, and one's own). Each shelf has "See all" (the album, people or labels view, a switch away at the
// top); a click on one opens its photos.
import { h, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t, tn } from '../../../base/common/nls.js';
import { formatNumber } from '../../../base/common/format.js';
import { ViewPane } from '../../browser/viewPane.js';
import { pageIntro } from '../../browser/pageIntro.js';
import { showTextDialog } from '../../browser/choiceDialog.js';
import { showContextMenu } from '../../browser/contextMenu.js';
import { focusImage } from '../../services/thumbs/browser/thumbFocus.js';

const fold = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase();
const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
/** The kinds a collection can be, in the order of the "New collection" menu. */
const KINDS = [['album', 'album'], ['person', 'users'], ['pet', 'paw'], ['tag', 'tag'], ['place', 'pin']];
const LABELS_SHOWN = 8;

export class CollectionsView extends ViewPane {
  constructor(services) {
    super(services, 'collections');
    const soon = () => { if (!this.visible) { this.invalidate(); return; } clearTimeout(this.timer); this.timer = setTimeout(() => this.render(), 150); };
    this.labels.onDidChange(soon);
    this.library.onDidChangeData(soon);
    this.library.onDidUpdateItems(soon);
    this.library.onDidChangeMarks?.(soon);
    for (const s of [services.faces, services.pets]) s?.onDidChange?.(soon);
    // the search field stays the same element between renders: it keeps the focus and what is typed
    this.search = h('input.text-input.cv-search-input', {
      type: 'search', placeholder: t('collections.search'), 'aria-label': t('collections.search'),
      oninput: () => this.render(),
      onkeydown: (e) => { if (e.key === 'Escape' && this.search.value) { e.stopPropagation(); this.search.value = ''; this.render(); } },
    });
  }

  render() {
    const { labels } = this;
    const q = fold(this.search.value.trim());
    const match = (l) => !q || fold(l.name).includes(q);
    const stats = labels.stats();
    const albumItems = labels.albumItems();
    const count = (l) => (l.type === 'album' ? (albumItems.get(l.id) || []).length : stats.get(l.id)?.count || 0);
    const last = (l) => stats.get(l.id)?.to ?? -Infinity;
    const albums = labels.ofType('album').filter(match).sort((a, b) => last(b) - last(a) || byName(a, b));
    const people = labels.ofType('person').filter(match).sort((a, b) => count(b) - count(a) || byName(a, b));
    const pets = labels.ofType('pet').filter(match).sort((a, b) => count(b) - count(a) || byName(a, b));
    const tags = labels.ofType('tag').filter(match).sort((a, b) => count(b) - count(a) || byName(a, b));
    // places: the cities (and countries) read from the photos, with photos, and one's own
    const places = labels.placesShown()
      .filter(match).sort((a, b) => count(b) - count(a) || byName(a, b));
    const total = ['album', 'person', 'pet', 'tag'].reduce((n, type) => n + labels.ofType(type).length, 0) + labels.placesShown().length;
    const toCheck = this.#toCheck();
    const had = document.activeElement === this.search;

    const intro = pageIntro('collections', t('collections.lead'));
    const shelf = (id, title, n, body, view) => h(`section.cv-shelf.cv-shelf-${id}`,
      h('div.cv-shelf-head', h('h2', title), h('span.cv-shelf-count', formatNumber(n)),
        h('span.toolbar-spacer'),
        h('button.btn.btn-ghost.btn-sm.cv-all', { onclick: () => this.layout.openView(view) }, t('collections.seeAll'), h('span', { html: icon('chevronRight', 13) }))),
      body);

    setChildren(this.element,
      h('div.view-header',
        h('div.view-title-row', h('h1.view-title', t('views.collections')), intro.help),
        intro.body),
      h('div.cv-bar',
        h('label.cv-search', h('span', { html: icon('search', 15) }), this.search),
        h('span.toolbar-spacer'),
        h('button.btn.btn-primary.cv-new', { 'aria-haspopup': 'menu', onclick: (e) => { const r = e.currentTarget.getBoundingClientRect(); this.#newMenu(r.right - 220, r.bottom + 4); } },
          h('span', { html: icon('plus', 14) }), t('collections.new'))),
      toCheck && !q ? h('div.cv-hint',
        h('span', { html: icon('face', 18) }), h('span.cv-hint-text', tn('collections.toCheck', toCheck)),
        h('button.btn.btn-secondary.btn-sm', { onclick: () => this.layout.openView('person') }, t('collections.check'))) : null,
      !total ? h('div.empty-state', h('span', { html: icon('collections', 28) }), h('h3', t('collections.empty')), h('p.muted', t('collections.emptyHow')))
        : q && !albums.length && !people.length && !pets.length && !tags.length && !places.length ? h('p.muted.cv-none', t('collections.none', { text: this.search.value.trim() }))
          : null,
      people.length || pets.length ? shelf('people', t('views.person'), people.length + pets.length,
        h('div.cv-row', [...people, ...pets].map((l) => faceCard(this, l, count(l), stats))), 'person') : null,
      albums.length ? shelf('albums', t('views.album'), albums.length,
        // two rows of albums (as many as fit in the width, the latest first); See all for the rest
        h('div.cv-albums', albums.slice(0, 24).map((l) => albumCard(this, l, albumItems.get(l.id) || []))), 'album') : null,
      tags.length ? shelf('tags', t('views.tag'), tags.length,
        h('div.cv-tags', (q ? tags : tags.slice(0, LABELS_SHOWN)).map((l) => tagCard(this, l, count(l), stats))), 'tag') : null,
      places.length ? shelf('places', t('views.place'), places.length,
        h('div.cv-tags', (q ? places : places.slice(0, LABELS_SHOWN)).map((l) => tagCard(this, l, count(l), stats))), 'place') : null);
    if (had) this.search.focus();
  }

  /** The faces (and the pets) suggested and waiting for a check. */
  #toCheck() {
    let n = 0;
    for (const s of [this.services.faces, this.services.pets]) {
      try { for (const p of s?.people?.().values() || []) n += p.suggested?.length || 0; } catch { /* not analysed yet */ }
    }
    return n;
  }

  /** New collection: an album, a person, a pet or a label — its name, then it is made. */
  #newMenu(x, y) {
    showContextMenu(x, y, KINDS.map(([type, ic]) => ({ label: t(`labels.type.${type}.one`), icon: ic, run: () => this.#create(type, ic) })));
  }

  async #create(type, ic) {
    const r = await showTextDialog({ icon: ic, title: t(`labels.type.${type}.new`), label: t(`labels.type.${type}.name`), confirmLabel: t('collections.create') });
    const name = (r?.text || '').trim();
    if (!name) return;
    const same = this.labels.ofType(type).find((l) => l.name.localeCompare(name, undefined, { sensitivity: 'accent' }) === 0);
    if (same) { this.notifications.info(t('labels.existsShown', { name: same.name })); return; }
    try { await this.labels.save({ type, name }); this.notifications.info(t('collections.created', { name })); } catch (err) { this.notifications.warn(String(err?.message || err)); }
  }
}

// ---- the cards
function openLabel(ctx, l) { ctx.library.openLabel(l.id, l.type); ctx.layout.openView('photos'); }

function img(ctx, it, cls = 'img') {
  return focusImage(ctx.thumbs.shown(h(cls, { alt: '', draggable: false, decoding: 'async', 'data-item': String(it.id) }), it), it);
}

/** A person or a pet: their face (or a photo of them) in a circle, the name, how many photos. */
export function faceCard(ctx, l, n, stats) {
  const svc = l.type === 'pet' ? ctx.services.pets : ctx.services.faces;
  let face = null;
  try { const f = svc?.people?.().get(l.id); face = f ? (f.confirmed[0] || f.suggested[0]) : null; } catch { /* none yet */ }
  const sample = stats.get(l.id)?.sample[0];
  const pic = face ? h('img', { src: svc.faceUrl(face.id), alt: '', draggable: false })
    : sample ? img(ctx, sample) : h('span.cv-face-empty', { html: icon(l.type === 'pet' ? 'paw' : 'users', 26) });
  return h('button.cv-face', { 'data-label': String(l.id), title: `${l.name}\n${tn('common.items', n)}`, onclick: () => openLabel(ctx, l) },
    h('span.cv-face-pic', pic, l.type === 'pet' ? h('span.cv-face-kind', { html: icon('paw', 12) }) : null),
    h('span.cv-name', l.name),
    h('span.cv-meta', n ? tn('common.items', n) : t('labels.noItems')));
}

/** An album: its cover and two more of its photos, the name, how many and the year of the last. */
export function albumCard(ctx, l, list) {
  const cover = ctx.labels.coverOf(l, list);
  const more = list.filter((x) => x !== cover && x.thumb === 1);
  const pics = [cover, more[Math.floor(more.length / 3)], more[Math.floor((more.length * 2) / 3)]].filter(Boolean);
  const year = list.length ? new Date(list[list.length - 1].taken || list[list.length - 1].mtime || 0).getFullYear() : null;
  return h('button.cv-album', { 'data-label': String(l.id), title: `${l.name}\n${tn('common.items', list.length)}`, onclick: () => openLabel(ctx, l) },
    h(`span.cv-cover.n${pics.length}`, pics.length ? pics.map((it) => img(ctx, it)) : h('span.cv-cover-empty', { html: icon('album', 30) })),
    h('span.cv-name', l.name),
    h('span.cv-meta', [list.length ? tn('common.items', list.length) : t('labels.noItems'), year].filter(Boolean).join(' · ')));
}

/** A label (or a place): three of its photos, the name — a city with its country — and how many. */
export function tagCard(ctx, l, n, stats) {
  const sample = (stats.get(l.id)?.sample || []).slice(0, 3);
  return h('button.cv-tag', { 'data-label': String(l.id), title: `${l.name}\n${tn('common.items', n)}`, onclick: () => openLabel(ctx, l) },
    h('span.cv-tag-pics', sample.length ? sample.map((it) => img(ctx, it)) : h('span.cv-tag-empty', { html: icon(l.type === 'place' ? 'pin' : 'tag', 18) })),
    h('span.cv-tag-text', h('span.cv-name', l.name), l.auto === 'city' && l.country ? h('span.cv-meta', l.country) : null),
    h('span.cv-meta', formatNumber(n)));
}

