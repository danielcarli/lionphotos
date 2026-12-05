/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// Entry point of the UI: loads the language catalogs first, then the workbench.
// The workbench is imported dynamically so every module can call t() safely, even at load time.
import { initNls, t } from '../../base/common/nls.js';
import { bootStatus, bootDone } from './boot.js';

// the theme chosen in the app, before anything else is painted (the loading screen too)
try {
  const theme = localStorage.getItem('lionphotos.theme') || 'city'; // City blue by default
  if (theme === 'light' || theme === 'dark' || theme === 'teal') document.documentElement.setAttribute('data-theme', theme);
  if (theme === 'rangefinder' || theme === 'rangefinder-dark') { document.documentElement.setAttribute('data-theme', theme === 'rangefinder' ? 'light' : 'dark'); document.documentElement.setAttribute('data-palette', 'rangefinder'); }
  if (theme === 'city') { document.documentElement.setAttribute('data-theme', 'teal'); document.documentElement.setAttribute('data-palette', 'city'); }
} catch { /* storage unavailable */ }

try {
  const locale = await initNls(new URL('../../nls/', import.meta.url));
  window.host?.setLocale?.(locale);
  bootStatus(t('boot.starting'));
  await import('./workbench.js');
} catch (err) {
  bootDone(); // never leave the loading screen over an error
  throw err;
}
