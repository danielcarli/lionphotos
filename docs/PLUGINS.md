# Writing a LionPhotos plugin

A plugin adds a way to **export albums and projects (also people, pets and places) as a page**. It is a
package of files — a page model and its pictures — and **nothing in it runs inside LionPhotos**. LionPhotos
fills the page with the collections chosen; the page's own JavaScript runs only in the browser of whoever
opens the exported folder.

The example in [`plugins/simple-gallery`](../plugins/simple-gallery) is a complete plugin to start from.

## The package

A `.lionplugin` file is a ZIP with:

```
plugin.json          what the plugin is (below)
template/            the page: index.html, CSS, JavaScript, fonts, pictures — copied as they are
assets/              pictures (logos, icons), copied to assets/ in the export
README.md, LICENSE   optional
```

Only these file types are accepted: `html htm css js mjs json txt md png jpg jpeg gif webp svg ico woff
woff2 ttf otf`. Paths cannot leave the package, the package is at most 50 MB (80 MB unpacked, 500 files).
Build one with:

```bash
node tools/build-plugin.js plugins/my-plugin my-plugin.lionplugin
```

It runs the same checks as installing.

## plugin.json

```json
{
  "id": "my-plugin",
  "version": "1.0.0",
  "kind": "export",
  "name": { "en": "My gallery", "pt-BR": "Minha galeria" },
  "shortName": { "en": "Gallery", "pt-BR": "Galeria" },
  "description": { "en": "One line about it." },
  "author": "Your name",
  "accepts": ["album", "project"],
  "entry": "index.html",
  "folderName": "Gallery",
  "icon": "assets/icon.svg",
  "brand": { "name": { "en": "My Studio", "pt-BR": "Meu Estúdio" }, "logo": "assets/logo.svg" },
  "photo": { "sizes": [1600, 2048], "thumb": 480, "web": 1200 },
  "options": [
    { "id": "theme", "type": "choice", "label": { "en": "Theme" }, "default": "light",
      "choices": [ { "value": "light", "label": { "en": "Light" } }, { "value": "dark", "label": { "en": "Dark" } } ] },
    { "id": "showDetails", "type": "bool", "label": { "en": "Show date and camera" }, "default": true }
  ]
}
```

- `id`: lower-case letters, digits, `.` and `-`. Installing a package with the same id replaces the plugin
  (the old version goes to the Recycle Bin).
- `shortName`: the name under the plugin's icon in the activity bar (up to 24 characters; the full `name`
  when there is none). Every plugin turned on has its tab there, after Projects and To edit, with its own page: what it
  is, and the albums and projects to pick and export. `icon` (a PNG or SVG in `assets/`) is its picture.
- `brand` (optional): the name and logo the app shows while the plugin is on — in the title bar, on the welcome
  page and in the window's title, as *Settings › Name and logo* does, with "Powered by LionPhotos" beside the
  name. `name` is up to 40 characters (a string or one per language); `logo` is a PNG, JPEG, WebP or SVG in
  `assets/`, fitted whole in a square. A name and logo the person sets in *Settings › Name and logo* go before
  the plugin's; *Back to LionPhotos* there leaves the plugin's too; turning the plugin off or removing it takes
  them away. When several plugins on give one, the first by id is used.
- Texts can be a string or one per language (`en`, `pt-BR`, `pt-PT`, `es`, `fr`, `de`, `it`, `zh-CN`, `ja`, `ko`).
- `photo.sizes`: the sizes offered for the photos (longer side, px); "original size" is always offered too.
- `photo.web` (optional): also make a smaller JPEG of each photo, this size, for a page to show and offer as a
  light download; made only when the picture exported is bigger than it.
- `options`: `choice`, `bool` or `text`, shown in the export dialog and passed to the page.

## What the page gets

The export folder holds the files of `template/`, `assets/`, the photos and a `data.js` that sets
`window.LIONPHOTOS_EXPORT` (a script, so the page works opened from the disk, without a server):

