/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// Setting a mark from anywhere (thumbnail, list, selection bar, info panel, viewer, keys). Sending to the
// Limbo asks first — "Really send … to the Limbo?" — since the photo leaves Photos; the other marks, and
// bringing a photo back from the Limbo, happen at once. Only the catalog changes.
import { showChoiceDialog } from '../../browser/choiceDialog.js';
import { h } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t, tn } from '../../../base/common/nls.js';
import { MARK } from '../../services/library/browser/libraryService.js';

// the stacks of Photos (the similar photos service): told once, when the window starts
let stacks = null;
export function setStackSource(similar) { stacks = similar; }

const STACK_KEY = 'lionphotos.limbo.stack';
const readStackPref = () => { try { return localStorage.getItem(STACK_KEY) === 'all'; } catch { return false; } };
const saveStackPref = (all) => { try { localStorage.setItem(STACK_KEY, all ? 'all' : 'one'); } catch { /* not kept */ } };
const thumbOf = (it) => (it.thumb === 1 ? `lionthumb://t/${it.id}?v=${it.mtime}` : null);
const STRIP_MAX = 30;

/** The photos stacked with `going` (the ones Photos shows for each shot), in the stacks' order; [] when none. */
function stackedWith(going) {
  if (!stacks?.active) return { all: [], others: [] };
  const have = new Set(going.map((it) => it.id));
  const seen = new Set(), all = [];
  for (const it of going) {
    const g = stacks.groupOf(it.id);
    if (!g || g.units.length < 2 || seen.has(g)) continue;
    seen.add(g);
    for (const u of g.units) all.push(u.rep);
  }
  // a photo of the selection behind another's file (its raw) counts as there
  const mine = (rep) => have.has(rep.id) || going.some((it) => stacks.groupOf(it.id)?.units.some((u) => u.rep === rep && u.files.some((f) => f.id === it.id)));
  return { all, others: all.filter((rep) => !mine(rep) && (rep.mark || 0) !== MARK.reject), mine };
}

/**
 * "Send to the Limbo?" for photos that are in a stack: this photo alone or the whole stack — the photo large,
 * the photos of its stack small under it (the ones that will go lit, the others dimmed).
 * @returns {Promise<{ whole:boolean, twins:boolean }|null>}
 */
function askStack(library, going, st) {
  return new Promise((resolve) => {
    let whole = readStackPref();
    const name = `limbo-stack-${Math.random().toString(36).slice(2)}`;
    const one = going.length === 1 ? going[0] : null;
    const twinsFor = () => twinsAlso(library, whole ? [...going, ...st.others] : going, { inLimbo: false });
    const box = h('input', { type: 'checkbox', checked: readTwinsPref() });
    const boxText = h('span');
    const boxRow = h('label.switch-label.choice-check', box, boxText);
    const shown = st.all.slice(0, STRIP_MAX);
    const cells = shown.map((rep) => {
      const src = thumbOf(rep);
      const cell = h('span.limbo-stack-cell', { title: rep.name, 'data-id': String(rep.id) },
        src ? h('img', { src, alt: '', draggable: false, loading: 'lazy' }) : h('span.limbo-stack-none', { html: icon('image', 16) }));
      if (st.mine(rep)) cell.classList.add('is-mine');
      return cell;
    });
    const sync = () => {
      const tw = twinsFor();
      boxRow.hidden = !tw.length;
      boxText.textContent = tn('limbo.twins', tw.length);
      cells.forEach((c) => c.classList.toggle('is-out', !whole && !c.classList.contains('is-mine')));
    };
    const option = (value, label) => h('label.limbo-stack-opt',
      h('input', { type: 'radio', name, checked: whole === value, onchange: () => { whole = value; sync(); } }), h('span', label));
    const total = going.length + st.others.length;
    const confirm = h('button.btn.btn-primary', t('limbo.send'));
    const cancel = h('button.btn.btn-secondary', t('common.cancel'));
    const big = one ? thumbOf(one) : null;
    const dialog = h('div.cm-dialog.choice-dialog.limbo-stack', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ls-title' },
      h('header.cm-head',
        h('span.cm-icon', { html: icon('binQuestion', 20) }),
        h('div', h('div.eyebrow', t('limbo.title')), h('h2#ls-title', one ? t('limbo.confirmOne', { name: one.name }) : tn('limbo.confirmMany', going.length)))),
      big ? h('img.limbo-stack-big', { src: big, alt: one.name, draggable: false }) : null,
      h('p.limbo-stack-say', one ? t('limbo.stackOne', { n: st.all.length }) : t('limbo.stackMany', { n: st.others.length })),
      h('div.limbo-stack-strip', { role: 'img', 'aria-label': t('limbo.stackPhotos') }, cells,
        st.all.length > shown.length ? h('span.limbo-stack-more', `+${st.all.length - shown.length}`) : null),
      h('div.limbo-stack-opts', { role: 'radiogroup' },
        option(false, one ? t('limbo.stackOnlyOne') : t('limbo.stackOnlyMany', { n: going.length })),
        option(true, t('limbo.stackWhole', { n: total }))),
      h('p.cm-message', t('limbo.confirmMessage')),
      boxRow,
      h('footer.cm-actions', cancel, confirm));
    const overlay = h('div.cm-overlay', dialog);
    const close = (ok) => { document.removeEventListener('keydown', onKey, true); overlay.remove(); resolve(ok ? { whole, twins: !boxRow.hidden && box.checked } : null); };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
      else if (e.key === 'Enter') { e.preventDefault(); close(true); }
    };
    confirm.addEventListener('click', () => close(true));
    cancel.addEventListener('click', () => close(false));
    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(false); });
    document.addEventListener('keydown', onKey, true);
    sync();
    document.body.append(overlay);
    requestAnimationFrame(() => confirm.focus());
  });
}

