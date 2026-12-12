/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The charts of a sync report and of the history of syncs:
//  - the photos of the other folder as nested circles: the ones the master already had inside them, among those the
//    ones that got something, and among those the ones with an editing conflict (the outer ring: the new ones);
//  - a wheel of what the photos got (marks, descriptions, adjustments, albums, people…), each petal a filter;
//  - a calendar of when the new photos were taken;
//  - the history: one sync against the others on parallel scales, and the syncs as a line map (the master the
//    trunk, each folder synced with it a line coming in).
// Drawn as SVG at their real size (redrawn when their box changes); every text is the app's, escaped.
import { h } from '../../../base/browser/dom.js';
import { t, tn, getLocale } from '../../../base/common/nls.js';
import { formatNumber, formatBytes, formatDate } from '../../../base/common/format.js';
import { folderLabel } from '../../browser/folderNames.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const folderName = (p) => folderLabel(p || '');

// one observer for every chart: a chart is drawn when its box has a size, again when it changes, and let go when
// it leaves the page
const drawers = new WeakMap();
const observer = typeof ResizeObserver === 'function' ? new ResizeObserver((entries) => {
  for (const e of entries) {
    const el = e.target;
    if (!el.isConnected) { observer.unobserve(el); continue; }
    const w = Math.round(e.contentRect.width), hh = Math.round(e.contentRect.height);
    if (!w || (el.dataset.w === String(w) && el.dataset.h === String(hh))) continue;
    el.dataset.w = String(w); el.dataset.h = String(hh);
    drawers.get(el)?.(el, w, hh);
  }
}) : null;

/** A box for a chart: `draw(box, width, height)` fills it with an SVG. */
function figure(cls, height, draw) {
  const el = h(`div.sy-fig.${cls}`, { style: height ? { height: `${height}px` } : {} });
  drawers.set(el, draw);
  observer?.observe(el);
  return el;
}

// ------------------------------------------------------------------ the photos of the other folder, nested
/**
 * @param {{ copied:number, synced:number, conflicts:number, unchanged:number }} tt the report's totals
 */
