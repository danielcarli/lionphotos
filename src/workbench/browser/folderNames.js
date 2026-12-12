/*---------------------------------------------------------------------------------------------
 *  LionPhotos — the nicknames given to folders (2.2.0)
 *  A folder opened before can have a nickname of its own ("Agência's Drive"); it is shown wherever the folder
 *  is named, with the path beside it or in its tooltip. Kept in the catalog on this computer, with the folder.
 *--------------------------------------------------------------------------------------------*/

import { baseName } from '../../base/common/format.js';

const names = new Map();
const listeners = new Set();
// Windows paths compare without case and with either slash
const keyOf = (p) => String(p || '').replace(/[\\/]+$/, '').replace(/\\/g, '/').toLowerCase();

/** The nickname of a folder, or '' when it has none. */
export function nicknameOf(path) { return names.get(keyOf(path)) || ''; }

/** How a folder is named: its nickname, or the last part of its path. */
export function folderLabel(path) { return nicknameOf(path) || baseName(path) || String(path || ''); }

/** The folders opened before, as the catalog lists them: their nicknames are kept here. */
export function noteRoots(rows) {
  let changed = false;
  for (const r of rows || []) {
    const k = keyOf(r.path), v = (r.nickname || '').trim();
    if ((names.get(k) || '') !== v) { changed = true; if (v) names.set(k, v); else names.delete(k); }
  }
  if (changed) for (const fn of listeners) fn();
  return rows;
}

/** Gives the folder a nickname (empty: takes it off) and tells every place that names it. */
export async function setNickname(host, path, nickname) {
  const ok = await host.library.nameRoot(path, nickname);
  if (ok) noteRoots([{ path, nickname }]);
  return ok;
}

export function onDidChangeNames(fn) { listeners.add(fn); return () => listeners.delete(fn); }