const TWINS_KEY = 'lionphotos.limbo.twins';
const readTwinsPref = () => { try { return localStorage.getItem(TWINS_KEY) !== '0'; } catch { return true; } };
const saveTwinsPref = (on) => { try { localStorage.setItem(TWINS_KEY, on ? '1' : '0'); } catch { /* not kept */ } };

/** The twins (raw ↔ camera JPEG of the same shot) of `items` that are not among them, in or out of the Limbo. */
export function twinsAlso(library, items, { inLimbo }) {
  const have = new Set(items.map((it) => it.id));
  const out = new Map();
  for (const twins of library.twinsOf(items).values()) {
    for (const tw of twins) if (!have.has(tw.id) && ((tw.mark || 0) === MARK.reject) === inLimbo) out.set(tw.id, tw);
  }
  return [...out.values()];
}

/**
 * @param {'great'|'ok'|'reject'|number} mark
 * @param {{ ask?: boolean, stack?: boolean }} [opts] ask: false = the caller already confirmed (twins go along per the
 *   preference); stack: false = never ask about the stack (the caller chose the files one by one)
 */
export async function applyMark(library, ids, mark, { ask = true, stack = true } = {}) {
  const isLimbo = mark === 'reject' || mark === MARK.reject;
  if (!isLimbo) return library.setMark(ids, mark);
  const items = ids.map((id) => library.byId.get(id)).filter(Boolean);
  const going = items.filter((it) => (it.mark || 0) !== MARK.reject);
  // all already in the Limbo: the same mark brings them back, with their twins
  if (!going.length) return library.setMark([...ids, ...twinsAlso(library, items, { inLimbo: true }).map((x) => x.id)], 'reject');
  // the raw file and the JPEG of the same shot go together (an option of the dialog, remembered)
  const twins = twinsAlso(library, going, { inLimbo: false });
  const check = twins.length ? { label: tn('limbo.twins', twins.length), checked: readTwinsPref() } : null;
  // in a stack: this photo alone or the whole stack? (asked with the photos in sight)
  const st = ask && stack ? stackedWith(going) : { others: [] };
  if (st.others.length) {
    const res = await askStack(library, going, st);
    if (!res) return null;
    saveStackPref(res.whole);
    const set = res.whole ? [...going, ...st.others] : going;
    const also = twinsAlso(library, set, { inLimbo: false });
    if (also.length) saveTwinsPref(res.twins);
    return library.setMark([...new Set([...set, ...(res.twins ? also : [])].map((it) => it.id))], 'reject');
  }
  if (ask) {
    const ok = await showChoiceDialog({
      icon: 'binQuestion',
      eyebrow: t('limbo.title'),
      title: going.length === 1 ? t('limbo.confirmOne', { name: going[0].name }) : tn('limbo.confirmMany', going.length),
      message: t('limbo.confirmMessage'),
      check,
      confirmLabel: t('limbo.send'),
    });
    if (!ok) return null;
    if (check) saveTwinsPref(check.checked);
  }
  const withTwins = check?.checked ?? false;
  return library.setMark([...going.map((it) => it.id), ...(withTwins ? twins.map((x) => x.id) : [])], 'reject');
}
