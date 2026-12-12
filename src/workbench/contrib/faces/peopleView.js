/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// "People and pets", with face and pet recognition (one tab: a switch shows the people or the pets):
//   - on top, the recognition of people and pets for this collection, together: turn it on, see it work,
//     pause it — each photo is looked at once for both;
//   - the people, each with their face as the picture and how many suggestions wait to be checked;
//   - "Who is this?": groups of similar faces nobody has named yet — a name (new or existing) names them
//     all, and LionPhotos then suggests that person in the other photos;
//   - one person's page: every face given to them, the suggestions first — confirm, "not them", or
//     "someone else".
// Faces are found on this computer only; only the LionPhotos catalog changes.
import { pageIntro } from '../../browser/pageIntro.js';
import { sphereScope, sphereIcons } from '../labels/sphereIcons.js';
import { h, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t, tn } from '../../../base/common/nls.js';
import { formatBytes, formatNumber, formatDateTime } from '../../../base/common/format.js';
import { ViewPane } from '../../browser/viewPane.js';
import { showChoiceDialog, showTextDialog } from '../../browser/choiceDialog.js';
import { FACE } from '../../services/faces/browser/facesService.js';
import { focusImage } from '../../services/thumbs/browser/thumbFocus.js';
import { editLabel } from '../albums/albumDialogs.js';
import { modeOf, setMode, modeToggle, byYear, renderGroups, listRow, periodOf } from '../labels/collectionLayout.js';
import { showcaseMode, renderShowcase } from '../labels/showcase.js';
import { showContextMenu } from '../../browser/contextMenu.js';
import { fitMosaic, distinctCovers } from '../albums/albumMosaic.js';
import { formatMonthRangeShort } from '../../../base/common/format.js';
import { dateOf } from '../../services/library/browser/libraryService.js';

const GROUPS_PAGE = 24;
const GROUP_FACES = 8;

export class PeopleView extends ViewPane {
  page = null;          // null: the list · { personId } · { ignored: true }
  groupsShown = GROUPS_PAGE;
  drafts = new Map();   // cluster → name being typed (kept when the view redraws)

