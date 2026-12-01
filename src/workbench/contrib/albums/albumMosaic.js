/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The albums' mosaic, for the other views that show their entries the same way (People and pets, Labels):
// how many columns fit and the row unit (the CSS of .alb-grid and .alb-like does the rhythm), and each
// cover sharpened to the size of its card once the cards are laid out.
import { sharpenCover } from './albumCovers.js';

/** @param {HTMLElement} view the view's element (it gets data-cols and --alb-unit) */
export function fitMosaic(services, view) {
  const grid = view.querySelector('.alb-grid');
  const w = grid?.clientWidth || view.clientWidth - 64;
  if (w <= 0) return;
  const even = view.classList.contains('is-even');
  const cols = even ? (w >= 1500 ? 5 : w >= 1120 ? 4 : w >= 760 ? 3 : w >= 440 ? 2 : 1) : w >= 1480 ? 4 : w >= 860 ? 3 : w >= 540 ? 2 : 1;
  const gap = 18;
  const col = (w - gap * (cols - 1)) / cols;
  view.style.setProperty('--alb-unit', `${Math.max(20, (col - gap * 3) / 4).toFixed(2)}px`);
  view.dataset.cols = String(cols);
  clearTimeout(view.sharpTimer);
  view.sharpTimer = setTimeout(() => {
    for (const img of view.querySelectorAll('.alb-grid img.alb-tile-img')) {
      const it = services.library.byId.get(Number(img.dataset.item));
      const r = img.getBoundingClientRect();
      if (it && r.width) sharpenCover(services, it, img, r.width, r.height);
    }
  }, 250);
}

/**
 * A cover for each entry, as different from the others' as can be: in order (the biggest first), each takes
 * its first photo no entry before it took — labels given to the same photo (a few words for one picture)
 * then do not all show that same picture. Only when every photo of an entry is taken does it repeat one.
 * @param {{ id:number }[]} entries in the order they are shown
 * @param {Map<number, object[]>} itemsOf entry id → its photos (oldest first)
 * @returns {Map<number, object>} entry id → its cover
 */
export function distinctCovers(entries, itemsOf, chosen = () => null) {
  const used = new Set();
  const out = new Map();
  for (const e of entries) {
    const list = itemsOf.get(e.id) || [];
    const own = chosen(e, list);
    const pick = (own && !used.has(own.id) ? own : null)
      || list.find((it) => it.thumb === 1 && !used.has(it.id)) || list.find((it) => !used.has(it.id)) || own || list[0] || null;
    if (pick) { used.add(pick.id); out.set(e.id, pick); }
  }
  return out;
}
