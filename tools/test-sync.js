/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// "Sync with the master": another folder's catalog merged into the master's — labels, links, each photo's
// data, and the editing conflicts (both editions kept, the most recent in use). Run: node tools/test-sync.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { mergeCatalogs, compareEditions } = require('../src/platform/library/node/catalogMerge');
const { LibraryDatabase } = require('../src/platform/library/node/libraryDatabase');
const { exportCatalog, importCatalog } = require('../src/platform/library/node/portableCatalog');

let failed = 0;
const check = (what, ok, info = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); if (!ok) failed++; };
const names = { master: 'Master', source: 'Laptop' };

// ---- two editions of one photo, field by field
{
  const r = compareEditions(
    { mark: 1, caption: 'A', adjust: { exposure: 10 }, edit: { headline: 'H', city: 'Rome' } },
    { mark: 1, caption: 'B', alt: 'alt text', adjust: { exposure: 10 }, edit: { headline: 'H', city: 'Roma', keywords: ['x'] } });
  check('what only the other has is brought; what differs is a conflict; the same is neither',
    r.brought.join() === 'alt,edit.keywords' && r.conflicts.join() === 'caption,edit.city' && r.mine.alt === 'alt text' && r.mine.caption === 'A' && r.theirs.caption === 'B'
    && r.theirs.edit.city === 'Roma' && r.mine.edit.city === 'Rome' && r.theirs.edit.keywords[0] === 'x' && r.theirs.mark === 1, r);
  const a = compareEditions({ adjust: { exposure: 10, contrast: 5 } }, { adjust: { contrast: 5, exposure: 10 } });
  check('the same adjustments written in another order are the same', !a.conflicts.length && !a.brought.length, a);
  const b = compareEditions({ adjust: { exposure: 10 } }, { adjust: { exposure: 10, contrast: 5 } });
  check('adjustments are one thing: a different look is a conflict, never half of each', b.conflicts.join() === 'adjust' && b.mine.adjust.contrast === undefined && b.theirs.adjust.contrast === 5, b);
}

// ---- the catalogs
const master = {
  format: 1, updatedAt: 1000, rev: 4,
  labels: [{ uid: 'a1', type: 'album', name: 'Rome', parent: null, notes: null, created: 1, info: null, cover: null }, { uid: 'p1', type: 'person', name: 'Ana', parent: null, notes: null, created: 1, info: null, cover: null }],
  links: [['a1', 'file', 'Trip/1.jpg']],
  items: { 'Trip/1.jpg': { mark: 1, caption: 'Master caption', adjust: { exposure: 10 }, at: 5000 }, 'Trip/2.jpg': { mark: 2, at: 9000 }, 'Trip/3.jpg': { caption: 'only here' } },
};
const source = {
  format: 1, updatedAt: 2000,
  labels: [
    { uid: 'zz', type: 'album', name: 'rome', parent: 'pr', notes: 'from the laptop', created: 2, info: null, cover: 'Copy/1.jpg' },  // the master's album, by name
    { uid: 'pr', type: 'project', name: 'Client X', parent: null, notes: null, created: 2, info: null, cover: null },
    { uid: 'p1', type: 'person', name: 'Ana Maria', parent: null, notes: null, created: 2, info: null, cover: null },                 // the master's person, by id
    { uid: 'n1', type: 'tag', name: 'print', parent: null, notes: null, created: 2, info: null, cover: null },
    { uid: 'f1', type: 'album', name: 'New folder album', parent: null, notes: null, created: 2, info: null, cover: null },
    { uid: 'f2', type: 'album', name: 'Old folder album', parent: null, notes: null, created: 2, info: null, cover: null },
  ],
  links: [['zz', 'file', 'Copy/1.jpg'], ['n1', 'file', 'Copy/new.jpg'], ['p1', 'face', 'Copy/new.jpg'], ['n1', 'file', 'gone.jpg'],
    ['f1', 'folder', 'Fresh'], ['f1', 'exclude', 'Fresh/b.jpg'], ['f2', 'folder', 'Copy'], ['f2', 'exclude', 'Copy/2.jpg']],
  items: {
    'Copy/1.jpg': { mark: 1, caption: 'Laptop caption', alt: 'a description', adjust: { exposure: 30 }, at: 8000 },   // newer than the master's
    'Copy/2.jpg': { mark: 1, at: 3000 },                                                                              // older than the master's
    'Copy/new.jpg': { mark: 1, caption: 'new photo', adjust: { contrast: 12 }, at: 7000 },
    'Copy/3.jpg': { edit: { headline: 'A headline' } },                                                               // no date: the catalog's
    'gone.jpg': { mark: 1 },
  },
};
// where each of the other folder's photos is in the master (same content elsewhere, or copied to the same place)
const map = new Map([['copy/1.jpg', 'Trip/1.jpg'], ['copy/2.jpg', 'Trip/2.jpg'], ['copy/3.jpg', 'Trip/3.jpg'], ['copy/new.jpg', 'Copy/new.jpg'], ['fresh/a.jpg', 'Fresh/a.jpg'], ['fresh/b.jpg', 'Fresh/b.jpg']]);
const newFolders = new Set(['copy', 'fresh']);
const before = JSON.stringify(master);
const { catalog, stats } = mergeCatalogs({ master, source, map, newFolders, names, now: 12345 });

