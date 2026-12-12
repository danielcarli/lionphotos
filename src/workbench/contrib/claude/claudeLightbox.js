/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// A photo of the Claude plugin's page seen large, to look at it in detail: fitted to the screen, then zoomed
// (the wheel where the mouse is, a click for the actual size, + and −), moved by dragging, the previous and the
// next one with the arrows. Under the title bar (never over the window's buttons). Beside it, for a photo of the
// collection, what one does while looking: Great · OK · Limbo (1, 2, 3, Delete), personal · professional · not
// categorized, its labels, albums and people. While it is open no other key reaches the rest of the app.
// The bordeaux bar on top says where one is: inside the Claude organizer plugin, where nothing is written without confirmation.
import { h } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t } from '../../../base/common/nls.js';
import { formatNumber } from '../../../base/common/format.js';
import { adjustOf, MARK_NAMES } from '../../services/library/browser/libraryService.js';
import { applyMark } from '../limbo/sendToLimbo.js';
import { sphereSection } from '../labels/sphereSection.js';
import { labelRows } from '../photos/selectionSummary.js';
import { attachResizer } from '../photos/panelTabs.js';

const MAX_SCALE = 8;

/** The bordeaux bar of the Claude plugin: its name, and that nothing is written without confirmation. */
export function claudeBar(...extra) {
  const back = extra[0]?.classList?.contains('cld-lb-back') ? extra.shift() : null;
  return h('div.cld-bar', { role: 'note' },
    back,
    h('span.cld-bar-icon', { html: icon('claude', 16) }),
    h('strong.cld-bar-title', t('claude.bar.title')),
    h('span.cld-bar-demo', t('claude.bar.note')),
    ...extra);
}

/**
 * Opens the large view. @param {object} services · @param {object[]} list the photos to go through
 * @param {number} index the one shown first · @param {(it) => string} [captionOf] a line under the photo
 * @param {{ panel?: (at: number) => { body: HTMLElement, foot?: HTMLElement }|null }} [opts] panel: what goes
 * first beside the photo (a suggestion, from the review) and its answers, kept at the foot of the panel
 * @returns {{ close: () => void, el: HTMLElement, setList: (list: object[], index: number) => void, at: number }}
 */
