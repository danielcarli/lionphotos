/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// Layout state: active view, side bar visibility and theme.
import { Emitter } from '../../../../base/common/event.js';
import { t } from '../../../../base/common/nls.js';

// The activity bar is the one navigation (1.1): the library — Photos (with the collections: albums, people and
// pets, labels, places), Projects, To edit — then the Limbo, Sync and Backup and one entry for the Tools (Overview,
// Repeated files, Organize, Recycle Bin history) and Settings. The shortcuts stay the same.
export const VIEWS = [
  { id: 'photos', icon: 'image', shortcut: 'Ctrl+1', group: 'library' },
  // Collections (1.126.0): albums, people and pets, labels and places (1.127.0) — inside the Photos tab since 2.0.0:
  // the switch on top goes All photos · Collections · Albums · People and pets · Labels · Places
  { id: 'collections', icon: 'collections', shortcut: 'Ctrl+Shift+C', group: 'collections' },
  { id: 'album', icon: 'album', shortcut: 'Ctrl+Shift+A', group: 'collections' },
  // people and pets: one switch ("People and pets"), the pets a switch away inside it
  { id: 'person', icon: 'users', shortcut: 'Ctrl+7', group: 'collections' },
  { id: 'pet', icon: 'paw', shortcut: 'Ctrl+8', group: 'collections' },
  // the person's own labels, each one opened like an album
  { id: 'tag', icon: 'tag', shortcut: 'Ctrl+Shift+L', group: 'collections' },
  // places (from the photos' GPS, and the person's own): in Collections too (1.127.0)
  { id: 'place', icon: 'pin', shortcut: 'Ctrl+9', group: 'collections' },
  { id: 'project', icon: 'layers', shortcut: 'Ctrl+6', group: 'library' },
  // the albums and projects marked with the pencil, in the order they are to be done
  { id: 'todo', icon: 'pencil', shortcut: 'Ctrl+Shift+E', group: 'library' },
  { id: 'limbo', icon: 'binQuestion', shortcut: 'Ctrl+L', group: 'limbo' },
  { id: 'overview', icon: 'pie', shortcut: 'Ctrl+2', group: 'tools' },
  { id: 'duplicates', icon: 'copy', shortcut: 'Ctrl+3', group: 'tools' },
  { id: 'organize', icon: 'organize', shortcut: 'Ctrl+4', group: 'tools' },
  { id: 'trash', icon: 'trash', shortcut: 'Ctrl+5', group: 'tools' },
  // Settings: the last tab of the Tools (1.128.0), a page of its own
  { id: 'settings', icon: 'gear', shortcut: 'Ctrl+,', group: 'tools' },
  // another folder's photos and edits brought into a master folder: its own tab, right after the Limbo
  { id: 'sync', icon: 'merge', shortcut: 'Ctrl+Shift+M', group: 'sync' },
].map((v) => ({ ...v, label: t('views.' + v.id) }));
/** The views behind the Collections tab, and the label types they show. */
export const COLLECTIONS = ['collections', 'album', 'person', 'pet', 'tag', 'place'];
export const COLLECTION_TYPES = ['album', 'person', 'pet', 'tag', 'place'];
export const TOOLS = VIEWS.filter((v) => v.group === 'tools').map((v) => v.id);

// The side bar: the collection's folders, or its dates (years)
export const PANELS = [
  { id: 'folders', icon: 'folder' },
  { id: 'dates', icon: 'calendar' },
].map((p) => ({ ...p, label: t('panels.' + p.id) }));
const PANEL_KEY = 'lionphotos.sidebarPanel';

const THEME_KEY = 'lionphotos.theme';
const DETAILS_KEY = 'lionphotos.tileDetails';
// auto (follows the system), light, dark; teal — Watermelon: the teal of the logo with the pink of the cover it
// came from; city — City blue: the same frame in the cobalt and coral of an urban plan (theme-city.css)
const THEMES = ['auto', 'light', 'dark', 'teal', 'city', 'rangefinder', 'rangefinder-dark'];
export const DEFAULT_THEME = 'city'; // City blue, unless the person chose another (1.38.0)