check('the master given is not changed (a new catalog comes back)', JSON.stringify(master) === before);
const lab = (uid) => catalog.labels.find((l) => l.uid === uid);
check('labels: the same one by its id or by kind and name (any case); the others are new, with their project',
  catalog.labels.length === 6 && lab('a1').name === 'Rome' && lab('a1').notes === 'from the laptop' && lab('a1').parent === 'pr' && lab('a1').cover === 'Trip/1.jpg'
  && lab('p1').name === 'Ana' && !lab('zz') && lab('n1') && lab('pr') && stats.labelsNew === 4 && stats.labels.album === 2 && stats.labels.tag === 1 && stats.labels.project === 1, { labels: catalog.labels, stats });
const has = (uid, kind, rel) => catalog.links.some((l) => l[0] === uid && l[1] === kind && l[2] === rel);
check('links follow the photos to where they are in the master; a photo that is not there takes none',
  has('a1', 'file', 'Trip/1.jpg') && has('n1', 'file', 'Copy/new.jpg') && has('p1', 'face', 'Copy/new.jpg') && !catalog.links.some((l) => l[2] === 'gone.jpg') && catalog.links.filter((l) => l[0] === 'a1').length === 1, catalog.links);
check('a label on a folder new in the master stays on the folder, with what was taken out of it',
  has('f1', 'folder', 'Fresh') && has('f1', 'exclude', 'Fresh/b.jpg') && !has('f1', 'file', 'Fresh/a.jpg'), catalog.links.filter((l) => l[0] === 'f1'));
// "Copy" is new as a folder too here; make it an old one and merge again
{
  const r = mergeCatalogs({ master, source, map, newFolders: new Set(['fresh']), names, now: 1 });
  const h = (uid, kind, rel) => r.catalog.links.some((l) => l[0] === uid && l[1] === kind && l[2] === rel);
  check('a label on a folder the master already had goes to that folder\'s photos one by one (not the ones taken out)',
    !h('f2', 'folder', 'Copy') && h('f2', 'file', 'Trip/1.jpg') && h('f2', 'file', 'Copy/new.jpg') && h('f2', 'file', 'Trip/3.jpg') && !h('f2', 'file', 'Trip/2.jpg') && !h('f2', 'exclude', 'Trip/2.jpg'), r.catalog.links.filter((l) => l[0] === 'f2'));
}
const i1 = catalog.items['Trip/1.jpg'], i2 = catalog.items['Trip/2.jpg'], i3 = catalog.items['Trip/3.jpg'], inew = catalog.items['Copy/new.jpg'];
check('edited differently on both sides, the other more recent: its edition is in use, the master\'s is kept beside it',
  i1.caption === 'Laptop caption' && i1.adjust.exposure === 30 && i1.alt === 'a description' && i1.at === 8000 && i1.from === 'Laptop'
  && i1.editions.length === 1 && i1.editions[0].data.caption === 'Master caption' && i1.editions[0].data.adjust.exposure === 10 && i1.editions[0].from === 'Master' && i1.editions[0].at === 5000
  && i1.editions[0].data.alt === 'a description', i1);
