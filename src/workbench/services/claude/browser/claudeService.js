/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The Claude plugin in the window: it answers what Claude asks through the local integration (the catalog's
// facts, sessions, reduced copies, contact sheets) and keeps what it proposes for review. Nothing Claude
// proposes is written until the person confirms it on the Claude page; confirmed, it goes through the same
// paths as by hand (descriptions with their undo, labels, albums, the mark Great).
// Made for large collections: Claude goes session by session (the same day and folder), and the sessions it
// has seen are remembered, so a new conversation continues where the last one stopped.
// What Claude learns stays here: each photo it analyses gets, in its metadata, that Claude analysed it, when and
// with which LionPhotos (it goes into the file with the rest of the metadata), and an entry in the local index
// (userData/claude/index.json) with what Claude saw. A photo is not analysed again unless the person asks;
// questions later are answered from the index, as text, and the photos found are shown here, on the screen —
// their thumbnails are never sent to Claude.
import { Emitter } from '../../../../base/common/event.js';
import { t, tn, getLocale } from '../../../../base/common/nls.js';
import { KIND, MARK, dateOf, dayOf, editsOf, fold, matches } from '../../library/browser/libraryService.js';
import { base64Of, contactSheet, reducedCopy, sharpness } from '../../../contrib/claude/claudeLocal.js';

/** What goes with each photo besides its reduced copy: on by default, or off (GPS, people's names). */
export const CONTEXT = [['dateCamera', true], ['folder', true], ['vocab', true], ['style', true], ['gps', false], ['people', false]];
const CONTEXT_KEY = 'lionphotos.claude.context';
/**
 * Asked from LionPhotos itself (Claude Code runs it), the analysis is always complete — every photo of the
 * choice looked at on its own, what Claude saw recorded — and the person picks what Claude fills in.
 */
export const FILLS = ['headline', 'caption', 'alt', 'keywords', 'place', 'labels', 'best', 'albums'];
/** How many photos one request goes through (the next request continues: analysed photos are not sent again). */
export const ASK_SIZES = [25, 50, 100, 200];

/** The kinds of suggestion, in the order of the review's tabs. */
export const KINDS = ['describe', 'keywords', 'album', 'place', 'label', 'best'];

export const sessionOf = (it) => `${dayOf(it)}|${it.folder || ''}`;
const isoDay = (it) => { const d = dateOf(it); return d ? new Date(d).toISOString().slice(0, 10) : null; };
const text = (s) => ({ content: [{ type: 'text', text: s }] });
const json = (v) => text(JSON.stringify(v));
const failed = (s) => ({ content: [{ type: 'text', text: s }], isError: true });
const clean = (s, max) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const cleanList = (a, max = 20) => (Array.isArray(a) ? [...new Set(a.map((k) => clean(k, 60).toLowerCase()).filter(Boolean))].slice(0, max) : []);

/**
 * A request read as Claude's search would be: the years asked, and the words that matter (each must be in
 * the photo's names, folder, metadata or labels).
 */
export function understand(query) {
  const STOP = new Set(['de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas', 'com', 'e', 'a', 'o', 'as', 'os', 'um', 'uma', 'para', 'por',
    'the', 'of', 'in', 'on', 'with', 'and', 'from', 'at', 'to', 'foto', 'fotos', 'photo', 'photos']);
  const years = [...String(query).matchAll(/\b(19|20)\d\d\b/g)].map((m) => Number(m[0]));
  const ws = fold(query).replace(/\b(19|20)\d\d\b/g, ' ').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 2 && !STOP.has(w));
  return { years, words: [...new Set(ws)] };
}

export class ClaudeService {
  #onDidChange = new Emitter();
  /** The state, the review or the activity changed. */
  onDidChange = this.#onDidChange.event;

  state = { allowed: false, listening: false, clients: [], desktop: {}, config: null, code: '' };
  /** What Claude proposed and waits for the person: { key, kind, … }. */
  review = [];
  /** What happened lately: { at, text }. */
  activity = [];
  /** The sessions Claude has seen (to continue where it stopped) and the best photos rejected. */
  seen = new Set();
  neverBest = new Set();
  context = new Map(CONTEXT);
  /** The local index of what Claude analysed: id → { id, name, folder, at, how: 'photo' | 'sheet', version, client, notes, keywords }. */
  index = new Map();
  /** Photos Claude asked to show the person (a search, a question): shown on the Claude page, never sent to Claude. */
  shown = null;
  version = '';
  /** Claude Code on this computer: { found, path, version } once looked for. */
  code = null;
  /** A request asked from here: { running, steps, texts, result, error, startedAt, photos }. */
  job = null;
  prepared = null;
  /** For a request asked from here: the photos chosen, and the fields the person wants filled in (else null). */
  chosen = null;
  fills = null;
  #saveTimer = 0;
  #seq = 0;

