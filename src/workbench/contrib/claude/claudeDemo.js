/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The Claude plugin's page — a PROTOTYPE of how working with Claude will go, and a demonstration only: nothing
// is sent anywhere and nothing is written. It follows the plan for the integration:
//   - each one does what it does best: what can be measured here is measured here, for free (sharpness, the
//     reduced copies, the contact sheets); Claude would write, name and judge;
//   - start with what matters: the photos marked great of an album or project, a few at a time;
//   - context, so Claude does not guess: date, camera, folder, project, one's own names and texts — GPS and
//     people's names only when turned on; only the empty fields are asked for;
//   - the review is what makes it useful: edit in the card, confirm all; a correction becomes a style example,
//     a rejected "best" is not suggested again, and the share accepted without editing is counted;
//   - searching by talking: the request turned into a search of the catalog, without sending any picture.
// The "suggestions" are examples made here from what the catalog already knows; confirming or rejecting one
// only changes this page. What would be sent is really prepared (and kept in memory) so it can be seen.
import { h, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t, tn } from '../../../base/common/nls.js';
import { formatBytes, formatDate, formatNumber } from '../../../base/common/format.js';
import { KIND, MARK, dateOf, dayOf, editsOf, fold, matches } from '../../services/library/browser/libraryService.js';
import { focusImage } from '../../services/thumbs/browser/thumbFocus.js';
import { showSettingsDialog } from '../settings/settingsDialog.js';
import { claudeBar, showClaudeLightbox } from './claudeLightbox.js';
import { contactSheet, reducedCopy, sharpness } from './claudeLocal.js';

/** What can be asked, in the order to start with; each one has its tab among the suggestions. */
export const TASKS = ['describe', 'best', 'albums', 'places', 'labels'];
/** The demonstration looks at a few photos of the choice, not all of them. */
export const DEMO_MAX = 12;
/** What goes with each photo besides its reduced copy: on by default, or off (GPS, people's names). */
export const CONTEXT = [['dateCamera', true], ['folder', true], ['vocab', true], ['style', true], ['gps', false], ['people', false]];

const folderName = (it) => String(it.folder || '').split(/[\\/]/).filter(Boolean).pop() || '';
const pretty = (s) => s.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
// the words of a folder or file name, without numbers and the cameras' own prefixes (IMG_1234, DSC_0042…)
const NOISE = new Set(['img', 'dsc', 'dscn', 'dscf', 'pxl', 'mvimg', 'photo', 'image', 'scan', 'foto', 'jpg', 'raw']);
const words = (s) => pretty(s).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !/^\d+$/.test(w) && !NOISE.has(w));
const sessionOf = (it) => `${dayOf(it)}|${it.folder}`;

/**
 * A few photos of the choice, as a session would be: a few days spread over it (the first, the last and evenly
 * between), up to three photos of each — so there are albums and a best of the session to show.
 */
export function spread(list, max = DEMO_MAX, perDay = 3) {
  if (list.length <= max) return list.slice();
  const days = new Map();
  for (const it of [...list].sort((a, b) => dateOf(a) - dateOf(b))) {
    const d = sessionOf(it);
    if (!days.has(d)) days.set(d, []);
    days.get(d).push(it);
  }
  const groups = [...days.values()];
  const want = Math.min(groups.length, Math.ceil(max / perDay));
  const picked = want <= 1 ? [groups[0]] : Array.from({ length: want }, (_, i) => groups[Math.round((i * (groups.length - 1)) / (want - 1))]);
  const out = [];
  for (const g of new Set(picked)) out.push(...g.slice(0, perDay));
  // few days: more of each, up to the number asked
  for (const g of groups) { if (out.length >= max) break; for (const it of g) { if (out.length >= max) break; if (!out.includes(it)) out.push(it); } }
  return out.slice(0, max);
}

/**
 * Searching by talking, as Claude would turn a request into a search of the catalog: the years asked, and the
 * words that matter (each must be in the photo's names, folder, metadata or labels). Nothing is sent.
 */
export function understand(query) {
  const STOP = new Set(['de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas', 'com', 'e', 'a', 'o', 'as', 'os', 'um', 'uma', 'para', 'por',
    'the', 'of', 'in', 'on', 'with', 'and', 'from', 'at', 'to', 'foto', 'fotos', 'photo', 'photos', 'imagem', 'imagens', 'me', 'mostre', 'show', 'ache', 'find', 'quero', 'todas', 'all']);
  const years = [...String(query).matchAll(/\b(19|20)\d\d\b/g)].map((m) => Number(m[0]));
  const ws = fold(query).replace(/\b(19|20)\d\d\b/g, ' ').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 2 && !STOP.has(w));
  return { years, words: [...new Set(ws)] };
}

