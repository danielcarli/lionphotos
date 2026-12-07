/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pipeline } = require('stream/promises');
const { Transform } = require('stream');
const { fullHash } = require('../../duplicates/node/duplicateFinder');

/**
 * Copies a file and checks the copy: the SHA-256 computed while reading the original must equal the one
 * read back from the copy. Written under a temporary name first; never replaces an existing file; the
 * copy keeps the original's dates.
 */
async function copyVerified(src, dst, onBytes = () => {}) {
  await fs.promises.mkdir(path.dirname(dst), { recursive: true });
  const st = await fs.promises.stat(src);
  const tmp = `${dst}.lionphotos-part`;
  const h = crypto.createHash('sha256');
  try {
    await pipeline(
      fs.createReadStream(src, { highWaterMark: 1024 * 1024 }),
      new Transform({ transform(chunk, _enc, cb) { h.update(chunk); onBytes(chunk.length); cb(null, chunk); } }),
      fs.createWriteStream(tmp, { flags: 'wx' }));
    const original = h.digest('hex');
    const copy = await fullHash(tmp, () => {}, () => false);
    if (copy !== original) throw new Error('the copy does not match the original');
    try { await fs.promises.lstat(dst); throw Object.assign(new Error('exists'), { code: 'EEXIST' }); } catch (err) { if (err.code !== 'ENOENT') throw err; }
    await fs.promises.rename(tmp, dst);
    await fs.promises.utimes(dst, st.atime, st.mtime);
    return original;
  } catch (err) {
    await fs.promises.unlink(tmp).catch(() => {});
    throw err;
  }
}

module.exports = { copyVerified };