  constructor(services) {
    this.services = services;
    this.host = services.host;
    try {
      const c = JSON.parse(localStorage.getItem(CONTEXT_KEY) || 'null');
      if (c && typeof c === 'object') for (const [k] of CONTEXT) if (typeof c[k] === 'boolean') this.context.set(k, c[k]);
    } catch { /* storage unavailable */ }
    if (!this.host?.claude) return;
    this.host.claude.onCall((call) => this.#call(call));
    this.host.claude.onStatus((s) => { this.state = { ...this.state, ...s }; this.#changed(); });
    this.host.claude.onRunEvent?.((ev) => this.#runEvent(ev));
    this.ready = Promise.all([
      this.refresh(),
      this.host.claude.load('review').then((r) => { if (Array.isArray(r)) this.review = r.filter((x) => x && KINDS.includes(x.kind)); }),
      this.host.claude.load('seen').then((s) => { if (s) { this.seen = new Set(s.sessions || []); this.neverBest = new Set(s.neverBest || []); } }),
      this.host.claude.load('index').then((x) => { if (x && Array.isArray(x.photos)) this.index = new Map(x.photos.filter((e) => e && Number.isInteger(e.id)).map((e) => [e.id, e])); }),
      Promise.resolve(this.host.appInfo?.()).then((i) => { this.version = i?.version || ''; }, () => {}),
    ]).then(() => this.#changed(), () => {});
  }

  #changed() { this.#onDidChange.fire(); }

  async refresh() {
    try { this.state = await this.host.claude.state(); } catch { /* no main side */ }
    this.#changed();
    return this.state;
  }

  async setAllowed(on) {
    this.state = await this.host.claude.setAllowed(on);
    this.#log(on ? t('claude.log.allowed') : t('claude.log.stopped'));
    this.#changed();
  }

  setContext(key, on) {
    this.context.set(key, on);
    try { localStorage.setItem(CONTEXT_KEY, JSON.stringify(Object.fromEntries(this.context))); } catch { /* storage unavailable */ }
    this.#changed();
  }

  #log(s) {
    this.activity.unshift({ at: Date.now(), text: s });
    this.activity.length = Math.min(this.activity.length, 40);
  }

  #save() {
    clearTimeout(this.#saveTimer);
    this.#saveTimer = setTimeout(() => {
      this.host.claude.save('review', this.review).catch(() => {});
      this.host.claude.save('seen', { sessions: [...this.seen], neverBest: [...this.neverBest] }).catch(() => {});
      this.host.claude.save('index', { version: 1, photos: [...this.index.values()] }).catch(() => {});
    }, 400);
  }

  // ------------------------------------------------------------------ the catalog, as Claude sees it
  get #photos() { return this.services.library.items.filter((it) => it.kind !== KIND.video && it.mark !== MARK.reject); }

  #placeOf(it) {
    const { labels } = this.services;
    for (const id of labels.of(it).ids) { const l = labels.get(id); if (l?.type === 'place') return l; }
    return null;
  }

  /** What the catalog knows of a photo, as the person allows it to be seen. */
  #info(it) {
    const { labels } = this.services;
    const on = (k) => this.context.get(k);
    const of = labels.of(it);
    const ls = [...of.ids].map((id) => labels.get(id)).filter(Boolean);
    const ed = editsOf(it);
    const place = this.#placeOf(it);
    const out = { id: it.id, name: it.name, session: sessionOf(it) };
    if (on('dateCamera')) { out.date = isoDay(it); if (it.camera) out.camera = it.camera; }
    if (on('folder')) { out.folder = it.folder || ''; if (of.project) out.project = labels.get(of.project)?.name || undefined; }
    out.albums = ls.filter((l) => l.type === 'album').map((l) => ({ id: l.id, name: l.name }));
    out.labels = ls.filter((l) => l.type === 'tag').map((l) => l.name);
    out.place = place ? { id: place.id, name: place.name } : null;
    if (on('people')) out.people = ls.filter((l) => l.type === 'person' || l.type === 'pet').map((l) => l.name);
    out.mark = it.mark === MARK.great ? 'great' : it.mark === MARK.ok ? 'ok' : '';
    out.has = { headline: ed.headline || '', caption: it.cap || '', alt: it.alt || '', keywords: ed.keywords || [] };
    const x = this.index.get(it.id);
    if (x) out.analyzed_by_claude = { at: x.at, how: x.how, notes: x.notes || undefined };
    return out;
  }

  /** The photos of a choice (oldest first). */
  #scope({ scope = 'all', album_or_project_id: lid, query = '', only_great: great, date_from: from, date_to: to, album_ids: albumIds, label_id: labelId } = {}) {
    const { library, labels } = this.services;
    let list;
    const id = Number(lid);
    if (scope === 'chosen') list = this.chosen ? this.chosen.map((i) => library.byId.get(i)).filter(Boolean) : [];
    else if (scope === 'dates') list = this.#photos.filter((it) => { const d = dayOf(it); return (!from || d >= String(from)) && (!to || d <= String(to)); });
    else if (scope === 'albums') { const set = new Set((Array.isArray(albumIds) ? albumIds : []).map(Number)); list = this.#photos.filter((it) => { for (const x of labels.of(it).ids) if (set.has(x)) return true; return false; }); }
    else if (scope === 'label') list = this.#photos.filter((it) => labels.of(it).ids.has(Number(labelId)));
    else if (scope === 'selected') list = library.selectedItems().filter((it) => it.kind !== KIND.video);
    else if (scope === 'great') list = this.#photos.filter((it) => it.mark === MARK.great);
    else if (scope === 'album') list = this.#photos.filter((it) => labels.of(it).ids.has(id));
    else if (scope === 'project') list = this.#photos.filter((it) => { const of = labels.of(it); return of.project === id || of.ids.has(id); });
    else if (scope === 'without_description') list = this.#photos.filter((it) => !it.cap && !it.alt);
    else if (scope === 'search') {
      const { years, words } = understand(query);
      list = this.#photos.filter((it) => (!years.length || years.includes(new Date(dateOf(it)).getFullYear())) && (!words.length || words.every((w) => matches(it, w, labels.names(it)))));
    } else list = this.#photos;
    if (great) list = list.filter((it) => it.mark === MARK.great);
    return list.sort((a, b) => dateOf(a) - dateOf(b) || a.name.localeCompare(b.name));
  }