export class ClaudeDemo {
  connected = false;
  tasks = new Set(TASKS);
  context = new Map(CONTEXT);
  scope = '';
  /** Only the photos marked great (where to start); off when the choice has none. */
  greatOnly = true;
  run = null; // { items, done, timer } while the photos are prepared
  result = null; // { items, describe, labels, places, albums, best }
  tab = 'describe';
  /** How long each photo takes at least, so the work can be followed (the tests make it short). */
  stepMs = 320;
  /** Confirmed or rejected, on this page only: key → 'ok' | 'no'. */
  decided = new Map();
  /** What would be sent of each photo, prepared here: id → { url, width, height, size, sharp }. */
  prepared = new Map();
  /** One's own corrections, kept as style examples for the next requests (this session only). */
  styleExamples = [];
  /** "Best" suggestions rejected: not suggested again. */
  neverBest = new Set();
  /** Searching by talking: the request and what was found. */
  search = null;

  constructor(services, view) {
    this.services = services;
    this.view = view;
  }

  // ------------------------------------------------------------------ which photos
  /** The choices of photos: the selected ones, the ones shown in Photos, those without a description, each album, all. */
  scopes() {
    const { library, labels } = this.services;
    const photos = (list) => list.filter((it) => it.kind !== KIND.video && it.mark !== MARK.reject);
    const out = [];
    const sel = photos(library.selectedItems());
    if (sel.length) out.push({ id: 'selected', label: t('claude.demo.scope.selected'), items: sel });
    const all = photos(library.items);
    const projects = labels.ofType('project');
    const albums = labels.ofType('album');
    if (albums.length || projects.length) {
      const by = new Map([...albums, ...projects].map((a) => [a.id, []]));
      for (const it of all) {
        const of = labels.of(it);
        for (const id of of.ids) by.get(id)?.push(it);
        if (of.project && by.has(of.project) && !of.ids.has(of.project)) by.get(of.project).push(it);
      }
      for (const a of albums) if (by.get(a.id).length) out.push({ id: `album:${a.id}`, label: t('claude.demo.scope.album', { name: a.name }), items: by.get(a.id) });
      for (const a of projects) if (by.get(a.id).length) out.push({ id: `project:${a.id}`, label: t('claude.demo.scope.project', { name: a.name }), items: by.get(a.id) });
    }
    const shown = photos(library.view('main'));
    if (shown.length) out.push({ id: 'shown', label: t('claude.demo.scope.shown'), items: shown });
    const bare = all.filter((it) => !it.cap && !it.alt);
    if (bare.length) out.push({ id: 'bare', label: t('claude.demo.scope.bare'), items: bare });
    out.push({ id: 'all', label: t('claude.demo.scope.all'), items: all });
    return out;
  }

