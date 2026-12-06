/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// "Sync with the master": the catalog of another folder (its .lionphotos) brought into the master's. Nothing
// of the master is taken away — what the other folder made of its photos is added:
//   - labels (albums, projects, people, pets, places, the person's own): the same one by its id, or one of the
//     same kind and name; the others are new. Their links follow the photos to where they are in the master.
//   - each photo's own data (mark, description, audio description, author, headline, place, keywords…,
//     adjustments and crop): what only one side has is kept; what both have and is the same is one thing;
//   - what both have and is DIFFERENT is an editing conflict: both editions are kept. The most recent one is
//     the one in use; the other waits beside it (item.editions) until the person looks at them and picks.
//   - faces and what the recognizers already looked at, for the photos the master had none for.
// A pure function over the two catalogs (plain objects, as in catalog.json and faces.json): no disk, no database.
'use strict';
const crypto = require('crypto');

const SIMPLE = ['mark', 'caption', 'alt', 'credit'];
const lower = (rel) => String(rel ?? '').normalize('NFC').toLowerCase();
const sorted = (v) => {
  if (Array.isArray(v)) return v.map(sorted);
  if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v).sort()) o[k] = sorted(v[k]); return o; }
  return v;
};
/** The same value written the same way (keys in order). */
const canon = (v) => JSON.stringify(sorted(v));
const has = (v) => !(v === undefined || v === null || v === '' || v === 0 || (Array.isArray(v) ? !v.length : typeof v === 'object' && !Object.keys(v).length));
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/** A photo's own data (an edition's): only what has a value. */
function dataOf(item) {
  const d = {};
  for (const k of [...SIMPLE, 'edit', 'adjust']) if (has(item?.[k])) d[k] = clone(item[k]);
  return d;
}
/**
 * A photo's data as a flat list of { field, value } — mark, caption…, edit.headline…, adjust.exposure… — for
 * the report of a sync (`only`: the fields brought, "adjust" standing for every adjustment). Long texts are cut.
 */
function flatValues(data, only = null) {
  const out = [];
  const cut = (v) => (typeof v === 'string' && v.length > 200 ? v.slice(0, 200) + '…' : Array.isArray(v) ? v.slice(0, 40) : v && typeof v === 'object' ? true : v);
  const want = (k) => !only || only.includes(k);
  for (const k of SIMPLE) if (has(data[k]) && want(k)) out.push({ field: k, value: cut(data[k]) });
  for (const [k, v] of Object.entries(data.edit || {})) if (has(v) && want(`edit.${k}`)) out.push({ field: `edit.${k}`, value: cut(v) });
  if (want('adjust')) for (const [k, v] of Object.entries(data.adjust || {})) if (has(v)) out.push({ field: `adjust.${k}`, value: cut(v) });
  return out;
}

/** A short name for an edition's content: to know again one the person already looked at and did not keep. */
const stamp = (data) => crypto.createHash('sha1').update(canon(data)).digest('hex').slice(0, 16);

/**
 * Two editions of the same photo, field by field. `mine` is the master's with what only the other had; `theirs`
 * is the same with the other's values where they differ. Headline, place, keywords… are compared one by one;
 * the adjustments are one thing (a look is not half of one and half of another).
 * @returns {{ mine: object, theirs: object, brought: string[], conflicts: string[] }}
 */
function compareEditions(m, s) {
  const mine = clone(m);
  const brought = [];
  const conflicts = [];
  for (const k of [...SIMPLE, 'adjust']) {
    if (!has(s[k])) continue;
    if (!has(m[k])) { mine[k] = clone(s[k]); brought.push(k); }
    else if (canon(m[k]) !== canon(s[k])) conflicts.push(k);
  }
  const edit = { ...(m.edit || {}) };
  for (const [k, v] of Object.entries(s.edit || {})) {
    if (!has(v)) continue;
    if (!has(edit[k])) { edit[k] = clone(v); brought.push(`edit.${k}`); }
    else if (canon(edit[k]) !== canon(v)) conflicts.push(`edit.${k}`);
  }
  if (Object.keys(edit).length) mine.edit = edit;
  const theirs = clone(mine);
  for (const k of conflicts) {
    if (k.startsWith('edit.')) theirs.edit[k.slice(5)] = clone(s.edit[k.slice(5)]);
    else theirs[k] = clone(s[k]);
  }
  return { mine, theirs, brought, conflicts };
}

