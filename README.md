<div align="center">

<img src="src/workbench/browser/media/logo.svg" width="96" height="96" alt="LionPhotos logo">

# LionPhotos

### Every photo you have ever taken, found in seconds.

LionPhotos opens the folders where your photos and videos already are (your disk, an external drive, a cloud folder) and lets you find, sort, describe and deliver them. Nothing is imported, nothing leaves your computer, and it is free.

<sub>by the <b>LionPhotos Team</b> · created and conceived by <b>Daniel Michelon De Carli</b> · a sibling of <a href="https://github.com/danielcarli/lionorganizer">LionOrganizer</a></sub>

**English** · [Português (Brasil)](docs/README.pt-BR.md) · [Português (Portugal)](docs/README.pt-PT.md) · [Español](docs/README.es.md) · [Français](docs/README.fr.md) · [Deutsch](docs/README.de.md) · [Italiano](docs/README.it.md) · [简体中文](docs/README.zh-CN.md) · [日本語](docs/README.ja.md) · [한국어](docs/README.ko.md)

<p>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe"><img src="https://img.shields.io/badge/Windows-Download%20.exe-0194b2?style=for-the-badge&labelColor=161214" alt="Windows .exe"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg"><img src="https://img.shields.io/badge/macOS-Download%20.dmg-0194b2?style=for-the-badge&labelColor=161214" alt="macOS .dmg"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb"><img src="https://img.shields.io/badge/Linux-Download%20.deb-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .deb"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm"><img src="https://img.shields.io/badge/Linux-Download%20.rpm-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .rpm"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage"><img src="https://img.shields.io/badge/Linux-Download%20AppImage-0194b2?style=for-the-badge&labelColor=161214" alt="Linux AppImage"></a>
</p>

<a href="https://github.com/danielcarli/lionphotos/releases/latest"><img src="https://img.shields.io/github/v/release/danielcarli/lionphotos?label=latest%20version&color=e5307a&labelColor=161214" alt="latest version"></a>

<sub><a href="https://github.com/danielcarli/lionphotos/releases">All versions</a> · <a href="#download">How to install</a></sub>

<img src="docs/screenshots/photos-grid.webp" alt="LionPhotos: the photo grid with the folder tree and the info panel" width="900">

**No import** · **Nothing leaves your computer** · **100,000 photos scroll like 100** · **Free and open source**