  /**
   * The photos of a choice made on the Claude page: { type: 'all' | 'dates' | 'albums' | 'tag' | 'selected',
   * from, to, albums, tag, great }.
   */
  photosOf(sc) {
    const a = sc.type === 'dates' ? { scope: 'dates', date_from: sc.from || this.dateRange().from, date_to: sc.to || this.dateRange().to }
      : sc.type === 'albums' ? { scope: 'albums', album_ids: sc.albums }
        : sc.type === 'tag' ? { scope: 'label', label_id: sc.tag }
          : sc.type === 'selected' ? { scope: 'selected' } : { scope: 'all' };
    if ((sc.type === 'albums' && !sc.albums?.length) || (sc.type === 'tag' && !sc.tag)) return [];
    return this.#scope({ ...a, only_great: !!sc.great });
  }

  /** The first and last day of the collection ('YYYY-MM-DD'). */
  dateRange() {
    let lo = null; let hi = null;
    for (const it of this.#photos) { const d = dateOf(it); if (!d) continue; if (lo === null || d < lo) lo = d; if (hi === null || d > hi) hi = d; }
    const day = (ms) => (ms ? dayOf({ taken: ms }) : '');
    return { from: day(lo), to: day(hi) };
  }

  /** Sessions: the same day and folder. */
  sessions(list = this.#photos) {
    const by = new Map();
    for (const it of list) { const k = sessionOf(it); if (!by.has(k)) by.set(k, []); by.get(k).push(it); }
    return by;
  }

  /** How far Claude has gone through the collection: { sessions, seen }. */
  progress() {
    const keys = [...this.sessions().keys()];
    return { sessions: keys.length, seen: keys.filter((k) => this.seen.has(k)).length };
  }

  #see(items) {
    let n = 0;
    for (const it of items) { const k = sessionOf(it); if (!this.seen.has(k)) { this.seen.add(k); n++; } }
    if (n) this.#save();
  }

