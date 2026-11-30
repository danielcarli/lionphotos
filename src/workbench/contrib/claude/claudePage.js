/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The Claude plugin's page (its tab in the side bar): the switch of the local integration with the Claude app,
// connecting the Claude app once, what goes with each photo, how to ask, how far Claude has gone through the
// collection, and the review — what Claude proposed (descriptions, keywords, albums, places, labels, best
// photos), grouped, to edit and confirm one by one or all at once. Nothing is written before that.
import { h, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t, tn } from '../../../base/common/nls.js';
import { formatDateTime, formatNumber } from '../../../base/common/format.js';
import { focusImage } from '../../services/thumbs/browser/thumbFocus.js';
import { ASK_SIZES, CONTEXT, FILLS, KINDS } from '../../services/claude/browser/claudeService.js';
import { claudeBar, showClaudeLightbox } from './claudeLightbox.js';
import { labelRows } from '../photos/selectionSummary.js';

const PAGE = 60;
const EXAMPLES = ['organize', 'great', 'places', 'continue'];

export class ClaudePage {
  tab = 'describe';
  shown = PAGE;
  /** What the person changed in a suggestion before confirming it: key → { field: value }. */
  edits = new Map();
  /** Asking Claude from here: what, on which photos, how many. */
  /** What Claude fills in (the analysis itself is always complete); how many photos one request goes through. */
  fills = new Set(FILLS);
  askSize = 50;
  /** Which photos Claude is asked about: the whole collection, dates, albums, a label, the selection. */
  scope = { type: 'all', from: '', to: '', albums: [], tag: null, great: false };

  constructor(services, view) {
    this.services = services;
    this.view = view;
    this.claude = services.claude;
    this.claude.onDidChange(() => { if (this.view.element.dataset.plugin === 'claude') this.view.invalidate(); });
    // back from installing Claude Code in a terminal: looked for again when the window gets the focus
    window.addEventListener('focus', () => { if (this.view.element.dataset.plugin === 'claude' && this.claude.code && !this.claude.code.found && !this.claude.job?.running) this.claude.findCode(); });
    // a card's albums and labels, changed here or anywhere: drawn again
    let timer = 0;
    services.labels?.onDidChange?.(() => { clearTimeout(timer); timer = setTimeout(() => { if (this.view.element.dataset.plugin === 'claude') this.view.invalidate(); }, 150); });
  }