/** @param {(set: 'new'|'synced'|'conflict', title: string) => void} [onPick] a ring clicked: its photos */
export function nestChart(tt, simulated = false, onPick = null) {
  const copied = tt.copied || 0, unchanged = tt.unchanged || 0, synced = tt.synced || 0, conflicts = Math.min(tt.conflicts || 0, synced);
  const total = copied + unchanged + synced;
  if (!total) return null;
  const sets = [total, unchanged + synced, synced, conflicts];
  const rings = [
    { n: copied, label: tn(simulated ? 'sync.chart.nest.newSim' : 'sync.chart.nest.new', copied), tone: 'new' },
    { n: unchanged, label: tn('sync.chart.nest.same', unchanged), tone: 'same' },
    { n: synced - conflicts, label: tn('sync.chart.nest.synced', synced - conflicts), tone: 'synced' },
    { n: conflicts, label: tn('sync.chart.nest.conflict', conflicts), tone: 'conflict' },
  ];
  const fig = figure('sy-nest', 340, (el, W, H) => {
    const labelW = Math.min(230, Math.max(150, W * 0.44)), bottom = H - 6;
    const rMax = Math.max(40, Math.min((H - 34) / 2, (W - labelW - 28) / 2));
    const k = rMax / Math.sqrt(total);
    // the circles that hold something (an empty set has no circle), each at least big enough to be seen
    const circles = [];
    sets.forEach((n, i) => { if (n > 0) circles.push({ i, r: Math.max(k * Math.sqrt(n), [0, 34, 22, 11][i]) }); });
    for (let j = 1; j < circles.length; j++) circles[j].r = Math.min(circles[j].r, circles[j - 1].r - 8);
    const cx = rMax + 4;
    const at = (r) => [cx + r * Math.SQRT1_2, bottom - r - r * Math.SQRT1_2];
    let out = '';
    // the rings that hold photos of the report open them (the photos already the same are not in it)
    const pickable = (tone) => !!onPick && tone !== 'same';
    for (const c of circles) { const tone = rings[c.i].tone; out += `<circle class="sy-nest-c is-${tone}${pickable(tone) && rings[c.i].n ? ' is-pick' : ''}" data-set="${tone}" cx="${cx}" cy="${bottom - c.r}" r="${c.r}"/>`; }
    // each ring that holds photos, labelled outside on the right; its leader starts half way across the ring
    const shown = [];
    circles.forEach((c, j) => {
      const ring = rings[c.i];
      if (!ring.n) return;
      const inner = circles[j + 1];
      let p;
      if (!inner) p = [cx, bottom - c.r];
      else { const a = at(c.r), b = at(inner.r); p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
      shown.push({ ring, p });
    });
    const lx = W - labelW, gap = 50;
    const ys = shown.map((s) => s.p[1]);
    for (let j = 1; j < ys.length; j++) ys[j] = Math.max(ys[j], ys[j - 1] + gap);
    const over = Math.max(0, (ys[ys.length - 1] ?? 0) - (H - 26));
    shown.forEach((s, j) => {
      const [x, y] = s.p, ty = Math.max(24, ys[j] - over), mx = (x + lx) / 2;
      out += `<g class="sy-nest-label${pickable(s.ring.tone) ? ' is-pick' : ''}" data-set="${s.ring.tone}">`;
      out += `<path class="sy-nest-lead is-${s.ring.tone}" d="M${x.toFixed(1)} ${y.toFixed(1)} C${mx} ${y.toFixed(1)}, ${mx} ${ty}, ${lx - 10} ${ty}"/>`
        + `<circle class="sy-nest-pin is-${s.ring.tone}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`
        + `<text class="sy-nest-n" x="${lx}" y="${ty - 1}">${esc(formatNumber(s.ring.n))}</text>`
        + `<text class="sy-nest-l" x="${lx}" y="${ty + 16}">${esc(s.ring.label)}</text></g>`;
    });
    out += `<text class="sy-nest-total" x="${cx}" y="${bottom - 2 * circles[0].r + 20}" text-anchor="middle">${esc(tn('sync.chart.nest.total', total, { count: formatNumber(total) }))}</text>`;
    el.innerHTML = `<svg role="img" aria-label="${esc(shown.map((s) => `${s.ring.n} ${s.ring.label}`).join(', '))}">${out}</svg>`;
    if (onPick) {
      el.querySelectorAll('.is-pick').forEach((g) => {
        const ring = rings.find((r) => r.tone === g.dataset.set);
        g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
        const titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title'); titleEl.textContent = t('sync.gallery.open'); g.prepend(titleEl);
        const go = (e) => { e.stopPropagation(); onPick(g.dataset.set === 'same' ? 'new' : g.dataset.set, `${formatNumber(ring.n)} ${ring.label}`); };
        g.addEventListener('click', go);
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } });
      });
    }
  });
  fig.dataset.total = String(total);
  return fig;
}

// ------------------------------------------------------------------ what the photos got
const KINDS = ['mark', 'text', 'adjust', 'album', 'project', 'person', 'pet', 'place', 'tag', 'sphere', 'face'];
const ALWAYS = new Set(['mark', 'text', 'adjust', 'album', 'person', 'tag', 'place', 'face']);

/** The name of a kind of change. */
export function kindName(k) {
  if (k === 'mark') return t('marks.label');
  if (k === 'adjust') return t('adjust.title');
  if (k === 'text' || k === 'face') return t(`sync.chart.kind.${k}`);
  if (k === 'sphere') return t('sphere.label');
  return t(`labels.type.${k}.plural`);
}