  /**
   * Records that Claude analysed these photos: in their metadata (it goes into the file with the rest) and in
   * the local index. `how`: 'photo' (looked at on its own) or 'sheet' (on a contact sheet; a photo looked at
   * on its own keeps that).
   */
  async #record(items, how, client) {
    const at = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const when = `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}`;
    const groups = [];
    for (const it of items) {
      const old = this.index.get(it.id);
      if (how === 'sheet' && old?.how === 'photo') continue;
      this.index.set(it.id, { ...(old || {}), id: it.id, name: it.name, folder: it.folder || '', at: at.toISOString(), how, version: this.version, client: client || '' });
      const text = `${how === 'sheet' ? 'Claude (contact sheet)' : 'Claude'} · ${when} · LionPhotos ${this.version}${client ? ` · ${client}` : ''}`;
      groups.push({ ids: [it.id], patch: { edits: { analysis: text } } });
    }
    for (const g of groups) await this.services.library.describe(g.ids, g.patch, { history: false });
    this.#save();
  }

  /** What the index knows of a photo already analysed, for Claude instead of looking again. */
  #known(it) {
    const x = this.index.get(it.id);
    return { id: it.id, name: it.name, analyzed_by_claude: x ? { at: x.at, how: x.how } : null, notes: x?.notes || '', keywords: x?.keywords || [] };
  }

  #items(ids, max) {
    const { library } = this.services;
    return [...new Set((Array.isArray(ids) ? ids : []).map(Number))].map((id) => library.byId.get(id)).filter((it) => it && it.kind !== KIND.video).slice(0, max);
  }

  // ------------------------------------------------------------------ the tools
  async #call({ req, name, arguments: args, client }) {
    let res;
    try {
      const fn = this.#tools[name];
      res = fn ? await fn.call(this, args || {}, client) : failed(`Unknown tool ${name}`);
    } catch (err) {
      console.warn('[claude]', name, err);
      res = failed(String(err?.message || err));
    }
    try { await this.host.claude.result(req, res); } catch { /* the call ended */ }
    this.#changed();
  }

  #tools = {
    lionphotos_overview() {
      const { library, labels } = this.services;
      const photos = this.#photos;
      const counts = new Map();
      for (const it of photos) { const of = labels.of(it); for (const id of of.ids) counts.set(id, (counts.get(id) || 0) + 1); if (of.project && !of.ids.has(of.project)) counts.set(of.project, (counts.get(of.project) || 0) + 1); }
      const kw = new Map();
      if (this.context.get('vocab')) for (const it of library.items) for (const k of editsOf(it).keywords || []) kw.set(k, (kw.get(k) || 0) + 1);
      const p = this.progress();
      const notes = [...this.index.values()].filter((x) => x.notes).length;
      this.#log(t('claude.log.overview'));
      return json({
        language: getLocale(),
        collection: { photos: photos.length, great: photos.filter((it) => it.mark === MARK.great).length, without_description: photos.filter((it) => !it.cap && !it.alt).length, sessions: p.sessions, sessions_seen_by_you: p.seen, analysed_by_claude: this.index.size, with_notes_in_the_local_index: notes },
        selected_now: library.selectedItems().length,
        albums: labels.ofType('album').map((l) => ({ id: l.id, name: l.name, photos: counts.get(l.id) || 0, project_id: l.parentId || undefined, description: l.notes || undefined })),
        projects: labels.ofType('project').map((l) => ({ id: l.id, name: l.name, photos: counts.get(l.id) || 0 })),
        places: this.context.get('vocab') ? labels.ofType('place').map((l) => ({ id: l.id, name: l.name })) : 'not shared',
        labels: this.context.get('vocab') ? labels.ofType('tag').map((l) => ({ id: l.id, name: l.name })) : 'not shared',
        keywords_in_use: this.context.get('vocab') ? [...kw].sort((a, b) => b[1] - a[1]).slice(0, 200).map(([k]) => k) : 'not shared',
        examples_of_their_texts: this.context.get('style') ? library.items.filter((it) => it.cap).slice(-5).map((it) => it.cap) : 'not shared',
        what_you_can_see: Object.fromEntries(this.context),
        waiting_for_review: Object.fromEntries(KINDS.map((k) => [k, this.review.filter((x) => x.kind === k).length])),
      });
    },

    lionphotos_list_photos(a) {
      const list = this.#scope(a);
      const offset = Math.max(0, Number(a.offset) || 0);
      const limit = Math.min(100, Math.max(1, Number(a.limit) || 40));
      this.#log(tn('claude.log.list', list.length));
      return json({ total: list.length, offset, photos: list.slice(offset, offset + limit).map((it) => this.#info(it)) });
    },

    lionphotos_list_sessions(a) {
      const list = this.#scope(a);
      let sessions = [...this.sessions(list)].map(([key, items]) => ({ key, items }));
      if (a.only_unseen) sessions = sessions.filter((s) => !this.seen.has(s.key));
      const offset = Math.max(0, Number(a.offset) || 0);
      const limit = Math.min(100, Math.max(1, Number(a.limit) || 30));
      const page = sessions.slice(offset, offset + limit).map(({ key, items }) => {
        const albums = new Map();
        let placed = 0;
        for (const it of items) { const inf = this.#info(it); for (const al of inf.albums) albums.set(al.name, (albums.get(al.name) || 0) + 1); if (inf.place) placed++; }
        // the photos for a contact sheet: the great ones first, then spread over the session
        const great = items.filter((it) => it.mark === MARK.great);
        const rest = items.filter((it) => it.mark !== MARK.great);
        const pick = great.slice(0, 16);
        const room = Math.min(16 - pick.length, rest.length);
        for (let i = 0; i < room; i++) pick.push(rest[Math.floor((i * rest.length) / room)]);
        const f = this.#info(items[0]);
        return {
          session: key, date: f.date, folder: f.folder, photos: items.length, great: great.length,
          described: items.filter((it) => it.cap || it.alt).length, with_place: placed,
          albums: [...albums].map(([n, c]) => ({ name: n, photos: c })), seen_by_you: this.seen.has(key),
          sample_ids: pick.slice(0, 16).map((it) => it.id),
        };
      });
      this.#log(tn('claude.log.sessions', sessions.length));
      return json({ total_sessions: sessions.length, offset, sessions: page });
    },

    async lionphotos_get_photos(a, client) {
      const asked = this.#items(a.ids, 6);
      if (!asked.length) return failed('No photo with these ids.');
      // a photo already analysed is not looked at again, unless the person asked (reanalyze)
      const done = a.reanalyze ? [] : asked.filter((it) => this.index.get(it.id)?.how === 'photo');
      const items = asked.filter((it) => !done.includes(it));
      const content = [];
      if (done.length) content.push({ type: 'text', text: `Already analysed (not sent again; pass reanalyze: true only if the person explicitly asked): ${JSON.stringify(done.map((it) => this.#known(it)))}` });
      if (!items.length) return { content };
      for (const it of items) {
        const info = this.#info(it);
        if (this.context.get('gps')) {
          const d = await this.host.library.details(it.id).catch(() => null);
          if (d?.meta?.gps) info.gps = { lat: Number(d.meta.gps.lat.toFixed(5)), lon: Number(d.meta.gps.lon.toFixed(5)) };
        }
        const copy = await reducedCopy(this.services, it);
        content.push({ type: 'text', text: JSON.stringify(info) });
        if (copy) {
          content.push({ type: 'image', data: await base64Of(copy.blob), mimeType: 'image/jpeg' });
          URL.revokeObjectURL(copy.url);
        } else content.push({ type: 'text', text: `(photo ${it.id}: its picture could not be read)` });
      }
      this.#see(items);
      this.#track('photo', items);
      await this.#record(items, 'photo', client);
      content.push({ type: 'text', text: 'These pictures are only for analysing them now: do not save or upload them anywhere. Record what you saw with lionphotos_record_analysis.' });
      this.#log(tn('claude.log.photos', items.length));
      return { content };
    },

    async lionphotos_contact_sheet(a, client) {
      const asked = this.#items(a.ids, 16).filter((it) => this.services.thumbs.thumbUrl(it));
      // photos already analysed are not sent again, unless the person asked (reanalyze)
      const done = a.reanalyze ? [] : asked.filter((it) => this.index.has(it.id));
      const items = asked.filter((it) => !done.includes(it));
      if (items.length < 2) {
        if (done.length) return text(`Already analysed (not sent again; pass reanalyze: true only if the person explicitly asked): ${JSON.stringify(done.map((it) => this.#known(it)))}`);
        return failed('A contact sheet needs at least 2 photos with a thumbnail.');
      }
      const [sheet, sharp] = await Promise.all([contactSheet(this.services, items), Promise.all(items.map((it) => sharpness(this.services, it)))]);
      if (!sheet) return failed('The contact sheet could not be made.');
      const data = await base64Of(sheet.blob);
      URL.revokeObjectURL(sheet.url);
      this.#see(items);
      this.#track('sheet', items);
      await this.#record(items, 'sheet', client);
      this.#log(t('claude.log.sheet', { n: items.length }));
      return {
        content: [
          { type: 'text', text: JSON.stringify({ numbers: items.map((it, i) => ({ number: i + 1, id: it.id, name: it.name, sharpness: sharp[i], mark: it.mark === MARK.great ? 'great' : '' })), already_analysed: done.length ? done.map((it) => this.#known(it)) : undefined }) },
          { type: 'image', data, mimeType: 'image/jpeg' },
          { type: 'text', text: 'This picture is only for analysing it now: do not save or upload it anywhere. Record what you saw with lionphotos_record_analysis.' },
        ],
      };
    },

    lionphotos_record_analysis(a) {
      const { library } = this.services;
      let n = 0;
      for (const x of Array.isArray(a.items) ? a.items : []) {
        const it = library.byId.get(Number(x?.id));
        if (!it) continue;
        const old = this.index.get(it.id) || { id: it.id, name: it.name, folder: it.folder || '', at: new Date().toISOString(), how: 'photo', version: this.version, client: '' };
        this.index.set(it.id, { ...old, notes: clean(x.seen, 1500) || old.notes || '', keywords: cleanList(x.keywords, 30).length ? cleanList(x.keywords, 30) : old.keywords || [] });
        n++;
      }
      this.#save();
      this.#track('record', (Array.isArray(a.items) ? a.items : []).map((x) => library.byId.get(Number(x?.id))).filter(Boolean));
      this.#log(tn('claude.log.recorded', n));
      return text(`${n} photo(s) recorded in the local index of LionPhotos, on the person's computer.`);
    },

    lionphotos_search_index(a) {
      const { library, labels } = this.services;
      const { years, words } = understand(a.query || '');
      const limit = Math.min(200, Math.max(1, Number(a.limit) || 50));
      const hay = (it) => { const x = this.index.get(it.id); return x ? `${x.notes || ''} ${(x.keywords || []).join(' ')}` : ''; };
      const found = this.#photos.filter((it) => (!years.length || years.includes(new Date(dateOf(it)).getFullYear()))
        && (!words.length || words.every((w) => matches(it, w, `${labels.names(it)} ${hay(it)}`))))
        .sort((p, q) => (this.index.has(q.id) - this.index.has(p.id)) || dateOf(p) - dateOf(q));
      const page = found.slice(0, limit);
      // shown to the person here, on the screen; Claude gets text only
      if (a.show !== false && page.length) this.show(page.map((it) => it.id), a.query || '');
      this.#log(tn('claude.log.search', found.length, { query: clean(a.query, 80) }));
      return json({
        total: found.length, shown_to_the_person_in_lionphotos: a.show !== false && page.length > 0,
        photos: page.map((it) => { const inf = this.#info(it); return { id: it.id, name: it.name, date: inf.date, folder: inf.folder, headline: inf.has.headline || undefined, caption: inf.has.caption || undefined, notes: this.index.get(it.id)?.notes || undefined }; }),
      });
    },

    lionphotos_show_photos(a) {
      const items = this.#items(a.ids, 200);
      if (!items.length) return failed('No photo with these ids.');
      this.show(items.map((it) => it.id), clean(a.title, 120));
      return text(`${items.length} photo(s) shown to the person in LionPhotos (the Claude tab). Their thumbnails stay on the computer; nothing was sent.`);
    },

    lionphotos_propose_descriptions(a, client) {
      const { library } = this.services;
      let added = 0; let skipped = 0;
      for (const x of Array.isArray(a.items) ? a.items : []) {
        const it = library.byId.get(Number(x?.id));
        if (!it || it.kind === KIND.video) { skipped++; continue; }
        const ed = editsOf(it);
        // what it has already, as keywords or as labels
        const have = new Set([...(ed.keywords || []), ...this.#tagNames(it)].map(fold));
        // asked from here: only the fields the person checked
        const may = (f) => !this.fills || this.fills.has(f);
        const s = {
          headline: ed.headline || !may('headline') ? '' : clean(x.headline, 300),
          caption: it.cap || !may('caption') ? '' : clean(x.caption, 2000),
          alt: it.alt || !may('alt') ? '' : clean(x.alt, 2000),
          keywords: may('keywords') ? cleanList(x.keywords).filter((k) => !have.has(fold(k))) : [],
        };
        if (!s.headline && !s.caption && !s.alt && !s.keywords.length) { skipped++; continue; }
        this.#put({ key: `describe:${it.id}`, kind: 'describe', id: it.id, ...s }, client);
        const ix = this.index.get(it.id);
        if (ix && !ix.notes && (s.alt || s.caption)) { ix.notes = s.alt || s.caption; if (!ix.keywords?.length) ix.keywords = s.keywords; }
        added++;
      }
      return this.#proposed(added, skipped, 'describe');
    },

    lionphotos_propose_keywords(a, client) {
      if (this.fills && !this.fills.has('keywords')) return text('Not asked for in this request: nothing was added.');
      let added = 0; let skipped = 0;
      for (const x of Array.isArray(a.items) ? a.items : []) {
        const ids = this.#items(x?.photo_ids, 500).map((it) => it.id);
        const keywords = cleanList(x?.keywords);
        if (!ids.length || !keywords.length) { skipped++; continue; }
        this.#put({ key: `keywords:${++this.#seq}:${Date.now()}`, kind: 'keywords', ids, keywords }, client);
        added++;
      }
      return this.#proposed(added, skipped, 'keywords');
    },

    lionphotos_propose_albums(a, client) {
      if (this.fills && !this.fills.has('albums')) return text('Not asked for in this request: nothing was added.');
      const { labels } = this.services;
      let added = 0; let skipped = 0;
      for (const x of Array.isArray(a.albums) ? a.albums : []) {
        const existing = labels.get(Number(x?.existing_album_id));
        const albumId = existing?.type === 'album' ? existing.id : null;
        const project = labels.get(Number(x?.project_id));
        const ids = this.#items(x?.photo_ids, 500).filter((it) => !albumId || !labels.of(it).ids.has(albumId)).map((it) => it.id);
        const name = albumId ? existing.name : clean(x?.name, 120);
        if (!ids.length || !name) { skipped++; continue; }
        this.#put({ key: `album:${++this.#seq}:${Date.now()}`, kind: 'album', name, ids, albumId, projectId: project?.type === 'project' ? project.id : null, description: clean(x?.description, 600), reason: clean(x?.reason, 300) }, client);
        added++;
      }
      return this.#proposed(added, skipped, 'album');
    },

    lionphotos_propose_places(a, client) {
      if (this.fills && !this.fills.has('place')) return text('Not asked for in this request: nothing was added.');
      const { labels } = this.services;
      let added = 0; let skipped = 0;
      for (const x of Array.isArray(a.items) ? a.items : []) {
        // only photos without a place
        const ids = this.#items(x?.photo_ids, 500).filter((it) => !this.#placeOf(it)).map((it) => it.id);
        const existing = labels.get(Number(x?.existing_place_id));
        const placeId = existing?.type === 'place' ? existing.id : null;
        const name = placeId ? existing.name : clean(x?.place, 120);
        if (!ids.length || !name) { skipped++; continue; }
        const confidence = ['high', 'medium', 'low'].includes(x?.confidence) ? x.confidence : 'low';
        this.#put({ key: `place:${++this.#seq}:${Date.now()}`, kind: 'place', name, ids, placeId, confidence, reason: clean(x?.reason, 300) }, client);
        added++;
      }
      return this.#proposed(added, skipped, 'place');
    },

    lionphotos_propose_labels(a, client) {
      if (this.fills && !this.fills.has('labels')) return text('Not asked for in this request: nothing was added.');
      const { labels } = this.services;
      let added = 0; let skipped = 0;
      for (const x of Array.isArray(a.items) ? a.items : []) {
        const existing = labels.get(Number(x?.existing_label_id));
        const labelId = existing?.type === 'tag' ? existing.id : null;
        const name = labelId ? existing.name : clean(x?.label, 80);
        const ids = this.#items(x?.photo_ids, 500).filter((it) => !labelId || !labels.of(it).ids.has(labelId)).map((it) => it.id);
        if (!ids.length || !name) { skipped++; continue; }
        this.#put({ key: `label:${++this.#seq}:${Date.now()}`, kind: 'label', name, ids, labelId }, client);
        added++;
      }
      return this.#proposed(added, skipped, 'label');
    },

    lionphotos_propose_best(a, client) {
      if (this.fills && !this.fills.has('best')) return text('Not asked for in this request: nothing was added.');
      const { library } = this.services;
      let added = 0; let skipped = 0;
      for (const x of Array.isArray(a.items) ? a.items : []) {
        const it = library.byId.get(Number(x?.id));
        // already great, or rejected before: not again
        if (!it || it.mark === MARK.great || this.neverBest.has(it.id)) { skipped++; continue; }
        this.#put({ key: `best:${it.id}`, kind: 'best', id: it.id, reason: clean(x?.reason, 400), compared: this.#items(x?.compared_with, 16).map((c) => c.id) }, client);
        added++;
      }
      return this.#proposed(added, skipped, 'best');
    },
  };

  #put(item, client) {
    const i = this.review.findIndex((x) => x.key === item.key);
    const full = { ...item, at: Date.now(), client: client || '' };
    if (i >= 0) this.review[i] = full; else this.review.push(full);
    this.#save();
  }

  #proposed(added, skipped, kind) {
    this.#log(tn(`claude.log.proposed.${kind}`, added));
    this.#changed();
    return text(`${added} suggestion(s) added to the review in LionPhotos (the Claude tab)${skipped ? `; ${skipped} left out (already there, not allowed, or no such photo)` : ''}. Nothing is written until the person confirms.`);
  }

  /** Shows photos on the Claude page (a search, a question of Claude's): on the screen only. */
  show(ids, title = '') {
    this.shown = { ids: [...new Set(ids)], title, at: Date.now() };
    this.#log(tn('claude.log.shown', this.shown.ids.length));
    this.#changed();
    this.onDidShow?.();
  }

  clearShown() { this.shown = null; this.#changed(); }

  // ------------------------------------------------------------------ asking Claude from here
  async findCode() {
    try { this.code = await this.host.claude.findCode(); } catch { this.code = { found: false }; }
    this.#changed();
    return this.code;
  }

  /**
   * The request Claude Code gets: always the complete analysis of the chosen photos (each one looked at on
   * its own, what was seen recorded), filling in only what the person checked.
   */
  promptFor(fills, size, { app = false } = {}) {
    const f = new Set(fills);
    const fields = ['headline', 'caption', 'alt', 'keywords'].filter((k) => f.has(k));
    const want = [
      fields.length ? `for each photo, with lionphotos_propose_descriptions, only these fields: ${fields.join(', ')} (only where empty)` : null,
      f.has('keywords') ? 'keywords shared by a whole session with lionphotos_propose_keywords' : null,
      f.has('place') ? 'a place for the photos without one with lionphotos_propose_places, only when you can tell where it is (prefer a place the person already has; if you do not know, propose nothing)' : null,
      f.has('labels') ? 'labels with lionphotos_propose_labels (prefer the person\'s own labels)' : null,
      f.has('best') ? 'the best photo of each session with several photos, with lionphotos_propose_best' : null,
      f.has('albums') ? 'albums for sessions or themes that deserve one, with lionphotos_propose_albums (reuse an existing album when it fits)' : null,
    ].filter(Boolean);
    return `Use the LionPhotos tools to analyse the photos the person chose in LionPhotos — a complete analysis. Call lionphotos_overview. `
      + `Then list the sessions of the chosen photos with lionphotos_list_sessions (scope: "chosen", only_unseen: false) and go through them in order, up to ${size} photos in all `
      + `(skip photos that are already analyzed_by_claude: lionphotos_list_photos with scope "chosen" tells which). For each session: look at a contact sheet (lionphotos_contact_sheet) to understand the session, `
      + `then look at every photo of the session on its own (lionphotos_get_photos, up to 6 at a time), and record what you saw for each photo with lionphotos_record_analysis (a factual description and keywords). `
      + `Then propose: ${want.length ? want.join('; ') : 'nothing — only record the analysis'}. `
      + (app ? 'Go on without stopping to ask questions; if this conversation cannot hold all of it, stop at the end of a session and say how far you got (the person will say "continue"). '
        : 'Work without asking questions (nobody can answer during this run). ')
      + 'Write your short notes along the way, and at the end a short summary (how many photos you analysed and what you proposed), in the language given by lionphotos_overview. Never save or upload the pictures.';
  }

  /**
   * The same request, to paste in the Claude app (when Claude Code is not on this computer): the chosen photos
   * and what to fill in hold until the person cancels it or asks something else from here.
   */
  prepare(scope, fills, size) {
    const ids = this.photosOf(scope).map((it) => it.id);
    if (!ids.length || this.job?.running) return null;
    this.chosen = ids;
    this.fills = new Set(fills);
    this.prepared = { photos: ids.length, at: Date.now() };
    this.#log(tn('claude.log.prepared', ids.length));
    this.#changed();
    return this.promptFor(fills, size, { app: true });
  }

  unprepare() { this.prepared = null; this.fills = null; this.chosen = null; this.#changed(); }

  /** The Claude Code installation page, in the browser (a click). */
  openHelp() { return this.host.claude.openHelp?.().catch(() => false); }

  /** Opens Claude Code in a window of its own, to sign in (after a request said it is not signed in). */
  async signIn() {
    const ok = await this.host.claude.signIn?.().catch(() => false);
    if (ok && this.job) { this.job.signInOpened = true; this.#changed(); }
    return ok;
  }

  /** Asks Claude (Claude Code) from here: the photos of the choice, what to fill in, how many photos at most. */
  async ask(scope, fills, size) {
    if (this.job?.running) return false;
    const ids = this.photosOf(scope).map((it) => it.id);
    this.prepared = null;
    this.chosen = ids;
    this.fills = new Set(fills);
    // how far it is: the photos still to look at (up to the size of the request), those looked at, the one
    // being looked at now, the sessions
    const todo = ids.filter((id) => this.index.get(id)?.how !== 'photo');
    const target = Math.min(size || todo.length, todo.length) || Math.min(size || ids.length, ids.length);
    this.job = { running: true, steps: 0, tools: [], texts: [], result: null, error: '', startedAt: Date.now(), photos: ids.length,
      target, looking: [], sheet: [], looked: [], recorded: 0, sessions: new Set(), step: '' };
    if (!ids.length) { this.job = { ...this.job, running: false, error: 'empty' }; this.#changed(); return false; }
    this.#changed();
    const r = await this.host.claude.run(this.promptFor(fills, size)).catch((err) => ({ error: String(err?.message || err) }));
    if (r?.error) { this.job = { ...this.job, running: false, error: r.error }; this.fills = null; this.#changed(); return false; }
    this.#log(tn('claude.log.asked', ids.length));
    return true;
  }

  stopAsking() { this.host.claude.stop().catch(() => {}); }

  /** What a request from here is doing now, for its progress: a contact sheet, photos looked at, notes recorded. */
  #track(kind, items) {
    const j = this.job;
    if (!j?.running) return;
    const ids = items.map((it) => it.id);
    if (kind === 'sheet') { j.sheet = ids; j.looking = []; for (const it of items) j.sessions.add(sessionOf(it)); }
    else if (kind === 'photo') {
      j.looking = ids;
      for (const id of ids) if (!j.looked.includes(id)) j.looked.push(id);
      for (const it of items) j.sessions.add(sessionOf(it));
    } else if (kind === 'record') j.recorded += ids.length;
    this.#changed();
  }

  #runEvent(ev) {
    const j = this.job;
    if (!j) return;
    if (ev.kind === 'init') j.model = ev.model;
    else if (ev.kind === 'tool') { j.steps++; j.step = ev.name; j.tools.push(ev.name); if (j.tools.length > 200) j.tools.shift(); }
    else if (ev.kind === 'text') { j.texts.push(ev.text); if (j.texts.length > 20) j.texts.shift(); }
    else if (ev.kind === 'result') j.result = { ok: ev.ok, text: ev.text, turns: ev.turns, ms: ev.ms };
    else if (ev.kind === 'end') {
      j.running = false;
      j.looking = []; j.sheet = []; j.step = '';
      // what the person checked holds only for this request (in a conversation, Claude may propose anything)
      this.fills = null;
      if (ev.noCode) { j.error = 'noCode'; this.code = { found: false }; } else if (ev.signIn) j.error = 'signIn';
      else if (ev.code && !j.result) j.error = ev.error || `exit ${ev.code}`;
      this.#log(j.error ? t('claude.log.askFailed') : t('claude.log.askDone'));
    }
    this.#changed();
  }

  #tagNames(it) {
    const { labels } = this.services;
    return [...(labels?.of(it).ids || [])].map((id) => labels.get(id)).filter((l) => l?.type === 'tag').map((l) => l.name);
  }

  // ------------------------------------------------------------------ the review
  /**
   * Keywords are also labels: each confirmed keyword is linked to the photos as one of the person's labels (the
   * one of the same name, whatever the case, or a new one) — written in the files as keywords, seen in Labels.
   */
  async #asLabels(ids, keywords) {
    const { labels } = this.services;
    if (!ids.length || !keywords.length || !labels) return;
    const add = [];
    for (const k of keywords) {
      const same = labels.ofType('tag').find((l) => fold(l.name) === fold(k));
      const id = same ? same.id : await labels.save({ type: 'tag', name: k });
      if (id && !add.includes(id)) add.push(id);
    }
    if (add.length) await labels.link({ ids, add });
  }

  /** Confirms a suggestion (as it was edited on the page): written now, the same way as by hand. */
  async confirm(key, edited = {}) {
    const s = this.review.find((x) => x.key === key);
    if (!s) return false;
    const v = { ...s, ...edited };
    const { library, labels } = this.services;
    const live = (ids) => (ids || []).filter((id) => library.byId.has(id));
    if (v.kind === 'describe') {
      const it = library.byId.get(v.id);
      if (it) {
        const ed = editsOf(it);
        const patch = {};
        if (v.caption && !it.cap) patch.caption = v.caption;
        if (v.alt && !it.alt) patch.alt = v.alt;
        const edits = {};
        if (v.headline && !ed.headline) edits.headline = v.headline;
        const kw = cleanList(v.keywords, 40);
        if (kw.length) edits.keywords = [...new Set([...(ed.keywords || []), ...kw])].slice(0, 60);
        if (Object.keys(edits).length) patch.edits = edits;
        if (Object.keys(patch).length) await library.describeGroups([{ ids: [it.id], patch }]);
        await this.#asLabels([it.id], kw);
      }
    } else if (v.kind === 'keywords') {
      const kw = cleanList(v.keywords, 40);
      const groups = live(v.ids).map((id) => { const ed = editsOf(library.byId.get(id)); return { ids: [id], patch: { edits: { keywords: [...new Set([...(ed.keywords || []), ...kw])].slice(0, 60) } } }; });
      if (groups.length && kw.length) await library.describeGroups(groups);
      await this.#asLabels(live(v.ids), kw);
    } else if (v.kind === 'album' || v.kind === 'place' || v.kind === 'label') {
      const type = v.kind === 'label' ? 'tag' : v.kind;
      let id = v.kind === 'album' ? v.albumId : v.kind === 'place' ? v.placeId : v.labelId;
      if (!id) {
        const same = labels.ofType(type).find((l) => fold(l.name) === fold(v.name));
        id = same ? same.id : await labels.save({ type, name: v.name, notes: v.kind === 'album' ? v.description || undefined : undefined, parentId: v.kind === 'album' ? v.projectId || undefined : undefined });
      }
      const ids = live(v.ids);
      if (id && ids.length) await labels.link({ ids, add: [id] });
    } else if (v.kind === 'best') {
      if (library.byId.has(v.id)) await library.setMark([v.id], MARK.great);
    }
    this.review = this.review.filter((x) => x.key !== key);
    this.#log(t(`claude.log.confirmed.${v.kind}`, { name: v.name || '' }));
    this.#save();
    this.#changed();
    return true;
  }

  /** Rejects a suggestion: it goes away (a best photo is not suggested again). */
  reject(key) {
    const s = this.review.find((x) => x.key === key);
    if (!s) return;
    if (s.kind === 'best') this.neverBest.add(s.id);
    this.review = this.review.filter((x) => x.key !== key);
    this.#save();
    this.#changed();
  }

  /** Confirms all of a kind, as they are. */
  async confirmAll(kind) {
    for (const s of this.review.filter((x) => x.kind === kind)) await this.confirm(s.key);
  }
}