check('edited differently, the master more recent: the master\'s stays in use, the other is kept beside it',
  i2.mark === 2 && i2.at === 9000 && i2.from === 'Master' && i2.editions.length === 1 && i2.editions[0].data.mark === 1 && i2.editions[0].from === 'Laptop', i2);
check('what only the other has is simply brought (no conflict)', i3.caption === 'only here' && i3.edit.headline === 'A headline' && !i3.editions && !i3.from, i3);
check('a photo new in the master comes with what was made of it', inew.caption === 'new photo' && inew.adjust.contrast === 12 && inew.at === 7000 && !inew.editions && !catalog.items['gone.jpg'], inew);
check('what is told: 2 conflicts with their fields and which is newer, 1 adopted, 1 merged; a catalog with editions is format 2',
  stats.conflicts.length === 2 && stats.conflicts[0].rel === 'Trip/1.jpg' && stats.conflicts[0].fields.join() === 'caption,adjust' && stats.conflicts[0].newer === 'source'
  && stats.conflicts[1].fields.join() === 'mark' && stats.conflicts[1].newer === 'master' && stats.adopted === 1 && stats.merged === 1 && catalog.format === 2 && catalog.updatedAt === 12345, stats);

// ---- the log of the sync: for each photo, what it got (the report of the sync is made of it)
{
  const log = (rel) => stats.log.find((x) => x.rel === rel);
  const l1 = log('Trip/1.jpg'), l2 = log('Trip/2.jpg'), l3 = log('Trip/3.jpg'), ln = log('Copy/new.jpg'), fa = log('Fresh/a.jpg');
  const fields = (x) => (x?.data || []).map((d) => d.field).join();
  check('the log: a conflict with its fields and which edition is in use, and what came without one; what was brought, field by field',
    l1?.conflict?.newer === 'source' && l1.conflict.fields.join() === 'caption,adjust' && fields(l1) === 'alt' && l2?.conflict?.newer === 'master' && !l2.data.length
    && fields(l3) === 'edit.headline' && l3.data[0].value === 'A headline' && !l3.conflict
    && fields(ln) === 'mark,caption,adjust.contrast' && ln.data[1].value === 'new photo' && ln.data[2].value === 12, stats.log);
  check('the log: the labels each photo got (the person of a face too), one entry a photo, none for a photo that is not in the master',
    ln.labels.some((l) => l.type === 'person' && l.name === 'Ana') && ln.labels.some((l) => l.type === 'tag' && l.name === 'print')
    && fa?.labels.length === 1 && fa.labels[0].name === 'New folder album' && !log('Fresh/b.jpg') && !log('gone.jpg') && new Set(stats.log.map((x) => x.rel)).size === stats.log.length, stats.log);
  check('the log: the labels made in the master, by kind and name', stats.added.length === 4 && stats.added.every((l) => l.type && l.name) && stats.added.some((l) => l.type === 'project'), stats.added);
}

// ---- synced again: nothing new
{
  const again = mergeCatalogs({ master: catalog, source, map, newFolders, names, now: 2 });
  check('the same sync again brings nothing: no new conflict, label or link',
    !again.stats.conflicts.length && again.stats.known === 1 && !again.stats.labelsNew && !again.stats.links && !again.stats.adopted && !again.stats.merged
    && again.catalog.items['Trip/1.jpg'].editions.length === 1 && again.catalog.items['Trip/2.jpg'].editions.length === 1, again.stats);
}

