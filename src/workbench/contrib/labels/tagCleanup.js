/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// "Tidy up labels" (2.1.0): labels pile up — the same word twice ("árvore", "Árvores"), one inside another
// ("árvore" and "árvore sem folhas"), several on exactly the same photos ("caricatura", "exposição",
// "ilustração"), many on one or two photos. This dialog finds them and offers, for each: join them into one
// (the photos keep the joined label; undone from the notice), turn a small label into an album, or take it off
// (the photos stay). Nothing changes until a button is pressed.
import { h, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t, tn } from '../../../base/common/nls.js';
import { focusImage } from '../../services/thumbs/browser/thumbFocus.js';

const fold = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase().trim();
/** A word without its plural ending, for "the same word": árvores → arvore, flowers → flower. */
const stem = (x) => fold(x).split(/\s+/).map((w) => w.replace(/(oes|aes|ies|es|s)$/, (m) => (m === 'ies' ? 'y' : m === 'oes' || m === 'aes' ? 'ao' : ''))).join(' ');
const SMALL = 2;

/**
 * What can be tidied: groups to join (same word, one inside another, the same photos) and small labels.
 * @returns {{ groups: { ids:number[], why:string }[], small: number[], items: Map<number, object[]> }}
 */
export function tagSuggestions(services) {
  const { labels, library } = services;
  const tags = labels.ofType('tag');
  const items = new Map(tags.map((l) => [l.id, []]));
  for (const it of library.allItems || library.items) {
    for (const id of labels.of(it).ids) items.get(id)?.push(it);
  }
  const used = new Set();
  const groups = [];
  const add = (ids, why) => {
    const free = ids.filter((id) => !used.has(id));
    if (free.length < 2) return;
    for (const id of free) used.add(id);
    groups.push({ ids: free, why });
  };
  // the same word (accents, case, plural aside)
  const byStem = new Map();
  for (const l of tags) { const k = stem(l.name); byStem.set(k, [...(byStem.get(k) || []), l.id]); }
  for (const ids of byStem.values()) add(ids, 'same');
  // exactly the same photos
  const bySet = new Map();
  for (const l of tags) {
    const list = items.get(l.id);
    if (!list.length) continue;
    const k = list.map((x) => x.id).sort((a, b) => a - b).join(',');
    bySet.set(k, [...(bySet.get(k) || []), l.id]);
  }
  for (const ids of bySet.values()) add(ids, 'photos');
  // one name inside another, word for word ("árvore" in "árvore sem folhas")
  const words = tags.map((l) => ({ id: l.id, w: stem(l.name) }));
  for (const a of words) {
    for (const b of words) {
      if (a.id === b.id || used.has(a.id) || used.has(b.id)) continue;
      if (a.w.length >= 3 && b.w.startsWith(a.w + ' ')) add([a.id, b.id], 'inside');
    }
  }
  const small = tags.filter((l) => !used.has(l.id) && items.get(l.id).length <= SMALL).map((l) => l.id)
    .sort((a, b) => items.get(a).length - items.get(b).length);
  return { groups, small, items };
}

