/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The side bar of Albums and Projects: a tree by year (the year of their most recent photo, as the cards
// are grouped), newest first, and in each year the albums — or the projects — in alphabetical order. A
// project opens to its albums. Each shows the categories of its photos (personal, professional, none). A
// click opens the album or project; the one open is marked.
import { h } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { formatNumber } from '../../../base/common/format.js';
import { t, tn } from '../../../base/common/nls.js';
import { dateOf } from '../../services/library/browser/libraryService.js';
import { byYear } from '../../contrib/labels/collectionLayout.js';
import { sphereMark } from '../../contrib/labels/sphereIcons.js';

const ICON = { album: 'album', project: 'layers' };
const fold = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();

/**
 * @param {object} part the side bar (labels, library, layout)
 * @param {'album'|'project'} type
 * @param {Set<string>} expanded the open nodes ("album:2025", "project:12"), kept between renders
 * @param {() => void} redraw
 * @param {string} [q] only the names that contain it (folded: accents and case aside), every year open
 * @returns {Node[]} the rows
 */
export function labelTreeRows(part, type, expanded, redraw, q = '') {
  const { labels, library, layout } = part;
  const entries = labels.ofType(type).filter((l) => !q || fold(l.name).includes(q));
  if (q && !entries.length) return [];
  if (!entries.length) return [h('p.empty-hint', t(type === 'album' ? 'albums.empty' : 'labels.type.project.empty'))];
  // how many photos and when: albums as Albums counts them (the Limbo left out), projects as Projects does
  const albumItems = labels.albumItems();
  const stats = type === 'project' ? labels.stats() : null;
  const countOf = (l) => (l.type === 'album' ? (albumItems.get(l.id) || []).length : stats.get(l.id)?.count || 0);
  const rangeOf = (l) => {
    if (l.type === 'project') { const s = stats.get(l.id); return s && s.count ? { from: s.from, to: s.to } : null; }
    const list = albumItems.get(l.id) || [];
    return list.length ? { from: dateOf(list[0]), to: dateOf(list[list.length - 1]) } : null;
  };
  const groups = byYear(entries, rangeOf, (l) => l.name);
  const openId = library.filter.labelId;
  // the year of the one open, and the newest year, start open
  for (const [i, g] of groups.entries()) {
    const key = `${type}:${g.year}`;
    if (!expanded.has(`seen:${key}`)) {
      expanded.add(`seen:${key}`);
      if (i === 0 || g.entries.some((l) => l.id === openId || labels.albumsOf?.(l.id)?.some((a) => a.id === openId))) expanded.add(key);
    }
  }
  const open = (l) => { library.openLabel(l.id, type); layout.openView('photos'); };
  const toggle = (key) => { if (expanded.has(key)) expanded.delete(key); else expanded.add(key); redraw(); };

  const rows = [];
  const row = ({ level, key, label, count, iconName, selected, onClick, kids, title, id }) => {
    const isOpen = kids && expanded.has(key);
    const r = h('div.tree-row', {
      role: 'treeitem', 'aria-expanded': kids ? String(isOpen) : undefined, 'aria-selected': String(!!selected),
      style: { paddingLeft: `${8 + level * 12}px` }, title: title || label,
      onclick: onClick || (kids ? () => toggle(key) : undefined), ondblclick: kids && onClick ? () => toggle(key) : undefined,
    },
      h('span.tree-twistie', { html: kids ? icon(isOpen ? 'chevronDown' : 'chevronRight', 14) : '', onclick: kids ? (e) => { e.stopPropagation(); toggle(key); } : undefined }),
      // an album or project: one mark for the categories of its photos in place of its icon (a disc split in
      // their shares when they mix), so the name keeps its room; one without photos keeps its icon
      id ? h('span.tree-sph', sphereMark(labels, id) || h('span.tree-icon', { html: icon(iconName, 15) })) : h('span.tree-icon', { html: icon(iconName, 15) }),
      h('span.tree-label', label),
      h('span.tree-size', count ? formatNumber(count) : ''));
    r.classList.toggle('selected', !!selected);
    rows.push(r);
    return isOpen;
  };

  for (const g of groups) {
    const key = `${type}:${g.year}`;
    if (q) expanded.add(key);
    const yearOpen = row({ level: 0, key, label: g.label, count: g.entries.length, iconName: 'calendar', kids: true, title: tn(type === 'album' ? 'sidebar.albumsInYear' : 'sidebar.projectsInYear', g.entries.length, { year: g.label }) });
    if (!yearOpen) continue;
    for (const l of g.entries) {
      const albums = type === 'project' ? labels.albumsOf(l.id).slice().sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })) : [];
      const pkey = `project:${l.id}`;
      const pOpen = row({ level: 1, key: pkey, label: l.name, count: countOf(l), iconName: ICON[type], selected: openId === l.id, onClick: () => open(l), id: l.id, kids: albums.length > 0, title: `${l.name}\n${tn('common.items', countOf(l))}` });
      if (pOpen) for (const a of albums) row({ level: 2, key: '', label: a.name, count: countOf(a), iconName: 'album', id: a.id, selected: openId === a.id, onClick: () => { library.openLabel(a.id, 'project'); layout.openView('photos'); } });
    }
  }
  return rows;
}