// ---- through a real catalog: the editions travel with the folder, another is used, the conflict is settled
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-sync-'));
  const root = path.join(tmp, 'Master');
  const db = new LibraryDatabase(path.join(tmp, 'catalog.db'));
  const rootId = db.db.prepare('INSERT INTO roots(path, scan_seq) VALUES (?, 1) RETURNING id').get(root).id;
  const ins = db.db.prepare("INSERT INTO media(path, root_id, folder, name, ext, kind, size, mtime, seen) VALUES (?, ?, ?, ?, 'jpg', 1, 10, 5, 1) RETURNING id");
  const id = {};
  for (const rel of ['Trip/1.jpg', 'Trip/2.jpg', 'Trip/3.jpg', 'Copy/new.jpg']) id[rel] = ins.get(path.join(root, ...rel.split('/')), rootId, path.dirname(rel), path.basename(rel)).id;
  const res = importCatalog(db.db, root, rootId, catalog, null);
  const row = (rel) => db.listByIds([id[rel]])[0];
  check('read into a computer\'s catalog: the photos with a conflict are flagged, the others are not',
    res.items === 4 && row('Trip/1.jpg').ev === 1 && row('Trip/2.jpg').ev === 1 && row('Trip/3.jpg').ev === 0 && row('Copy/new.jpg').ev === 0 && row('Trip/1.jpg').cap === 'Laptop caption', res);
  const e = db.editionsOf(id['Trip/1.jpg']);
  check('a photo\'s editions: the one in use (the most recent) and the other', e.current.data.caption === 'Laptop caption' && e.current.from === 'Laptop' && e.current.at === 8000 && e.others.length === 1 && e.others[0].from === 'Master', e);
  db.useEdition(id['Trip/1.jpg'], 0);
  const e2 = db.editionsOf(id['Trip/1.jpg']);
  check('using the other edition swaps them (the adjustments too)', e2.current.data.caption === 'Master caption' && JSON.parse(row('Trip/1.jpg').aj).exposure === 10 && e2.current.from === 'Master'
    && e2.others[0].data.caption === 'Laptop caption' && e2.others[0].from === 'Laptop' && row('Trip/1.jpg').ev === 1, e2);
  const out = exportCatalog(db.db, root, rootId).catalog;
  check('written back to the folder: format 2, the editions with the photo, when each was made',
    out.format === 2 && out.items['Trip/1.jpg'].editions.length === 1 && out.items['Trip/1.jpg'].from === 'Master' && out.items['Trip/1.jpg'].at === 5000 && out.items['Trip/2.jpg'].editions.length === 1, out.items['Trip/1.jpg']);
  db.dropEditions(id['Trip/2.jpg']);
  check('settled: only the edition in use stays, the photo is no longer flagged', row('Trip/2.jpg').ev === 0 && row('Trip/2.jpg').mark === 2 && !db.editionsOf(id['Trip/2.jpg']).others.length);
  const settledOut = exportCatalog(db.db, root, rootId).catalog;
  const next = mergeCatalogs({ master: settledOut, source, map, newFolders, names, now: 3 });
  check('the next sync with the same folder does not bring a settled conflict back (but a new edit there would)',
    next.stats.settled === 1 && !next.stats.conflicts.some((c) => c.rel === 'Trip/2.jpg') && !next.catalog.items['Trip/2.jpg'].editions, { stats: next.stats, item: next.catalog.items['Trip/2.jpg'] });
  const changed = JSON.parse(JSON.stringify(source)); changed.items['Copy/2.jpg'] = { mark: 3, at: 99999 };
  const next2 = mergeCatalogs({ master: settledOut, source: changed, map, newFolders, names, now: 4 });
  check('…and a new edit there is a new conflict', next2.stats.conflicts.some((c) => c.rel === 'Trip/2.jpg' && c.newer === 'source') && next2.catalog.items['Trip/2.jpg'].mark === 3, next2.stats);
  db.dropEditions(id['Trip/1.jpg']);
  const plain = exportCatalog(db.db, root, rootId).catalog;
  check('with no conflict left the catalog is format 1 again (older versions read it); what was settled is remembered', plain.format === 1 && !plain.items['Trip/1.jpg'].editions && plain.items['Trip/1.jpg'].settled.length === 1, plain.items['Trip/1.jpg']);
  // the edition kept there was the master's (used above): the laptop's, not kept, does not come back either
  const back = mergeCatalogs({ master: plain, source, map, newFolders, names, now: 7 });
  check('an edition swapped out and then not kept does not come back either', !back.stats.conflicts.length && back.stats.settled === 2 && back.catalog.items['Trip/1.jpg'].caption === 'Master caption', back.stats);
  // a mark set now is stamped: the next sync knows which edition is the most recent
  const t0 = Date.now();
  db.setMark([id['Trip/3.jpg']], 1);
  check('a change made here is dated', exportCatalog(db.db, root, rootId).catalog.items['Trip/3.jpg'].at >= t0);
  db.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---- faces come with the photos the master had none for
{
  const sourceFaces = { format: 1, faces: { 'Copy/new.jpg': [{ box: [0, 0, 0.1, 0.1], person: 'p1', status: 2, descriptor: 'AAAA' }], 'Copy/1.jpg': [{ box: [0, 0, 0.2, 0.2], person: 'zz-unknown', status: 2, descriptor: 'BBBB' }] },
    scans: { face: { 'Copy/new.jpg': [10, 5, 1], 'Copy/1.jpg': [10, 5, 1] }, scene: { 'Copy/new.jpg': [10, 5, 0, 'x'] } } };
  const masterFaces = { format: 1, faces: { 'Trip/1.jpg': [{ box: [0, 0, 0.3, 0.3], person: null, status: 0, descriptor: 'CCCC' }] }, scans: { face: { 'Trip/1.jpg': [10, 5, 1] } } };
  const r = mergeCatalogs({ master, masterFaces, source, sourceFaces, map, newFolders, names, now: 5 });
  check('faces: brought for the photos the master had not looked at (who it is follows), left alone where it had',
    r.faces.faces['Copy/new.jpg'].length === 1 && r.faces.faces['Copy/new.jpg'][0].person === 'p1' && r.faces.faces['Copy/new.jpg'][0].status === 2
    && r.faces.faces['Trip/1.jpg'].length === 1 && r.faces.faces['Trip/1.jpg'][0].descriptor === 'CCCC' && r.faces.scans.face['Copy/new.jpg'] && r.faces.scans.scene['Copy/new.jpg'] && r.stats.faces === 1, r.faces);
}

