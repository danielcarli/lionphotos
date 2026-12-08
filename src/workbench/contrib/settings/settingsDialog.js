/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// Settings (1.128.0: a page, the last tab of the Tools, in place of a dialog): the name and logo, what the
// thumbnails show, focus mode, the space LionPhotos uses, the plugins and "About". (The theme and the
// language are in the status bar, as in LionOrganizer.)
import { h, setChildren } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t } from '../../../base/common/nls.js';
import { showAboutDialog } from '../about/aboutDialog.js';
import { formatBytes } from '../../../base/common/format.js';
import { pluginsSettings } from '../plugins/exportDialog.js';
import { showBrandDialog, brandMark } from '../brand/brandDialog.js';
import { ViewPane } from '../../browser/viewPane.js';

/** Opens Settings (Tools › Settings). The name stays for the places that called the dialog. */
export function showSettingsDialog(services) {
  if (services.library?.filter?.labelId) services.library.closeLabel();
  services.layout.openView('settings');
}

export class SettingsView extends ViewPane {
  constructor(services) {
    super(services, 'settings');
    services.brand?.onDidChange?.(() => this.invalidate());
    services.plugins?.onDidChange?.(() => this.invalidate());
    services.layout.onDidChangeDisplay?.(() => this.invalidate());
  }

  render() {
    const { layout, host } = this.services;
    const services = this.services;
    const details = h('input', { type: 'checkbox', checked: layout.tileDetails, onchange: (e) => layout.setTileDetails(e.target.checked) });
    const spaceLine = h('span', t('settings.spaceLoading'));
    host.thumbs.cacheStats?.().then((s) => {
      if (!s) return;
      spaceLine.textContent = t('settings.spaceLine', { thumbs: formatBytes((s.thumbBytes || 0) + (s.previewBytes || 0)), file: formatBytes(s.fileBytes || 0) });
    }).catch(() => { spaceLine.textContent = ''; });
    const row = (label, hint, control) => h('div.set-row', h('div.set-text', h('div.set-label', label), hint ? h('div.set-hint', hint) : null), control);
    setChildren(this.element,
      h('div.view-header', h('div.view-title-row', h('h1.view-title', t('settings.title')))),
      h('div.card.settings-card',
        // the name and logo of the title bar: LionPhotos's, or one's own (with "Powered by LionPhotos")
        services.brand ? row(t('brand.title'), h('span.set-brand', brandMark({ name: services.brand.name, logo: services.brand.logo })),
          h('button.btn.btn-secondary.btn-sm', { type: 'button', onclick: () => showBrandDialog(services) }, t('brand.change'))) : null,
        row(t('settings.tileDetails'), t('settings.tileDetailsHint'), h('label.switch-label', details)),
        row(t('settings.focus'), t('settings.focusHint'), h('kbd', '\\')),
        // the space LionPhotos uses (thumbnails, previews, the catalog): the details are in Tools › Overview
        row(t('settings.space'), spaceLine, h('button.btn.btn-secondary.btn-sm', { type: 'button', onclick: () => { layout.openView('overview'); requestAnimationFrame(() => document.getElementById('lionphotos-space')?.scrollIntoView({ block: 'start' })); } }, t('settings.spaceDetails'))),
        services.plugins ? pluginsSettings(services, {}) : null),
      h('div.settings-foot',
        h('button.btn.btn-ghost', { onclick: () => showAboutDialog(host) }, h('span', { html: icon('info', 14) }), t('about.title'))));
  }
}