/**
 * The side bar of People and pets: a search field, then the people and the pets (each a folder that opens),
 * in alphabetical order, each with the categories of their photos (as the albums) and how many photos. A click opens their photos; the one open
 * is marked. Typing in the field keeps only the names that contain what is typed (accents and case aside).
 * @param {object} part the side bar (labels, library, layout, faces, pets)
 * @param {Set<string>} expanded the open nodes ("people:person", "people:pet")
 * @param {() => void} redraw
 * @param {HTMLInputElement} search the field (kept between renders, so it keeps the focus)
 * @returns {Node[]} the rows
 */
export function peopleTreeRows(part, expanded, redraw, search) {
  const { labels, library, layout } = part;
  const fold = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  const q = fold(search.value.trim());
  const stats = labels.stats();
  const openId = library.filter.labelId;
  const rows = [h('div.side-search', h('span', { html: icon('search', 13) }), search)];
  let any = false;
  for (const [type, ic] of [['person', 'users'], ['pet', 'paw']]) {
    const all = labels.ofType(type).slice().sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
    const list = q ? all.filter((l) => fold(l.name).includes(q)) : all;
    if (q && !list.length) continue;
    any = true;
    const key = `people:${type}`;
    if (!expanded.has(`seen:${key}`)) { expanded.add(`seen:${key}`); expanded.add(key); }
    const isOpen = q || expanded.has(key);
    const toggle = () => { if (expanded.has(key)) expanded.delete(key); else expanded.add(key); redraw(); };
    rows.push(h('div.tree-row', { role: 'treeitem', 'aria-expanded': String(!!isOpen), style: { paddingLeft: '8px' }, onclick: toggle, title: t(`labels.type.${type}.plural`) },
      h('span.tree-twistie', { html: icon(isOpen ? 'chevronDown' : 'chevronRight', 14) }),
      h('span.tree-icon', { html: icon(ic, 15) }),
      h('span.tree-label', t(`labels.type.${type}.plural`)),
      h('span.tree-size', formatNumber(list.length))));
    if (!isOpen) continue;
    for (const l of list) {
      const n = stats.get(l.id)?.count || 0;
      const r = h('div.tree-row.people-row', {
        role: 'treeitem', 'aria-selected': String(openId === l.id), style: { paddingLeft: '20px' }, title: `${l.name}\n${tn('common.items', n)}`, 'data-person': String(l.id),
        onclick: () => { library.openLabel(l.id, type); layout.openView('photos'); },
      },
        h('span.tree-twistie'),
        // as for the albums: one mark for the categories of their photos (a disc split in the share of
        // personal, professional and not categorized when they mix) in place of the icon
        h('span.tree-sph', sphereMark(labels, l.id) || h('span.tree-icon', { html: icon(ic, 15) })),
        h('span.tree-label', l.name),
        h('span.tree-size', n ? formatNumber(n) : ''));
      r.classList.toggle('selected', openId === l.id);
      rows.push(r);
    }
  }
  if (!any) rows.push(h('p.empty-hint', q ? t('sidebar.peopleNone', { text: search.value.trim() }) : t('labels.type.person.empty')));
  return rows;
}

/**
 * The side bar of Labels: a search field, then every label, the ones with most photos (and files) first, with
 * the categories of their photos and how many. A click opens the label's photos; the one open is marked.
 * @param {HTMLInputElement} search the field (kept between renders)
 */