// ---- a master that never had a catalog
{
  const r = mergeCatalogs({ master: null, source, map, newFolders, names, now: 6 });
  check('a master with no catalog yet gets one', r.catalog.labels.length === 6 && r.catalog.items['Trip/1.jpg'].caption === 'Laptop caption' && !r.stats.conflicts.length && r.stats.adopted === 4 && r.catalog.format === 1, r.stats);
}

// ---- what a photo of a report got, by kind (the wheel of the report)
{
  const { changeKinds } = require('../src/platform/backup/electron-main/syncMainService');
  const k = changeKinds({ data: [{ field: 'mark', value: 1 }, { field: 'caption', value: 'x' }, { field: 'edit.headline', value: 'y' }, { field: 'adjust.exposure', value: 3 }, { field: 'adjust.contrast', value: 2 }],
    labels: [{ type: 'album', name: 'A' }, { type: 'album', name: 'B' }, { type: 'person', name: 'Ana' }], faces: 2 });
  check('the kinds of change of a photo: each once (two albums are one "album", two adjustments one "adjust")', [...k].sort().join() === 'adjust,album,face,mark,person,text', [...k]);
  check('a photo that got nothing has no kind', changeKinds({ data: [], labels: [], faces: 0 }).size === 0);
}

console.log(failed ? `${failed} check(s) failed` : 'all sync checks passed');
process.exit(failed ? 1 : 0);