```js
window.LIONPHOTOS_EXPORT = {
  schema: 2, generator: 'LionPhotos 1.11.0', createdAt: '2026-11-12T12:00:00.000Z', locale: 'pt-BR',
  plugin: { id: 'my-plugin', version: '1.0.0' },
  options: { size: 2048, originals: false, theme: 'light', showDetails: true },
  progress: { done: 120, total: 120, finished: true }, // see below
  archive: '../Gallery 2026-11-12.zip', // when a .zip was made
  collections: [{
    id: 12, type: 'album', name: 'Formatura', description: 'Turma de 2026',
    place: 'Centro de Convenções', team: ['Ana Souza'], project: 'Formaturas 2026', // from the project's sheet
    from: '2026-03-14T…', to: '2026-03-15T…', count: 120, featured: 8, cover: 'fotos/Formatura/thumbs/IMG_1091.jpg',
    items: [{
      file: 'IMG_1091.CR2', name: 'IMG_1091', ext: 'CR2', kind: 'photo', folder: '2026/03',
      takenAt: '2026-03-14T…', width: 6000, height: 4000, camera: 'Canon EOS R5',
      author: 'Ana Souza', authorTitle: 'Photographer', copyright: '…',
      headline: 'One line about the photo', caption: 'The description', alt: 'The audio description (for the image alt text)',
      keywords: ['graduation'], instructions: 'Embargo until …',
      city: 'Santa Maria', state: 'RS', country: 'Brasil',
      place: 'Centro de Convenções', places: ['Centro de Convenções'], people: ['Júlia Ramos'],
      featured: true, // marked "Great"
      image: 'fotos/Formatura/IMG_1091.jpg', imageWidth: 2048, imageHeight: 1365,
      web: 'fotos/Formatura/web/IMG_1091.jpg', // with photo.web
      thumb: 'fotos/Formatura/thumbs/IMG_1091.jpg',
      original: null // 'originais/Formatura/IMG_1091.CR2' when the originals were included
    }]
  }]
};
```

`data.js` is written as soon as the export starts and again as the photos are made, so the page always has
its data: while `progress.finished` is `false` the export is still running (or, with `progress.stopped`, it
was canceled or failed) and `collections` holds the photos made so far — a page can say so. A photo that
cannot be made does not stop the others.

When the person leaves "Also make a .zip with everything" on, the whole export folder is also packed into a
`.zip` next to it (the folder's name inside), to send as one file.

What was written in LionPhotos comes first; where nothing was, the file's own metadata (EXIF, IPTC, XMP or a
raw file's `.xmp`) fills `author`, `caption`, `alt`, `headline`, the place and `keywords`. `places` and `people`
are the labels the photo has; `place` is the first place, else the sublocation, else the project's place. Fields
with nothing are `null` (or `[]`). Pages written for the first version (no `schema`) keep working: the fields
are only added.

`image` is `null` for a file that could not be rendered (a raw file without a preview, for example). Use
`alt` as the image's `alt` text: it is what screen readers say.

## Safety

Installing, removing and exporting change files, so each one asks for the typed confirmation code, like every
other change LionPhotos makes. A plugin cannot reach the computer, the catalog or the network from inside
LionPhotos; the exported page's JavaScript runs in a browser like any web page, so install plugins only from
people you trust.

## Plugins that come with LionPhotos

Settings › Plugins lists them apart, under *Come with LionPhotos*: they cannot be removed, and the id `claude` is
theirs, so a package with that id is refused.

- **Claude** — organizes large collections with Claude. Its tab (after To edit) has the switch *Turn on local
  integration with the Claude client*, off until turned on. On, LionPhotos opens a local socket (only for this
  user, with a key in `userData/claude/connection.json`) and the Claude app — or Claude Code — reaches it through
  a small connector (an MCP server, `src/platform/claude/node/mcpBridge.js`, run by LionPhotos's own program as
  Node). "Add to the Claude app…" writes that connector into the Claude app's configuration, with the typed code
  and a copy of the file kept next to it. Claude can read the catalog (albums, projects, places, labels,
  keywords; dates, cameras, folders — GPS and people's names only when turned on), list the sessions (the same
  day and folder), look at reduced copies (1,024 px) and contact sheets, and propose descriptions, keywords,
  albums, places, labels and best photos. Proposals wait on the Claude tab; nothing is written until the person
  confirms. LionPhotos itself never goes to the network: the Claude app sends what it gets to Anthropic.
  Each photo Claude analyses gets `lionphotos:Analysis` in its metadata ("Claude · date · LionPhotos version ·
  client"), written into the file (XMP) with the rest; what Claude saw goes to a local index
  (`userData/claude/index.json`). A photo is not sent again unless the person asks; questions are answered from
  the index as text, and the photos found are shown in LionPhotos only. The connector asks Claude not to save or
  upload the pictures anywhere.
  "Ask Claude from here" runs the Claude Code installed on the computer (`claude -p`, signed in with the person's
  account) with the connector only (`--strict-mcp-config`, the LionPhotos tools allowed, shell, files and web
  refused), in a folder of its own; the request covers the photos chosen on the page (scope `chosen`: the
  collection, dates, albums, a label or the selection) and fills in only the fields checked there.
  Claude Code is looked for on the PATH and in the usual places (winget included), then the copy that comes
  with the Claude app (`claude-code/<version>` in its folder) and with an editor's Claude Code extension; the
  first one that answers `--version` is used. Without any, the page says so and can copy the same request for
  the Claude app, where the chosen photos and fields hold until it is cancelled.