/**
 * @param {{
 *   master: object|null, masterFaces?: object|null, source: object|null, sourceFaces?: object|null,
 *   map: Map<string, string>,          the other folder's photos (relative path, lower case) → where each is in the master
 *   newFolders?: Set<string>,          folders (lower case) the master has only because of this sync
 *   names?: { master: string, source: string }, now?: number,
 * }} o
 * @returns {{ catalog: object, faces: object|null, stats: object }}
 */
function mergeCatalogs({ master, masterFaces = null, source, sourceFaces = null, map, newFolders = new Set(), names = { master: 'master', source: 'source' }, now = Date.now() }) {
  const out = clone(master) || { format: 1, updatedAt: now, labels: [], links: [], items: {} };
  out.labels ||= []; out.links ||= []; out.items ||= {};
  const stats = { labels: {}, labelsNew: 0, links: 0, adopted: 0, merged: 0, known: 0, settled: 0, conflicts: [], faces: 0, scans: 0, added: [], log: [] };
  // what each photo of the master got, for the report: { rel, data: [{ field, value }], conflict, labels: [{ type, name }], faces }
  const log = new Map();
  const note = (rel) => { const k = lower(rel); let e = log.get(k); if (!e) log.set(k, e = { rel, data: [], conflict: null, labels: [], faces: 0 }); return e; };
  if (!source) return { catalog: out, faces: null, stats };
  const to = (rel) => map.get(lower(rel)) ?? null;

  // ---- labels: the same one (by id, or kind and name), or a new one
  const byUid = new Map(out.labels.map((l) => [l.uid, l]));
  const byName = new Map();
  for (const l of out.labels) { const k = `${l.type}|${lower(l.name)}`; if (!byName.has(k)) byName.set(k, l); }
  const uidOf = new Map(); // the other folder's label → the master's
  const added = [];
  for (const l of source.labels || []) {
    if (!l?.uid || !l.type || !l.name) continue;
    const same = byUid.get(l.uid) || byName.get(`${l.type}|${lower(l.name)}`);
    if (same) {
      uidOf.set(l.uid, same.uid);
      // what the master's one lacks, the other's gives
      if (!same.notes && l.notes) same.notes = l.notes;
      if (same.todo == null && l.todo != null) same.todo = l.todo;
      continue;
    }
    const copy = { uid: l.uid, type: l.type, name: l.name, parent: null, notes: l.notes || null, created: l.created || now, info: clone(l.info) || null, cover: null, ...(l.todo != null ? { todo: l.todo } : {}) };
    out.labels.push(copy); byUid.set(copy.uid, copy); byName.set(`${copy.type}|${lower(copy.name)}`, copy);
    uidOf.set(l.uid, copy.uid);
    added.push([copy, l]);
    if (l.type !== 'sphere') { stats.labels[l.type] = (stats.labels[l.type] || 0) + 1; stats.labelsNew++; stats.added.push({ type: l.type, name: l.name }); }
  }
  for (const l of source.labels || []) {
    const mine = byUid.get(uidOf.get(l?.uid));
    if (!mine) continue;
    const isNew = added.some(([c]) => c === mine);
    if ((isNew || !mine.parent) && l.parent && uidOf.get(l.parent) && uidOf.get(l.parent) !== mine.uid) mine.parent = uidOf.get(l.parent);
    if ((isNew || !mine.cover) && l.cover && to(l.cover)) mine.cover = to(l.cover);
    if (isNew && mine.info?.placeUid) mine.info.placeUid = uidOf.get(mine.info.placeUid) || null;
  }

  // ---- links: to where each photo is in the master. A label given to a whole folder stays on the folder only
  // when the folder is new in the master; otherwise it goes to that folder's photos one by one (the master's
  // folder of the same name may hold photos the other never labelled).
  const linkKey = (uid, kind, rel) => `${uid}|${kind}|${lower(rel)}`;
  const haveLinks = new Set(out.links.map(([uid, kind, rel]) => linkKey(uid, kind, rel)));
  const labelled = (uid, rel) => { const l = byUid.get(uid); const e = note(rel); if (l && !e.labels.some((x) => x.uid === uid)) e.labels.push({ uid, type: l.type, name: l.name }); };
  const add = (uid, kind, rel) => {
    const k = linkKey(uid, kind, rel);
    if (haveLinks.has(k)) return false;
    haveLinks.add(k); out.links.push([uid, kind, rel]); stats.links++;
    if (kind === 'file' || kind === 'face') labelled(uid, rel);
    return true;
  };
  const excluded = new Map(); // label → the photos taken out of its folders
  for (const [uid, kind, rel] of source.links || []) if (kind === 'exclude') (excluded.get(uid) || excluded.set(uid, new Set()).get(uid)).add(lower(rel));
  const spread = new Set(); // labels whose folders went photo by photo: their "taken out" are simply not linked
  const sourceRels = [...map.keys()];
  for (const [uid, kind, rel] of source.links || []) {
    const mine = uidOf.get(uid);
    if (!mine) continue;
    if (kind === 'folder') {
      const folder = lower(rel);
      if (folder && newFolders.has(folder)) {
        // (for the report: each photo of that folder got the label)
        if (add(mine, 'folder', rel)) for (const r of sourceRels) if (r.startsWith(folder + '/') && !excluded.get(uid)?.has(r)) labelled(mine, map.get(r));
        continue;
      }
      spread.add(uid);
      const out0 = excluded.get(uid);
      for (const r of sourceRels) {
        if (folder && !r.startsWith(folder + '/')) continue;
        if (out0?.has(r)) continue;
        add(mine, 'file', map.get(r));
      }
    }
  }
  for (const [uid, kind, rel] of source.links || []) {
    const mine = uidOf.get(uid);
    if (!mine || kind === 'folder' || !['file', 'face', 'exclude'].includes(kind)) continue;
    const where = to(rel);
    if (!where) continue;
    if (kind === 'exclude') {
      // only where its folder link came as a folder
      const dir = lower(rel).split('/').slice(0, -1);
      let inNew = false;
      for (let i = dir.length; i > 0 && !inNew; i--) inNew = newFolders.has(dir.slice(0, i).join('/')) && haveLinks.has(linkKey(mine, 'folder', dir.slice(0, i).join('/')));
      if (!inNew) continue;
    }
    add(mine, kind, where);
  }

  // ---- each photo's own data
  const itemKey = new Map(Object.keys(out.items).map((k) => [lower(k), k]));
  const masterAt = Number(master?.updatedAt) || 0;
  const sourceAt = Number(source.updatedAt) || 0;
  for (const [srel, sItem] of Object.entries(source.items || {})) {
    const where = to(srel);
    if (!where || !sItem) continue;
    const key = itemKey.get(lower(where)) || where;
    const cur = out.items[key];
    const s = dataOf(sItem);
    const sAt = Number(sItem.at) || sourceAt;
    const sKept = (Array.isArray(sItem.editions) ? sItem.editions : []).filter((e) => e?.data);
    if (!has(s) && !sKept.length) continue;
    let next;
    let kept = [];
    let settled = [];
    if (!cur || (!has(dataOf(cur)) && !cur.editions?.length)) {
      next = { ...s, at: sAt, from: sItem.from || names.source };
      settled = Array.isArray(cur?.settled) ? cur.settled.slice() : [];
      if (has(s)) { stats.adopted++; note(key).data.push(...flatValues(s)); }
    } else {
      const m = dataOf(cur);
      const mAt = Number(cur.at) || masterAt;
      kept = (Array.isArray(cur.editions) ? cur.editions : []).filter((e) => e?.data).map(clone);
      settled = Array.isArray(cur.settled) ? cur.settled.slice() : [];
      const r = compareEditions(m, s);
      if (!r.conflicts.length) {
        if (!r.brought.length && !sKept.length) continue;
        next = { ...r.mine, at: r.brought.length ? Math.max(mAt, sAt) : mAt, ...(cur.from ? { from: cur.from } : {}) };
        if (r.brought.length) { stats.merged++; note(key).data.push(...flatValues(s, r.brought)); }
      } else if (settled.includes(stamp(r.theirs))) {
        // the person already looked at this very edition and kept the master's
        next = { ...r.mine, at: mAt, ...(cur.from ? { from: cur.from } : {}) };
        stats.settled++;
      } else if (kept.some((e) => canon(e.data) === canon(r.theirs))) {
        // kept by an earlier sync, still waiting
        next = { ...r.mine, at: mAt, ...(cur.from ? { from: cur.from } : {}) };
        stats.known++;
      } else {
        const a = { at: mAt, from: cur.from || names.master, data: r.mine };
        const b = { at: sAt, from: names.source, data: r.theirs };
        const newer = sAt > mAt ? 'source' : 'master'; // a tie: the master's stays in use
        const [use, other] = newer === 'source' ? [b, a] : [a, b];
        next = { ...use.data, at: use.at, from: use.from };
        kept.push(other);
        stats.conflicts.push({ rel: key, fields: r.conflicts, newer });
        const e = note(key);
        e.conflict = { fields: r.conflicts, newer };
        if (r.brought.length) e.data.push(...flatValues(s, r.brought));
      }
    }
    // the editions the other folder itself was keeping travel too
    const inUse = canon(dataOf(next));
    for (const e of sKept) if (canon(e.data) !== inUse && !kept.some((k) => canon(k.data) === canon(e.data))) kept.push(clone(e));
    if (kept.length) { next.editions = kept; next.from ||= names.master; } else delete next.from;
    if (settled.length) next.settled = settled;
    if (key !== where && !(key in out.items)) itemKey.set(lower(where), where);
    out.items[key] = next;
  }

  // ---- faces and what was already looked at: for the photos the master has none for
  let faces = null;
  if (sourceFaces?.faces || sourceFaces?.scans) {
    faces = clone(masterFaces) || { format: 1, updatedAt: now, faces: {}, scans: {} };
    faces.faces ||= {}; faces.scans ||= {};
    const fKey = new Set(Object.keys(faces.faces).map(lower));
    const scanKey = {};
    for (const kind of ['face', 'pet', 'scene']) { faces.scans[kind] ||= {}; scanKey[kind] = new Set(Object.keys(faces.scans[kind]).map(lower)); }
    const fresh = new Set(); // the photos whose faces came from the other folder
    for (const [srel, list] of Object.entries(sourceFaces.faces || {})) {
      const where = to(srel);
      if (!where || !Array.isArray(list) || !list.length) continue;
      const k = lower(where);
      if (fKey.has(k) || scanKey.face.has(k) || scanKey.pet.has(k)) continue;
      faces.faces[where] = list.map((f) => {
        const person = f.person ? uidOf.get(f.person) || null : null;
        const rejected = (f.rejected || []).map((u) => uidOf.get(u)).filter(Boolean);
        return { ...clone(f), person, status: person ? f.status || 0 : f.status === 3 ? 3 : 0, rejected: rejected.length ? rejected : undefined };
      });
      fKey.add(k); fresh.add(k);
      stats.faces += list.length;
      note(where).faces = list.length;
    }
    for (const kind of ['face', 'pet', 'scene']) {
      for (const [srel, v] of Object.entries(sourceFaces.scans?.[kind] || {})) {
        const where = to(srel);
        if (!where || !Array.isArray(v)) continue;
        const k = lower(where);
        if (scanKey[kind].has(k)) continue;
        // faces and pets: only together with the faces themselves (or where neither side found any)
        if (kind !== 'scene' && fKey.has(k) && !fresh.has(k)) continue;
        faces.scans[kind][where] = clone(v);
        scanKey[kind].add(k);
        stats.scans++;
      }
    }
    faces.updatedAt = now;
    if (!stats.faces && !stats.scans) faces = null;
  }

  stats.log = [...log.values()].filter((e) => e.data.length || e.conflict || e.labels.length || e.faces)
    .map((e) => ({ ...e, labels: e.labels.map(({ type, name }) => ({ type, name })) }));
  out.updatedAt = now;
  out.format = Object.values(out.items).some((i) => i?.editions?.length) ? 2 : 1;
  return { catalog: out, faces, stats };
}

module.exports = { mergeCatalogs, compareEditions, dataOf, canon, stamp };
