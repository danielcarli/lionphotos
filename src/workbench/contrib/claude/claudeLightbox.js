/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// A photo of the Claude plugin's page seen large, to look at it in detail: fitted to the screen, then zoomed
// (the wheel where the mouse is, a click for the actual size, + and −), moved by dragging, the previous and the
// next one with the arrows. Only to look: unlike the viewer of Photos, it has no marks, no panels, no Limbo —
// and while it is open no key reaches the rest of the app (1, 2, 3 or Delete would change the photos behind).
// The bordeaux bar on top says where one is: inside the Claude organizer plugin, where nothing is written without confirmation.
import { h } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t } from '../../../base/common/nls.js';
import { formatNumber } from '../../../base/common/format.js';
import { adjustOf } from '../../services/library/browser/libraryService.js';

const MAX_SCALE = 8;

/** The bordeaux bar of the Claude plugin: its name, and that nothing is written without confirmation. */
export function claudeBar(...extra) {
  return h('div.cld-bar', { role: 'note' },
    h('span.cld-bar-icon', { html: icon('claude', 16) }),
    h('strong.cld-bar-title', t('claude.bar.title')),
    h('span.cld-bar-demo', t('claude.bar.note')),
    ...extra);
}

/**
 * Opens the large view. @param {object} services · @param {object[]} list the photos to go through
 * @param {number} index the one shown first · @param {(it) => string} [captionOf] a line under the photo
 * @returns {{ close: () => void, el: HTMLElement }}
 */
export function showClaudeLightbox(services, list, index, captionOf = null) {
  const { thumbs, adjust } = services;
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
  const closeBtn = btn('close', t('common.close'), () => close(), '.is-close');
  const el = h('div.cld-lb', { role: 'dialog', 'aria-modal': 'true', 'aria-label': t('claude.view.label') },
    claudeBar(
      h('span.toolbar-spacer'),
      counter,
      btn('zoomOut', t('viewer.zoomOut'), () => zoomBy(1 / 1.5)),
      zoomText,
      btn('zoomIn', t('viewer.zoomIn'), () => zoomBy(1.5)),
      h('button.cld-lb-text', { type: 'button', title: t('viewer.zoomToggle'), onclick: () => toggle() }, t('claude.view.fitOrActual')),
      closeBtn),
    h('div.cld-lb-body', stage, prev, next),
    h('div.cld-lb-foot', name, caption));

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
  };
  const onResize = () => fitNow();
  const back = document.activeElement;
  const close = () => {
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    seq++;
    el.remove();
    back?.focus?.();
  };
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', onResize);
  document.body.append(el);
  closeBtn.focus();
  load();
  return { close, el };
}
