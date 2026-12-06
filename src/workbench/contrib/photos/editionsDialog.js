/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// A photo's editions, side by side: two folders edited the same photo differently and were brought together
// ("Sync with the master"), so both editions were kept. Each one is shown as it looks (its adjustments drawn),
// with where it came from and when it was made; under them, only what differs. The person may use the other
// one, keep both for now, or stay with the one in use (the conflict is then settled).
import { h, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t, tn } from '../../../base/common/nls.js';
import { formatDateTime } from '../../../base/common/format.js';
import { pictureUrl } from './adjustSection.js';

const SIZE = 720;
const TEXT_MAX = 280;
const canon = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
const has = (v) => !(v === undefined || v === null || v === '' || v === 0 || (Array.isArray(v) ? !v.length : typeof v === 'object' && !Object.keys(v).length));
/** A string of the app, or the fallback when there is none for this key. */
const named = (key, fallback) => { const v = t(key); return v === key ? fallback : v; };

const signed = (n) => (n > 0 ? `+${n}` : String(n));
const MARKS = { 1: 'marks.great', 2: 'marks.ok', 3: 'views.limbo' };

/** How one value of a field reads. */
export function fieldValue(field, v) {
  if (!has(v)) return '—';
  if (field === 'mark') return t(MARKS[v] || 'marks.none');
  if (field === 'adjust.crop') return t('editions.value.cropped', { w: Math.round(v[2] / 100), h: Math.round(v[3] / 100) });
  if (field === 'adjust.rot') return `${v}°`;
  if (field === 'adjust.angle') return `${signed(v / 10)}°`;
  if (field === 'adjust.raw' || field === 'adjust.lens') return t('editions.value.on');
  if (Array.isArray(v) && v.every((x) => typeof x === 'string')) return v.join(', ');
  if (typeof v === 'number') return field.startsWith('adjust.') ? signed(v) : String(v);
  if (typeof v === 'string') return v.length > TEXT_MAX ? v.slice(0, TEXT_MAX) + '…' : v;
  return t('editions.value.changed');
}

/** The name of a field, as the app calls it. */
export function fieldLabel(field) {
  if (field === 'mark') return t('marks.label');
  if (field === 'credit') return t('describe.author');
  if (field.startsWith('edit.')) return named(`describe.${field.slice(5)}`, field.slice(5));
  if (field.startsWith('adjust.')) return named(`editions.field.${field.slice(7)}`, named(`adjust.${field.slice(7)}`, field.slice(7)));
  return named(`describe.${field}`, field);
}

/** Every field with a value in some edition, flat: mark, caption…, edit.headline…, adjust.exposure… */
function flat(data) {
  const out = {};
  for (const k of ['mark', 'caption', 'alt', 'credit']) if (has(data?.[k])) out[k] = data[k];
  for (const [k, v] of Object.entries(data?.edit || {})) if (has(v)) out[`edit.${k}`] = v;
  for (const [k, v] of Object.entries(data?.adjust || {})) if (has(v)) out[`adjust.${k}`] = v;
  return out;
}

/** The fields that are not the same in every edition, in a steady order. */
export function differingFields(editions) {
  const flats = editions.map((e) => flat(e.data));
  const keys = [...new Set(flats.flatMap((f) => Object.keys(f)))];
  const order = (k) => (k === 'mark' ? 0 : k.startsWith('adjust.') ? 1 : 2);
  return keys.filter((k) => new Set(flats.map((f) => canon(f[k] ?? null))).size > 1)
    .sort((a, b) => order(a) - order(b) || a.localeCompare(b))
    .map((k) => ({ field: k, values: flats.map((f) => f[k]) }));
}

/**
 * Opens the editions of a photo. Resolves when it is closed.
 * @param {any} services @param {{ id:number, name:string }} item
 */