export function showTagCleanup(services) {
  const { labels, notifications } = services;
  const undos = [];
  const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey, true); };
  const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  const body = h('div.tc-body');
  const thumbs = (list) => h('span.tc-pics', list.slice(0, 3).map((it) => focusImage(services.thumbs.shown(h('img', { alt: '', draggable: false, 'data-item': String(it.id) }), it), it)));
  const nameOf = (id) => labels.get(id)?.name || '';
  const undoAll = (list) => async () => { for (const u of list.reverse()) { try { await labels.unmerge(u); } catch { /* already changed */ } } paint(); };

  /** Join the others into `target`: each merge kept for the undo of the notice. */
  const join = async (ids, target) => {
    const done = [];
    for (const id of ids) if (id !== target && labels.get(id)) done.push(await labels.merge(id, target, null));
    undos.push(...done);
    notifications.success(tn('tagclean.joined', done.length + 1, { name: nameOf(target) }), 9000, { label: t('ops.undo'), run: undoAll(done) });
    paint();
  };
  /** A small label made an album of the same name with the same photos; the label goes. */
  const toAlbum = async (id, list) => {
    const l = labels.get(id);
    if (!l) return;
    const albumId = await labels.save({ type: 'album', name: l.name });
    await labels.link({ ids: list.map((x) => x.id), add: [albumId] });
    await labels.remove(id);
    notifications.success(t('tagclean.madeAlbum', { name: l.name }), 7000);
    paint();
  };
  const drop = async (id) => {
    const name = nameOf(id);
    await labels.remove(id);
    notifications.info(t('tagclean.removed', { name }), 7000);
    paint();
  };

  const paint = () => {
    const { groups, small, items } = tagSuggestions(services);
    const tags = labels.ofType('tag');
    const groupRow = (g) => {
      // the one kept: the one with most photos (then the shortest name)
      const order = [...g.ids].sort((a, b) => items.get(b).length - items.get(a).length || nameOf(a).length - nameOf(b).length);
      const pick = h('select.select.tc-target', { 'aria-label': t('tagclean.into') }, order.map((id) => h('option', { value: String(id) }, nameOf(id))));
      return h('div.tc-row', { 'data-group': g.ids.join(',') },
        h('div.tc-names', order.map((id) => h('span.tc-chip', nameOf(id), h('span.tc-n', String(items.get(id).length))))),
        h('span.small.muted.tc-why', t(`tagclean.why.${g.why}`)),
        h('span.toolbar-spacer'),
        h('label.tc-into', h('span.small', t('tagclean.into')), pick),
        h('button.btn.btn-primary.btn-sm.tc-join', { onclick: () => join(order, Number(pick.value)) }, t('tagclean.join')));
    };
    const smallRow = (id) => {
      const list = items.get(id);
      const others = tags.filter((l) => l.id !== id);
      const pick = h('select.select.tc-target', { 'aria-label': t('tagclean.joinInto') }, h('option', { value: '' }, t('tagclean.joinInto')), others.map((l) => h('option', { value: String(l.id) }, l.name)));
      pick.onchange = () => { if (pick.value) join([id], Number(pick.value)); };
      return h('div.tc-row', { 'data-small': String(id) },
        thumbs(list),
        h('div.tc-names', h('strong', nameOf(id)), h('span.small.muted', list.length ? tn('common.items', list.length) : t('labels.noItems'))),
        h('span.toolbar-spacer'),
        pick,
        list.length ? h('button.btn.btn-secondary.btn-sm.tc-album', { onclick: () => toAlbum(id, list) }, h('span', { html: icon('album', 13) }), t('tagclean.toAlbum')) : null,
        h('button.btn.btn-ghost.btn-sm.tc-drop', { title: t('tagclean.dropTitle'), onclick: () => drop(id) }, h('span', { html: icon('close', 13) }), t('tagclean.drop')));
    };
    setChildren(body,
      !groups.length && !small.length ? h('p.muted.tc-empty', t('tagclean.nothing')) : null,
      groups.length ? h('section.tc-section', h('h3', tn('tagclean.groupsTitle', groups.length)), h('p.small.muted', t('tagclean.groupsLead')), groups.map(groupRow)) : null,
      small.length ? h('section.tc-section', h('h3', tn('tagclean.smallTitle', small.length)), h('p.small.muted', t('tagclean.smallLead')), small.map(smallRow)) : null);
  };

  const overlay = h('div.cm-overlay', { onmousedown: (e) => { if (e.target === overlay) close(); } },
    h('div.cm-dialog.tag-cleanup', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tc-title' },
      h('header.cm-head', h('span.cm-icon', { html: icon('tag', 20) }), h('div', h('h2#tc-title', t('tagclean.title')), h('p.small.muted', t('tagclean.lead')))),
      body,
      h('footer.cm-actions', h('span.toolbar-spacer'), h('button.btn.btn-primary', { onclick: close }, t('common.close')))));
  paint();
  document.addEventListener('keydown', onKey, true);
  document.body.append(overlay);
}