![Version 2.3.1](https://img.shields.io/badge/version-2.3.1-161214)
![Status: beta test](https://img.shields.io/badge/status-beta%20test-e5307a)
![License: MIT](https://img.shields.io/badge/license-MIT-0194b2)
![Platforms: Windows, macOS, Linux](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-161214)
![Electron](https://img.shields.io/badge/Electron-45-eecd25)
![Languages: 10](https://img.shields.io/badge/UI%20languages-10-e5307a)

</div>

> **Beta test.** LionPhotos is complete for daily use and is tested on a real collection of about 15,000 photos and videos, but it is still in beta: expect rough edges, and keep a backup of your collection before you reorganize it for the first time. [What beta means here](#beta-test).

## LionPhotos in one minute

**An organizer and a catalog for people who take a lot of photos.** It brings together the essentials of a photo library (marks, albums, IPTC descriptions, RAW + JPEG, adjustments that never touch the file) and what people expect from a modern gallery (people, pets, places, search by what the photo shows, stacks of similar photos).

**Made from real use.** Its features came from real problems: a slow cloud folder, RAW + JPEG pairs, the same picture in three places, comparing two shots before letting one go.

**Tested on a large collection.** More than 70,000 photos on an external USB 3.1 hard disk stay fluid to browse; only the first thumbnails of the whole collection take time.

## What you do with it

Collections grow faster than anyone can sort them. These are the jobs LionPhotos is made for.

### Open your folders as they are

No import and no copy: LionPhotos reads the folders as they are, makes each thumbnail once and remakes it only when the file changes. 100,000 items scroll like 100. What you make of the photos (albums, people, marks, descriptions, adjustments, crops) is also kept in a hidden folder inside the collection, so the same external drive opens with everything on another computer. A folder can get a nickname of its own (*Give a nickname…*, in its menu at the top of the side bar), shown wherever it is named instead of the last part of its path — handy when several drives all have a folder called *Photos*. The whole tree of the folder is read; *Stop* (`Esc`) leaves what was read in place, and *Resume* goes on from the folders not read yet — also after closing the app.

<p align="center"><img src="docs/screenshots/photos-timeline.webp" alt="Photos" width="860"><br><sub><b>Photos</b>: a grid by month, the years at hand on the side</sub></p>

<p align="center"><img src="docs/screenshots/photos-list.webp" alt="List" width="49%"> <img src="docs/screenshots/photos-menu.webp" alt="The More menu" width="49%"><br><sub><b>List</b>: folder, type, size, date · <b>More</b>: one menu, the same as the right click</sub></p>

### Find any photo

Search by name, folder, camera, author, description, album, label, project, person, pet or place, or by what the photo shows: type *beach*, *dog* or *birthday*. Faces, pets and scenes are recognized on your computer.

<p align="center"><img src="docs/screenshots/search.webp" alt="Search" width="860"><br><sub><b>Search</b>: in the title bar, across the whole collection</sub></p>

### Sort a shoot in minutes

Mark as you browse: `1` great, `2` OK, `3` to the Limbo. *Stack photos* (in the top bar, beside the category menu, with *Similar photos*) gathers the shots that are in practice the same picture and shows the best of each; *Compare* puts two or more side by side. What you let go waits in the Limbo, and only the Limbo sends files to the Recycle Bin. **Triage** (`T`, or the button above the photos) shows the selection, or the photos shown, one at a time and large: a mark takes you to the next, `Space` skips, the photos already marked are passed over, and at the end you see what went where. The marks are what Lightroom reads: great = ★★★★★, OK = ★★★, Limbo = rejected, as the mark buttons say; stars given in Lightroom that already mean the same mark are left as they are.

<p align="center"><img src="docs/screenshots/highlights.webp" alt="Highlights" width="860"><br><sub><b>Highlights</b>: only the photos marked great or OK, like a portfolio</sub></p>

### Organize without moving a file

Albums, your own labels, people, pets, places and projects live in the catalog: one photo can be in many of them, and the files stay where they are. *Suggest albums* groups the photos as they were taken and names them by what they show; places fill in from the GPS and appear on a world map drawn on your computer.

*Photos* holds the collections too: the switch on top goes *All photos* · *Collections* · *Albums* · *People and pets* · *Labels* · *Places* and the side bar has the folders and then the collections in one tree. *Collections* gathers albums, people and pets, labels and places: *All* shows a shelf of each, with one search for all of them and *New collection* to make any of them; the switch at the top goes to one kind, and the side bar lists them all in one tree. *Tools* is one entry: Overview, Repeated files, Organize, Recycle Bin history and Settings are tabs at the top. *Tidy up labels* finds labels that are the same word twice, one inside another or on exactly the same photos, and joins them; a label on one or two photos can be joined to another, made an album or taken off. *Check in batches*, on People, goes through the suggested faces a person at a time, those with most photos first: `Enter` confirms them all and moves on.

<p align="center"><img src="docs/screenshots/collections.webp" alt="Collections" width="860"><br><sub><b>Collections</b>: albums, people and pets, labels and places in one tab</sub></p>

<p align="center"><img src="docs/screenshots/albums.webp" alt="Albums" width="49%"> <img src="docs/screenshots/album.webp" alt="Inside an album" width="49%"><br><sub><b>Albums</b>: a mosaic by year · <b>Inside an album</b>: mosaic, even grid, list or highlights</sub></p>

<p align="center"><img src="docs/screenshots/places-map.webp" alt="Places" width="860"><br><sub><b>Places</b>: on a world map drawn on this computer</sub></p>

### One panel, four tasks

Beside the photos, a panel with four tabs on a narrow rail: **Organize** (marks, category, labels, albums, people, places), **Adjust**, **Describe** and **Info** (the file and the camera). The keys `O`, `E`, `D` and `I` open each one, and `H` folds the panel.

### Edit quickly, the original untouched

Exposure, colour, black and white, crop, straightening, lens and perspective corrections and raw development, live on the graphics card. Everything stays in the catalog: the file never changes, and `\` shows the original at any moment. For a RAW file, the switch **Develop the RAW (16 bits)** moves the adjustments from the camera's 8-bit JPG to the sensor data.

<p align="center"><img src="docs/screenshots/viewer.webp" alt="Viewer" width="49%"> <img src="docs/screenshots/lens.webp" alt="Lens correction" width="49%"><br><sub><b>Viewer</b>: with the editing panel · <b>Lens correction</b>: perspective straightened by hand</sub></p>

### Describe and deliver

Headline, description, audio description, author, place and keywords for one photo or a hundred, saved as you type and readable by other programs (IPTC and XMP). They are written into the files only when you ask, after you see what will be written. Crops come in the shapes of each social network, and exports have consistent names, sizes and the metadata you choose.

<p align="center"><img src="docs/screenshots/metadata.webp" alt="Description" width="860"><br><sub><b>Description</b>: IPTC metadata, saved as you type</sub></p>

<p align="center"><img src="docs/screenshots/crop.webp" alt="Crop" width="49%"> <img src="docs/screenshots/export.webp" alt="Export photos" width="49%"><br><sub><b>Crop</b>: for Instagram, Stories, YouTube… · <b>Export photos</b>: consistent names, sizes for each network</sub></p>

### Free up space and tidy the disk, with undo

Repeated files are found by their content, and their extra copies go to the Limbo. *Reorganize the collection* proposes one clear folder structure (`2025/2025-12-24-Christmas`) for review before anything moves. Every change to files shows its plan, asks for a typed 3-character code and can be undone.

<p align="center"><img src="docs/screenshots/duplicates.webp" alt="Repeated files" width="860"><br><sub><b>Repeated files</b>: found by their content</sub></p>

<p align="center"><img src="docs/screenshots/reorganize.webp" alt="Reorganize the collection: the proposal, folder by folder, before anything moves" width="860"></p>

### Keep a copy in step, on another disk

*Sync & Backup*, its own tab after the Limbo, compares two folders by their content: the photos the destination lacks are copied into the same subfolders, each copy checked, nothing replaced or deleted. Albums, people, marks and descriptions go along, a simulation shows everything first, and a report keeps what each sync did. Files LionPhotos deleted in the source that the destination still has are found by their content, and at the end you are asked whether to send them to the destination’s Limbo too. Every pair of folders you sync is kept on top of the page with how it stood the last time — in step, or so many photos still to copy — and *Check again* redoes the analysis in one click; the tab shows how many copies are behind.

<p align="center"><img src="docs/screenshots/sync.webp" alt="Sync and Backup" width="49%"> <img src="docs/screenshots/sync-report.webp" alt="Sync report" width="49%"><br><sub><b>Sync and Backup</b>: the analysis, from an SD card to the collection · <b>Sync report</b>: what came in, by circles, months and years</sub></p>

**Ready to find your photos again?** [Download LionPhotos](#download) for Windows, macOS or Linux: free, no account, in 10 languages.

## Why LionPhotos

- **Your folders, as they are.** No import and no closed library: the photos stay where you put them, and your other programs keep working with them.
- **Local and private.** No account and no telemetry; it goes to the internet only when you ask it to look for a new version. Faces, pets and scenes are recognized on your computer. The Claude plugin is the one way photos leave: only after you turn on its local integration, and only when you ask Claude — the Claude app gets reduced copies from LionPhotos and sends them to Anthropic under your account; LionPhotos itself still goes nowhere.
- **Fast at any size.** The grid draws only what is on screen, and each thumbnail is made once. Large collections on external drives stay fluid.
- **Every format.** JPEG, HEIC/HEIF, TIFF, PSD/PSB, camera raw from every major brand (CR3, CR2, NEF, ARW, RAF, DNG…) and videos (MP4, MOV, MTS, AVI…).
- **Safe by design.** Every change to files shows its plan first, asks for a typed 3-character code and can be undone. Deleting goes through the Limbo and then the Recycle Bin, never for good.
- **The catalog travels with the photos,** in an open, documented JSON format that other programs can read.
- **Organizes for real.** Albums, labels, projects, people, pets and places in the catalog and, when you want, folders and file names on the disk, with the raw, JPEG and sidecar files of a shot kept together.
- **Free and open source** (MIT), for Windows, macOS and Linux, in 10 languages.

## Who it is for

- **Photographers, professional and enthusiast,** who keep their work in folders and on external drives, shoot RAW + JPEG, and want to sort, find and deliver without importing everything into a catalog.
- **Communication teams and studios** that share a collection between computers and people, need consistent names, authorship and accessible descriptions, and organize the work by project and client.
- **Families and anyone with years of phone photos** scattered across folders, who want to find people, places and moments again and free up space safely.
- **Anyone who cares about privacy:** nothing is uploaded, there is no account and nothing goes over the network.

## What it is, and what it is not

LionPhotos is an **organizer and a catalog**. Its main job is to put the work in order: finding a photo, sorting a shoot, building albums and projects, and delivering the result.

It also **edits and corrects**, for the quick, light work most photos need: exposure, colour, black and white, crop and straightening, lens corrections, raw development.

It is **not meant to replace Lightroom, Photoshop or other editors dedicated to developing photos**. Layers, local retouching and compositing stay with that software; LionPhotos opens the photo in them (*Open with*) and takes the result back into the catalog.

## Download

Download the installer for your system. The links always point to the **latest version**, and every file is checked (SHA-256 and signed build provenance).

- **Windows 10/11** (x64, ARM): a setup with the whole app inside (about 150 MB), so nothing is downloaded while it installs and it takes seconds. → [`LionPhotos-Setup.exe`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe) · [ARM](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup-arm64.exe) · [portable `.zip`, no installation](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-win-x64.zip)
- **macOS 11+** (Apple Silicon, Intel): open the `.dmg` and drag LionPhotos to Applications. → [`LionPhotos-mac-universal.dmg`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg)
- **Linux** (x64): `.deb` for Ubuntu, Debian, Mint…, `.rpm` for Fedora, RHEL, openSUSE…, or the AppImage for any distribution, with no installation. → [`.deb`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb) · [`.rpm`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm) · [AppImage](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage)

> The installers are not signed with a paid certificate yet. On first launch, Windows may show "Windows protected your PC" (**More info › Run anyway**) and macOS asks you to allow the app in **System Settings › Privacy & Security › Open Anyway**.

**Prefer the terminal?** macOS and Linux:

```bash
curl -fsSL https://github.com/danielcarli/lionphotos/releases/latest/download/install.sh | bash
```

[All versions](https://github.com/danielcarli/lionphotos/releases) · [Installation guide](docs/INSTALL.md): details, how it stays safe, updating and uninstalling.

## Beta test

LionPhotos is in **beta**. What that means:

- It is used every day on a real collection, and every version passes more than 100 automated end-to-end checks, but it has not yet been used on many different computers and collections.
- **Tested on a large collection on an ordinary drive:** more than 70,000 files on an external USB 3.1 hard disk — a common spinning disk, not an SSD. On it, the performance has been satisfactory.
- Before you organize, rename or reorganize a collection for the first time, **keep a backup of it** (*Sync & Backup*, the tab right after the Limbo, can copy it to another disk). Every operation can be undone and nothing is deleted for good, but a backup is the safest net.
- The installers are not signed with a paid certificate yet (see [Download](#download)).
- A RAW file is edited, by default, on the JPG the camera stored inside it (8 bits), which opens at once. The switch **Develop the RAW (16 bits)**, in Adjustments, edits the sensor data instead, developed on this computer with LibRaw, with more room in highlights and shadows. It is new and still being tuned (its colours are not the camera's or Lightroom's) and needs a graphics card with WebGL 2. The **?** beside the switch explains both right there.
- Found a problem or have a suggestion? Open an [issue](https://github.com/danielcarli/lionphotos/issues) with the version (shown in the status bar) and what you did. LionPhotos never sends anything by itself.

## Features

| | |
|---|---|
| **Photos** | Grid by month or list with folder, type, dimensions, size, date and details; selection with click, Ctrl and Shift; zoom; filters by type, year, mark, category and subfolders, shown as chips you take off with one click. The folder tree (or the years) on the left, the info panel on the right — both can be hidden, or everything with focus mode (`\`). **Search in the title bar** (Ctrl+K or Ctrl+F) looks through the whole collection as you type — photos, albums, projects, people, places, photographers, cameras, keywords, folders — and, when filters hide everything, the page says which ones, with a button to take each off. Inside an album, a person, a pet, a place or a project: a mosaic, an even grid, a list or its highlights. Grid or list, the size and the order are under **View**; with photos selected, a band offers Mark, Album, Compare, Export, **More** (the same menu as the right click, with *File* ▸ for what changes the disk) and the Limbo last. |
| **Viewer** | Full size at once (the thumbnail first), raw files at full size through the JPEG the camera stored in them, ← → to move, `I` for info, zoom to actual size; videos play with controls. The zoom slider goes from the screen size to 400 %; the wheel zooms where the mouse is, dragging moves the picture, `Z` switches fit ↔ actual size. *Edit* (or `H`) shows or folds the same editing panel as the info panel — category, albums, adjustments, description, author and place; a photo moved to a category the filter hides stays in view, greyed, with a note naming where it now is. HEIC, HEIF and HIF open at full size too; HDR photos (PQ, HLG) are made ordinary for the screen, in the viewer and the thumbnails. A double click zooms to 100 % where it is clicked, and back. Delete sends a photo to the Limbo with a plain confirmation. The panel shows one task at a time — Adjust, Describe, Info — and, in a window 1680 px or wider, Describe and Info on the left and Adjust on the right; drag a panel's edge to make it wider. |
| **Adjustments** | Exposure, contrast, shadows and saturation in the info panel, for one photo or many, with a histogram and a live preview (on the graphics card, or the processor when there is none); copy and paste them on other photos. The file never changes: the adjustments are in the catalog (undone with Ctrl+Z), the thumbnails and the viewer show them (hold `\` for the original), and *Save edited copy* writes a new JPEG next to the original with its metadata. *Export photos* (Ctrl+E) makes new files of the edited photos in any folder — JPEG, PNG or TIFF, the size of a social network or a print, output sharpening, names like `2026-07-24-Graduation-Ana-Souza-001.jpg`, all the metadata or without the place, an optional signature — with the sRGB profile; the originals never change. |
| **Editing** | Highlights, whites, blacks, white balance (temperature, tint and an eyedropper), vibrance, black & white with a mix per colour, vignette, and — on the graphics card — sharpness, texture and clarity; *Auto*, presets, and before/after in the viewer (`Y`). **Crop and straighten** (`C`): free or locked to a shape — the common ones and the social networks' (Instagram 4:5 and 3:4, Stories/Reels/TikTok 9:16, YouTube 16:9, link 1.91:1, Pinterest, X and LinkedIn headers) — 90° turns and straightening by a line along the horizon. Everything stays in the catalog; the file never changes. |
| **Lens correction** | The distortion, darker corners and colour fringes of the lens undone from its profile — the whole [Lensfun](https://lensfun.github.io) database, about 1,600 lenses, found from the name the camera wrote or chosen from a searchable list — and by hand: distortion, vertical and horizontal perspective (buildings that lean back), scale, corners and fringes. On the graphics card; the file never changes. |
| **Recycle Bin history** | Tools › *Recycle Bin history* (`Ctrl+5`) lists every file LionPhotos sent to the Recycle Bin — when, which, its size and from where (the Limbo, Repeated files, a selection) — and reports the space the Limbo freed, in all, this month and month by month. |
| **Info panel** | Every metadata field of the selection, the category, the albums, people, pets, places and projects it is in — added or removed right there. |
| **Description and metadata** | Headline, caption, audio description, author and role, place (sublocation, city, state, country), keywords and instructions, for one photo or many at once — only the catalog changes. What the file already says (EXIF, IPTC, XMP, a raw file's `.xmp`) shows as the hint and is used by exports. *Write to the files* (with the typed code) puts it into the JPEG itself, the previous version going to the Recycle Bin, or into a `.xmp` next to any other file. The JPEG also gets the same `.xmp` next to it, so the data goes with the photo when it is sent and stays readable beside it. Every change can be undone (Ctrl+Z) and redone (Ctrl+Shift+Z); writing to the files is undone from the notice or the recent operations, and the files go back byte for byte. **Kept in step with the `.xmp` files** (Backup page, turned on with the typed code): what is written in LionPhotos — description, place, keywords, the mark as stars — goes to the `.xmp` next to each photo on its own, and what Lightroom, digiKam or darktable write there comes back; a field changed on both sides waits for you to choose. Only the fields LionPhotos knows are changed in a sidecar, and the photos themselves are never touched. |
| **Albums** | Cover, description and period; *Add to album…* on any selection, *Remove from album*, *Use as cover*; **albums from the folders** (the first level, the folders with photos, or the ones you pick), tied to the whole folder; full-screen slideshow. **Suggest albums**: the photos grouped as they were taken and named by what they are about — the folder, what the photos show (read on this computer from the thumbnails: beach, mountains, a cake, a wedding gown, food…), holidays by their date, the place, the person — plus albums of a subject across the years, for review before they are made. **Merge two albums** into one (the photos of both, under the name you choose; only the catalog changes, with undo). Shown as a mosaic, an even grid (every cover the same size), a list or highlights. |
| **Projects, people, pets, places** | Each in its own tab, as a grid or a list grouped by year. Opening one shows its photos, under its tab; a photo can be taken out of it with one click. A folder's label covers everything inside it. A project groups albums and has a sheet (status, for whom, place, team, due date) and a panel showing where the work stands: sorted, edited, chosen into albums, audio descriptions. Places fill in by themselves from the photos (the GPS position or the place written in them) and are shown on a **world map**, drawn on this computer. |
| **To edit** | The pencil on the cover of an album or a project puts it in the **To edit** tab (Ctrl+Shift+E), a list in the order things are to be done: drag the rows, or use the arrows or Alt+↑ ↓, to put first what comes first. Its place in the list shows on the cover, a project shows its due date (in red when late), and *Done* takes the pencil off. Only the catalog changes, and the list goes with the collection. |
| **Name and logo** | *Settings › Name and logo* puts your own name and logo (an agency’s, a studio’s, a course’s) in the title bar, on the welcome page and in the window title, with a preview. A name of your own always shows **Powered by LionPhotos** beside it; About keeps the credits. The logo (PNG, JPG, WebP, SVG) is fitted whole in a square; *Back to LionPhotos* undoes it. Kept on this computer. A plugin can give them too, while it is on (`brand` in its `plugin.json`); your own go before it. |
| **Faces and pets** | face-api (TensorFlow.js) for faces, COCO-SSD and MobileNet for animals, on the graphics card (WebGL). Groups of similar faces, suggestions you confirm or reject, "not them" remembered. Off by default; *Index now* or after each scan. People and pets share one tab (a switch between them) and one recognition: each photo is decoded once and its faces and animals are found in the same pass. Each person and pet is shown as an album, with the recognition in the corner (what is left to analyse or check, *Analyse again* to match unconfirmed faces once more). The side bar lists the people and pets, with a search field. |
| **Marks and Limbo** | Great, OK, candidate to delete — on the tile, the list, the viewer and the info panel; keys `1` `2` `3` `0`. The Limbo shows every candidate and how much space they take, and sends them to the Recycle Bin in one step. **Highlights**: albums, people, pets and projects with only their great and OK photos, one row each — the name large, one chosen photo big — like a portfolio page. Places too; and inside any of them, its chosen photos large, one per row. |
| **Open with** | The photo and video programs of the computer for the selected files (Photoshop, Lightroom Classic, Bridge, Premiere Pro, Capture One, DxO PhotoLab, Affinity, darktable, GIMP, VLC…), the last ones used first; on Windows also every program registered for the file type. |
| **Plugins** | Install `.lionplugin` packages that export albums and projects as a page (HTML, CSS and JavaScript) with the file names, descriptions and audio descriptions; nothing in them runs inside LionPhotos. See [docs/PLUGINS.md](docs/PLUGINS.md). Each plugin turned on has its own tab after To edit, with its page: pick the albums and projects and export. LionPhotos also comes with the **Claude** plugin (its tab after To edit) to organize large collections with Claude: turn on *local integration with the Claude client*, add LionPhotos to the Claude app once, and ask there. Claude looks at the photos session by session (reduced copies and contact sheets) and proposes headlines, descriptions with audio description, keywords, albums, places, labels and the best photos; they wait on the Claude tab, and nothing is written until you confirm. Each photo Claude analyses gets in its metadata that it was analysed with Claude, when and with which LionPhotos version (it goes into the file with the rest); what Claude saw is kept in a local index on your computer, a photo is not analysed again unless you ask, and later questions are answered from that index — the photos found appear on your screen, their thumbnails are never sent. The Claude tab can also ask Claude itself, through the Claude Code installed on your computer (signed in with your account, given only the LionPhotos tools): choose the photos (the whole collection, a date or a range of dates, one or more albums, a label, the selection; only the Great ones if you like), check what Claude fills in (headline, description, audio description, keywords, place, labels, best photos, new albums) and follow its steps there — the analysis is always complete. Without a Claude Code of its own, LionPhotos also finds the one that comes with the Claude app or an editor’s Claude Code extension, says plainly when there is none (with how to install it), and can copy the request to paste in the Claude app. A suggestion opened large shows what it says beside the photo — Confirm or Refuse goes on to the next one — with Great · OK · Limbo, personal · professional · not categorized, labels, albums and people; the cards take albums and labels too. Keywords Claude proposes become labels when confirmed (and are still written in the files as keywords); in the large view, Previous and Skip go through the suggestions without answering. |
| **Overview** | Items, photos, videos, size and period; files by kind, by year, formats, cameras, codecs; the thumbnail cache. |
| **Organize** | Date folders (`2024/2024-07`, `2024-07`, `2024`, `2024/2024-07-14`, or `2024-07-14-theme`), folders by album (`2024/2024-07-14-album`), optionally with `Raw/` and `Img/` inside; *Move to folder* with subfolders by kind; the files of the same shot go along; recent operations with undo. The files really move on the disk, and can also be **renamed** (`{data}-{álbum}-{fotógrafo}-{nº}` by default, numbered by date; the raw, JPEG and `.xmp` of a shot keep the same name), or only renamed where they are. **Reorganize the collection** reads the folders as they are and proposes one structure on the disk — `2025/2025-12-24-Natal`, long themes in `Themes/`, what waits to be sorted in `_Inbox/`, camera tests in `_Gear/` — for review (rename or leave out any folder, see the tree as it will be) before whole folders move, with undo. **Related files left behind** (an `.xmp` or `.dop` alone after its photo moved) go back next to their photo, with its name. **Duplicate** (Ctrl+D): a copy next to the photo with its adjustments, crop, marks and albums, with the typed code and undo. Folders by date and *Move* work only on the photos selected; the whole collection has one road, **Reorganize**, reviewed before anything moves. When folders by date would empty event folders into month folders, LionPhotos asks first and offers Reorganize instead. |
| **Repeated files** | SHA-256 in three stages (size → first/last 64 KB → whole file), side by side with their thumbnails. Each copy shows the folder where it is saved, opens in LionPhotos or in the computer's program, shows in its folder or copies its path; *Compare side by side* puts the copy kept next to another (videos open in the computer's program). Choosing another copy moves the mark, not the copies. Folders that repeat each other are shown in full, with *Keep here* for all their files. Select repeated files (one by one, a set of folders, or all) and send their extra copies to the Limbo, from the bar on top or the button at the end. |
| **Similar photos** | For any day, the shots that are in practice the same picture (a burst, the same pose a few times) are grouped from their thumbnails, on the computer, with the sharpest and best exposed suggested to keep. One click keeps or lets go each photo; the others go to the Limbo together, the raw file and its JPEG as one. Three levels: almost the same, similar, same scene. Also from the Photos bar, beside *Only photos in no album*: the photos shown — a folder, a year, an album — across days. |
| **Search by what the photo shows** | Type *beach*, *dog*, *birthday* or *sunset* and find the photos that show it, whatever their names. A small model (TinyCLIP, MIT) reads each thumbnail on the computer, on the processor, while “what the photos show” is analysed, and matches it with 605 kinds of scenes, events, objects and places, named in the ten languages of the app. The info panel shows what a photo shows; each name searches for it. Nothing is downloaded or sent. |
| **Sync and Backup** | *Sync & Backup*, its own tab right after the Limbo (`Ctrl+Shift+M`): choose a master folder and another one. The photos the master lacks (compared by content) are copied into it, in the same folders and subfolders they are in, each copy checked and no file ever replaced or deleted. What was made of them in LionPhotos — albums, people, labels, marks, descriptions, adjustments — is added to the master’s catalog. A photo edited differently on both sides is an **editing conflict**: both editions are kept, the most recent in use; a warning triangle on the thumbnail opens them side by side with only what differs, to use the other one or settle on one. |
| **Convert** | HEIC/HEIF → JPG or PNG at full resolution, EXIF and colour profile kept, next to the original. |
| **Formats** | Photos: JPEG, PNG, GIF, WebP, AVIF, BMP, HEIC/HEIF, TIFF, PSD/PSB, camera raw (CR3, CR2, NEF, NRW, ARW, SR2, ORF, RW2, RAF, SRW, PEF, DNG, 3FR, IIQ, ERF, RWL). Videos: MP4, MOV, M4V, 3GP, WebM, MKV, MTS/M2TS, AVI. |
| **10 languages** | English, Português (Brasil), Português (Portugal), Español, Français, Deutsch, Italiano, 简体中文, 日本語, 한국어 — detected from the system, switchable in the status bar. |
| **Themes** | Watermelon (the teal of the logo, pink and white ), City blue (cobalt, coral and white, like an urban plan — the default), light, dark and automatic. |

## Safety first

The same rules as LionOrganizer:

- **Typed confirmation code.** Every change to files — Recycle Bin, organize, move, rename, convert, undo, clearing the cache — shows a 3-character code that must be **typed** (pasting is disabled). The code is generated and checked by the main process; five wrong attempts cancel.
- **Recycle Bin, not permanent delete.**
- **Scoped.** The interface reaches files only through library ids of the opened folder, never by path.
- **Read-only by default.** Browsing, metadata, thumbnails, previews, the duplicate check and "Open with" never modify your files. Albums, labels, marks and faces change only LionPhotos' own catalog. The one exception: what you make of the photos is also written, as plain JSON, in a hidden `.lionphotos` folder inside the collection (only once you made something; it can be turned off in Backup).

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+O` | Open a folder |
| `F5` | Look for new and changed files |
| `Ctrl+K` · `Ctrl+F` | Search the whole collection (title bar) |
| `Ctrl+1` · `Ctrl+Shift+C` · `Ctrl+Shift+A` | Photos · Collections · Albums |
| `Ctrl+Shift+E` | To edit |
| `Ctrl+6` … `Ctrl+9` | Projects · People · Pets · Places |
| `Ctrl+L` | Limbo |
| `Ctrl+2` · `Ctrl+3` · `Ctrl+4` · `Ctrl+,` | Overview · Repeated files · Organize · Settings |
| `Alt+←` · `Alt+Home` | Back from an album, project or person · the whole collection, without filters |
| `Ctrl+B` · `\` | Show/hide the side bar · focus mode (only the photos) |
| `1` `2` `3` · `0` | Mark the selection great · OK · candidate to delete · clear |
| `T` | Triage: the selection (or the photos shown) one at a time, a mark and on to the next |
| `Ctrl+A` · `Enter` · `H` · `Delete` · `F2` · `Esc` | Select all · open · info panel · Recycle Bin · rename · clear the selection |
| `O` · `E` · `D` · `I` | Side panel on Organize · Adjust · Describe · Info (the same key again folds it) |
| `Ctrl+G` · `Ctrl+Shift+G` | Stack · unstack the selection |
| `V` · `?` | Compare side by side · Keyboard shortcuts |
| `Ctrl+E` | Export photos (the selection, or the photos shown) |
| `←` `→` · `Space` · `Esc` | Viewer: previous/next · play/pause · close |
| `↑` `↓` · `B` | Viewer: the photos of a stack (the strip below): next/previous · set as the best |
| `P` · `F` · `A` | Viewer: slideshow · full screen · add to album |

## Languages

| Language | Code | | Language | Code |
|---|---|---|---|---|
| English | `en` | | Deutsch | `de` |
| Português (Brasil) | `pt-BR` | | Italiano | `it` |
| Português (Portugal) | `pt-PT` | | 简体中文 | `zh-CN` |
| Español | `es` | | 日本語 | `ja` |
| Français | `fr` | | 한국어 | `ko` |

The language follows the system by default and can be changed in the status bar. Numbers and dates follow the selected language. The catalogs are built from `tools/nls/*.py` into `src/nls/*.json`.

## Privacy

LionPhotos goes to the network only when you ask: clicking the version in the bottom-right corner checks for a new version on GitHub, and updating downloads the installer for your system, checked (SHA-256) before it is used. No account, no telemetry, nothing about you or your photos is sent. Face and pet recognition run on this computer with models bundled in the app.

The catalog and the thumbnails are a single file on your computer:

```
%APPDATA%\LionPhotos\library.sqlite
```

*Overview → Clear cache* empties the thumbnails. Your photos are never touched by it.

## Getting started

### Run from source (Windows)

1. Install [Node.js LTS](https://nodejs.org).
2. Download or clone this repository.
3. Double-click **`start.bat`** — the first run installs the dependencies.

Or from a terminal:

```powershell
npm install
npm start
```

### Build an installer

Double-click **`build-installer.bat`** (or run `npm run dist`). The installers are created in `dist/`. Releases are built by GitHub Actions when a `vX.Y.Z` tag is pushed.

## How thumbnails stay fast

1. **Scan** — only the chosen folder and its subfolders, `readdir` + `stat` only; a file's content is never opened to list it. 20 000 files take about a second.
2. **Validity** — a thumbnail is stored with the size and modification date of its file; while they match, it is reused. A file moved or renamed outside the app keeps its thumbnail.
3. **Order** — what is on screen first, then the rest newest first; previews only after every thumbnail.
4. **Engine** — a hidden page at a lower priority decodes everything with LionPhotos' own code: pictures in Web Workers, raw files from their embedded JPEG preview, TIFF and PSD reading only every n-th row, HEIC with libheif in WebAssembly, videos with WebCodecs. The operating system's thumbnailer is never called.
5. **Storage** — 320 px WebP thumbnails (8–25 KB) in one SQLite file, with no orphan files.

## Architecture

Same layering as [LionOrganizer](https://github.com/danielcarli/lionorganizer) and [Visual Studio Code](https://github.com/microsoft/vscode): `base` knows nothing above it, `platform` provides main-process services, `workbench` builds the interface; the sandboxed renderer talks to the main process only through the `preload` bridge.

```
src/
  base/            events, formatting, i18n, DOM helpers, icons, charts
  platform/
    library/       SQLite catalog, folder scanner, metadata readers (EXIF of JPEG, raw, HEIC, AVIF; PNG, MP4/MOV, Matroska)
    thumbs/        thumbnail and preview engine + the hidden page (workers, WebM muxer)
    media/         lionthumb:// and lionmedia:// (by library id, with byte ranges)
    faces/         face and pet recognition (hidden page on the graphics card, who-is-who in main)
    labels/        albums, projects, people, pets, places, personal/professional
    operations/    typed-code operations: Recycle Bin, organize, move, rename, undo, clear cache
    openWith/      the photo and video programs of the computer
    duplicates/    SHA-256 finder (shared with LionOrganizer)
  code/            electron-main entry point, preload bridge
  nls/             en.json … ko.json (built from tools/nls)
  workbench/       layout parts, services and views
```

Security: `contextIsolation` and `sandbox` on, no `nodeIntegration`, a strict Content Security Policy, and every file-changing request is validated in the main process.

## Development

| Command | What it does |
|---|---|
| `npm start` | Run the app |
| `npm run dist` | Build the installers |
| `npm run test:e2e` | End-to-end test on a **disposable** folder (`npm run fixtures` makes one) |
| `npm run test:i18n` | Every key used exists, every language complete, placeholders match |
| `npm run test:faces` | Who-is-who with synthetic faces |
| `npm run test:openwith` | "Open with": registry, `.desktop` files, launching |
| `npm run test:plugins` | Plugin packages (what is refused) and exports |
| `npm run nls` | Build `src/nls/*.json` from `tools/nls/*.py` |
| `npm run release:assets` | Build the release assets used by the installers in `dist-release/` |

```powershell
# the end-to-end test changes files: always point it to a throwaway copy
$env:LIONPHOTOS_FOLDER="C:\temp\photos-copy"; npm run test:e2e
```

## Changelog

See [CHANGELOG.md](CHANGELOG.md) — current version: **2.3.1**.

## Credits

LionPhotos was **created and conceived by Daniel Michelon De Carli**, an architecture and urbanism student, and is maintained by the **LionPhotos Team** together with its contributors and translators.

## License

Copyright © 2026 LionPhotos Team.

LionPhotos is open source under the **[MIT License](LICENSE)**: use, copy, modify and distribute it freely, keeping the copyright notice. It is provided **"as is", without warranty** of any kind. The components bundled with it keep their own licenses: see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Bundled third-party components keep their own licenses:

| Component | License | Where |
|---|---|---|
| [libheif](https://github.com/strukturag/libheif) with libde265 (WebAssembly build from [libheif-js](https://github.com/catdad-experiments/libheif-js)) | GNU LGPL v3, unmodified | `src/platform/thumbs/electron-sandbox/vendor/libheif` |
| [face-api](https://github.com/vladmandic/face-api) with TensorFlow.js and its face models | MIT | `src/platform/faces/electron-sandbox/vendor/face-api` |
| [COCO-SSD and MobileNet](https://github.com/tensorflow/tfjs-models) models | Apache 2.0 | `src/platform/faces/electron-sandbox/vendor/pets` |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.22 and the [TinyCLIP ViT-61M/32](https://huggingface.co/wkcn/TinyCLIP-ViT-61M-32-Text-29M-LAION400M) model (Microsoft; built by `tools/models/build.py`) | MIT · MIT | `src/platform/faces/electron-sandbox/vendor/onnxruntime-web` · `models/tinyclip` |
| [Natural Earth](https://www.naturalearthdata.com) country borders and names (1:50m) | Public domain | `src/platform/geo` |
| [GeoNames](https://www.geonames.org) — cities15000 | CC BY 4.0 | `src/platform/geo/node/cities.json` |
| [LibRaw](https://www.libraw.org) 0.22 (raw development), in WebAssembly via [libraw-wasm](https://github.com/colorhythm/libraw-wasm) and [typed-cstruct](https://github.com/ssssota/typed-cstruct) | LGPL-2.1 or CDDL-1.0 · MIT · MIT | `src/platform/raw/electron-sandbox/vendor` |
| [Lensfun](https://lensfun.github.io) lens database (lens correction profiles), converted by `tools/lensfun/build.py` | CC BY-SA 3.0 (data only; none of Lensfun’s code) | `src/workbench/services/adjust/common/lensfun.json` |
| [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | SIL Open Font License 1.1 | fonts |

## Photos in the screenshots

The photos in the screenshots come from the [WordPress Photo Directory](https://wordpress.org/photos/) and are in the public domain ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)): no attribution is required, and they are credited here with thanks. Their descriptions, cameras and dates are the photographers' own; the places on the map were added for the demonstration.

- **Rome:** [Isabel Gutierrez](https://wordpress.org/photos/photo/53469e1c45/), [salsel](https://wordpress.org/photos/photo/2456557419/), [Jupa](https://wordpress.org/photos/photo/3816aaf093/), Bigul Malayi ([1](https://wordpress.org/photos/photo/17168efb07/), [2](https://wordpress.org/photos/photo/616857a90c/), [3](https://wordpress.org/photos/photo/33768dc862/), [4](https://wordpress.org/photos/photo/42268dc85f/)), [karolishostinger](https://wordpress.org/photos/photo/35766e9c63/)
- **Lisbon:** [Isabel Gutierrez](https://wordpress.org/photos/photo/35669e1d6f/), [MelissaH](https://wordpress.org/photos/photo/31968ae275/), KafleG ([1](https://wordpress.org/photos/photo/687685d279/), [2](https://wordpress.org/photos/photo/852685d283/), [3](https://wordpress.org/photos/photo/468685d28f/), [4](https://wordpress.org/photos/photo/667685d2c4/), [5](https://wordpress.org/photos/photo/501685d2ca/)), [Jeff Golenski](https://wordpress.org/photos/photo/3016a7fb59/)
- **Costa Rica:** [Harlyn Luna Brenes](https://wordpress.org/photos/photo/626af3dce8/), [Francisco Herrera](https://wordpress.org/photos/photo/18764e77d3/), wenmirandav ([1](https://wordpress.org/photos/photo/2786aefef5/), [2](https://wordpress.org/photos/photo/2776aefeba/), [3](https://wordpress.org/photos/photo/2016aeffe6/)), [alexandrachacaltana2303](https://wordpress.org/photos/photo/3846aeeac8/), [dmoreno2003](https://wordpress.org/photos/photo/4466af376b/), [dangrijal](https://wordpress.org/photos/photo/3516af7648/), [xbullscm](https://wordpress.org/photos/photo/7066af7fae/)
- **Lake Garda:** xbullscm ([1](https://wordpress.org/photos/photo/836af4b8d6/), [2](https://wordpress.org/photos/photo/716af4b7c7/), [3](https://wordpress.org/photos/photo/1046af4b83/), [4](https://wordpress.org/photos/photo/8286af4b88/), [5](https://wordpress.org/photos/photo/3966af4b78/))
- **Architecture:** Joel Peralta ([1](https://wordpress.org/photos/photo/9656a6d336/), [2](https://wordpress.org/photos/photo/1866a70aeb/), [3](https://wordpress.org/photos/photo/8766a7044c/), [4](https://wordpress.org/photos/photo/9866a6d32f/), [5](https://wordpress.org/photos/photo/766a2f39b8/)), [Silvia Fernanda Marin Giraldo](https://wordpress.org/photos/photo/1656a972f2/), [dumanag](https://wordpress.org/photos/photo/7806a66cad/), [Manjil Aryal](https://wordpress.org/photos/photo/416a282c7f/), [Anup Kankale](https://wordpress.org/photos/photo/966a390efb/)
- **Night sky:** [shirishpoudel07](https://wordpress.org/photos/photo/8606a28c17/), Jeff Golenski ([1](https://wordpress.org/photos/photo/544620fdb6/), [2](https://wordpress.org/photos/photo/92361d465c/)), [vanessartavia](https://wordpress.org/photos/photo/3036ae9774/), [Natcha Boonroj](https://wordpress.org/photos/photo/512693d15a/), [Faisal Ahammad](https://wordpress.org/photos/photo/816ae8da24/)
- **Kyoto:** [Maruti Mohanty](https://wordpress.org/photos/photo/4746570441/), [Timi Wahalahti](https://wordpress.org/photos/photo/14766bbb55/), Wajari Velasquez ([1](https://wordpress.org/photos/photo/506a214832/), [2](https://wordpress.org/photos/photo/5236a216f0/), [3](https://wordpress.org/photos/photo/8366a216e4/), [4](https://wordpress.org/photos/photo/8976a21449/), [5](https://wordpress.org/photos/photo/296a2182a4/))