  /** @param {{ type: 'person'|'pet' }} opts people (faces) or pets (animals) */
  constructor(services, { type = 'person' } = {}) {
    super(services, `labels-${type}`);
    this.type = type;
    this.svc = type === 'pet' ? services.pets : services.faces;
    this.k = type === 'pet' ? 'pets' : 'faces';          // the strings of this view
    // the queue of faces to check (2.1.0): Enter confirms the person's suggestions and goes on, → skips, Esc stops
    document.addEventListener('keydown', (e) => {
      if (!this.queue || !this.visible || !this.page?.personId || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target?.closest?.('input, textarea, select, [contenteditable="true"], .cm-overlay, .ctx-menu')) return;
      if (e.key === 'Enter') { e.preventDefault(); this.#queueConfirm(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); this.#queueNext(false); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.#queueStop(); }
    }, true);
    this.icon = type === 'pet' ? 'paw' : 'users';
    this.status = h('div.faces-status');
    this.body = h('div.people-body');
    this.element.append(this.body);
    // the people as the albums are shown: covers in a mosaic (the albums' tiles and their grid)
    this.element.classList.add('view-people', 'alb-like');
    new ResizeObserver(() => { if (this.visible && !this.page) this.#fit(); }).observe(this.element);
    this.labels.onDidChange(() => this.#soon());
    this.library.onDidChangeData(() => this.#soon());
    this.library.onDidUpdateItems(() => { if (this.visible && !this.page) this.#soon(); });
    this.svc.onDidChange(() => this.#soon());
    // the recognition card is for both: people's faces and pets
    this.both = [services.faces, services.pets].filter(Boolean);
    for (const r of this.both) r.onDidChangeState(() => { if (this.visible) this.#renderStatus(); });
  }

  /** People | Pets: the two halves of the tab, each with how many there are. */
  #switch() {
    return h('div.segmented.people-switch', { role: 'tablist', 'aria-label': t('views.person') }, [['person', 'users'], ['pet', 'paw']].map(([type, ic]) => {
      const n = this.labels.ofType(type).length;
      return h('button.seg', {
        type: 'button', role: 'tab', 'aria-selected': String(type === this.type), class: `seg${type === this.type ? ' active' : ''}`, 'data-type': type,
        onclick: () => { if (type !== this.type) this.layout.openView(type); },
      }, h('span', { html: icon(ic, 14) }), t(`labels.type.${type}.plural`), n ? h('span.people-switch-n', formatNumber(n)) : null);
    }));
  }

  /** Redraw soon — but not under the person's fingers while they type a name. */
  #soon() {
    if (!this.visible) { this.invalidate(); return; }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (this.body.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') { this.#soon(); return; }
      this.render();
    }, 150);
  }

  show() {
    super.show();
    for (const r of this.both) r.refresh();
  }

  render() {
    // leaving the list for a person's page (or the faces set aside): where it was, for the way back
    if (this.page && this.onList) { this.listTop = this.element.scrollTop; this.onList = false; }
    this.#renderStatus();
    if (this.page?.personId) this.#renderPerson(this.page.personId);
    else if (this.page?.ignored) this.#renderIgnored();
    else this.#renderList();
  }

  // ------------------------------------------------------------------ face recognition: automatic, index now
  #renderStatus() {
    const s = this.svc.state;
    if (!this.library.hasData) { setChildren(this.status); return; }
    // a computer without the capacity: off, and why
    if (s.support?.supported === false) {
      setChildren(this.status, h('div.card.faces-card.faces-unsupported',
        h('div.faces-row',
          h('label.faces-auto.is-disabled', h('button.switch', { role: 'switch', 'aria-checked': 'false', disabled: true }, h('span.switch-knob')),
            h('span.faces-auto-text', h('strong', t(`${this.k}.auto`)), h('span.small.muted', t(`${this.k}.autoOff`)))),
          h('span.toolbar-spacer'),
          h('button.btn.btn-secondary.btn-sm', { disabled: true }, h('span', { html: icon('face', 14) }), t(`${this.k}.indexNow`))),
        h('p.faces-unsupported-text', h('span', { html: icon('warning', 15) }),
          h('span', h('strong', t(`${this.k}.unsupported`)), ' ', t(s.support.reason === 'memory' ? 'faces.unsupportedMemory' : 'faces.unsupportedGpu', { detail: s.support.detail || '' }))),
        s.support.reason === 'gpu'
          ? h('div.faces-row.faces-retry',
            s.support.detail ? h('span.small.muted.mono.faces-detail', { title: s.support.detail }, t('faces.technical', { detail: s.support.detail })) : null,
            h('span.toolbar-spacer'),
            // Chromium may have turned WebGL off although a graphics card is there: start again with the
            // dedicated one (and without Chromium's block list) — or take that back
            s.support.boost
              ? h('button.btn.btn-ghost.btn-sm', { title: t('faces.gpuBoostOffTitle'), onclick: () => this.svc.gpuBoost(false) }, t('faces.gpuBoostOff'))
              : h('button.btn.btn-primary.btn-sm', { title: t('faces.gpuBoostTitle'), onclick: () => this.svc.gpuBoost(true) }, h('span', { html: icon('sparkle', 13) }), t('faces.gpuBoost')),
            h('button.btn.btn-secondary.btn-sm', { title: t('faces.tryAnywayTitle'), onclick: () => this.svc.retry() }, h('span', { html: icon('refresh', 13) }), t('faces.tryAnyway')))
          : null));
      return;
    }
    setChildren(this.status); // supported: the recognition is in the corner of the header (#dock)
    if (!this.page) { const d = this.body.querySelector('.rec-dock'); if (d) d.replaceWith(this.#dock()); }
  }

  /**
   * The recognition, in the top right corner, for people and pets together: what is left to do (photos not
   * analysed yet, faces suggested waiting for a check, faces without a name), "Analyse N photos" (or how far a
   * run is, with Pause and Stop), "Analyse again" and, in ⋯, automatic analysis and the faces set aside.
   */
  #dock() {
    const all = this.both.map((r) => r.state || {});
    if (all[0]?.support?.supported === false) return h('div.rec-dock');
    const running = all.some((x) => x.running);
    const total = all.reduce((n, x) => Math.max(n, x.running ? x.total || 0 : 0), 0);
    const done = running ? Math.min(total, Math.min(...all.filter((x) => x.running && x.total).map((x) => x.done || 0))) : 0;
    const busy = running && total > 0;
    const pct = busy ? Math.min(100, Math.round((done / total) * 100)) : 0;
    const paused = all.some((x) => x.running && x.paused);
    const auto = all.length && all.every((x) => x.auto);
    const pending = Math.max(0, ...this.both.map((r) => r.pending || 0));
    const toCheck = [...this.svc.people().values()].reduce((n, p) => n + p.suggested.length, 0);
    const unnamed = this.svc.groups().reduce((n, g) => n + g.faces.length, 0);
    const lastAt = Math.min(...all.map((x) => x.lastAt || 0)) || null;
    const errors = all.map((x) => x.error).filter(Boolean);
    const each = (fn) => Promise.all(this.both.map(fn));
    const stat = (n, key, act, title) => h(act ? 'button.rec-stat' : 'span.rec-stat', { class: `rec-stat${n ? ' has' : ''}`, onclick: act || null, title: title || null, 'data-stat': key },
      h('strong', formatNumber(n)), ' ', tn(`recognize.stat.${key}`, n));
    const more = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      showContextMenu(r.right - 260, r.bottom + 4, [
        { label: t('recognize.auto'), checked: !!auto, run: () => each((x) => x.setAuto(!auto)) },
        '-',
        { label: t('recognize.again'), icon: 'refresh', run: () => this.#again() },
        this.svc.overview?.ignored ? { label: tn(`${this.k}.ignoredLink`, this.svc.overview.ignored), icon: 'face', run: () => { this.page = { ignored: true }; this.render(); } } : null,
        '-',
        { label: lastAt ? t('faces.last', { when: formatDateTime(lastAt) }) : t('faces.never'), disabled: true, why: t('faces.private') },
      ].filter(Boolean));
    };
    return h('div.rec-dock', { class: `rec-dock${busy ? ' is-busy' : ''}` },
      // the suggestions, checked a person at a time, those with most photos first
      toCheck ? h('button.btn.btn-primary.btn-sm.rec-queue', { title: t('facequeue.title'), onclick: () => this.startQueue() },
        h('span', { html: icon('face', 13) }), t('facequeue.button')) : null,
      h('div.rec-stats',
        stat(pending, 'photos', null, t('recognize.indexNowTitle')),
        stat(toCheck, 'check', toCheck ? () => this.startQueue() : null, t('facequeue.title')),
        stat(unnamed, 'unnamed', unnamed ? () => this.body.querySelector('.faces-groups')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) : null)),
      busy
        ? h('div.rec-run',
          h('div.rec-bar', { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(done), title: t('recognize.progress', { done: formatNumber(done), total: formatNumber(total), faces: formatNumber(all[0]?.faces || 0), pets: formatNumber(all[1]?.faces || 0) }) },
            h('span', { style: { width: `${pct}%` } })),
          h('span.rec-pct', paused ? t('recognize.paused') : `${pct}% · ${formatNumber(done)} / ${formatNumber(total)}`),
          h('button.btn.btn-secondary.btn-sm', { onclick: () => each((r) => (paused ? r.resume() : r.pause())) }, h('span', { html: icon(paused ? 'play' : 'pause', 13) }), paused ? t('faces.resume') : t('faces.pause')),
          h('button.btn.btn-ghost.btn-sm', { onclick: () => each((r) => r.stop()) }, t('faces.stopRun')))
        : h('div.rec-run',
          h('button', { class: `btn btn-sm ${pending ? 'btn-primary' : 'btn-secondary'}`, 'data-act': 'indexBoth', title: t('recognize.indexNowTitle'), onclick: () => each((r) => r.start()) },
            h('span', { html: icon('face', 14) }), pending ? tn('recognize.analyseN', pending) : t('recognize.analyse')),
          h('button.btn.btn-ghost.btn-sm', { 'data-act': 'again', title: t('recognize.againTitle'), onclick: () => this.#again() }, h('span', { html: icon('refresh', 13) }), t('recognize.again')),
          h('button.icon-button', { title: t('recognize.more'), 'aria-label': t('recognize.more'), 'aria-haspopup': 'menu', html: icon('more', 16), onclick: more })),
      errors.length ? h('p.field-error.rec-error', t('faces.error', { error: errors[0] })) : null);
  }

  /** "Analyse again": who-is-who worked out again with the people as they are now; then new photos looked at. */
  async #again() {
    const res = await Promise.all(this.both.map((r) => r.reanalyze().catch(() => null)));
    const n = res.reduce((k, r) => k + (r?.changed || 0), 0);
    this.notifications?.info?.(n ? tn('recognize.againDone', n) : t('recognize.againNone'));
  }

  // ------------------------------------------------------------------ the people and the groups
  #renderList() {
    this.shownPerson = null;
    const { labels } = this;
    const people = labels.ofType(this.type);
    const stats = labels.stats();
    const faces = this.svc.people();
    const groups = this.svc.groups();
    const name = h('input.text-input', { placeholder: t(`labels.type.${this.type}.name`), 'aria-label': t(`labels.type.${this.type}.name`) });
    const create = async () => {
      if (!name.value.trim()) { name.focus(); return; }
      try { await labels.save({ type: this.type, name: name.value.trim() }); } catch (err) { this.notifications.warn(String(err?.message || err)); }
    };
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') create(); });
    const toCheck = [...faces.values()].reduce((n, p) => n + p.suggested.length, 0);

    const intro = pageIntro(this.type, t(`${this.k}.peopleLead`));
    const items = this.#itemsOf(people);
    // a different photo on each cover where it can be (the ones with most photos choose first)
    this.covers = distinctCovers([...people].sort((a, b) => (items.get(b.id)?.length || 0) - (items.get(a.id)?.length || 0)), items,
      (l, list) => (l.cover ? list.find((x) => x.path === l.cover) : null));
    const range = (l) => { const list = items.get(l.id) || []; return list.length ? { from: dateOf(list[0]), to: dateOf(list[list.length - 1]) } : null; };
    // the faces in circles, as on Collections' first page — what People and pets opens to (1.128.0)
    let stored = null;
    try { stored = localStorage.getItem(`lionphotos.mode.${this.type}`); } catch { /* storage unavailable */ }
    const mode = stored == null ? 'faces' : modeOf(this.type, ['showcase', 'even', 'faces']);
    this.element.classList.toggle('is-even', mode === 'even');
    // drawn again in place (more groups shown, a name saved, news from the recognition): where the person was
    // reading stays where it was — the page is not sent back to the top
    // (coming back from a person's page: where the list was left)
    const top = this.onList ? this.element.scrollTop : this.listTop || 0;
    this.onList = true;
    setChildren(this.body,
      h('div.view-header.people-header',
        h('div.people-head-main',
          h('div.view-title-row', h('h1.view-title', t('views.person')), sphereScope(this.library), intro.help),
          intro.body),
        this.#dock()),
      this.status,
      h('div.lbl-create.people-tools',
        this.#switch(),
        h('span.toolbar-spacer'),
        name, h('button.btn.btn-primary', { onclick: create }, h('span', { html: icon('plus', 14) }), t(`labels.type.${this.type}.new`)),
        modeToggle(mode, (m) => { setMode(this.type, m); this.render(); }, [showcaseMode()], { grid: ['mosaic', t('albums.modeMosaic')], beside: [['even', 'grid', t('albums.modeEven')]], before: [['faces', 'face', t('faces.modeCircles')]] })),
      people.length && mode === 'faces'
        ? h('div.people-circles', [...people].sort((a, b) => (items.get(b.id)?.length || 0) - (items.get(a.id)?.length || 0) || a.name.localeCompare(b.name))
          .map((l) => this.#circle(l, items.get(l.id) || [], faces.get(l.id))))
        : people.length && mode === 'showcase'
        ? renderShowcase(this.services, { type: this.type, labels: people, picks: labels.picks(this.type), counts: stats, emptyIcon: this.icon, onAll: () => { setMode(this.type, 'grid'); this.render(); } })
        : people.length
        ? renderGroups({
          mode, groups: byYear(people, range, (l) => l.name), grid: 'alb-grid',
          card: (l) => this.#tile(l, items.get(l.id) || [], faces.get(l.id)), row: (l) => this.#personRow(l, stats.get(l.id), faces.get(l.id)),
        })
        // nothing yet: the natural way in is to let the app look ("Analyse"); creating one by hand comes second
        : h('div.empty-state', h('span', { html: icon(this.icon, 28) }), h('h3', t(`labels.type.${this.type}.empty`)),
          this.svc.state.faces ? h('p.muted', t(`${this.k}.howToNamed`))
            : [h('p.muted', t(`labels.emptyFind.${this.type}`)), h('p.muted.small', t('labels.emptyOr'))]),
      this.svc.state.faces || this.svc.state.running ? this.#groupsSection(groups, people) : null);
    this.element.scrollTop = top;
    if (mode === 'grid' || mode === 'even') requestAnimationFrame(() => { this.#fit(); this.element.scrollTop = top; });
  }

  /** The photos of each person (pet), oldest first, without the Limbo — one pass over the collection. */
  #itemsOf(people) {
    const ids = new Set(people.map((l) => l.id));
    const m = new Map();
    for (const it of this.library.items) {
      if ((it.mark || 0) === 3) continue;
      for (const id of this.labels.of(it).ids) if (ids.has(id)) { let l = m.get(id); if (!l) m.set(id, (l = [])); l.push(it); }
    }
    for (const l of m.values()) l.sort((a, b) => dateOf(a) - dateOf(b));
    return m;
  }

  /** The mosaic's columns and row unit, as for the albums (and each cover at the size of its card). */
  #fit() { fitMosaic(this.services, this.element); }

  /**
   * A person (a pet) as an album: their cover filling the card; on it, when, the name with their face, how
   * many photos — and, in yellow, how many suggestions wait for a check (a click shows them). The whole card
   * opens their photos; the rest is in ⋯ (and the right button).
   */
  #tile(l, list, f) {
    const cover = this.covers?.get(l.id) || this.labels.coverOf(l, list);
    const url = cover ? this.thumbs.thumbUrl(cover) : null;
    const open = () => { if (list.length) { this.library.openLabel(l.id, this.type); this.layout.openView('photos'); } };
    const review = () => this.openPerson(l.id);
    const pending = f?.suggested.length || 0;
    const period = list.length ? formatMonthRangeShort(dateOf(list[0]), dateOf(list[list.length - 1])) : '';
    const face = f ? (f.confirmed[0] || f.suggested[0]) : null;
    const menu = (x, y) => showContextMenu(x, y, [
      { label: t('labels.open'), icon: 'image', disabled: !list.length, run: open },
      f ? { label: pending ? tn(`${this.k}.pendingTitle`, pending) : t(`${this.k}.review`), icon: 'face', run: review } : null,
      '-',
      { label: t('labels.editTitle'), icon: 'rename', run: () => this.#rename(l) },
      { label: t('labels.delete'), icon: 'trash', danger: true, run: () => this.#delete(l, { count: list.length }) },
    ].filter(Boolean));
    const img = url ? focusImage(this.thumbs.shown(h('img.alb-tile-img', { alt: '', draggable: false, decoding: 'async', 'data-item': String(cover.id) }), cover), cover) : null;
    return h(`article.alb-card.alb-tile.person-tile${img ? '' : '.is-empty'}`, {
      'data-person': String(l.id),
      oncontextmenu: (e) => { e.preventDefault(); menu(e.clientX, e.clientY); },
    },
      img || h('span.alb-tile-empty', { html: icon(this.icon, 40) }),
      h('span.alb-tile-shade'),
      h('button.alb-open', { onclick: open, disabled: !list.length, 'aria-label': `${t('labels.open')}: ${l.name}` }),
      h('div.alb-tile-top',
        pending ? h('button.person-pending', { title: tn(`${this.k}.pendingTitle`, pending), onclick: review }, h('span', { html: icon('face', 12) }), formatNumber(pending)) : null,
        h('span.alb-tile-gap'),
        // the categories of their photos, as on the albums' covers
        list.length ? h('span.alb-sph', sphereIcons(this.labels, l.id)) : null,
        h('button.alb-more', { title: t('albums.more'), 'aria-label': `${t('albums.more')}: ${l.name}`, 'aria-haspopup': 'menu', html: icon('more', 18),
          onclick: (e) => { const r = e.currentTarget.getBoundingClientRect(); menu(r.right - 220, r.bottom + 4); } })),
      h('div.alb-tile-text',
        period ? h('div.alb-eyebrow', h('span', period)) : null,
        h('h3.alb-name', { title: l.name }, l.name),
        h('div.alb-tile-foot',
          face ? h('span.alb-faces', h('img', { src: this.svc.faceUrl(face.id), alt: l.name, draggable: false })) : null,
          h('span.alb-meta', list.length ? tn('common.items', list.length) : t('labels.noItems')))));
  }

  /**
   * A person (a pet) as a circle: their face (or a photo of them), the name, how many photos and, in yellow, how
   * many suggestions wait for a check (a click shows them). A click opens their photos; the rest is on the right
   * button.
   */
  #circle(l, list, f) {
    const pending = f?.suggested.length || 0;
    const face = f ? (f.confirmed[0] || f.suggested[0]) : null;
    const cover = face ? null : (this.covers?.get(l.id) || this.labels.coverOf(l, list));
    const open = () => { if (list.length) { this.library.openLabel(l.id, this.type); this.layout.openView('photos'); } };
    const menu = (x, y) => showContextMenu(x, y, [
      { label: t('labels.open'), icon: 'image', disabled: !list.length, run: open },
      f ? { label: pending ? tn(`${this.k}.pendingTitle`, pending) : t(`${this.k}.review`), icon: 'face', run: () => this.openPerson(l.id) } : null,
      '-',
      { label: t('labels.editTitle'), icon: 'rename', run: () => this.#rename(l) },
      { label: t('labels.delete'), icon: 'trash', danger: true, run: () => this.#delete(l, { count: list.length }) },
    ].filter(Boolean));
    const pic = face ? h('img', { src: this.svc.faceUrl(face.id), alt: '', draggable: false })
      : cover ? focusImage(this.thumbs.shown(h('img', { alt: '', draggable: false, decoding: 'async', 'data-item': String(cover.id) }), cover), cover)
        : h('span.cv-face-empty', { html: icon(this.icon, 30) });
    return h('div.people-circle', { 'data-person': String(l.id), oncontextmenu: (e) => { e.preventDefault(); menu(e.clientX, e.clientY); } },
      h('button.cv-face', { title: `${l.name}\n${tn('common.items', list.length)}`, onclick: open },
        h('span.cv-face-pic', pic),
        h('span.cv-name', l.name),
        h('span.cv-meta', list.length ? tn('common.items', list.length) : t('labels.noItems'))),
      pending ? h('button.person-pending.people-circle-pending', { title: tn(`${this.k}.pendingTitle`, pending), onclick: () => this.openPerson(l.id) }, h('span', { html: icon('face', 12) }), formatNumber(pending)) : null);
  }

  #personRow(l, s, f) {
    const open = () => { this.library.openLabel(l.id, this.type); this.layout.openView('photos'); };
    const review = () => this.openPerson(l.id);
    const pending = f?.suggested.length || 0;
    const folders = this.labels.foldersOf(l.id);
    return listRow({
      onOpen: open, name: l.name,
      pic: s?.sample.length ? focusImage(this.thumbs.shown(h('img', { alt: '', draggable: false }), s.sample[0]), s.sample[0])
        : h('span.coll-pic-empty', { html: icon(this.icon, 18) }),
      sub: pending ? tn(`${this.k}.pendingTitle`, pending)
        : l.notes ? l.notes : folders.length ? folders.slice(0, 2).map((x) => x || t('common.rootFolder')).join(', ') + (folders.length > 2 ? '…' : '') : '',
      count: s?.count ? `${tn('common.items', s.count)} · ${formatBytes(s.bytes)}` : t('labels.noItems'),
      period: periodOf(s),
      actions: [
        h('button.btn.btn-secondary.btn-sm', { onclick: open, disabled: !s?.count }, t('labels.open')),
        f ? h('button.btn.btn-ghost.btn-sm', { title: t(`${this.k}.review`), onclick: review }, h('span', { html: icon('face', 13) }), t(`${this.k}.reviewShort`)) : null,
        h('button.icon-button', { title: t('labels.editTitle'), html: icon('rename', 15), onclick: () => this.#rename(l) }),
        h('button.icon-button.danger', { title: t('labels.delete'), html: icon('trash', 15), onclick: () => this.#delete(l, s) })],
    });
  }

  /**
   * The queue of faces to check: the people (pets) with suggestions, those with most photos first, one person at
   * a time — the suggestions in a grid, the wrong ones taken out with ×, the rest confirmed with one key (Enter),
   * and on to the next person.
   */
  startQueue() {
    const stats = this.labels.stats();
    const people = this.svc.people();
    const ids = this.labels.ofType(this.type).map((l) => l.id).filter((id) => people.get(id)?.suggested.length)
      .sort((a, b) => (stats.get(b)?.count || 0) - (stats.get(a)?.count || 0) || people.get(b).suggested.length - people.get(a).suggested.length);
    if (!ids.length) return;
    this.queue = { ids, at: 0, confirmed: 0 };
    this.openPerson(ids[0]);
  }

  async #queueConfirm() {
    const q = this.queue;
    const id = q?.ids[q.at];
    const f = id ? this.svc.people().get(id) : null;
    if (f?.suggested.length) { q.confirmed += f.suggested.length; await this.svc.assign(f.suggested.map((x) => x.id), { personId: id }); }
    this.#queueNext();
  }

  /** The next person with suggestions; after the last, the queue ends with what was confirmed. */
  #queueNext() {
    const q = this.queue;
    if (!q) return;
    const people = this.svc.people();
    do q.at++; while (q.at < q.ids.length && !people.get(q.ids[q.at])?.suggested.length);
    if (q.at < q.ids.length) { this.openPerson(q.ids[q.at]); return; }
    this.#queueStop();
    this.notifications.success(tn('facequeue.done', q.confirmed), 9000);
  }

  #queueStop() {
    this.queue = null;
    this.page = null;
    this.render();
  }

  /** On a person's page during the queue: where it is, Confirm all and go on (Enter), Skip (→), Stop. */
  #queueBar(personId, suggested) {
    const q = this.queue;
    if (!q || q.ids[q.at] !== personId) return null;
    const people = this.svc.people();
    const left = q.ids.slice(q.at).reduce((n, id) => n + (people.get(id)?.suggested.length || 0), 0);
    return h('div.face-queue', { role: 'region', 'aria-label': t('facequeue.title') },
      h('span', { html: icon('face', 16) }),
      h('div.face-queue-text', h('strong', t('facequeue.progress', { n: formatNumber(q.at + 1), total: formatNumber(q.ids.length) })),
        h('span.small.muted', tn('facequeue.left', left))),
      h('span.face-queue-track', h('span', { style: { width: `${Math.round((q.at / q.ids.length) * 100)}%` } })),
      h('span.toolbar-spacer'),
      h('span.small.muted.face-queue-keys', t('facequeue.keys')),
      h('button.btn.btn-ghost.btn-sm', { onclick: () => this.#queueStop() }, t('facequeue.stop')),
      h('button.btn.btn-secondary.btn-sm', { onclick: () => this.#queueNext() }, t('facequeue.skip')),
      h('button.btn.btn-primary.btn-sm.face-queue-confirm', { disabled: !suggested.length, onclick: () => this.#queueConfirm() },
        h('span', { html: icon('check', 13) }), tn('facequeue.confirmNext', suggested.length)));
  }

  /** The faces of one person (suggestions to confirm, the ones confirmed): from the card, or from their photos. */
  openPerson(personId) {
    this.page = { personId };
    this.element.scrollTop = 0;
    if (this.visible) this.render(); else this.invalidate();
  }

  #groupsSection(groups, people) {
    // one list per page: the People and Pets pages stay in the document, and a shared id gave pets the people's names
    const listId = `${this.type}-names`;
    const datalist = h('datalist', { id: listId }, people.map((p) => h('option', { value: p.name })));
    const shown = groups.slice(0, this.groupsShown);
    return h('section.faces-groups',
      h('div.faces-groups-head',
        h('h2.section-title', h('span', { html: icon('face', 16) }), t(`${this.k}.whoTitle`)),
        h('span.muted.small', groups.length ? tn(`${this.k}.groupsCount`, groups.length) : '')),
      h('p.muted.small', t(`${this.k}.whoLead`)),
      datalist,
      groups.length
        ? h('div.faces-group-grid', shown.map((g) => this.#groupCard(g, listId)))
        : h('p.muted', this.svc.state.running ? t(`${this.k}.groupsWaiting`) : t(`${this.k}.groupsNone`)),
      groups.length > shown.length ? h('button.btn.btn-secondary.dup-more', { onclick: () => { this.groupsShown += GROUPS_PAGE; this.render(); } }, tn(`${this.k}.moreGroups`, groups.length - shown.length)) : null);
  }

  #groupCard(g, listId) {
    const ids = g.faces.map((f) => f.id);
    const photos = new Set(g.faces.map((f) => f.mediaId)).size;
    const input = h('input.text-input', { list: listId, placeholder: t(`${this.k}.namePlaceholder`), 'aria-label': t(`${this.k}.namePlaceholder`), 'data-cluster': String(g.cluster) });
    input.value = this.drafts.get(g.cluster) || '';
    input.addEventListener('input', () => this.drafts.set(g.cluster, input.value));
    const save = async () => {
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      const existing = this.labels.ofType(this.type).find((p) => p.name.localeCompare(name, undefined, { sensitivity: 'accent' }) === 0);
      this.drafts.delete(g.cluster);
      input.blur();
      await this.svc.assign(ids, existing ? { personId: existing.id } : { name });
      this.notifications.success(tn(`${this.k}.named`, ids.length, { name }));
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    return h('div.card.faces-group',
      h('div.faces-strip', g.faces.slice(0, GROUP_FACES).map((f) => this.#face(f, [
        { icon: 'close', title: t(`${this.k}.notInGroup`), run: () => this.svc.ignore([f.id]) },
      ])), g.faces.length > GROUP_FACES ? h('span.faces-more', `+${formatNumber(g.faces.length - GROUP_FACES)}`) : null),
      h('div.faces-group-meta', g.faces[0]?.species ? `${t(`species.${g.faces[0].species}`)} · ` : '', tn(`${this.k}.groupMeta`, g.faces.length, { photos: formatNumber(photos) })),
      h('div.faces-group-name', input, h('button.btn.btn-primary.btn-sm', { onclick: save }, t(`${this.k}.save`))),
      h('button.btn.btn-ghost.btn-sm.faces-group-ignore', { title: t(`${this.k}.ignoreGroupTitle`), onclick: () => this.svc.ignore(ids) }, t(`${this.k}.ignoreGroup`)));
  }

  /** A face picture: a click opens its photo; small buttons on it. */
  #face(f, actions = [], cls = '') {
    const open = () => {
      const it = this.library.byId.get(f.mediaId);
      if (it) this.viewer.open([it], 0);
    };
    return h('div.face-tile', { class: `face-tile${cls ? ' ' + cls : ''}`, 'data-face': f.id },
      h('button.face-img', { onclick: open, title: this.library.byId.get(f.mediaId)?.name || '' },
        h('img', { src: this.svc.faceUrl(f.id), alt: '', loading: 'lazy', draggable: false })),
      actions.length ? h('div.face-actions', actions.map((a) => h('button', { class: `face-act${a.cls ? ' ' + a.cls : ''}`, title: a.title, 'aria-label': a.title, html: icon(a.icon, 13), onclick: (e) => { e.stopPropagation(); this.#holdPlace(e.currentTarget.closest('.face-tile')); a.run(); } }))) : null);
  }

  /** Before an action on a face: the one that will take its place (the next, or else the one before)
   *  stays where it is when the page is drawn again — no jump to somewhere else in the list. */
  #holdPlace(tile) {
    const next = tile?.nextElementSibling || tile?.previousElementSibling;
    if (!next) { this.anchor = null; return; }
    this.anchor = { face: next.dataset.face, top: tile.getBoundingClientRect().top - this.element.getBoundingClientRect().top };
  }

  /** The face to keep in place on a redraw: the one set by an action, or else the first one in sight. */
  #anchorOf() {
    if (this.anchor) { const a = this.anchor; this.anchor = null; return a; }
    const top = this.element.getBoundingClientRect().top;
    for (const el of this.body.querySelectorAll('.face-tile[data-face]')) {
      const r = el.getBoundingClientRect();
      if (r.bottom > top) return { face: el.dataset.face, top: r.top - top };
    }
    return null;
  }

  /** After a redraw: scroll so that face is back where it was (sections above it may have grown or shrunk). */
  #keepPlace(anchor, scrollTop) {
    this.element.scrollTop = scrollTop;
    if (!anchor) return;
    const el = this.body.querySelector(`.face-tile[data-face="${CSS.escape(String(anchor.face))}"]`);
    if (!el) return;
    this.element.scrollTop += el.getBoundingClientRect().top - this.element.getBoundingClientRect().top - anchor.top;
  }

  // ------------------------------------------------------------------ one person
  async #renderPerson(personId) {
    const l = this.labels.get(personId);
    if (!l) { this.page = null; this.render(); return; }
    const token = (this.token = (this.token || 0) + 1);
    const list = await this.svc.person(personId);
    if (token !== this.token) return;
    const suggested = list.filter((f) => f.status === FACE.suggested);
    const confirmed = list.filter((f) => f.status === FACE.confirmed);
    const back = () => { this.queue = null; this.page = null; this.render(); };
    const other = (f) => async () => {
      const res = await showTextDialog({ icon: this.icon, eyebrow: t(`${this.k}.eyebrow`), title: t(`${this.k}.someoneElse`), label: t(`${this.k}.namePlaceholder`), confirmLabel: t(`${this.k}.save`) });
      if (!res) return;
      const existing = this.labels.ofType(this.type).find((p) => p.name.localeCompare(res.text, undefined, { sensitivity: 'accent' }) === 0);
      await this.svc.assign([f.id], existing ? { personId: existing.id } : { name: res.text });
    };
    const tile = (f) => this.#face(f, [
      f.status === FACE.suggested ? { icon: 'check', cls: 'ok', title: t(`${this.k}.confirm`), run: () => this.svc.assign([f.id], { personId }) } : null,
      { icon: 'close', cls: 'no', title: t(`${this.k}.notThem`, { name: l.name }), run: () => this.svc.reject([f.id]) },
      { icon: this.icon, title: t(`${this.k}.someoneElse`), run: other(f) },
    ].filter(Boolean), f.status === FACE.suggested ? 'is-suggested' : '');
    const stats = this.labels.stats().get(personId);
    // drawn again (a face confirmed, taken out, given to someone else): stay at the same place
    const same = this.shownPerson === personId;
    const anchor = same ? this.#anchorOf() : null, scrollTop = this.element.scrollTop;
    this.shownPerson = personId;
    setChildren(this.body,
      this.#queueBar(personId, suggested),
      h('div.person-head',
        h('button.btn.btn-primary.label-back-btn', { onclick: back }, h('span', { html: icon('chevronLeft', 16) }), t('labels.back', { view: t(`views.${this.type}`) })),
        confirmed[0] || suggested[0] ? h('img.person-head-face', { src: this.svc.faceUrl((confirmed[0] || suggested[0]).id), alt: '' }) : null,
        h('div.person-head-text', h('h1.view-title', l.name),
          h('span.muted.small', `${tn('common.items', stats?.count || 0)} · ${tn(`${this.k}.facesCount`, list.length)}`)),
        h('span.toolbar-spacer'),
        h('button.btn.btn-secondary.btn-sm', { onclick: () => { this.library.openLabel(personId, this.type); this.layout.openView('photos'); } }, h('span', { html: icon('image', 13) }), t('labels.open'))),
      suggested.length ? h('section.person-section',
        h('div.person-section-head',
          h('h2.section-title', tn(`${this.k}.suggestedTitle`, suggested.length)),
          h('span.toolbar-spacer'),
          h('button.btn.btn-primary.btn-sm', { onclick: () => this.svc.assign(suggested.map((f) => f.id), { personId }) }, h('span', { html: icon('check', 13) }), tn(`${this.k}.confirmAll`, suggested.length))),
        h('p.muted.small', t(`${this.k}.suggestedLead`, { name: l.name })),
        h('div.face-grid', suggested.map(tile))) : null,
      h('section.person-section',
        h('h2.section-title', tn(`${this.k}.confirmedTitle`, confirmed.length)),
        confirmed.length ? h('div.face-grid', confirmed.map(tile)) : h('p.muted.small', t(`${this.k}.noConfirmed`))));
    if (same) this.#keepPlace(anchor, scrollTop);
  }

  async #renderIgnored() {
    this.shownPerson = null;
    const token = (this.token = (this.token || 0) + 1);
    const list = await this.svc.ignored();
    if (token !== this.token) return;
    setChildren(this.body,
      h('div.person-head',
        h('button.btn.btn-primary.label-back-btn', { onclick: () => { this.page = null; this.render(); } }, h('span', { html: icon('chevronLeft', 16) }), t('labels.back', { view: t(`views.${this.type}`) })),
        h('div.person-head-text', h('h1.view-title', t(`${this.k}.ignoredTitle`)), h('span.muted.small', t(`${this.k}.ignoredLead`)))),
      list.length ? h('div.face-grid', list.map((f) => this.#face(f, [{ icon: 'undo', title: t(`${this.k}.unignore`), run: () => this.svc.unignore([f.id]) }])))
        : h('p.muted', t(`${this.k}.ignoredNone`)));
  }

  // ------------------------------------------------------------------ rename, delete
  async #rename(l) {
    const res = await editLabel(l, { icon: this.icon, eyebrow: t(`labels.type.${this.type}.one`), title: t('labels.editTitle'), nameLabel: t(`labels.type.${this.type}.name`) });
    if (res) try { await this.labels.save({ id: l.id, type: this.type, name: res.name, parentId: l.parentId, notes: res.notes }); } catch (err) { this.notifications.warn(String(err?.message || err)); }
  }

  async #delete(l, s) {
    const ok = await showChoiceDialog({
      icon: 'trash', eyebrow: t(`labels.type.${this.type}.one`), title: t('labels.deleteTitle', { name: l.name }),
      message: s?.count ? tn('labels.deleteMessage', s.count) : t('labels.deleteMessageEmpty'),
      note: t(`${this.k}.deleteNote`), confirmLabel: t('labels.delete'),
    });
    if (ok) { await this.labels.remove(l.id); this.svc.refresh(); }
  }
}