export function showClaudeLightbox(services, list, index, captionOf = null, { panel = null } = {}) {
  const { thumbs, adjust, library, labels } = services;
  let at = Math.max(0, Math.min(index, list.length - 1));
  let scale = 1; let fit = 1; let x = 0; let y = 0; let natural = { w: 1, h: 1 };
  let objectUrl = null;
  let seq = 0;

  const img = h('img.cld-lb-img', { alt: '', draggable: false });
  const stage = h('div.cld-lb-stage', img);
  const counter = h('span.cld-lb-count');
  const zoomText = h('span.cld-lb-zoom', { 'aria-live': 'polite' });
  const name = h('strong.cld-lb-name');
  const caption = h('span.cld-lb-caption');
  const btn = (ic, label, run, cls = '') => h(`button.cld-lb-btn${cls}`, { type: 'button', title: label, 'aria-label': label, html: icon(ic, 18), onclick: run });
  const prev = h('button.cld-lb-nav.cld-lb-prev', { type: 'button', 'aria-label': t('viewer.previous'), title: t('viewer.previous'), html: icon('chevronLeft', 30), onclick: () => go(-1) });
  const next = h('button.cld-lb-nav.cld-lb-next', { type: 'button', 'aria-label': t('viewer.next'), title: t('viewer.next'), html: icon('chevronRight', 30), onclick: () => go(1) });
  let backBtn = null;
  // no × at the end of the bar: "< Back" at its start closes, as Esc
  // Edit: in the bar, before the count (shown for a photo of the collection)
  const editBar = h('button.cld-lb-text.cld-lb-edit', { type: 'button', 'data-act': 'edit', title: t('viewer.editTitle'), hidden: true, onclick: () => edit() }, h('span', { html: icon('rename', 15) }), t('viewer.edit'));
  const side = h('aside.vw-info.cld-lb-side', { 'aria-label': t('info.organize'), hidden: true });
  // its inner edge is dragged to make it wider (remembered; a double click puts it back)
  const grip = attachResizer(side, 'claudeReview', 'right', { max: 720 });
  const el = h('div.cld-lb', { role: 'dialog', 'aria-modal': 'true', 'aria-label': t('claude.view.label') },
    claudeBar(
      // "< Back": to the plugin's page, as it was (as Esc)
      backBtn = h('button.cld-lb-text.cld-lb-back', { type: 'button', title: `${t('common.backTitle')} (Esc)`, 'data-act': 'back', onclick: () => close() }, h('span', { html: icon('chevronLeft', 15) }), t('common.back')),
      h('span.toolbar-spacer'),
      editBar,
      counter,
      btn('zoomOut', t('viewer.zoomOut'), () => zoomBy(1 / 1.5)),
      zoomText,
      btn('zoomIn', t('viewer.zoomIn'), () => zoomBy(1.5)),
      h('button.cld-lb-text', { type: 'button', title: t('viewer.zoomToggle'), onclick: () => toggle() }, t('claude.view.fitOrActual')),
    ),
    h('div.cld-lb-main', h('div.cld-lb-body', stage, prev, next), grip, side),
    h('div.cld-lb-foot', name, caption));

  // ------------------------------------------------------------------ beside it: marks and organization
  const current = () => { const it = list[at]; return (it?.id != null && library?.byId.get(it.id)) || null; };
  const mark = async (name) => {
    const it = current();
    if (!it) return;
    await applyMark(library, [it.id], name);
    renderSide();
  };
  // Edit: the photo in the viewer with its editing panel; closing it comes back here, as it was
  const edit = () => {
    const it = current();
    if (!it || !services.viewer) return;
    try { localStorage.setItem('lionphotos.viewerInfo', '1'); } catch { /* storage unavailable */ }
    el.hidden = true;
    services.viewer.open([it], 0, null, { title: t('claude.bar.title'), onClose: () => { if (!el.isConnected) return; el.hidden = false; load(); backBtn.focus(); } });
  };
  const renderSide = () => {
    const it = current();
    const top = panel?.(at) || null;
    side.hidden = !it && !top;
    editBar.hidden = !(it && services.viewer);
    // the answers stay at the foot of the panel, where they always are; the rest scrolls above them
    const foot = top?.foot ? h('div.cld-lb-foot-panel', top.foot) : null;
    if (!it) { side.replaceChildren(h('div.cld-lb-scroll', top?.body || null), ...(foot ? [foot] : [])); return; }
    // the field being written in keeps the focus when the panel is drawn again
    const a = side.contains(document.activeElement) ? document.activeElement : null;
    const focus = a?.dataset?.desc ? `[data-desc="${a.dataset.desc}"]` : a?.dataset?.field ? `[data-field="${a.dataset.field}"]` : null;
    const markName = MARK_NAMES[it.mark || 0];
    side.replaceChildren(
      h('div.cld-lb-scroll',
        top?.body || null,
        h('div.cld-lb-sec',
          h('span.cld-lb-sec-k', t('marks.label')),
          h('div.cld-lb-marks', { role: 'group', 'aria-label': t('marks.label') }, [['great', 'star', '1'], ['ok', 'okCircle', '2'], ['reject', 'binQuestion', '3']].map(([name, ic, key]) => {
            const on = markName === name;
            return h('button', { type: 'button', class: `mark-btn is-big mark-${name}${on ? ' on' : ''}`, 'data-mark': name, 'aria-pressed': String(on),
              title: `${t(`marks.${name}Title`, { key: name === 'reject' ? `${key} · Delete` : key })}\n${t(`marks.lr.${name}`)}`, onclick: () => mark(name) },
            h('span.mark-icon', { html: icon(ic, 18) }), h('span.mark-name', t(name === 'reject' ? 'marks.rejectBadge' : `marks.${name}`)), h('kbd.mark-key', { 'aria-hidden': 'true' }, key));
          }))),
        h('div.cld-lb-sec', sphereSection(services, [it], { segmented: true })),
        h('div.cld-lb-sec', ...labelRows(services, [it], { title: it.name, types: ['tag', 'album', 'person'] }))),
      ...(foot ? [foot] : []));
    if (focus) side.querySelector(focus)?.focus();
  };
  let sideTimer = 0;
  const later = () => { clearTimeout(sideTimer); sideTimer = setTimeout(() => { if (el.isConnected) renderSide(); }, 120); };
  const subs = [labels?.onDidChange?.(later), library?.onDidChangeData?.(later)].filter(Boolean);

  // ------------------------------------------------------------------ the picture
  const place = () => {
    img.style.width = `${natural.w}px`;
    img.style.height = `${natural.h}px`;
    img.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    zoomText.textContent = `${Math.round(scale * 100)}%`;
    stage.classList.toggle('is-zoomed', scale > fit * 1.001);
  };
  const fitNow = () => {
    const r = stage.getBoundingClientRect();
    fit = Math.min(1, r.width / natural.w, r.height / natural.h) || 1;
    scale = fit;
    x = (r.width - natural.w * scale) / 2;
    y = (r.height - natural.h * scale) / 2;
    place();
  };
  // the picture kept inside the stage: no empty edge when it is bigger, centred when it is smaller
  const clamp = () => {
    const r = stage.getBoundingClientRect();
    const w = natural.w * scale; const hh = natural.h * scale;
    x = w <= r.width ? (r.width - w) / 2 : Math.min(0, Math.max(r.width - w, x));
    y = hh <= r.height ? (r.height - hh) / 2 : Math.min(0, Math.max(r.height - hh, y));
  };
  /** Zoom to `to`, keeping the point under (cx, cy) of the stage where it is. */
  const zoomTo = (to, cx, cy) => {
    const r = stage.getBoundingClientRect();
    if (cx === undefined) { cx = r.width / 2; cy = r.height / 2; }
    const s = Math.max(fit, Math.min(MAX_SCALE, to));
    x = cx - ((cx - x) * s) / scale;
    y = cy - ((cy - y) * s) / scale;
    scale = s;
    clamp();
    place();
  };
  const zoomBy = (k) => zoomTo(scale * k);
  const toggle = (cx, cy) => (scale > fit * 1.001 ? fitNow() : zoomTo(fit < 1 ? 1 : fit * 2, cx, cy));

  const load = async () => {
    const it = list[at];
    const mine = ++seq;
    counter.textContent = t('claude.view.count', { n: formatNumber(at + 1), total: formatNumber(list.length) });
    name.textContent = it.name;
    caption.textContent = captionOf?.(it) || '';
    prev.disabled = at === 0; next.disabled = at === list.length - 1;
    renderSide();
    stage.classList.add('is-loading');
    // the thumbnail at once, the picture in full when it arrives (as it is seen in Photos: adjusted if it is)
    const thumb = it.src ? null : thumbs.thumbUrl(it);
    const show = (src) => new Promise((resolve) => {
      const probe = new Image();
      probe.onload = () => { if (mine !== seq) return resolve(false); natural = { w: probe.naturalWidth, h: probe.naturalHeight }; img.src = src; fitNow(); resolve(true); };
      probe.onerror = () => resolve(false);
      probe.src = src;
    });
    // a picture made here (a contact sheet): shown as it is
    if (it.src) { await show(it.src); if (mine === seq) stage.classList.remove('is-loading'); return; }
    if (thumb) await show(thumb);
    let full = null;
    try {
      const url = adjust?.pictureUrlOf?.(it) || null;
      const aj = adjustOf(it);
      if (url && aj) {
        const blob = await adjust.blob(url, { ...aj, raw: 0 }, { max: 4096, quality: 0.92 });
        if (mine !== seq) return;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        full = objectUrl = URL.createObjectURL(blob);
      } else full = url || thumbs.mediaUrl?.(it) || null;
    } catch (err) { console.warn('[claude] large picture', it.name, err?.message || err); }
    if (full && mine === seq) await show(full);
    if (mine === seq) stage.classList.remove('is-loading');
  };
  const go = (d) => { const n = at + d; if (n < 0 || n >= list.length) return; at = n; load(); };

  // ------------------------------------------------------------------ the mouse
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    zoomTo(scale * Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { sx: e.clientX, sy: e.clientY, x, y, moved: false };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.sx; const dy = e.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (!drag.moved || scale <= fit * 1.001) return;
    x = drag.x + dx; y = drag.y + dy;
    clamp(); place();
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointerup', (e) => {
    const d = drag; drag = null;
    stage.classList.remove('is-dragging');
    if (d && !d.moved) { const r = stage.getBoundingClientRect(); toggle(e.clientX - r.left, e.clientY - r.top); }
  });
  stage.addEventListener('pointercancel', () => { drag = null; stage.classList.remove('is-dragging'); });

  // ------------------------------------------------------------------ the keys: all of them stay here
  const onKey = (e) => {
    if (el.hidden) return; // the viewer is open on top (Edit): its keys are its own
    // a window opened from here (an album, people) or a field of the panel: its keys are its own
    if (!el.contains(e.target)) return;
    // Esc is "< Back" everywhere here, also while writing in a field of the panel
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); return; }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.target.getAttribute?.('role') === 'separator' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return; // the panel's edge, with ← →
    e.stopImmediatePropagation();
    if (e.key === 'Tab') {
      // the focus goes round the buttons of the view
      const f = [...el.querySelectorAll('button:not([disabled])')];
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') return; // a focused button is pressed as usual
    e.preventDefault();
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === '+' || e.key === '=') zoomBy(1.5);
    else if (e.key === '-' || e.key === '_') zoomBy(1 / 1.5);
    else if (e.key === '0') fitNow();
    else if (e.key.toLowerCase() === 'z') toggle();
    else if (/^[1-3]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) mark(MARK_NAMES[Number(e.key)]);
    else if (e.key === 'Delete') mark('reject');
  };
  const onResize = () => fitNow();
  // the panel made wider or narrower: the photo fitted again (unless zoomed in)
  const fitter = new ResizeObserver(() => { if (scale <= fit * 1.001) fitNow(); else { clamp(); place(); } });
  fitter.observe(stage);
  const back = document.activeElement;
  const close = () => {
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    fitter.disconnect();
    for (const off of subs) (off.dispose ? off.dispose() : typeof off === 'function' ? off() : null);
    clearTimeout(sideTimer);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    seq++;
    el.remove();
    back?.focus?.();
  };
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', onResize);
  document.body.append(el);
  backBtn.focus();
  load();
  return {
    close, el,
    get at() { return at; },
    /** Another list (the review after a suggestion was confirmed or refused): the photo at `index` of it. */
    setList(l, i) { list = l; at = Math.max(0, Math.min(i, list.length - 1)); scale = 0; load(); },
    /** The photo at `i` of the list. */
    show(i) { if (i >= 0 && i < list.length && i !== at) { at = i; load(); } },
  };
}
