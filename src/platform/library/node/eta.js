/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// How long the indexing still needs: by the bytes left to read (a RAW takes longer than a JPEG) and a cost per
// file (opening it, a small file), both measured as it goes and smoothed, so the estimate does not jump from one
// file to the next. Only the time spent working counts (a background index that waits for the person to stop
// scrolling is not slower for it). No estimate until enough was measured.
'use strict';

const MIN_FILES = 4;
const MIN_MS = 3000;
const SMOOTH = 0.15;          // weight of the newest measure

class Eta {
  constructor() { this.reset(); }

  reset() {
    this.bytes = 0; this.files = 0; this.ms = 0;
    this.msPerByte = null; this.msPerFile = null;
  }

  /** A file worked out: its size and the time it took. */
  add(bytes, ms) {
    this.bytes += bytes; this.files++; this.ms += ms;
    // the per-file cost from small files, the per-byte cost from the rest (both kept positive)
    const perFile = Math.min(ms, 40);
    const perByte = bytes > 0 ? Math.max(0, ms - perFile) / bytes : null;
    this.msPerFile = this.msPerFile == null ? perFile : this.msPerFile + SMOOTH * (perFile - this.msPerFile);
    if (perByte != null) this.msPerByte = this.msPerByte == null ? perByte : this.msPerByte + SMOOTH * (perByte - this.msPerByte);
  }

  /** The time still needed for `files` files of `bytes` bytes in all; null while too little was measured. */
  left(files, bytes) {
    if (this.files < MIN_FILES || this.ms < MIN_MS) return null;
    if (files <= 0) return 0;
    // the average of the whole run keeps the smoothed figures honest
    const avgPerByte = this.bytes ? this.ms / this.bytes : 0;
    const perByte = this.msPerByte == null ? avgPerByte : (this.msPerByte + avgPerByte) / 2;
    return Math.round(files * (this.msPerFile || 0) + bytes * perByte);
  }
}

module.exports = { Eta };