  #thumb(it, cls = 'cld-thumb') {
    return focusImage(this.services.thumbs.shown(h(`img.${cls}`, { alt: '', draggable: false }), it), it);
  }

  /** A step of Claude Code, in words: what it is doing now. */
  #stepName(tool) {
    const k = String(tool).replace(/^lionphotos_/, '');
    const name = t(`claude.page.ask.step.${k}`);
    return name.startsWith('claude.page') ? k : name;
  }

  /**
   * How far a request from here is: a bar (photos looked at, of the ones it goes through), the sessions, the
   * photos being looked at now (or the contact sheet of their session) and the ones looked at already — a
   * click on one shows it large.
   */
  #progress(job) {
    const { library } = this.services;
    if (!job.target && !job.looked?.length) return null;
    const items = (ids) => (ids || []).map((id) => library.byId.get(id)).filter(Boolean);
    const looked = items(job.looked);
    const now = items(job.looking.length ? job.looking : job.sheet);
    const n = looked.length;
    const total = Math.max(job.target || 0, n);
    const pct = total ? Math.min(100, Math.round((n / total) * 100)) : 0;
    const open = (list, it) => showClaudeLightbox(this.services, list, list.indexOf(it), (x) => this.claude.index.get(x.id)?.notes || '');
    const strip = (list, cls) => h(`div.cld-prog-strip${cls}`, list.map((it) => h('button.cld-prog-pic', {
      type: 'button', title: it.name, 'aria-label': `${t('claude.view.open')}: ${it.name}`, onclick: () => open(list, it),
    }, this.#thumb(it), cls === '.is-done' ? h('span.cld-prog-done', { 'aria-hidden': 'true', html: icon('check', 11) }) : null)));
    return h('div.cld-prog', { 'data-looked': String(n), 'data-target': String(total) },
      h('div.cld-prog-head',
        h('strong', tn('claude.page.ask.progress', total, { n: formatNumber(n) })),
        h('span.small.muted', [job.sessions?.size ? tn('claude.page.ask.progressSessions', job.sessions.size) : null, job.recorded ? tn('claude.page.ask.progressNotes', job.recorded) : null].filter(Boolean).join(' · ')),
        h('span.cld-prog-pct', `${pct}%`)),
      h('div.cld-prog-bar', { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(n) },
        h('span', { style: { width: `${pct}%` } })),
      job.running && now.length ? h('div.cld-prog-now',
        h('span.small.cld-prog-k', t(job.looking.length ? 'claude.page.ask.lookingNow' : 'claude.page.ask.sheetNow')),
        strip(now, job.looking.length ? '.is-now' : '.is-sheet')) : null,
      looked.length ? h('div.cld-prog-past',
        h('span.small.cld-prog-k', t('claude.page.ask.lookedAt')),
        strip(looked.slice(-40).reverse(), '.is-done')) : null);
  }

  async #copy(textToCopy, btn) {
    try { await navigator.clipboard.writeText(textToCopy); } catch { /* not allowed: nothing */ }
    const was = btn.textContent;
    btn.textContent = t('claude.page.copied');
    setTimeout(() => { btn.textContent = was; }, 1500);
  }

  /** Claude Code is not on this computer: said plainly, with what to do — or how to use the Claude app instead. */
  #missing(c) {
    const os = window.host?.platform === 'win32' ? 'win' : window.host?.platform === 'darwin' ? 'mac' : 'linux';
    const cmd = os === 'win' ? 'irm https://claude.ai/install.ps1 | iex' : 'curl -fsSL https://claude.ai/install.sh | bash';
    const copy = h('button.btn.btn-ghost.btn-sm', { type: 'button' }, h('span', { html: icon('copy', 13) }), t('claude.page.copy'));
    copy.onclick = () => this.#copy(cmd, copy);
    return h('div.cld-alert', { role: 'alert', 'data-code': 'missing' },
      h('span.cld-alert-icon', { html: icon('warning', 22) }),
      h('div.cld-alert-body',
        h('strong.cld-alert-title', t('claude.page.ask.missing.title')),
        h('p.small', t('claude.page.ask.missing.why')),
        h('ol.cld-alert-steps',
          h('li', h('span', t(`claude.page.ask.missing.step1.${os}`)), h('span.cld-alert-cmd', h('code', cmd), copy)),
          h('li', t('claude.page.ask.missing.step2')),
          h('li', h('span', t('claude.page.ask.missing.step3')), ' ',
            h('button.btn.btn-primary.btn-sm', { type: 'button', 'data-act': 'findAgain', onclick: () => c.findCode() }, t('claude.page.ask.findAgain')))),
        h('p.small.muted', t('claude.page.ask.missing.restart'), ' ',
          h('button.link-button', { type: 'button', 'data-act': 'help', title: 'code.claude.com/docs/en/setup', onclick: () => c.openHelp() }, t('claude.page.ask.missing.help'))),
        h('p.small.cld-alert-or', t('claude.page.ask.missing.orApp'))));
  }

  render(el, p) {
    const scroll = el.scrollTop;
    const c = this.claude;
    const st = c.state || {};
    const on = !!st.allowed && !!st.listening;
    const clients = st.clients || [];
    const section = (title, ...body) => h('section.cld-step', h('h2.cld-step-title', title), ...body);

    // ------------------------------------------------------------------ the switch
    const sw = h('input', {
      type: 'checkbox', role: 'switch', 'data-act': 'allow', checked: !!st.allowed, 'aria-checked': String(!!st.allowed),
      onchange: (e) => { c.setAllowed(e.target.checked).catch((err) => this.services.notifications?.warn(String(err?.message || err))); },
    });
    const status = !st.allowed ? t('claude.page.statusOff')
      : !st.listening ? t('claude.page.statusStarting')
        : clients.length ? t('claude.page.statusConnected', { names: clients.map((x) => x.name || 'Claude').join(', ') })
          : t('claude.page.statusWaiting');
    const setup = on ? h('div.cld-setup',
      h('h3.cld-setup-title', t('claude.page.setupTitle')),
      h('div.cld-setup-row',
        h('span.cld-setup-what', h('strong', t('claude.page.app')), h('span.small.muted', st.desktop?.has ? t('claude.page.appHas') : t('claude.page.appHint'))),
        st.desktop?.has ? h('span.cld-ok', h('span', { html: icon('check', 14) }), t('claude.page.appDone'))
          : h('button.btn.btn-primary.btn-sm', { type: 'button', 'data-act': 'add', onclick: async () => { const r = await this.services.operations.run('claudeAddToApp', {}); if (r) { await c.refresh(); this.services.notifications?.success(t('claude.page.appAdded')); } } }, t('claude.page.appAdd')),
        h('button.btn.btn-secondary.btn-sm', { type: 'button', onclick: (e) => this.#copy(JSON.stringify({ mcpServers: st.config }, null, 2), e.currentTarget) }, t('claude.page.copyConfig')),
        h('button.btn.btn-ghost.btn-sm', { type: 'button', onclick: () => this.services.host.claude.openConfigFolder() }, t('claude.page.openFolder'))),
      h('div.cld-setup-row',
        h('span.cld-setup-what', h('strong', 'Claude Code'), h('span.small.muted', t('claude.page.codeHint'))),
        h('button.btn.btn-secondary.btn-sm', { type: 'button', onclick: (e) => this.#copy(st.code || '', e.currentTarget) }, t('claude.page.copyCommand')))) : null;
    const integration = section(t('claude.page.integrationTitle'),
      h('div.cld-connect.cld-integration',
        h('label.cld-switch', sw, h('span.cld-switch-track', { 'aria-hidden': 'true' }), h('strong', t('claude.page.switch'))),
        h('span.cld-status', { class: `cld-status${clients.length ? ' is-on' : ''}`, role: 'status', 'data-status': clients.length ? 'connected' : on ? 'waiting' : 'off' },
          h('span.cld-dot', { 'aria-hidden': 'true' }), status),
        h('p.small.muted.cld-connect-text', t('claude.page.privacy'))),
      setup);

    // ------------------------------------------------------------------ what goes with each photo
    const context = section(t('claude.page.contextTitle'),
      h('div.cld-context',
        h('div.cld-ctx-fixed', h('span', { html: icon('image', 15) }), h('span', t('claude.page.contextCopy'))),
        h('div.cld-ctx-list', CONTEXT.map(([k]) => h('label.cld-ctx', { 'data-ctx': k },
          h('input', { type: 'checkbox', checked: c.context.get(k), onchange: (e) => c.setContext(k, e.target.checked) }),
          h('span', t(`claude.page.context.${k}`), k === 'gps' || k === 'people' ? h('span.small.muted', ` · ${t('claude.page.offByDefault')}`) : null))))));

    // ------------------------------------------------------------------ how to ask, how far
    const ask = section(t('claude.page.askTitle'),
      h('p.small.muted', t('claude.page.askHint')),
      h('div.cld-examples', EXAMPLES.map((k) => {
        const btn = h('button.btn.btn-ghost.btn-sm', { type: 'button', title: t('claude.page.copy') }, h('span', { html: icon('copy', 13) }), t('claude.page.copy'));
        btn.onclick = () => this.#copy(t(`claude.page.example.${k}`), btn);
        return h('div.cld-example', h('span', `“${t(`claude.page.example.${k}`)}”`), btn);
      })));
    // ------------------------------------------------------------------ asking Claude from here
    if (on && !c.code && !this.lookingForCode) { this.lookingForCode = true; c.findCode().finally(() => { this.lookingForCode = false; }); }
    const job = c.job;
    const busy = !!job?.running;
    const sc = this.scope;
    const chosen = c.photosOf(sc);
    const sessions = c.sessions(chosen).size;
    const ready = on && c.code?.found && !busy && chosen.length > 0;
    const missing = on && c.code && !c.code.found;
    // why "Ask Claude" cannot be clicked, said next to it (and on it)
    const why = busy || ready || (on && !c.code) ? '' : !on ? t('claude.page.ask.why.off') : missing ? t('claude.page.ask.why.noCode') : t('claude.page.ask.why.empty');
    const set = (patch) => { Object.assign(sc, patch); this.view.invalidate(); };
    const { labels, library } = this.services;
    const albums = labels.ofType('album');
    const tags = labels.ofType('tag');
    const types = ['all', 'dates', 'albums', 'tag', ...(library.selection.size ? ['selected'] : [])];
    if (!types.includes(sc.type)) sc.type = 'all';
    const range = c.dateRange();
    const field = sc.type === 'dates'
      ? h('div.cld-ask-row',
        h('label.cld-ask-field', h('span.small.muted', t('claude.page.ask.from')),
          h('input.cld-date', { type: 'date', value: sc.from || range.from, min: range.from, max: range.to, 'data-act': 'from', disabled: busy, onchange: (e) => set({ from: e.target.value }) })),
        h('label.cld-ask-field', h('span.small.muted', t('claude.page.ask.to')),
          h('input.cld-date', { type: 'date', value: sc.to || range.to, min: range.from, max: range.to, 'data-act': 'to', disabled: busy, onchange: (e) => set({ to: e.target.value }) })),
        h('span.small.muted', t('claude.page.ask.oneDay')))
      : sc.type === 'albums'
        ? (albums.length ? h('div.cld-album-pick', { role: 'group', 'aria-label': t('claude.page.ask.type.albums') }, albums.map((l) => h('label.cld-ctx', { 'data-album': String(l.id) },
          h('input', { type: 'checkbox', checked: sc.albums.includes(l.id), disabled: busy,
            onchange: (e) => set({ albums: e.target.checked ? [...sc.albums, l.id] : sc.albums.filter((x) => x !== l.id) }) }),
          h('span', l.name)))) : h('p.small.muted', t('claude.page.ask.noAlbums')))
        : sc.type === 'tag'
          ? (tags.length ? h('select.cld-scope', { 'data-act': 'tag', disabled: busy, 'aria-label': t('claude.page.ask.type.tag'), onchange: (e) => set({ tag: Number(e.target.value) }) },
            h('option', { value: '' }, t('claude.page.ask.pickTag')),
            tags.map((l) => h('option', { value: String(l.id), selected: sc.tag === l.id }, l.name))) : h('p.small.muted', t('claude.page.ask.noTags')))
          : null;
    const askHere = section(t('claude.page.ask.title'),
      h('div.cld-ask-box', { 'data-ask': busy ? 'running' : job?.result ? 'done' : job?.error ? 'failed' : 'idle' },
        missing ? this.#missing(c) : h('p.small.muted.cld-ask-hint', !on ? t('claude.page.ask.off')
          : !c.code ? t('claude.page.ask.looking')
            : `${t('claude.page.ask.codeFound', { version: c.code.version || '' })}${c.code.from && c.code.from !== 'own' ? ` ${t(`claude.page.ask.source.${c.code.from}`)}` : ''}`),
        h('div.cld-ask-group', h('span.cld-ask-label', t('claude.page.ask.what')),
          h('span.small.muted', t('claude.page.ask.complete')),
          h('div.cld-fill-list', { role: 'group', 'aria-label': t('claude.page.ask.what') }, FILLS.map((k) => h('label.cld-ctx', { 'data-fill': k },
            h('input', { type: 'checkbox', checked: this.fills.has(k), disabled: busy, onchange: (e) => { if (e.target.checked) this.fills.add(k); else this.fills.delete(k); this.view.invalidate(); } }),
            h('span', t(`claude.page.ask.fill.${k}`)))))),
        h('div.cld-ask-group', h('span.cld-ask-label', t('claude.page.ask.which')),
          h('div.segmented.cld-ask-kinds', { role: 'radiogroup', 'aria-label': t('claude.page.ask.which') }, types.map((k) => h('button.seg', {
            type: 'button', role: 'radio', 'aria-checked': String(sc.type === k), class: `seg${sc.type === k ? ' active' : ''}`, 'data-scope': k, disabled: busy,
            onclick: () => set({ type: k }),
          }, k === 'selected' ? tn('claude.page.ask.type.selected', library.selection.size) : t(`claude.page.ask.type.${k}`)))),
          field,
          h('label.cld-ctx.cld-ask-great', h('input', { type: 'checkbox', checked: sc.great, disabled: busy, 'data-act': 'great', onchange: (e) => set({ great: e.target.checked }) }),
            h('span', t('claude.page.ask.onlyGreat'))),
          h('strong.small.cld-ask-count', { 'data-count': String(chosen.length) }, chosen.length ? tn('claude.page.ask.count', chosen.length, { sessions: tn('claude.page.ask.inSessions', sessions) }) : t('claude.page.ask.none'))),
        h('div.cld-ask-row',
          h('label.cld-ask-field', h('span.small.muted', t('claude.page.ask.howMany')),
            h('select.cld-scope.cld-ask-size', { disabled: busy, 'data-act': 'askSize', onchange: (e) => { this.askSize = Number(e.target.value); } },
              ASK_SIZES.map((n) => h('option', { value: String(n), selected: n === this.askSize }, tn('claude.page.ask.photos', n))))),
          busy
            ? h('button.btn.btn-secondary', { type: 'button', 'data-act': 'stop', onclick: () => c.stopAsking() }, t('claude.page.ask.stop'))
            : h('button.btn.btn-primary', { type: 'button', 'data-act': 'ask', disabled: !ready, title: why || null, onclick: () => c.ask({ ...sc, albums: [...sc.albums] }, [...this.fills], this.askSize) }, h('span', { html: icon('claude', 14) }), t('claude.page.ask.button')),
          busy ? null : h(`button.btn.${missing ? 'btn-secondary' : 'btn-ghost'}`, {
            type: 'button', 'data-act': 'prepare', disabled: !on || !chosen.length, title: t('claude.page.ask.prepareHint'),
            onclick: (e) => { const text = c.prepare({ ...sc, albums: [...sc.albums] }, [...this.fills], this.askSize); if (text) this.#copy(text, e.currentTarget); },
          }, h('span', { html: icon('copy', 14) }), t('claude.page.ask.prepare'))),
        why ? h('p.small.cld-ask-why', { 'data-why': missing ? 'noCode' : !on ? 'off' : 'empty' }, h('span', { html: icon('warning', 13) }), why) : null,
        c.prepared ? h('div.cld-prepared', { role: 'status', 'data-prepared': String(c.prepared.photos) },
          h('span', { html: icon('check', 14) }),
          h('div',
            h('strong', tn('claude.page.ask.prepared.title', c.prepared.photos)),
            h('p.small.muted', t('claude.page.ask.prepared.copy')),
            clients.length ? null : h('p.small.cld-ask-why', h('span', { html: icon('warning', 13) }), t('claude.page.ask.prepared.noClient'))),
          h('button.btn.btn-ghost.btn-sm', { type: 'button', 'data-act': 'unprepare', onclick: () => c.unprepare() }, t('claude.page.ask.prepared.cancel'))) : null,
        job ? h('div.cld-job', { role: 'status', 'aria-live': 'polite' },
          busy ? h('div.cld-job-line', h('span.cld-spin', { 'aria-hidden': 'true' }), h('strong', t('claude.page.ask.working')),
            job.step ? h('span.cld-job-step', this.#stepName(job.step)) : null, h('span.small.muted', tn('claude.page.ask.steps', job.steps))) : null,
          !busy && job.result ? h('div.cld-job-line', h('span', { html: icon('check', 14) }), h('strong', t('claude.page.ask.done')), h('span.small.muted', tn('claude.page.ask.steps', job.steps))) : null,
          this.#progress(job),
          !busy && job.error ? h('p.cld-job-error', t('claude.page.ask.failed', { error: ['off', 'noCode', 'busy', 'empty', 'signIn'].includes(job.error) ? t(`claude.page.ask.error.${job.error}`) : job.error })) : null,
          !busy && job.error && !['signIn', 'noCode', 'off', 'busy', 'empty'].includes(job.error) ? h('p.small.muted', t('claude.page.ask.failedHelp'), ' ',
            h('button.link-button', { type: 'button', 'data-act': 'help', onclick: () => c.openHelp() }, t('claude.page.ask.missing.help'))) : null,
          !busy && job.error === 'signIn' ? h('div.cld-job-line',
            h('button.btn.btn-primary.btn-sm', { type: 'button', 'data-act': 'signIn', onclick: () => c.signIn() }, t('claude.page.ask.signIn')),
            h('span.small.muted', t(job.signInOpened ? 'claude.page.ask.signInOpened' : 'claude.page.ask.signInHint'))) : null,
          (job.result?.text || job.texts.at(-1)) ? h('blockquote.cld-job-text', job.result?.text || job.texts.at(-1)) : null) : null));

    // photos Claude asked to show (a search, an answer): here, on the screen — never sent to Claude
    const shownItems = (c.shown?.ids || []).map((id) => this.services.library.byId.get(id)).filter(Boolean);
    const shown = c.shown ? h('section.cld-step.cld-shown', { 'data-shown': String(shownItems.length) },
      h('div.cld-review-head',
        h('h2.cld-step-title', t('claude.page.shownTitle')),
        c.shown.title ? h('span', `“${c.shown.title}”`) : null,
        h('span.small.muted', tn('common.items', shownItems.length)),
        h('span.toolbar-spacer'),
        h('button.btn.btn-ghost.btn-sm', { type: 'button', onclick: () => c.clearShown() }, t('claude.page.shownClear'))),
      h('p.small.muted', t('claude.page.shownHint')),
      h('div.cld-shown-grid', shownItems.slice(0, 200).map((it, i) => h('button.cld-pic.cld-shown-pic', {
        type: 'button', title: it.name, 'aria-label': `${t('claude.view.open')}: ${it.name}`,
        onclick: () => showClaudeLightbox(this.services, shownItems, i, (x) => c.index.get(x.id)?.notes || x.cap || ''),
      }, this.#thumb(it))))) : null;
    const prog = c.progress();
    const pct = prog.sessions ? Math.round((prog.seen / prog.sessions) * 100) : 0;
    const progress = section(t('claude.page.progressTitle'),
      h('div.cld-progress', { 'data-seen': String(prog.seen) },
        h('span', tn('claude.page.progress', prog.sessions, { seen: formatNumber(prog.seen) })),
        h('span.cld-run-bar', h('span', { style: { width: `${pct}%` } })),
        h('span.small.muted', { 'data-index': String(c.index.size) }, tn('claude.page.indexLine', c.index.size))),
      c.activity.length ? h('ul.cld-activity', c.activity.slice(0, 8).map((a) => h('li', h('span.small.muted', formatDateTime(a.at)), h('span', a.text)))) : null);

    // the label field being written in keeps the focus when the page is drawn again
    const f = document.activeElement;
    const keep = el.contains(f) && f.dataset?.desc ? { desc: f.dataset.desc, key: f.closest('[data-key]')?.dataset.key } : null;
    setChildren(el,
      claudeBar(),
      h('div.view-header.plg-header',
        h('div.eyebrow', h('span', { html: icon('package', 14) }), t('plugins.eyebrow')),
        h('div.plg-title',
          h('span.plg-icon.cld-icon', { html: icon(p.iconName || 'claude', 28) }),
          h('div', h('h1.view-title', p.name), h('p.muted.small.plg-meta', t('claude.page.subtitle'))))),
      integration,
      askHere,
      shown,
      this.#review(),
      context, ask, progress);
    el.scrollTop = scroll;
    if (keep?.key) el.querySelector(`[data-key="${CSS.escape(keep.key)}"] [data-desc="${keep.desc}"]`)?.focus();
  }

  #itemsOf(s) { const { library } = this.services; return (s.ids || [s.id]).map((id) => library.byId.get(id)).filter(Boolean); }

  #input(s, field, { area = false, label = '', list: asList = false } = {}) {
    const v = this.edits.get(s.key)?.[field] ?? s[field];
    const setEdit = (val) => { this.edits.set(s.key, { ...(this.edits.get(s.key) || {}), [field]: val }); };
    const el = h(area ? 'textarea.cld-edit' : 'input.cld-edit', { 'aria-label': label, rows: area ? 3 : undefined, 'data-field': field,
      oninput: (e) => setEdit(asList ? e.target.value.split(',').map((x) => x.trim()).filter(Boolean) : e.target.value) });
    el.value = asList ? (v || []).join(', ') : (v || '');
    return el;
  }

  /**
   * The keywords of a suggestion, as the labels they become: chips (× takes one off) and a field to add one
   * (Enter or a comma) — known labels offered as one writes. Kept with the suggestion's edits until confirmed.
   */
  #keywordChips(s) {
    const { labels } = this.services;
    const get = () => this.edits.get(s.key)?.keywords ?? s.keywords ?? [];
    const set = (list) => { this.edits.set(s.key, { ...(this.edits.get(s.key) || {}), keywords: list }); };
    const known = new Set((labels?.ofType('tag') || []).map((l) => l.name.toLocaleLowerCase()));
    const listId = `cld-kw-${s.key.replace(/[^a-z0-9]/gi, '-')}`;
    const box = h('div.sel-chips.cld-kw', { 'data-field': 'keywords-box' });
    const field = h('input.ip-tag-input', {
      type: 'text', maxlength: '60', list: listId, placeholder: t('labels.tagField'), 'aria-label': t('claude.page.keywordsAsLabels'), 'data-field': 'keywords',
      onkeydown: (e) => {
        e.stopPropagation();
        if (e.key === 'Backspace' && !field.value && get().length) { set(get().slice(0, -1)); draw(); field.focus(); return; }
        if (e.key !== 'Enter' && e.key !== ',') return;
        e.preventDefault();
        const name = field.value.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
        if (!name) return;
        if (!get().some((k) => k.toLocaleLowerCase() === name.toLocaleLowerCase())) set([...get(), name]);
        field.value = '';
        draw(); field.focus();
      },
    });
    const draw = () => {
      box.replaceChildren(
        ...get().map((k) => h('span.sel-chip', { class: `sel-chip${known.has(k.toLocaleLowerCase()) ? ' is-known' : ' is-new'}`, title: known.has(k.toLocaleLowerCase()) ? t('claude.page.labelKnown') : t('claude.page.labelNew') },
          h('span.sel-chip-main', h('span.sel-chip-name', k)),
          h('button.sel-chip-x', { type: 'button', 'aria-label': `${t('selection.remove')} ${k}`, html: icon('close', 11), onclick: () => { set(get().filter((x) => x !== k)); draw(); } }))),
        field,
        h('datalist', { id: listId }, [...(labels?.ofType('tag') || [])].slice(0, 300).map((l) => h('option', { value: l.name }))));
    };
    draw();
    return box;
  }

  /** What a suggestion says, editable: in its card and beside the photo in the large view. */
  #body(s, items, { org = true } = {}) {
    const input = (x, field, o) => this.#input(x, field, o);
    let body;
    if (s.kind === 'describe') {
      body = h('dl.cld-fields',
        s.headline ? [h('dt', t('describe.headline')), h('dd', input(s, 'headline', { label: t('describe.headline') }))] : null,
        s.caption ? [h('dt', t('describe.caption')), h('dd', input(s, 'caption', { area: true, label: t('describe.caption') }))] : null,
        s.alt ? [h('dt', t('describe.alt')), h('dd', input(s, 'alt', { area: true, label: t('describe.alt') }))] : null,
        s.keywords?.length ? [h('dt', { title: t('claude.page.keywordsHint') }, t('claude.page.keywordsAsLabels')), h('dd', this.#keywordChips(s))] : null);
      // its albums and labels, right here (they change at once, as in the info panel)
      if (org) body = [body, h('div.cld-org', ...labelRows(this.services, items, { title: items[0].name, types: s.keywords?.length ? ['album'] : ['album', 'tag'] }))];
    } else if (s.kind === 'keywords') {
      body = h('div.cld-line', h('span.small.muted', [t('claude.page.keywordsAsLabels'), tn('common.items', items.length)].join(' · ')), this.#keywordChips(s));
    } else if (s.kind === 'best') {
      body = h('div.cld-line', h('strong', items[0].name), h('span.small', s.reason),
        s.compared?.length ? h('span.small.muted', tn('claude.page.compared', s.compared.length)) : null);
    } else {
      const existing = s.albumId || s.placeId || s.labelId;
      body = h('div.cld-line',
        existing ? h('strong', s.name) : input(s, 'name', { label: t(`claude.page.kind.${s.kind}`) }),
        h('span.small.muted', [existing ? t(`claude.page.existing.${s.kind}`) : t(`claude.page.new.${s.kind}`), tn('common.items', items.length)].join(' · ')),
        s.kind === 'place' ? h('span.cld-conf', { class: `cld-conf is-${s.confidence}` }, t(`claude.page.confidence.${s.confidence}`)) : null,
        s.description ? h('span.small', s.description) : null,
        s.reason ? h('span.small.muted', s.reason) : null);
    }
    return body;
  }

  /** Confirm · Refuse of a suggestion; `after` runs once it is done (the large view goes to the next one). */
  #acts(s, after = null) {
    const c = this.claude;
    return h('div.cld-acts',
      h('button.btn.btn-primary.btn-sm', { type: 'button', 'data-act': 'ok', onclick: async (e) => { e.currentTarget.disabled = true; await c.confirm(s.key, this.edits.get(s.key)); this.edits.delete(s.key); after?.(); } }, t('claude.page.confirm')),
      h('button.btn.btn-secondary.btn-sm', { type: 'button', 'data-act': 'no', onclick: () => { c.reject(s.key); this.edits.delete(s.key); after?.(); } }, t('claude.page.reject')));
  }

  /**
   * The review seen large: the suggestions of the open tab one after the other, each beside its photo with what
   * it says (editable) and Confirm · Refuse — which go on to the next one; the last one closes the view.
   */
  #openReview(s0, photo = 0) {
    const c = this.claude;
    const entries = () => c.review.filter((x) => x.kind === s0.kind).map((s) => ({ s, items: this.#itemsOf(s) })).filter((e) => e.items.length);
    let list = entries();
    const at = Math.max(0, list.findIndex((e) => e.s.key === s0.key));
    // a suggestion of several photos (an album, a place): its photos one after the other, the same suggestion
    const flat = () => list.flatMap((e, i) => e.items.map((it) => ({ it, i })));
    let pages = flat();
    const first = pages.findIndex((p) => p.i === at) + Math.max(0, photo);
    let lb = null;
    const next = () => {
      const before = lb.at;
      const was = pages[before]?.i ?? 0;
      list = entries();
      pages = flat();
      if (!pages.length) { lb.close(); return; }
      // the next suggestion takes the place of the one done
      const to = pages.findIndex((p) => p.i >= was);
      lb.setList(pages.map((p) => p.it), to < 0 ? pages.length - 1 : to);
    };
    // the first photo of the suggestion before or after the one shown
    const go = (d) => { const to = (pages[lb.at]?.i ?? 0) + d; const p = pages.findIndex((x) => x.i === to); if (p >= 0) lb.show(p); };
    const panel = (i) => {
      const e = list[pages[i]?.i];
      if (!e) return null;
      return {
        body: h('div.cld-lb-sec.cld-lb-review', { 'data-key': e.s.key },
          h('span.cld-lb-sec-k', `${t('claude.page.reviewTitle')} · ${formatNumber(pages[i].i + 1)} / ${formatNumber(list.length)}`),
          this.#body(e.s, e.items, { org: false })), // the labels, albums and people are right below
        // the answer at the foot, always in the same place: after looking at everything above
        foot: h('div.cld-lb-answer', { 'data-key': e.s.key },
          this.#acts(e.s, next),
          // to the previous or next suggestion without confirming or refusing this one (what was edited is kept)
          h('div.cld-lb-skip',
            h('button.btn.btn-ghost.btn-sm', { type: 'button', 'data-act': 'prevSug', disabled: pages[i].i === 0, onclick: () => go(-1) }, h('span', { html: icon('chevronLeft', 14) }), t('claude.page.prevSuggestion')),
            h('button.btn.btn-ghost.btn-sm', { type: 'button', 'data-act': 'nextSug', disabled: pages[i].i >= list.length - 1, onclick: () => go(1) }, t('claude.page.nextSuggestion'), h('span', { html: icon('chevronRight', 14) })))),
      };
    };
    const caption = (it) => { const e = list[pages.find((p) => p.it === it)?.i]; const v = e ? (this.edits.get(e.s.key)?.headline ?? e.s.headline) : ''; return v || e?.s.name || e?.s.reason || ''; };
    lb = showClaudeLightbox(this.services, pages.map((p) => p.it), first, caption, { panel });
    return lb;
  }

  // ------------------------------------------------------------------ the review
  #review() {
    const c = this.claude;
    const { library } = this.services;
    const all = c.review;
    const counts = Object.fromEntries(KINDS.map((k) => [k, all.filter((x) => x.kind === k).length]));
    if (!counts[this.tab]) this.tab = KINDS.find((k) => counts[k]) || 'describe';
    const list = all.filter((x) => x.kind === this.tab);
    const itemsOf = (s) => this.#itemsOf(s);
    const input = (s, field, o) => this.#input(s, field, o);
    const pics = (s, items) => h('div.cld-pics', items.slice(0, 3).map((it) => h('button.cld-pic', {
      type: 'button', title: t('claude.view.openTitle'), 'aria-label': `${t('claude.view.open')}: ${it.name}`,
      onclick: () => this.#openReview(s, items.indexOf(it)),
    }, this.#thumb(it), h('span.cld-pic-zoom', { 'aria-hidden': 'true', html: icon('zoomIn', 16) }))));
    const card = (s) => {
      const items = itemsOf(s);
      if (!items.length) return null;
      const body = this.#body(s, items);
      return h('article.cld-card', { 'data-key': s.key },
        pics(s, items),
        h('div.cld-card-body',
          s.kind === 'describe' ? h('span.small.muted.cld-name', items[0].name) : null,
          body,
          this.#acts(s)));
    };
    const shown = list.slice(0, this.shown);
    return h('section.cld-review',
      h('div.cld-review-head',
        h('h2.cld-step-title', t('claude.page.reviewTitle')),
        h('span.small.muted', tn('claude.page.reviewLeft', all.length)),
        h('span.toolbar-spacer'),
        list.length ? h('button.btn.btn-secondary.btn-sm', { type: 'button', 'data-act': 'all', onclick: async (e) => {
          e.currentTarget.disabled = true;
          // what was edited goes as edited; the rest as proposed
          for (const s of [...list]) { await c.confirm(s.key, this.edits.get(s.key)); this.edits.delete(s.key); }
        } }, tn('claude.page.confirmAll', list.length)) : null),
      all.length ? h('div.segmented.cld-tabs', { role: 'tablist' }, KINDS.map((k) => h('button.seg', {
        type: 'button', role: 'tab', 'aria-selected': String(this.tab === k), class: `seg${this.tab === k ? ' active' : ''}`, 'data-tab': k, disabled: !counts[k],
        onclick: () => { this.tab = k; this.shown = PAGE; this.view.invalidate(); },
      }, `${t(`claude.page.tab.${k}`)} · ${formatNumber(counts[k])}`))) : null,
      list.length ? h('div.cld-cards', shown.map(card)) : h('p.muted.small.cld-empty', t('claude.page.reviewEmpty')),
      list.length > shown.length ? h('button.btn.btn-ghost', { type: 'button', onclick: () => { this.shown += PAGE; this.view.invalidate(); } }, tn('claude.page.more', list.length - shown.length)) : null,
      list.length ? h('p.choice-note.cld-note', h('span', { html: icon('info', 14) }), h('span', t('claude.page.reviewNote'))) : null);
  }
}