/** What a photo of a report got, by kind (as the main side counts it). */
export function kindsOf(it) {
  const out = new Set();
  for (const d of it.data || []) out.add(d.field === 'mark' ? 'mark' : d.field.startsWith('adjust.') ? 'adjust' : 'text');
  for (const l of it.labels || []) out.add(l.type);
  if (it.faces) out.add('face');
  return out;
}

/**
 * The wheel: one petal a kind, as big as the number of photos that got it; a click picks it (again: none).
 * @param {Record<string, number>} kinds @param {string|null} active @param {(k: string|null) => void} onPick
 */
export function kindWheel(kinds, active, onPick) {
  const list = KINDS.filter((k) => ALWAYS.has(k) || kinds[k]).map((k) => ({ k, n: kinds[k] || 0 }));
  const max = Math.max(1, ...list.map((x) => x.n));
  if (!list.some((x) => x.n)) return null;
  const fig = figure('sy-wheel', 300, (el, W, H) => {
    const R = Math.min(W, H) / 2 - 2, cx = W / 2, cy = H / 2, r0 = R * 0.2, gap = 7, round = 4;
    const step = (2 * Math.PI) / list.length;
    const P = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    // a petal keeps the same distance from its neighbours from the centre to the rim
    const wedge = (ri, ro, a0, a1) => {
      const di = Math.asin(Math.min(1, gap / ri)), dd = Math.asin(Math.min(1, gap / ro));
      return `M${P(ri, a0 + di)} L${P(ro, a0 + dd)} A${ro} ${ro} 0 0 1 ${P(ro, a1 - dd)} L${P(ri, a1 - di)} A${ri} ${ri} 0 0 0 ${P(ri, a0 + di)}Z`;
    };
    const big = R > 120;
    let out = '';
    list.forEach(({ k, n }, i) => {
      const a0 = -Math.PI / 2 + i * step, a1 = a0 + step, am = (a0 + a1) / 2;
      const rf = r0 + round + (R - r0 - 2 * round) * Math.max(n ? 0.14 : 0, Math.sqrt(n / max));
      const on = active === k, dim = !!active && !on, tr = R - (big ? 32 : 26);
      out += `<g class="sy-petal${on ? ' is-on' : ''}${dim ? ' is-dim' : ''}${n ? '' : ' is-empty'}" data-kind="${k}"${n ? ` tabindex="0" role="button" aria-pressed="${on}"` : ''} aria-label="${esc(kindName(k))}: ${n}">`
        + `<path class="sy-petal-bg" d="${wedge(r0 + round, R - round, a0, a1)}"/>`
        + (n ? `<path class="sy-petal-fill" d="${wedge(r0 + round, rf, a0, a1)}"/>` : '')
        + `<text class="sy-petal-n${big ? '' : ' is-small'}" x="${(cx + tr * Math.cos(am)).toFixed(1)}" y="${(cy + tr * Math.sin(am) - 2).toFixed(1)}" text-anchor="middle">${esc(formatNumber(n))}</text>`
        + `<text class="sy-petal-l" x="${(cx + tr * Math.cos(am)).toFixed(1)}" y="${(cy + tr * Math.sin(am) + 13).toFixed(1)}" text-anchor="middle">${esc(kindName(k))}</text></g>`;
    });
    el.innerHTML = `<svg>${out}</svg>`;
    el.querySelectorAll('.sy-petal:not(.is-empty)').forEach((g) => {
      const pick = () => onPick(g.dataset.kind);
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
  });
  return fig;
}

// ------------------------------------------------------------------ when the new photos were taken
/** @param {Record<string, number>} months 'YYYY-MM' → photos */
/**
 * @param {Record<string, number>} months 'YYYY-MM' → photos
 * @param {(filter: { month?: string, year?: string }, title: string) => void} [onPick] a month or a year clicked: its photos
 */
export function captureCalendar(months, onPick) {
  const keys = Object.keys(months || {}).filter((k) => months[k] > 0).sort();
  if (!keys.length) return null;
  const last = Number(keys[keys.length - 1].slice(0, 4));
  const first = Math.max(Number(keys[0].slice(0, 4)), last - 9);   // ten years at most; older ones are summed in the bars
  const years = []; for (let y = first; y <= last; y++) years.push(y);
  const max = Math.max(...keys.map((k) => months[k]));
  const locale = getLocale();
  const monthName = (m, style) => new Intl.DateTimeFormat(locale, { month: style }).format(new Date(2020, m, 1));
  const top = keys.reduce((a, k) => (months[k] > months[a] ? k : a), keys[0]);
  const topName = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(Number(top.slice(0, 4)), Number(top.slice(5)) - 1, 1));
  const cell = (y, m) => {
    const n = months[`${y}-${String(m + 1).padStart(2, '0')}`] || 0;
    if (!n) return h('td.is-empty');
    const tone = 0.2 + 0.8 * Math.sqrt(n / max);
    const key = `${y}-${String(m + 1).padStart(2, '0')}`;
    const title = `${monthName(m, 'long')} ${y}`;
    return h(`td${tone > 0.58 ? '.is-deep' : ''}`, { style: `--tone: ${Math.round(tone * 100)}%` },
      h('button.sy-cal-cell', { type: 'button', 'data-month': key, title: `${title}: ${tn('sync.chart.cal.photos', n, { count: formatNumber(n) })} — ${t('sync.gallery.open')}`,
        onclick: () => onPick?.({ month: key }, new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(y, m, 1))) }, formatNumber(n)));
  };
  const byYear = new Map();
  for (const k of keys) { const y = Math.max(Number(k.slice(0, 4)), first); byYear.set(y, (byYear.get(y) || 0) + months[k]); }
  const ymax = Math.max(...byYear.values());
  return h('div.sy-cal',
    h('div.sy-cal-head', h('strong', t('sync.chart.cal.title')), h('span.muted', t('sync.chart.cal.most', { month: topName }))),
    h('div.sy-cal-body',
      h('div.sy-cal-scroll', h('table.sy-cal-grid',
        h('thead', h('tr', h('th'), Array.from({ length: 12 }, (_, m) => h('th', { scope: 'col', title: monthName(m, 'long') }, monthName(m, 'short').replace('.', ''))))),
        h('tbody', years.map((y) => h('tr', h('th', { scope: 'row' }, String(y)), Array.from({ length: 12 }, (_, m) => cell(y, m))))))),
      h('div.sy-cal-years', h('span.small.muted', t('sync.chart.cal.byYear')),
        [...byYear].map(([y, n]) => {
          const older = y === first && first > Number(keys[0].slice(0, 4));   // this row sums the older years too
          const parts = [h('span', older ? `≤${y}` : String(y)), h('i', { style: { width: `${(n / ymax) * 100}%` } }), h('strong', formatNumber(n))];
          return older ? h('div.sy-cal-year', parts)
            : h('button.sy-cal-year', { type: 'button', 'data-year': String(y), title: t('sync.gallery.open'), onclick: () => onPick?.({ year: String(y) }, String(y)) }, parts);
        }))));
}

