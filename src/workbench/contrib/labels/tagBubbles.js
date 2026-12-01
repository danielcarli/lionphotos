/*---------------------------------------------------------------------------------------------
 *  LionPhotos — labels as circles: the area of each bubble follows how many photos it has,
 *  the biggest dark in the middle, the others fitted around it from the biggest to the smallest.
 *--------------------------------------------------------------------------------------------*/

const NS = 'http://www.w3.org/2000/svg';
const COLORS = 5;
const measure = document.createElement('canvas').getContext('2d');

/** A label's colour stays the same from one drawing to the next. */
function hueOf(id) { let x = Number(id) || 0; x = ((x * 2654435761) >>> 0) % 9973; return x % COLORS; }

/** Stable pseudo-random numbers, so the same labels are always laid out the same way. */
function rng(seed) { let s = (seed % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

/** The lines and the size that fit a name inside a circle of radius r. */
function fit(name, r, family, extra) {
  const words = name.split(/\s+/).filter(Boolean);
  const cands = [[name]];
  for (let i = 1; i < words.length; i++) cands.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
  for (let i = 1; i < words.length - 1; i++) for (let j = i + 1; j < words.length; j++) cands.push([words.slice(0, i).join(' '), words.slice(i, j).join(' '), words.slice(j).join(' ')]);
  let best = { lines: [name], f: 8 };
  for (const lines of cands.slice(0, 24)) {
    let f = Math.min(r * 0.62, 60);
    for (; f >= 8; f -= 1) {
      measure.font = `700 ${f}px ${family}`;
      const lh = f * 1.02;
      const total = lines.length * lh + (extra ? f * 0.62 : 0);
      if (lines.every((l, i) => { const w = measure.measureText(l).width; const y = Math.abs(-total / 2 + lh * (i + 0.5)) + lh * 0.42; return (w / 2) ** 2 + y ** 2 <= (r * 0.86) ** 2; })) break;
    }
    if (f > best.f) best = { lines, f };
  }
  return best;
}

/** Where each bubble goes (no DOM): the biggest at the centre, then each the nearest free place on a spiral. */
export function layoutBubbles(entries, width) {
  const list = entries.slice().sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
  if (!list.length) return [];
  const family = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  const narrow = width < 600;
  const size = (e) => Math.max(1, e.count);
  const max = size(list[0]), min = size(list[list.length - 1]);
  const rMin = narrow ? 30 : 38;
  const rMax = Math.min(narrow ? 110 : 170, rMin + (narrow ? 26 : 42) * Math.log2(max / min || 1) + (max === min ? 0 : 8));
  const aspect = narrow ? 0.85 : Math.min(2.2, Math.max(1.1, width / 620));
  const rand = rng(list.reduce((k, e) => k + Number(e.id || 0), 7));
  const gap = narrow ? 3 : 4;
  const out = [];
  for (const e of list) {
    let r = max === min ? rMin + 6 : rMin + (rMax - rMin) * Math.sqrt((size(e) - min) / (max - min));
    let withCount = r > rMin * 1.25;
    let ft = fit(e.name, r, family, withCount);
    while (ft.f < (narrow ? 10 : 11.5) && r < rMax + 30) { r += 3; ft = fit(e.name, r, family, withCount); }
    withCount = withCount && ft.f * 0.42 >= 9;
    let x = 0, y = 0;
    if (out.length) {
      const a0 = rand() * Math.PI * 2;
      for (let s = 1; s < 30000; s++) {
        const a = a0 + s * 0.07, d = s * 0.35;
        x = Math.cos(a) * d * Math.sqrt(aspect); y = Math.sin(a) * d / Math.sqrt(aspect);
        if (out.every((p) => Math.hypot(p.x - x, p.y - y) >= p.r + r + gap)) break;
      }
    }
    const tilt = out.length && rand() < 0.4 ? (rand() < 0.5 ? -1 : 1) * (18 + rand() * 36) : 0;
    // its own colour, or the next one when a circle beside it already has it
    let hue = out.length ? hueOf(e.id) : -1;
    if (hue >= 0) {
      const near = new Set(out.filter((p) => Math.hypot(p.x - x, p.y - y) < p.r + r + gap * 4).map((p) => p.hue));
      for (let k = 0; k < COLORS && near.has(hue); k++) hue = (hue + 1) % COLORS;
    }
    out.push({ e, r, x, y, ft, withCount, tilt, family, hue });
  }
  return out;
}

/**
 * The bubbles as an SVG (one focusable group per label).
 * @param {{ id:number, name:string, count:number }[]} entries
 * @param {{ width:number, countText:(n:number)=>string, onOpen:(e)=>void, onMenu:(e, x:number, y:number)=>void, animate?:boolean }} o
 */
export function renderBubbles(entries, { width, countText, onOpen, onMenu, animate = false }) {
  const ps = layoutBubbles(entries, width);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', `tag-bubbles${animate ? ' is-anim' : ''}`);
  svg.setAttribute('role', 'list');
  if (!ps.length) return svg;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of ps) { const e = p.r; x0 = Math.min(x0, p.x - e); y0 = Math.min(y0, p.y - e); x1 = Math.max(x1, p.x + e); y1 = Math.max(y1, p.y + e); }
  const vw = x1 - x0 + 12, vh = y1 - y0 + 12;
  svg.setAttribute('viewBox', `${(x0 - 6).toFixed(1)} ${(y0 - 6).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
  // never drawn bigger than laid out (a few labels stay at their size, centred)
  svg.style.maxWidth = `${Math.ceil(vw)}px`;
  ps.forEach((p, i) => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', `tag-bubble ${p.hue < 0 ? 'is-top' : `bub-${p.hue}`}`);
    g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'listitem');
    g.setAttribute('data-tag', String(p.e.id));
    const label = `${p.e.name} — ${countText(p.e.count)}`;
    g.setAttribute('aria-label', label);
    const title = document.createElementNS(NS, 'title'); title.textContent = label; g.append(title);
    const pop = document.createElementNS(NS, 'g'); pop.setAttribute('class', 'tag-bubble-pop');
    if (animate) pop.style.animationDelay = `${Math.min(900, i * 24)}ms`;
    const s = document.createElementNS(NS, 'g'); s.setAttribute('class', 'tag-bubble-s');
    const shape = document.createElementNS(NS, 'path'); shape.setAttribute('class', 'tag-bubble-shape'); shape.setAttribute('d', `M${(-p.r).toFixed(1)} 0a${p.r.toFixed(1)} ${p.r.toFixed(1)} 0 1 0 ${(2 * p.r).toFixed(1)} 0a${p.r.toFixed(1)} ${p.r.toFixed(1)} 0 1 0 ${(-2 * p.r).toFixed(1)} 0Z`);
    s.append(shape);
    const tg = document.createElementNS(NS, 'g'); if (p.tilt) tg.setAttribute('transform', `rotate(${p.tilt.toFixed(1)})`);
    const { lines, f } = p.ft, lh = f * 1.02, extra = p.withCount ? f * 0.62 : 0, total = lines.length * lh + extra;
    lines.forEach((l, k) => {
      const t = document.createElementNS(NS, 'text'); t.textContent = l; t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', f.toFixed(1)); t.setAttribute('y', (-total / 2 + lh * (k + 0.5) + f * 0.36).toFixed(1)); tg.append(t);
    });
    if (p.withCount) {
      const t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'tag-bubble-n'); t.textContent = countText(p.e.count);
      t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', (f * 0.42).toFixed(1)); t.setAttribute('y', (total / 2 - extra * 0.15).toFixed(1)); tg.append(t);
    }
    s.append(tg); pop.append(s); g.append(pop);
    g.addEventListener('click', () => onOpen(p.e));
    g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onOpen(p.e); } });
    g.addEventListener('contextmenu', (ev) => { ev.preventDefault(); onMenu(p.e, ev.clientX, ev.clientY); });
    svg.append(g);
  });
  return svg;
}