export async function showEditions(services, item) {
  const { library, notifications, thumbs } = services;
  const it = library.byId.get(item.id) || item;
  let state = await library.editionsOf(it.id);
  if (!state?.others.length) { notifications.info(t('editions.none')); return; }

  return new Promise((resolve) => {
    const body = h('div.ed-body');
    const foot = h('footer.cm-actions.ed-foot');
    const dialog = h('div.cm-dialog.editions-dialog', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ed-title' },
      h('header.cm-head',
        h('span.cm-icon.ed-icon', { html: icon('warning', 20) }),
        h('div', h('div.eyebrow', t('editions.title')), h('h2#ed-title', it.name))),
      h('p.cm-message.ed-lead', t('editions.lead')),
      body, foot);
    const overlay = h('div.cm-overlay.ed-overlay', dialog);
    const close = () => { document.removeEventListener('keydown', onKey, true); overlay.remove(); resolve(); };
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };

    const picture = (edition) => {
      const img = h('img.ed-pic', { alt: '', draggable: false });
      const base = thumbs.thumbUrl?.(it) || '';
      if (base) img.src = base;
      if (it.kind === 1 && services.adjust) {
        const url = pictureUrl(services, it);
        const adj = has(edition.data?.adjust) ? edition.data.adjust : null;
        (adj ? services.adjust.adjustedUrl(url, adj, SIZE) : Promise.resolve(url)).then((u) => { if (u && img.isConnected) img.src = u; }, () => { /* the thumbnail stays */ });
      }
      return img;
    };

    const paint = () => {
      const all = [{ ...state.current, inUse: true }, ...state.others.map((e, i) => ({ ...e, index: i }))];
      const newest = Math.max(...all.map((e) => Number(e.at) || 0));
      const diff = differingFields(all);
      const column = (e) => h(`section.ed-col${e.inUse ? '.is-current' : ''}`,
        h('div.ed-col-head',
          h('strong.ed-from', e.from ? t('editions.from', { folder: e.from }) : t('editions.fromUnknown')),
          h('span.small.muted', e.at ? formatDateTime(e.at) : t('editions.noDate')),
          h('div.ed-tags',
            e.inUse ? h('span.ed-tag.is-current', h('span', { html: icon('check', 11) }), t('editions.inUse')) : null,
            e.at && Number(e.at) === newest ? h('span.ed-tag', t('editions.newest')) : null)),
        h('div.ed-pic-wrap', picture(e)),
        e.inUse ? h('p.small.muted.ed-col-note', t('editions.inUseNote'))
          : h('button.btn.btn-secondary.btn-sm.ed-use', { type: 'button', onclick: async () => {
            await library.useEdition(it.id, e.index);
            state = await library.editionsOf(it.id);
            notifications.success(t('editions.used'));
            paint();
          } }, h('span', { html: icon('swap', 13) }), t('editions.use')));
      setChildren(body,
        h('div.ed-cols', { style: { '--ed-n': String(all.length) } }, all.map(column)),
        h('h3.ed-diff-title', tn('editions.differs', diff.length)),
        h('div.ed-diff', { role: 'table', style: { '--ed-n': String(all.length) } },
          h('div.ed-row.ed-row-head', { role: 'row' }, h('span', { role: 'columnheader' }, ''),
            all.map((e) => h('span', { role: 'columnheader' }, e.from || t('editions.fromUnknown')))),
          diff.map((d) => h('div.ed-row', { role: 'row' },
            h('span.ed-field', { role: 'rowheader' }, d.field.startsWith('adjust.') ? h('span.muted', `${t('adjust.title')} · `) : null, fieldLabel(d.field)),
            d.values.map((v, i) => h(`span.ed-value${has(v) ? '' : '.is-empty'}${all[i].inUse ? '.is-current' : ''}`, { role: 'cell' }, fieldValue(d.field, v)))))));
      // settling it asks once more, in place (the other edition is not kept anywhere else)
      let armed = false;
      const settle = h('button.btn.btn-secondary.ed-settle', { type: 'button', onclick: async () => {
        if (!armed) { armed = true; settle.classList.add('is-armed'); settle.lastChild.textContent = tn('editions.settleConfirm', state.others.length); return; }
        await library.dropEditions(it.id);
        notifications.success(t('editions.settled'));
        close();
      } }, h('span', { html: icon('check', 14) }), h('span', t('editions.settle')));
      setChildren(foot,
        h('span.small.muted.ed-safe', h('span', { html: icon('shield', 13) }), t('editions.safe')),
        h('span.toolbar-spacer'),
        settle,
        h('button.btn.btn-primary.ed-keep', { type: 'button', onclick: close }, t('editions.keepBoth')));
    };

    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey, true);
    paint();
    document.body.append(overlay);
    requestAnimationFrame(() => dialog.querySelector('.ed-keep')?.focus());
  });
}
