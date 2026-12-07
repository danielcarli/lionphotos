/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// "The catalog in the folder" (.lionphotos, Sync with the master page): on or off, where it stands, save now, show.
import { h } from '../../../base/browser/dom.js';
import { icon } from '../../../base/browser/icons.js';
import { t } from '../../../base/common/nls.js';
import { formatBytes, formatDate, formatDateTime } from '../../../base/common/format.js';

export function portableCard(services) {
  const p = services.portable;
  if (!p || !services.library.root) return null;
  const s = p.status || {};
  const on = s.enabled !== false;
  const when = s.at ? formatDate(s.at) : '';
  const line = !on ? t('portable.off')
    : s.state === 'saved' || s.state === 'synced' ? t('portable.saved', { when, size: s.size ? formatBytes(s.size) : '' })
      : s.state === 'imported' ? t('portable.read', { when, by: s.by || '?' })
        : s.state === 'locked' ? t('portable.locked', { by: s.by || '?', when: s.at ? formatDateTime(s.at) : '' })
        : s.state === 'readOnly' ? t('portable.readOnly')
          : s.state === 'full' ? t('portable.full')
            : s.state === 'newer' ? t('portable.newer')
              : s.state === 'error' ? t('portable.error', { error: s.error || '' })
                : s.pending ? t('portable.pending') : t('portable.waiting');
  const bad = ['readOnly', 'full', 'newer', 'error', 'locked'].includes(s.state);
  return h('div.card.pc-card',
    h('div.pc-head',
      h('span.pc-icon', { html: icon('disk', 18) }),
      h('div.pc-text',
        h('h2.pc-title', t('portable.title')),
        h('p.small.muted.pc-lead', t('portable.lead')),
        h(`p.small.pc-state${bad ? '.is-bad' : ''}`, line, s.pending && on && !bad ? h('span.muted', ` · ${t('portable.pendingShort')}`) : null)),
      h('label.tb-switch', { class: `tb-switch${on ? ' on' : ''}`, title: t('portable.switchTitle') },
        h('input', { type: 'checkbox', checked: on, onchange: (e) => p.setEnabled(e.target.checked) }), h('span.tb-switch-track'), t('portable.switch'))),
    on ? h('div.pc-actions',
      s.state === 'locked' ? h('button.btn.btn-secondary.btn-sm.pc-takeover', { title: t('portable.takeOverTitle'), onclick: () => p.takeOver() }, t('portable.takeOver')) : null,
      h('button.btn.btn-secondary.btn-sm', { disabled: s.state === 'locked', onclick: () => p.saveNow() }, h('span', { html: icon('check', 13) }), t('portable.saveNow')),
      h('button.btn.btn-ghost.btn-sm', { onclick: () => p.reveal(), title: s.folder || '' }, h('span', { html: icon('folderOpen', 13) }), t('portable.reveal'))) : null);
}
