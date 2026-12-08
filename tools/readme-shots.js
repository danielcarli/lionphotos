/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The README screenshots (docs/screenshots/*.webp), taken from the demonstration collection that
// tools/make-demo.py builds from the public-domain photos credited in the README.
//   python3 tools/make-demo.py <demo>
//   LIONPHOTOS_FOLDER=<demo>/Photos LIONPHOTOS_CARD=<demo>/SD\ card LIONPHOTOS_OUT=<dir> npx electron tools/readme-shots.js [name…]
// Writes <name>.png into LIONPHOTOS_OUT (1440 × 900, City blue, English); convert them to WebP for docs/.
const path = require('path');
const fs = require('fs');
const os = require('os');

process.env.LIONPHOTOS_E2E = '1';
process.env.LIONPHOTOS_USER_DATA = process.env.LIONPHOTOS_USER_DATA || fs.mkdtempSync(path.join(os.tmpdir(), 'lionphotos-'));
const FOLDER = path.resolve(process.env.LIONPHOTOS_FOLDER || '');
const OUT = path.resolve(process.env.LIONPHOTOS_OUT || 'shots');
const ONLY = process.argv.slice(2).filter((a) => /^[a-z-]+$/.test(a) && !a.startsWith('-'));
fs.mkdirSync(OUT, { recursive: true });

const { app, BrowserWindow } = require('electron');
// the lens corrections and the adjustments are drawn with WebGL: the software renderer where there is no GPU
app.commandLine.appendSwitch('use-angle', 'swiftshader');
app.commandLine.appendSwitch('enable-unsafe-swiftshader');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
const CARD = process.env.LIONPHOTOS_CARD ? path.resolve(process.env.LIONPHOTOS_CARD) : '';
require('../src/code/electron-main/main.js');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

app.whenReady().then(async () => {
  let win;
  while (!(win = BrowserWindow.getAllWindows().find((w) => w.isVisible()))) await wait(100);
  win.setContentSize(1440, 900);
  const js = (code) => win.webContents.executeJavaScript(code);
  const ready = async () => { while (!(await js('!!window.__lionphotos').catch(() => false))) await wait(100); };
  await ready();
  await js(`localStorage.setItem('lionphotos.theme', 'city'); localStorage.setItem('lionphotos.locale', ${JSON.stringify(process.env.LIONPHOTOS_LOCALE || 'en')}); localStorage.setItem('lionphotos.photosLayout', 'grid'); localStorage.setItem('lionphotos.infoSections', JSON.stringify({ organize: true, adjust: true, describe: true, place: true })); localStorage.setItem('lionphotos.panel.tab', 'organize'); localStorage.setItem('lionphotos.infoMoreFields', '0'); localStorage.setItem('lionphotos.mode.place', 'map'); true`);
  win.webContents.reload(); await wait(1500); await ready();
  const S = 'window.__lionphotos.services';
  const shot = async (name, ms = 700) => {
    await wait(ms);
    // the title bar search opens its panel when it gets the focus: closed, except for its own screenshot
    if (name !== 'search') await js(`(() => { const i = document.querySelector('.titlebar .gs-input'), p = document.querySelector('.gs-panel'); if (document.activeElement === i) i.blur(); if (p) p.hidden = true; return true; })()`);
    await wait(150);
    const img = await win.capturePage();
    fs.writeFileSync(path.join(OUT, `${name}.png`), img.toPNG());
    console.log('shot', name);
  };
  const want = (name) => !ONLY.length || ONLY.includes(name);
  const step = async (name, code, ms) => {
    if (!want(name)) return;
    try { const r = await js(`(async () => { const s = ${S}; const w = (ms) => new Promise((r) => setTimeout(r, ms)); const info = (open) => { const v = window.__lionphotos.views.photos; if (v.infoOpen !== open) v.toggleInfo(); }; ${code} })()`); if (r) console.log(name, JSON.stringify(r)); await shot(name, ms); } catch (err) { console.log('FAILED', name, err.message); }
    // back to a quiet state: no dialog, menu or viewer left open
    await js(`(() => { const s = ${S}; document.querySelectorAll('.cm-overlay, .context-menu, .menu-overlay').forEach((x) => x.remove()); if (s.viewer.isOpen) s.viewer.close(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return true; })()`).catch(() => {});
    await wait(300);
  };

  await js(`${S}.library.open(${JSON.stringify(FOLDER)}).then(() => true)`);
  for (let i = 0; i < 900; i++) {
    const done = await js(`${S}.thumbs.status.thumbPending === 0 && ${S}.library.items.length > 0 && ${S}.library.items.every((x) => x.thumb !== 0)`);
    if (done) break;
    await wait(200);
  }

  // the catalog of the demonstration: an album per trip, with its description; a few photos described,
  // marked and adjusted; the places written by hand where the photo has no GPS; two in the Limbo
  console.log('setup', JSON.stringify(await js(`(async () => {
    const s = ${S}, L = s.labels, lib = s.library, sep = lib.sep;
    const by = (re) => lib.items.filter((x) => re.test(x.folder + sep + x.name)).sort((a, b) => a.name.localeCompare(b.name));
    const ALBUMS = {
      'Night sky': ['Night sky', 'Stars, the Milky Way and the Moon over long exposures.'],
      'Architecture': ['Architecture', 'Towers seen from the street and from above — glass, steel and stone.'],
      'Costa Rica': ['Costa Rica', 'Beaches of the Pacific and the Caribbean, sunsets and the green of the coast.'],
      'Rome': ['Rome', 'A week between the Colosseum and the Forum — arches, columns and the light of the afternoon.'],
      'Lisbon': ['Lisbon', 'Viewpoints over the red roofs of Alfama, the Santa Justa lift and the river.'],
      'Kyoto': ['Kyoto', 'Temples, gates and gardens, and a tower over the city at night.'],
    };
    const ids = {};
    for (const [k, [name, notes]] of Object.entries(ALBUMS)) {
      const id = await L.save({ type: 'album', name, notes });
      ids[k] = id;
      await L.link({ ids: lib.items.filter((x) => x.folder.endsWith('-' + k)).map((x) => x.id), add: [id] });
    }
    const garda = by(/^2026[\\\\/]/);
    ids.garda = await L.save({ type: 'album', name: 'Lake Garda', notes: 'Limone and the cliffs over the lake, from the water and from the road.' });
    await L.link({ ids: garda.map((x) => x.id), add: [ids.garda] });
    await lib.describe(garda.map((x) => x.id), { edits: { city: 'Desenzano del Garda', state: 'Lombardy', country: 'Italy' } }, { history: false });
    const cr = by(/Costa Rica/);
    await lib.describe(cr.filter((x) => !x.lat).map((x) => x.id), { edits: { city: 'San José', country: 'Costa Rica' } }, { history: false });
    // the Colosseum at night, described
    const rome = by(/Rome/);
    const night = rome.find((x) => /20231027/.test(x.name)) || rome[0];
    await lib.describe([night.id], { caption: 'Colosseum by night – Rome', alt: 'The Colosseum at night, its arches lit in warm yellow against a dark sky.', edits: { headline: 'The Colosseum after dark', city: 'Rome', state: 'Lazio', country: 'Italy', keywords: ['Colosseum', 'night', 'Rome'] } }, { history: false });
    // marks: the best ones with a star, some OK
    const all = lib.items.filter((x) => !/Backup antigo/.test(x.folder)).sort((a, b) => a.name.localeCompare(b.name));
    const great = all.filter((_, i) => i % 3 === 0).map((x) => x.id), ok = all.filter((_, i) => i % 5 === 1).map((x) => x.id);
    await lib.setMark(great, 1); await lib.setMark(ok, 2);
    // a photo of Lisbon in black and white
    const lis = by(/Lisbon/);
    const tall = lis.find((x) => x.h > x.w) || lis[1];
    await lib.describe([tall.id], { adjust: { bw: 1, contrast: 30, vignette: -35 } }, { history: false });
    // labels: a few themes that cross the trips
    const TAGS = { Sunset: /Costa Rica|^2026/, Sea: /Costa Rica|Lisbon/, Night: /Night sky|Kyoto/, Towers: /Architecture/, 'To print': /Rome|Lake Garda|^2026/ };
    for (const [name, re] of Object.entries(TAGS)) {
      const id = await L.save({ type: 'tag', name });
      const list = lib.items.filter((x) => re.test(x.folder.split(sep).pop() || x.folder) || re.test(x.folder)).filter((_, i) => i % 2 === 0);
      await L.link({ ids: list.map((x) => x.id), add: [id] });
    }
    // two in the Limbo
    await lib.setMark(by(/Night sky/).slice(-2).map((x) => x.id), 3);
    return { albums: Object.keys(ids).length, items: lib.items.length, night: night.name, tall: tall.name, garda: garda.length, cr: cr.length };
  })()`)));
  await wait(800);

  await step('photos-timeline', `info(false); s.layout.openView('photos'); s.library.clearSelection(); return null;`);
  await step('photos-grid', `
    info(true); s.layout.openView('photos');
    const it = s.library.items.find((x) => /20231027/.test(x.name));
    s.library.setSelection([it.id]); window.__lionphotos.views.photos.focusId = it.id;
    return { it: it.name };`);
  await step('photos-list', `
    info(false); s.library.clearSelection(); localStorage.setItem('lionphotos.photosLayout', 'list'); const v = window.__lionphotos.views.photos; v.mode = 'list'; v.render(); return null;`);
  await js(`(() => { localStorage.setItem('lionphotos.photosLayout', 'grid'); const v = window.__lionphotos.views.photos; v.mode = 'grid'; v.render(); return true; })()`);
  await step('collections', `s.library.clearSelection(); s.layout.openView('collections'); return null;`, 1200);
  await step('albums', `s.library.clearSelection(); localStorage.setItem('lionphotos.mode.album', 'grid'); s.layout.openView('album'); return null;`);
  await step('places-map', `s.layout.openView('place'); return null;`, 2500);
  await step('duplicates', `s.layout.openView('duplicates'); await s.duplicates.find(); return null;`, 1500);

  await step('photos-menu', `
    info(true); s.layout.openView('photos');
    const its = s.library.view().filter((x) => /20261(10|11|12)/.test(x.name)).slice(0, 3);
    s.library.setSelection(its.map((x) => x.id)); await w(400);
    [...document.querySelectorAll('.view-photos button')].find((b) => b.textContent.trim() === 'More')?.click(); await w(400);
    const file = [...document.querySelectorAll('.ctx-menu .ctx-item')].find((b) => b.querySelector('.ctx-label')?.textContent.startsWith('File'));
    file?.dispatchEvent(new MouseEvent('mouseenter')); await w(300);
    return { menu: document.querySelectorAll('.ctx-menu').length };`);
  await step('search', `
    info(false); s.library.clearSelection(); s.layout.openView('photos');
    const input = document.querySelector('.titlebar .gs-input'); input.focus(); await w(100);
    input.value = 'colos'; input.dispatchEvent(new Event('input')); await w(600); return null;`);
  await js(`(() => { const i = document.querySelector('.titlebar .gs-input'); i.value = ''; i.dispatchEvent(new Event('input')); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); i.blur(); const p = document.querySelector('.gs-panel'); if (p) p.hidden = true; return true; })()`);
  await step('highlights', `s.library.clearSelection(); localStorage.setItem('lionphotos.mode.album', 'showcase'); s.layout.openView('photos'); s.layout.openView('album'); return null;`, 1500);
  await step('album', `info(false); localStorage.setItem('lionphotos.mode.album', 'grid'); const rome = s.labels.ofType('album').find((l) => l.name === 'Rome'); s.library.openLabel(rome.id, 'album'); s.layout.openView('photos'); return null;`, 1500);
  await js(`${S}.library.closeLabel(); true`);
  await step('viewer', `
    s.layout.openView('photos'); localStorage.setItem('lionphotos.panel.tab', 'adjust');
    const list = s.library.view(); const i = list.findIndex((x) => x.name === 'IMG_20240609_002.jpg');
    s.viewer.infoOpen = true; localStorage.setItem('lionphotos.viewerInfo', '1'); s.viewer.open(list, i);
    for (let k = 0; k < 40 && !document.querySelector('.vw-stage img.vw-media.loaded'); k++) await w(100); return null;`, 1500);
  await step('lens', `
    const list = s.library.view(); const it = list.find((x) => /Architecture/.test(x.folder) && x.h > x.w) || list.find((x) => /Architecture/.test(x.folder));
    await s.library.describe([it.id], { adjust: { manVert: 35, manDist: 10 } }, { history: false });
    localStorage.setItem('lionphotos.adjustGroups', JSON.stringify({ light: false, lens: true, lensManual: true }));
    s.viewer.open(list, list.indexOf(it));
    for (let k = 0; k < 40 && !document.querySelector('.vw-stage img.vw-media.loaded'); k++) await w(100);
    await w(400); const head = [...document.querySelectorAll('.viewer button, .viewer summary, .viewer div')].find((el) => el.childElementCount <= 2 && /^Lens/.test(el.textContent.trim()) && el.textContent.trim().length < 8);
    head?.scrollIntoView({ block: 'start' }); return { it: it.name, head: !!head };`, 1500);
  await step('crop', `
    const list = s.library.view(); const it = list.find((x) => /Costa Rica/.test(x.folder) && x.w > x.h && /2017/.test(x.name)) || list.find((x) => /Costa Rica/.test(x.folder));
    s.viewer.open(list, list.indexOf(it));
    for (let k = 0; k < 40 && !document.querySelector('.vw-stage img.vw-media.loaded'); k++) await w(100);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    for (let k = 0; k < 40 && !document.querySelector('.crop-ed'); k++) await w(100);
    document.querySelector('.crop-social[data-ratio="igPortrait"]')?.click(); return { it: it.name };`, 1200);
  await js(`(() => { document.querySelector('.crop-ed .crop-cancel, .crop-ed .btn-secondary')?.click(); return true; })()`); await wait(300);
  await step('metadata', `
    s.viewer.isOpen && s.viewer.close(); localStorage.setItem('lionphotos.panel.tab', 'describe'); localStorage.setItem('lionphotos.infoMoreFields', '1');
    info(true); s.layout.openView('photos'); const it = s.library.items.find((x) => /20231027/.test(x.name));
    s.library.setSelection([it.id]); window.__lionphotos.views.photos.focusId = it.id; await w(400);
    const sc = document.querySelector('.info-panel .ip-body, .info-panel .panel-scroll, .info-panel'); return null;`, 1000);
  await step('export', `
    const its = s.library.view().filter((x) => /Costa Rica/.test(x.folder)).slice(0, 6);
    s.library.setSelection(its.map((x) => x.id)); await w(300);
    const m = await import('../contrib/export/exportPhotos.js'); m.exportPhotos(s, its); await w(800); return null;`, 1000);
  await step('reorganize', `
    s.library.clearSelection(); s.layout.openView('organize'); await w(400);
    document.querySelector('.reorg-intro .btn-primary')?.click();
    for (let k = 0; k < 100 && !document.querySelector('.reorg-sections'); k++) await w(100); return null;`, 1200);

  // Sync and Backup: an SD card with photos the collection has, some it lacks and one it keeps in another folder
  if (CARD) {
    await step('sync', `
      s.library.clearSelection(); s.sync.set({ master: s.library.root, source: ${JSON.stringify(CARD)}, exact: false });
      s.layout.openView('sync'); await w(300); s.sync.analyze();
      for (let k = 0; k < 300 && !s.sync.result; k++) await w(100);
      await w(500); return { copy: s.sync.result?.copy?.count };`, 1200);
    await step('sync-report', `
      const v = await s.host.ops.prepare('syncMaster', { session: s.sync.result.session });
      s.sync.syncing = { session: s.sync.result.session, done: 0, failed: 0, total: v.count, bytesDone: 0, bytesTotal: v.bytes, masterOpen: true };
      await s.host.ops.commit(v.id, v.code);
      for (let k = 0; k < 300 && !s.sync.last; k++) await w(100);
      await w(1500); document.querySelectorAll('.toast').forEach((x) => x.remove());
      document.querySelector('.view-sync .sy-report')?.scrollIntoView({ block: 'start' }); return { last: !!s.sync.last };`, 1500);
  }

  if (process.env.LIONPHOTOS_KEEP) return;
  app.quit();
});