// ------------------------------------------------------------------ the history
const METRICS = [
  { key: 'copied', label: 'sync.chart.m.copied', fmt: formatNumber },
  { key: 'synced', label: 'sync.chart.m.synced', fmt: formatNumber },
  { key: 'conflicts', label: 'sync.chart.m.conflicts', fmt: formatNumber },
  { key: 'labelsNew', label: 'sync.chart.m.labels', fmt: formatNumber },
  { key: 'bytes', label: 'sync.chart.m.bytes', fmt: formatBytes },
];

/**
 * One sync against the others: a scale a measure, the others small dots, the one chosen joined by a path.
 * @param {Array<{ id:number, totals:any }>} list @param {number} selId
 */
export function historyScales(all, selId) {
  // the simulations are not syncs: they are left out, but the one open is compared with the real ones
  const list = all.filter((r) => !r.totals?.simulated || r.id === selId);
  if (list.length < 2) return null;
  const sel = list.find((r) => r.id === selId) || list[0];
  return figure('sy-scales', 290, (el, W, H) => {
    const narrow = W < 460, L = narrow ? 6 : 128, Rr = narrow ? 6 : 112, top = narrow ? 34 : 22;
    const gapY = (H - top - 16) / (METRICS.length - 1);
    const val = (r, m) => Number(r.totals?.[m.key]) || 0;
    const x = (m, v) => { const mx = Math.max(1, ...list.map((r) => val(r, m))) * 1.06; return L + (W - L - Rr) * (v / mx); };
    const pts = METRICS.map((m, i) => [x(m, val(sel, m)), top + i * gapY]);
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const my = (pts[i - 1][1] + pts[i][1]) / 2; d += ` C${pts[i - 1][0].toFixed(1)} ${my}, ${pts[i][0].toFixed(1)} ${my}, ${pts[i][0].toFixed(1)} ${pts[i][1]}`; }
    let out = '<defs><filter id="sy-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter></defs>'
      + `<path class="sy-scales-path" d="${d}" filter="url(#sy-blur)"/>`;
    METRICS.forEach((m, i) => {
      const y = top + i * gapY, v = val(sel, m);
      const record = list.length >= 3 && v > 0 && list.every((r) => r === sel || val(r, m) < v);
      out += `<line class="sy-scales-line" x1="${L}" x2="${W - Rr}" y1="${y}" y2="${y}"/>`;
      for (const r of list) if (r !== sel) out += `<circle class="sy-scales-dot" cx="${x(m, val(r, m)).toFixed(1)}" cy="${y}" r="4"/>`;
      if (record) out += `<circle class="sy-scales-halo" cx="${pts[i][0].toFixed(1)}" cy="${y}" r="15" filter="url(#sy-blur)"/>`;
      out += `<circle class="sy-scales-cur" cx="${pts[i][0].toFixed(1)}" cy="${y}" r="${record ? 6 : 9}"/>`;
      const value = `${m.fmt(v)}${record ? ` · ${t('sync.chart.record')}` : ''}`;
      out += narrow
        ? `<text class="sy-scales-l" x="${L}" y="${y - 12}">${esc(t(m.label))}</text><text class="sy-scales-v${record ? ' is-record' : ''}" x="${W - Rr}" y="${y - 12}" text-anchor="end">${esc(value)}</text>`
        : `<text class="sy-scales-l" x="${L - 14}" y="${y + 4}" text-anchor="end">${esc(t(m.label))}</text><text class="sy-scales-v${record ? ' is-record' : ''}" x="${W - Rr + 14}" y="${y + 4}">${esc(value)}</text>`;
    });
    el.innerHTML = `<svg>${out}</svg>`;
  });
}