export function tagTreeRows(part, search) {
  const { labels, library, layout } = part;
  const fold = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  const q = fold(search.value.trim());
  const stats = labels.stats();
  const openId = library.filter.labelId;
  const n = (l) => stats.get(l.id)?.count || 0;
  const list = labels.ofType('tag').filter((l) => !q || fold(l.name).includes(q))
    .sort((a, b) => n(b) - n(a) || a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
  const rows = [h('div.side-search', h('span', { html: icon('search', 13) }), search)];
  for (const l of list) {
    const r = h('div.tree-row.people-row', {
      role: 'treeitem', 'aria-selected': String(openId === l.id), style: { paddingLeft: '10px' }, title: `${l.name}\n${tn('common.items', n(l))}`, 'data-tag': String(l.id),
      onclick: () => { library.openLabel(l.id, 'tag'); layout.openView('photos'); },
    },
      h('span.tree-sph', sphereMark(labels, l.id) || h('span.tree-icon', { html: icon('tag', 15) })),
      h('span.tree-label', l.name),
      h('span.tree-size', n(l) ? formatNumber(n(l)) : ''));
    r.classList.toggle('selected', openId === l.id);
    rows.push(r);
  }
  if (!list.length) rows.push(h('p.empty-hint', q ? t('sidebar.tagsNone', { text: search.value.trim() }) : t('labels.type.tag.empty')));
  return rows;
}

/**
 * The side bar of Collections (1.126.0): one search field, then the albums (by year), the people and pets, the
 * labels and the places, each a group that folds; typing keeps only the names that contain what is typed, in all three.
 * @param {Set<string>} expanded the open groups ("coll:album"…), kept between renders
 * @param {HTMLInputElement} search the field (kept between renders)
 */
export function collectionTreeRows(part, expanded, redraw, search) {
  const { labels, layout } = part;
  const q = fold(search.value.trim());
  const rows = [];
  const groups = [
    ['album', 'album', 'views.album', labels.ofType('album').length, () => labelTreeRows(part, 'album', expanded, redraw, q)],
    ['person', 'users', 'views.person', labels.ofType('person').length + labels.ofType('pet').length, () => peopleTreeRows(part, expanded, redraw, search).slice(1)],
    ['tag', 'tag', 'views.tag', labels.ofType('tag').length, () => tagTreeRows(part, search).slice(1)],
    ['place', 'pin', 'views.place', labels.placesShown().length, () => placeTreeRows(part, q)],
  ];
  let any = false;
  for (const [id, ic, title, n, body] of groups) {
    const key = `coll:${id}`;
    if (!expanded.has(`seen:${key}`)) { expanded.add(`seen:${key}`); expanded.add(key); }
    const isOpen = !!q || expanded.has(key);
    const kids = isOpen ? body().filter((r) => !(q && r.matches?.('p.empty-hint'))) : [];
    if (q && !kids.length) continue;
    any = true;
    const toggle = () => { if (expanded.has(key)) expanded.delete(key); else expanded.add(key); redraw(); };
    rows.push(h('div.tree-row.cv-tree-head', { role: 'treeitem', 'aria-expanded': String(isOpen), style: { paddingLeft: '6px' }, title: t(title), 'data-coll': id, onclick: toggle },
      h('span.tree-twistie', { html: icon(isOpen ? 'chevronDown' : 'chevronRight', 14) }),
      h('span.tree-icon', { html: icon(ic, 15) }),
      h('span.tree-label', t(title)),
      h('button.icon-button.cv-tree-open', { title: `${t('collections.seeAll')}: ${t(title)}`, 'aria-label': `${t('collections.seeAll')}: ${t(title)}`, html: icon('chevronRight', 13),
        onclick: (e) => { e.stopPropagation(); layout.openView(id); } }),
      h('span.tree-size', n ? formatNumber(n) : '')));
    if (isOpen) rows.push(h('div.cv-tree-group', { role: 'group' }, kids));
  }
  if (!any) rows.push(h('p.empty-hint', q ? t('collections.none', { text: search.value.trim() }) : t('collections.empty')));
  // the field last: the people's and the labels' rows put it in a row of their own (left out here)
  return [h('div.side-search', h('span', { html: icon('search', 13) }), search), ...rows];
}

/**
 * The places of Collections' side bar: the cities (and the countries without a city) read from the photos and
 * one's own places, most photos first; a city shows its country. A click opens its photos.
 * @param {string} q only the names that contain it (folded)
 */
function placeTreeRows(part, q) {
  const { labels, library, layout } = part;
  const stats = labels.stats();
  const openId = library.filter.labelId;
  const n = (l) => stats.get(l.id)?.count || 0;
  const list = labels.placesShown()
    .filter((l) => !q || fold(l.name).includes(q))
    .sort((a, b) => n(b) - n(a) || a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
  if (!list.length) return q ? [] : [h('p.empty-hint', t('labels.type.place.empty'))];
  return list.map((l) => {
    const r = h('div.tree-row.people-row', {
      role: 'treeitem', 'aria-selected': String(openId === l.id), style: { paddingLeft: '10px' }, 'data-place': String(l.id),
      title: [l.name, l.auto === 'city' ? l.country : '', tn('common.items', n(l))].filter(Boolean).join('\n'),
      onclick: () => { library.openLabel(l.id, 'place'); layout.openView('photos'); },
    },
      h('span.tree-icon', { html: icon(l.auto ? 'globe' : 'pin', 15) }),
      h('span.tree-label', l.name),
      h('span.tree-size', n(l) ? formatNumber(n(l)) : ''));
    r.classList.toggle('selected', openId === l.id);
    return r;
  });
}