export class LayoutService {
  #onDidChangeView = new Emitter();
  #onDidChangeSidebar = new Emitter();
  #onDidChangeTheme = new Emitter();
  #onDidChangePanel = new Emitter();
  #onDidChangeFocus = new Emitter();
  #onDidChangeDisplay = new Emitter();
  onDidChangeDisplay = this.#onDidChangeDisplay.event;
  onDidChangePanel = this.#onDidChangePanel.event;
  onDidChangeFocus = this.#onDidChangeFocus.event;
  onDidChangeView = this.#onDidChangeView.event;
  onDidChangeSidebar = this.#onDidChangeSidebar.event;
  onDidChangeTheme = this.#onDidChangeTheme.event;

  activeView = 'photos';
  sidebarVisible = true;
  sidebarPanel = 'folders';
  lastTool = 'overview';
  /** Format and category on every thumbnail (off: only RAW, the video's length and the star). */
  tileDetails = false;
  focusMode = false;

  constructor(host) {
    this.host = host;
    try { const p = localStorage.getItem(PANEL_KEY); if (PANELS.some((x) => x.id === p)) this.sidebarPanel = p; } catch { /* storage unavailable */ }
    try { this.tileDetails = localStorage.getItem(DETAILS_KEY) === '1'; } catch { /* storage unavailable */ }
    let pref = DEFAULT_THEME;
    try { pref = localStorage.getItem(THEME_KEY) || DEFAULT_THEME; } catch { /* ignore */ }
    this.themePreference = THEMES.includes(pref) ? pref : DEFAULT_THEME;
    this.media = matchMedia('(prefers-color-scheme: dark)');
    this.media.addEventListener('change', () => this.#applyTheme());
    this.#applyTheme();
  }

  openView(id) {
    if (id === 'tools') id = this.lastTool;
    if (id === this.activeView) return;
    if (TOOLS.includes(id)) this.lastTool = id;
    this.activeView = id;
    this.#onDidChangeView.fire(id);
  }

  toggleSidebar() {
    this.sidebarVisible = !this.sidebarVisible;
    this.#onDidChangeSidebar.fire(this.sidebarVisible);
  }

  /** Focus mode (\\): only the photos — no side bar, info panel or header. The same key brings them back. */
  toggleFocus(on = !this.focusMode) {
    this.focusMode = !!on;
    document.documentElement.classList.toggle('focus-mode', this.focusMode);
    this.#onDidChangeFocus.fire(this.focusMode);
  }

  /** Show a side bar panel (folders or dates). */
  openPanel(id) {
    if (!PANELS.some((p) => p.id === id)) return;
    if (!this.sidebarVisible) this.toggleSidebar();
    if (id === this.sidebarPanel) return;
    this.sidebarPanel = id;
    try { localStorage.setItem(PANEL_KEY, id); } catch { /* storage unavailable */ }
    this.#onDidChangePanel.fire(id);
  }

  setTileDetails(on) {
    this.tileDetails = !!on;
    try { localStorage.setItem(DETAILS_KEY, on ? '1' : '0'); } catch { /* storage unavailable */ }
    this.#onDidChangeDisplay.fire();
  }

  get isDark() {
    return this.themePreference === 'dark' || this.themePreference === 'rangefinder-dark' || (this.themePreference === 'auto' && this.media.matches);
  }

  /** @param {'auto'|'light'|'dark'|'teal'|'city'|'rangefinder'|'rangefinder-dark'} pref */
  setTheme(pref) {
    if (!THEMES.includes(pref) || pref === this.themePreference) return;
    this.themePreference = pref;
    try { localStorage.setItem(THEME_KEY, pref); } catch { /* ignore */ }
    this.#applyTheme();
  }

  #applyTheme() {
    const root = document.documentElement;
    const pref = this.themePreference;
    if (pref === 'auto') root.removeAttribute('data-theme');
    // City blue is Watermelon's frame with its own colours
    // Rangefinder (chrome, and black paint) is the light or the dark theme with its own colours
    else root.setAttribute('data-theme', pref === 'city' ? 'teal' : pref === 'rangefinder' ? 'light' : pref === 'rangefinder-dark' ? 'dark' : pref);
    const palette = pref === 'city' ? 'city' : pref.startsWith('rangefinder') ? 'rangefinder' : '';
    if (palette) root.setAttribute('data-palette', palette); else root.removeAttribute('data-palette');
    this.host.setTheme(['teal', 'city', 'rangefinder', 'rangefinder-dark'].includes(pref) ? pref : this.isDark);
    this.#onDidChangeTheme.fire(this.isDark);
  }
}