const LANES = 6;   // colours for the folders synced with the master; more folders share the last one

/**
 * The syncs as a line map, newest first: the master the trunk, each folder synced with it a line of its own that
 * comes into it at each of its syncs. A row is a button that opens that report.
 * @param {Array<{ id:number, at:number, master:string, source:string, totals:any }>} list newest first
 * @param {number|null} openId @param {(id:number) => void} onOpen
 */
export function historyMap(list, openId, onOpen) {
  const key = (p) => String(p || '').toLowerCase();
  const lanes = [];   // by the oldest sync of each folder, so a folder keeps its colour as syncs are added
  for (const r of [...list].reverse()) if (!lanes.includes(key(r.source))) lanes.push(key(r.source));
  const lane = (r) => Math.min(lanes.indexOf(key(r.source)), LANES - 1);
  const used = Math.min(lanes.length, LANES);
  const laneX = (i) => 9 + i * 16, trunk = 9 + used * 16 + 14, railW = trunk + 22;
  const ROW = 54, mid = ROW / 2;
  // the oldest row of each lane: its line runs from its newest sync down to there
  const lastRow = new Map(), firstRow = new Map();
  list.forEach((r, i) => { const l = lane(r); if (!firstRow.has(l)) firstRow.set(l, i); lastRow.set(l, i); });
  const masters = new Set(list.map((r) => key(r.master)));
  const maxN = Math.max(1, ...list.map((r) => (r.totals?.copied || 0) + (r.totals?.synced || 0)));
  const legend = h('div.sy-map-legend',
    lanes.slice(0, LANES).map((k, i) => {
      const r = list.find((x) => key(x.source) === k);
      return h('span', h(`i.sy-lane-${i}`), i === LANES - 1 && lanes.length > LANES ? t('sync.chart.otherFolders') : folderName(r?.source));
    }),
    h('span', h('i.sy-lane-master'), masters.size === 1 ? `☆ ${folderName(list[0]?.master)}` : t('sync.chart.master')));
  const rows = list.map((r, i) => {
    const l = lane(r), tt = r.totals || {}, n = (tt.copied || 0) + (tt.synced || 0);
    let svg = '';
    for (let j = 0; j < used; j++) {
      const a = firstRow.get(j), b = lastRow.get(j);
      if (a == null || i < a || i > b) continue;
      // the lane comes from below (older syncs) and ends at its newest one
      const y0 = i === a ? mid + 12 : 0, y1 = i === b ? mid + 12 : ROW;
      if (y1 > y0) svg += `<line class="sy-lane-${j}" x1="${laneX(j)}" x2="${laneX(j)}" y1="${y0}" y2="${y1}"/>`;
    }
    svg += `<line class="sy-map-trunk" x1="${trunk}" x2="${trunk}" y1="${i === 0 ? mid : 0}" y2="${ROW}"/>`;
    svg += `<path class="sy-lane-${l}" d="M${laneX(l)} ${mid + 12} C${laneX(l)} ${mid}, ${trunk - 12} ${mid}, ${trunk} ${mid}"/>`;
    const rad = Math.min(11, 4.5 + 6.5 * Math.sqrt(n / maxN));
    if (tt.conflicts) svg += `<circle class="sy-map-ring" cx="${trunk}" cy="${mid}" r="${rad + 4}"/>`;
    svg += `<circle class="sy-map-station sy-lane-${l}${tt.simulated ? ' is-sim' : ''}" cx="${trunk}" cy="${mid}" r="${rad}"/>`;
    return h(`button.sy-history-row.sy-map-row${openId === r.id ? '.active' : ''}`, { type: 'button', title: t('sync.history.open'), 'data-report': String(r.id), 'aria-pressed': String(openId === r.id), onclick: () => onOpen(r.id) },
      h('span.sy-map-rail', { style: { width: `${railW}px` }, html: `<svg width="${railW}" height="${ROW}" aria-hidden="true">${svg}</svg>` }),
      h('span.sy-map-text',
        h('span.sy-history-date', formatDate(r.at), ' ', h('span.muted', new Date(r.at).toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit' }))),
        h('span.sy-history-route', { title: `${r.source} → ${r.master}` }, folderName(r.source), masters.size > 1 ? ` → ${folderName(r.master)}` : ''),
        h('span.sy-history-counts',
          t('sync.history.row', { copied: formatNumber(tt.copied || 0), synced: formatNumber(tt.synced || 0) }),
          tt.conflicts ? h('span.sy-history-conflicts', tn('sync.history.conflicts', tt.conflicts)) : null,
          tt.simulated ? h('span.bk-tag.sy-history-sim', t('sync.sim.tag.history')) : null)));
  });
  return h('div.sy-map', legend, h('div.sy-map-rows', { style: `--rail: ${railW}px` }, rows));
}