  // ------------------------------------------------------------------ what goes with each photo
  /** One's own names (keywords, labels, places): Claude uses them instead of making up others. */
  #vocabulary() {
    const { labels, library } = this.services;
    const names = new Set([...labels.ofType('tag'), ...labels.ofType('place')].map((l) => l.name));
    for (const it of library.items) { for (const k of editsOf(it).keywords || []) names.add(k); if (names.size > 400) break; }
    return [...names];
  }

  /** Texts one wrote: the corrections made here first, then descriptions already in the catalog. */
  #styleTexts() {
    const own = this.services.library.items.filter((it) => it.cap).slice(0, 3).map((it) => it.cap);
    return [...this.styleExamples, ...own].slice(0, 5);
  }

  /** The lines of what would go with a photo, as the person turned them on. */
  async #sentLines(it, copy) {
    const { labels, host } = this.services;
    const on = (k) => this.context.get(k);
    const off = t('claude.demo.sent.off');
    const lines = [[t('claude.demo.sent.copyLabel'), copy ? t('claude.demo.sent.copy', { w: formatNumber(copy.width), h: formatNumber(copy.height), size: formatBytes(copy.size) }) : '—']];
    lines.push([t('claude.demo.context.dateCamera'), on('dateCamera') ? [formatDate(dateOf(it)), it.camera].filter(Boolean).join(' · ') : off]);
    if (on('folder')) {
      const of = labels.of(it);
      lines.push([t('claude.demo.context.folder'), [it.folder || '/', of.project ? labels.get(of.project)?.name : ''].filter(Boolean).join(' · ')]);
    } else lines.push([t('claude.demo.context.folder'), off]);
    const vocab = this.#vocabulary();
    lines.push([t('claude.demo.context.vocab'), on('vocab') ? tn('claude.demo.sent.vocab', vocab.length, { sample: vocab.slice(0, 4).join(', ') || '—' }) : off]);
    lines.push([t('claude.demo.context.style'), on('style') ? tn('claude.demo.sent.style', this.#styleTexts().length) : off]);
    let gps = off;
    if (on('gps')) {
      const d = await host.library.details(it.id).catch(() => null);
      gps = d?.meta?.gps ? `${d.meta.gps.lat.toFixed(4)}, ${d.meta.gps.lon.toFixed(4)}` : t('claude.demo.sent.gpsNone');
    }
    lines.push([t('claude.demo.context.gps'), gps]);
    const people = [...labels.of(it).ids].map((id) => labels.get(id)).filter((l) => l && (l.type === 'person' || l.type === 'pet')).map((l) => l.name);
    lines.push([t('claude.demo.context.people'), on('people') ? (people.join(', ') || t('claude.demo.sent.peopleNone')) : off]);
    return lines;
  }

  // ------------------------------------------------------------------ the examples
  /** The "suggestions": made here, from what the catalog knows — examples of the kind Claude would give. */
  #suggest(items) {
    const { labels, library } = this.services;
    const placeLabels = labels.ofType('place');
    const tagLabels = labels.ofType('tag');
    const idsOf = (it) => labels.of(it).ids;
    const typeOf = (id) => labels.get(id)?.type;
    // description and keywords: only what the photo does not have yet
    const describe = items.map((it) => {
      const ed = editsOf(it);
      const folder = pretty(folderName(it));
      const date = formatDate(dateOf(it));
      const have = new Set((ed.keywords || []).map((k) => fold(k)));
      const kw = [...new Set([...words(folderName(it)), ...words(it.name.replace(/\.[^.]+$/, '')), dateOf(it) ? String(new Date(dateOf(it)).getFullYear()) : '',
        ...(it.camera ? [it.camera.split(/\s+/)[0].toLowerCase()] : [])])].filter((w) => w && !have.has(fold(w))).slice(0, 8);
      const fields = [
        { k: 'headline', kept: ed.headline || '', value: folder ? t('claude.demo.sample.headline', { folder, date }) : t('claude.demo.sample.headlineNoFolder', { date }) },
        { k: 'caption', kept: it.cap || '', value: it.camera ? t('claude.demo.sample.caption', { date, camera: it.camera }) : t('claude.demo.sample.captionNoCamera', { date }) },
        { k: 'alt', kept: it.alt || '', value: t(it.w && it.h && it.h > it.w ? 'claude.demo.sample.altTall' : 'claude.demo.sample.altWide') },
      ];
      return { key: `describe:${it.id}`, it, fields, keywords: kw.join(', '), keptKeywords: ed.keywords || [], edited: false, headline: fields[0].kept || fields[0].value };
    }).filter((s) => s.fields.some((f) => !f.kept) || s.keywords);
    // labels: one of the person's own labels when one fits (the one most photos of the same folder have),
    // otherwise a new name
    const tagsOfFolder = new Map();
    for (const it of library.items) {
      for (const id of idsOf(it)) if (typeOf(id) === 'tag') {
        const m = tagsOfFolder.get(it.folder) || new Map();
        m.set(id, (m.get(id) || 0) + 1);
        tagsOfFolder.set(it.folder, m);
      }
    }
    // a name from the folders: the place from the folder's own name (without the year), the label from the one above it
    const parts = (it) => String(it.folder || '').split(/[\\/]/).filter(Boolean);
    const placeName = (it) => pretty(folderName(it).replace(/\b(19|20)\d\d\b/g, '')) || t('claude.demo.sample.newPlace');
    const labelName = (it) => pretty(parts(it).at(-2) || parts(it).at(-1) || '') || t('claude.demo.sample.newLabel');
    const byName = (list, name) => list.find((l) => l.name.toLowerCase() === name.toLowerCase()) || null;
    const labelsOut = items.filter((it) => ![...idsOf(it)].some((id) => typeOf(id) === 'tag')).map((it) => {
      const best = [...(tagsOfFolder.get(it.folder) || [])].sort((a, b) => b[1] - a[1])[0];
      const existing = best ? labels.get(best[0]) : byName(tagLabels, labelName(it));
      return { key: `labels:${it.id}`, it, name: existing ? existing.name : labelName(it), existing: !!existing };
    });
    // places: only for photos without one; a place already registered when there is one, a new name only when not
    const placesOut = items.filter((it) => ![...idsOf(it)].some((id) => typeOf(id) === 'place')).map((it) => {
      const near = library.items.find((x) => x.folder === it.folder && [...idsOf(x)].some((id) => typeOf(id) === 'place'));
      const known = near ? labels.get([...idsOf(near)].find((id) => typeOf(id) === 'place')) : byName(placeLabels, placeName(it));
      return { key: `places:${it.id}`, it, name: known ? known.name : placeName(it), existing: !!known };
    });
    // the sessions (same day and folder): albums by context, and the best of each
    const groups = new Map();
    for (const it of items) { const k = sessionOf(it); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); }
    const sessions = [...groups.values()];
    const albums = sessions.filter((g) => g.length >= 2).map((g) => ({
      key: `albums:${g[0].id}`, items: g,
      name: t('claude.demo.sample.album', { folder: pretty(folderName(g[0])) || t('claude.demo.sample.photos'), date: formatDate(dateOf(g[0])) }),
    }));
    // the best of a session: the sharpest one, measured here (a photo rejected before is not suggested again)
    const sharp = (it) => this.prepared.get(it.id)?.sharp ?? -1;
    const best = sessions.map((g) => {
      const pool = g.filter((it) => !this.neverBest.has(it.id));
      if (!pool.length) return null;
      const pick = [...pool].sort((a, b) => sharp(b) - sharp(a) || (b.mark === MARK.great) - (a.mark === MARK.great))[0];
      return { key: `best:${pick.id}`, it: pick, session: g, why: g.length > 1 ? tn('claude.demo.best.why', g.length) : t('claude.demo.sample.bestOnly') };
    }).filter(Boolean);
    return { items, describe, labels: labelsOut, places: placesOut, albums, best, sessions };
  }

  // ------------------------------------------------------------------ the run: prepared here, sent nowhere
  start(items) {
    this.stop();
    this.result = null;
    this.decided.clear();
    for (const p of this.prepared.values()) if (p.url) URL.revokeObjectURL(p.url);
    for (const s of this.sheets?.values() || []) URL.revokeObjectURL(s.url);
    this.prepared = new Map();
    this.sheets = new Map();
    const run = this.run = { items, done: 0, timer: 0 };
    this.view.invalidate();
    const wait = (ms) => new Promise((r) => { run.timer = setTimeout(r, ms); });
    (async () => {
      for (const it of items) {
        const t0 = performance.now();
        const [copy, sharp] = await Promise.all([reducedCopy(this.services, it), sharpness(this.services, it)]);
        if (this.run !== run) { if (copy) URL.revokeObjectURL(copy.url); return; }
        this.prepared.set(it.id, { url: copy?.url || null, width: copy?.width || 0, height: copy?.height || 0, size: copy?.blob.size || 0, sharp });
        run.done++;
        this.#progress();
        await wait(Math.max(0, this.stepMs - (performance.now() - t0)));
        if (this.run !== run) return;
      }
      const result = this.#suggest(items);
      // a contact sheet per session of more than one photo: what Claude would look at to compare them
      for (const g of result.sessions) {
        const seen = g.filter((it) => this.services.thumbs.thumbUrl(it));
        if (seen.length < 2) continue;
        const sheet = await contactSheet(this.services, seen);
        if (this.run !== run) { if (sheet) URL.revokeObjectURL(sheet.url); return; }
        if (sheet) this.sheets.set(sessionOf(g[0]), sheet);
      }
      this.run = null;
      this.result = result;
      this.reveal = true;
      this.tab = TASKS.find((x) => this.tasks.has(x) && this.#list(x).length) || TASKS.find((x) => this.tasks.has(x));
      this.view.invalidate();
    })().catch((err) => { console.warn('[claude] demo', err); if (this.run === run) { this.run = null; this.view.invalidate(); } });
  }

  stop() {
    if (!this.run) return;
    clearTimeout(this.run.timer);
    this.run = null;
    this.view.invalidate();
  }

  #list(task) { return (this.result && this.tasks.has(task) && this.result[task]) || []; }

  /** The running line and its bar, changed in place. */
  #progress() {
    const el = this.view.element.querySelector('.cld-run');
    if (!el || !this.run) return;
    const { done, items } = this.run;
    el.querySelector('.cld-run-text').textContent = t('claude.demo.preparing', { n: formatNumber(Math.min(done + 1, items.length)), total: formatNumber(items.length) });
    el.querySelector('.cld-run-bar > span').style.width = `${Math.round((done / items.length) * 100)}%`;
    const it = items[Math.min(done, items.length - 1)];
    const img = el.querySelector('.cld-run-thumb');
    if (img && it) img.replaceWith(this.#thumb(it, 'cld-run-thumb'));
  }

  #thumb(it, cls = 'cld-thumb') {
    return focusImage(this.services.thumbs.shown(h(`img.${cls}`, { alt: '', draggable: false }), it), it);
  }

  // ------------------------------------------------------------------ the page
  render(el, p) {
    // drawn again after a click (a task, a decision): the same place on the page
    const scroll = el.scrollTop;
    const scopes = this.scopes();
    const scope = scopes.find((s) => s.id === this.scope) || scopes[0];
    this.scope = scope.id;
    const greats = scope.items.filter((it) => it.mark === MARK.great);
    const useGreat = this.greatOnly && greats.length > 0;
    const pool = useGreat ? greats : scope.items;
    const chosen = spread(pool);
    const step = (n, title, ...body) => h('section.cld-step', h('h2.cld-step-title', h('span.cld-step-n', String(n)), title), ...body);

    const connect = step(1, t('claude.demo.connect.title'),
      h('div.cld-connect',
        h('span.cld-status', { class: `cld-status${this.connected ? ' is-on' : ''}`, role: 'status' },
          h('span.cld-dot', { 'aria-hidden': 'true' }), this.connected ? t('claude.demo.connect.on') : t('claude.demo.connect.off')),
        h('p.small.muted.cld-connect-text', t('claude.demo.connect.text')),
        h('button.btn.btn-secondary', { type: 'button', 'data-act': 'connect', onclick: () => { this.connected = !this.connected; this.view.invalidate(); } },
          this.connected ? t('claude.demo.connect.disconnect') : t('claude.demo.connect.button'))));

    const tasks = step(2, t('claude.demo.tasks.title'),
      h('div.cld-tasks', TASKS.map((x, i) => h('label.cld-task', { 'data-task': x },
        h('input', { type: 'checkbox', checked: this.tasks.has(x), onchange: (e) => { if (e.target.checked) this.tasks.add(x); else this.tasks.delete(x); this.view.invalidate(); } }),
        h('span.cld-task-text', h('strong', t(`claude.demo.task.${x}`), i === 0 ? h('span.cld-start', t('claude.demo.task.start')) : null),
          h('span.small.muted', t(`claude.demo.task.${x}Hint`)))))));

    const context = step(3, t('claude.demo.context.title'),
      h('div.cld-context',
        h('div.cld-ctx-fixed', h('span', { html: icon('image', 15) }), h('span', t('claude.demo.context.copy'))),
        h('div.cld-ctx-list', CONTEXT.map(([k]) => h('label.cld-ctx', { 'data-ctx': k },
          h('input', { type: 'checkbox', checked: this.context.get(k), onchange: (e) => { this.context.set(k, e.target.checked); this.view.invalidate(); } }),
          h('span', t(`claude.demo.context.${k}`), k === 'gps' || k === 'people' ? h('span.small.muted', ` · ${t('claude.demo.context.offByDefault')}`) : null)))),
        h('p.small.muted.cld-ctx-note', t('claude.demo.context.note'))));

    const select = h('select.cld-scope', { 'aria-label': t('claude.demo.scope.label'), onchange: (e) => { this.scope = e.target.value; this.view.invalidate(); } },
      scopes.map((s) => h('option', { value: s.id, selected: s.id === scope.id }, `${s.label} (${formatNumber(s.items.length)})`)));
    const canRun = this.connected && this.tasks.size && chosen.length && !this.run;
    const which = step(4, t('claude.demo.scope.title'),
      h('div.cld-which', select,
        h('label.cld-great', { title: t('claude.demo.scope.greatHint') },
          h('input', { type: 'checkbox', 'data-act': 'great', checked: useGreat, disabled: !greats.length, onchange: (e) => { this.greatOnly = e.target.checked; this.view.invalidate(); } }),
          h('span', tn('claude.demo.scope.greatOnly', greats.length)))),
      h('p.small.muted.cld-which-note', [
        greats.length ? t('claude.demo.scope.greatHint') : t('claude.demo.scope.noGreat'),
        pool.length > DEMO_MAX ? t('claude.demo.scope.few', { n: formatNumber(DEMO_MAX), total: formatNumber(pool.length) }) : tn('claude.demo.scope.count', chosen.length),
      ].join(' ')),
      h('div.cld-ask',
        h('button.btn.btn-primary', { type: 'button', 'data-act': 'run', disabled: !canRun, onclick: () => this.start(chosen) }, h('span', { html: icon('claude', 14) }), t('claude.demo.run')),
        h('span.small.muted', !this.connected ? t('claude.demo.needConnect') : !this.tasks.size ? t('claude.demo.needTask') : !chosen.length ? t('claude.demo.needPhotos') : t('claude.demo.runHint'))));

    const running = this.run ? h('div.cld-run', { role: 'status', 'aria-live': 'polite' },
      this.#thumb(this.run.items[0], 'cld-run-thumb'),
      h('div.cld-run-body',
        h('span.cld-run-text', t('claude.demo.preparing', { n: '1', total: formatNumber(this.run.items.length) })),
        h('span.cld-run-bar', h('span'))),
      h('button.btn.btn-ghost', { type: 'button', onclick: () => this.stop() }, t('common.cancel'))) : null;

    setChildren(el,
      // where one is, always in sight: the bordeaux bar of the Claude organizer plugin
      claudeBar(),
      h('div.view-header.plg-header',
        h('div.eyebrow', h('span', { html: icon('package', 14) }), t('plugins.eyebrow')),
        h('div.plg-title',
          h('span.plg-icon.cld-icon', { html: icon(p.iconName || 'claude', 28) }),
          h('div', h('h1.view-title', p.name, h('span.cld-badge', t('plugins.builtin.demo'))), h('p.muted.small.plg-meta', t('claude.demo.subtitle'))))),
      h('div.cld-banner', { role: 'note', 'data-demo': '1' }, h('span', { html: icon('info', 18) }),
        h('div', h('strong', t('claude.demo.banner.title')), h('span', t('claude.demo.banner.text')))),
      connect, tasks, context, which, running,
      this.result ? this.#review() : null,
      this.#searchSection(),
      h('div.lbl-create.plg-actions', h('span.toolbar-spacer'),
        h('button.btn.btn-ghost', { onclick: () => showSettingsDialog(this.services) }, h('span', { html: icon('gear', 14) }), t('plugins.view.manage'))));
    if (this.run) this.#progress();
    el.scrollTop = scroll;
    // done: the suggestions come into view
    if (this.reveal) { this.reveal = false; el.querySelector('.cld-review')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  }

  /** What would be sent and what was suggested: a tab per task, a card per suggestion. */
  #review() {
    const tabs = TASKS.filter((x) => this.tasks.has(x));
    if (!tabs.includes(this.tab)) this.tab = tabs[0];
    const list = this.#list(this.tab);
    const open = list.filter((s) => !this.decided.has(s.key));
    const decide = (s, v) => {
      if (v) this.decided.set(s.key, v); else this.decided.delete(s.key);
      // a correction becomes a style example; a rejected "best" is not suggested again
      if (v === 'ok' && s.edited) {
        const text = s.fields.find((f) => f.k === 'caption' && !f.kept)?.value || s.fields.find((f) => !f.kept)?.value;
        if (text && !this.styleExamples.includes(text)) this.styleExamples = [text, ...this.styleExamples].slice(0, 5);
      }
      if (this.tab === 'best') { if (v === 'no') this.neverBest.add(s.it.id); else this.neverBest.delete(s.it.id); }
      this.view.invalidate();
    };
    // a photo seen large: every photo of this tab, in order, with what is suggested for it under it
    const photos = list.flatMap((s) => (s.items ? s.items : [s.it]));
    const about = new Map();
    for (const s of list) for (const it of s.items || [s.it]) about.set(it.id, s.headline || s.name || s.why || '');
    const enlarge = (it) => showClaudeLightbox(this.services, photos, photos.indexOf(it), (x) => about.get(x.id) || '');
    const pic = (it) => h('button.cld-pic', { type: 'button', title: t('claude.view.openTitle'), 'aria-label': `${t('claude.view.open')}: ${it.name}`, onclick: () => enlarge(it) },
      this.#thumb(it), h('span.cld-pic-zoom', { 'aria-hidden': 'true', html: icon('zoomIn', 16) }));

    // what would be sent with a photo: its reduced copy (seen large on a click) and the context, filled in when opened
    const sent = (it) => {
      const box = h('div.cld-sent-body');
      const det = h('details.cld-sent', { ontoggle: async () => {
        if (!det.open || det.dataset.filled) return;
        det.dataset.filled = '1';
        const copy = this.prepared.get(it.id);
        const lines = await this.#sentLines(it, copy?.url ? copy : null);
        box.append(
          copy?.url ? h('button.cld-sent-copy', { type: 'button', title: t('claude.view.openTitle'), onclick: () => showClaudeLightbox(this.services, [{ id: -it.id, name: t('claude.demo.sent.copyName', { name: it.name }), src: copy.url }], 0) },
            h('img', { src: copy.url, alt: '' })) : null,
          h('dl.cld-sent-lines', lines.flatMap(([k, v]) => [h('dt', k), h('dd', v)])));
      } }, h('summary', t('claude.demo.sent.title')), box);
      return det;
    };

    const card = (s) => {
      const state = this.decided.get(s.key) || '';
      const pics = s.items ? s.items.slice(0, 3) : [s.it];
      let body;
      if (this.tab === 'describe') {
        const row = (f) => {
          const label = t(`describe.${f.k}`);
          if (f.kept) return [h('dt', label), h('dd.cld-kept', t('claude.demo.kept', { value: f.kept }))];
          if (state) return [h('dt', label), h('dd', f.value)];
          const input = h(f.k === 'headline' ? 'input.cld-edit' : 'textarea.cld-edit', {
            value: f.value, rows: f.k === 'headline' ? undefined : 3, 'aria-label': label,
            oninput: (e) => { f.value = e.target.value; s.edited = true; },
          });
          if (f.k !== 'headline') input.value = f.value;
          return [h('dt', label), h('dd', input)];
        };
        body = h('dl.cld-fields',
          ...s.fields.flatMap(row),
          h('dt', t('describe.keywords')),
          h('dd',
            s.keptKeywords.length ? h('span.cld-kept.cld-kept-kw', t('claude.demo.keptKeywords', { list: s.keptKeywords.join(', ') })) : null,
            state ? h('span', s.keywords) : h('input.cld-edit', { value: s.keywords, 'aria-label': t('describe.keywords'), placeholder: t('describe.keywordsHint'), oninput: (e) => { s.keywords = e.target.value; s.edited = true; } })));
      } else if (this.tab === 'albums') {
        body = h('div.cld-line', h('strong', s.name), h('span.small.muted', tn('common.items', s.items.length)));
      } else if (this.tab === 'best') {
        const sheet = this.sheets?.get(sessionOf(s.it));
        const score = this.prepared.get(s.it.id)?.sharp;
        body = h('div.cld-line', h('strong', s.it.name), h('span.small.muted', s.why),
          score != null ? h('span.small', t('claude.demo.best.sharp', { n: formatNumber(score) })) : null,
          sheet ? h('button.link-button.cld-sheet-link', { type: 'button', 'data-act': 'sheet',
            onclick: () => showClaudeLightbox(this.services, [{ id: -1, name: tn('claude.demo.best.sheet', s.session.length), src: sheet.url }], 0) },
          h('span', { html: icon('image', 13) }), tn('claude.demo.best.sheet', s.session.length)) : null);
      } else {
        body = h('div.cld-line', h('strong', s.name), h('span.small.muted', s.existing ? t(`claude.demo.existing.${this.tab}`) : t(`claude.demo.new.${this.tab}`)));
      }
      const doneText = state === 'ok' ? (s.edited ? t('claude.demo.confirmedEdited') : t('claude.demo.confirmed'))
        : this.tab === 'best' ? t('claude.demo.best.never') : t('claude.demo.rejected');
      return h(`article.cld-card${state === 'ok' ? '.is-ok' : state === 'no' ? '.is-no' : ''}`, { 'data-key': s.key },
        h('div.cld-pics', pics.map(pic)),
        h('div.cld-card-body',
          s.it && this.tab !== 'best' ? h('span.small.muted.cld-name', s.it.name) : null,
          body,
          s.it ? sent(s.it) : null,
          state
            ? h('div.cld-done', h('span', { html: icon(state === 'ok' ? 'check' : 'close', 13) }), h('span', doneText),
              h('button.link-button', { type: 'button', onclick: () => decide(s, '') }, t('claude.demo.undo')))
            : h('div.cld-acts',
              h('button.btn.btn-primary.btn-sm', { type: 'button', 'data-act': 'ok', onclick: () => decide(s, 'ok') }, t('claude.demo.confirm')),
              h('button.btn.btn-secondary.btn-sm', { type: 'button', 'data-act': 'no', onclick: () => decide(s, 'no') }, t('claude.demo.reject')))));
    };

    // what would have been sent in all, and how many were accepted without editing
    const copies = [...this.prepared.values()].filter((x) => x.url);
    const bytes = copies.reduce((a, x) => a + x.size, 0) + [...(this.sheets?.values() || [])].reduce((a, x) => a + (x.size || 0), 0);
    const all = [...this.decided.keys()].map((k) => TASKS.flatMap((x) => this.#list(x)).find((s) => s.key === k)).filter(Boolean);
    const okPlain = all.filter((s) => this.decided.get(s.key) === 'ok' && !s.edited).length;
    const pct = all.length ? Math.round((okPlain / all.length) * 100) : 0;
    const metric = h('div.cld-metric', { 'data-metric': all.length ? String(pct) : '' },
      all.length
        ? [h('strong', t('claude.demo.metric', { ok: formatNumber(okPlain), total: formatNumber(all.length), pct: `${pct}%` })),
          pct < 70 ? h('span.small.muted', t('claude.demo.metricLow')) : null]
        : h('span.small.muted', t('claude.demo.metricNone')));
    return h('section.cld-review',
      h('div.cld-review-head',
        h('h2.cld-step-title', t('claude.demo.review.title')),
        h('span.small.muted', tn('claude.demo.review.left', open.length)),
        h('span.toolbar-spacer'),
        open.length ? h('button.btn.btn-secondary.btn-sm', { type: 'button', 'data-act': 'all', onclick: () => { for (const s of open) this.decided.set(s.key, 'ok'); this.view.invalidate(); } }, t('claude.demo.confirmAll')) : null),
      h('p.cld-summary', { 'data-summary': '1' }, h('span', { html: icon('info', 14) }),
        h('span', t('claude.demo.summary', { copies: tn('claude.demo.summaryCopies', copies.length), size: formatBytes(bytes), sheets: tn('claude.demo.summarySheets', this.sheets?.size || 0) }))),
      metric,
      h('div.segmented.cld-tabs', { role: 'tablist' }, tabs.map((x) => h('button.seg', {
        type: 'button', role: 'tab', 'aria-selected': String(this.tab === x), class: `seg${this.tab === x ? ' active' : ''}`, 'data-tab': x,
        onclick: () => { this.tab = x; this.view.invalidate(); },
      }, `${t(`claude.demo.task.${x}`)} · ${formatNumber(this.#list(x).length)}`))),
      list.length ? h('div.cld-cards', list.map(card)) : h('p.muted.small', t(`claude.demo.review.none.${this.tab}`)),
      this.styleExamples.length ? h('p.small.muted.cld-style-note', tn('claude.demo.styleNote', this.styleExamples.length)) : null,
      h('p.choice-note.cld-note', h('span', { html: icon('info', 14) }), h('span', t('claude.demo.review.note'))));
  }

  // ------------------------------------------------------------------ searching by talking
  #searchSection() {
    const input = h('input.cld-search-input', { type: 'search', value: this.search?.query || '', placeholder: t('claude.demo.search.placeholder'), 'aria-label': t('claude.demo.search.title') });
    const go = () => { this.runSearch(input.value); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); } });
    const r = this.search;
    const results = r ? r.found.slice(0, 24) : [];
    return h('section.cld-step.cld-search',
      h('h2.cld-step-title', h('span.cld-step-n', { html: icon('search', 13) }), t('claude.demo.search.title')),
      h('p.small.muted', t('claude.demo.search.hint')),
      h('div.cld-search-row', input, h('button.btn.btn-secondary', { type: 'button', 'data-act': 'search', onclick: go }, t('claude.demo.search.button'))),
      r ? h('div.cld-understood',
        h('span.small.muted', t('claude.demo.search.understood')),
        r.words.map((w) => h('span.cld-chip', w)),
        r.years.map((y) => h('span.cld-chip.is-year', t('claude.demo.search.year', { year: String(y) }))),
        h('strong.small', r.found.length ? tn('claude.demo.search.found', r.found.length) : t('claude.demo.search.none'))) : null,
      results.length ? h('div.cld-search-grid', results.map((it, i) => h('button.cld-pic.cld-search-pic', {
        type: 'button', title: it.name, 'aria-label': `${t('claude.view.open')}: ${it.name}`,
        onclick: () => showClaudeLightbox(this.services, results, i, (x) => [formatDate(dateOf(x)), x.folder].filter(Boolean).join(' · ')),
      }, this.#thumb(it)))) : null);
  }

  /** The request turned into a search of the catalog (the words in the names, folder, metadata or labels; the years). */
  runSearch(query) {
    const q = String(query || '').trim();
    if (!q) { this.search = null; this.view.invalidate(); return; }
    const { library, labels } = this.services;
    const { years, words: ws } = understand(q);
    const found = library.items.filter((it) => it.kind !== KIND.video
      && (!years.length || years.includes(new Date(dateOf(it)).getFullYear()))
      && (!ws.length || ws.every((w) => matches(it, w, labels.names(it)))));
    this.search = { query: q, years, words: ws, found };
    this.view.invalidate();
  }
}
