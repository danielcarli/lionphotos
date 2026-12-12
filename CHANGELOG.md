# Changelog

All notable changes to LionPhotos are documented here. The project follows [Semantic Versioning](https://semver.org).

## [2.3.1]

### Changed
- The folders in the folder's menu are left-aligned again (the nickname pencil pushed them to the right).
- A folder with a nickname shows only the nickname; the "i" with a folder beside it says where it is — on hover, on keyboard focus, and to screen readers ("Folder address: …"). The same for the folder open, at the top of the menu.
- e2e opens a second folder so the list of folders is checked: the pencil, the "i" and the alignment.

## [2.3.0]

### Added
- **Stop and Resume the scan**: *Stop* (`Esc`) leaves what was read in place and keeps where the scan was — the folders not read yet. The side bar then shows *Scan stopped*, how many files were read and how many folders are left, with *Resume*, which goes on from there; *Resume* is also in the folder's menu. Kept in the catalog: opened again (even after closing the app), the folder waits for *Resume* instead of starting over. *Refresh* (`F5`) still reads everything again.

### Removed
- *Subfolder levels* in the folder's menu: the whole tree of the folder is always read.

### Changed
- Strings in 10 languages; README in 10 languages; e2e stops a scan, opens the folder again, resumes and checks nothing was lost.

## [2.2.1]

### Added
- A pencil before each folder in *Other folders opened before* gives it a nickname (or changes it) without opening it; the list shows the nickname with the path under it.

## [2.2.0]

### Added
- **A nickname for each folder**: *Give a nickname…* in the folder's menu (the name at the top of the side bar) names it as you like — "Agency Drive" instead of *Photos*. The nickname is shown wherever the folder is named: the top of the side bar and its tree, the list of folders opened before (with the path under it), the welcome page, the window title and the search field, Sync and Backup (the folders, the copies kept and the report's charts). The path stays in the tooltip.
  - *Change the nickname…* and *Take off the nickname* in the same menu, each with *Undo* on the notice.
  - Kept in the catalog on this computer; nothing in the folder changes.

### Changed
- Strings in 10 languages; README in 10 languages; e2e gives a nickname, follows it to the side bar, the title and Sync, and takes it off.

## [2.1.0]

### Added
- **Triage** (`T`, or the *Triage* button over the photos): the selection, or the photos shown, one at a time and large. A mark (`1` great, `2` OK, `3` Limbo) takes to the next photo, `Space` skips, `←` goes back, `Esc` stops.
  - The bar on top counts how many are reviewed, with a progress line; *Skip the marked* (on by default, remembered) passes over photos that already have a mark, then comes back to those left before.
  - At the end, a notice says how many went great, OK and to the Limbo, and how many are left, with *Open the Limbo* when something went there. If every photo already has a mark, *Review them all again* is offered.
- **Copies kept**, on top of Sync and Backup: each source → destination analysed or synced here, with how it stood the last time (in step, so many photos still to copy, edits to bring, deletions in the source) and when it was checked. *Check again* chooses both folders and analyses them in one click; × forgets the pair. The Sync tab's badge counts the copies not in step.
- **Check in batches**, on People and Pets: the people with suggested faces, those with most photos first, one at a time. `Enter` confirms all the suggestions of that person and goes to the next, `→` skips, `Esc` stops; × on a face still takes a wrong one out first. At the end, how many faces were confirmed.
- **Tidy up labels**, on the Labels page (shown only when there is something to tidy):
  - labels that are the same word twice (case, accents and plural aside), one inside another, or on exactly the same photos are joined into the one you choose, with *Undo* on the notice;
  - a label on one or two photos can be joined to another, made an album of the same name, or taken off (the photos stay).
- **The marks as Lightroom reads them**, shown where the marks are given: the mark buttons' tooltips (Photos, the viewer, Compare, Claude) and the XMP card say *Great = ★★★★★*, *OK = ★★★*, *Limbo = rejected*.

### Changed
- Writing to the files and keeping the `.xmp` in step no longer rewrite stars given elsewhere that already mean the mark: a photo with 4 stars from Lightroom, read as Great, keeps its 4 stars.
- Two labels can now be joined like two albums (the catalog only; undone from the notice).
- Strings in 10 languages; README in 10 languages (triage key `T` in the shortcuts); every screenshot retaken; e2e checks triage, the copies kept, the faces queue, tidying labels and the Lightroom hints.

## [2.0.1]

### Changed
- **Stack photos** and **Similar photos ▾** moved to the app's top bar, beside the category menu (shown while Photos is open; not in the Limbo). The bar over the grid keeps the path, Filters and View.
- The strip of collections over all the photos is gone, with its Show/Hide collections button: people and pets and albums are on the Collections page.
- Collections: the albums in two rows (as many as fit in the width, the latest first) instead of one row that scrolls; *See all* for the rest.
- README in 10 languages; every screenshot retaken.

## [2.0.0]

### Changed
- **Photos and Collections are one tab.** The Collections tab left the activity bar; Photos now holds it:
  - the switch on top of Photos and of each collection's page: *All photos* · *Collections* · *Albums* · *People and pets* · *Labels* · *Places*, with how many of each; an album, person, pet, label or place opened into Photos lights its kind, and *All photos* goes back to the whole collection;
  - a strip of collections over all the photos — the people and pets with most photos, then the albums with the latest ones — hidden or shown again from the switch (remembered);
  - one tree in the side bar: a search field, the folders, then the albums, people and pets, labels and places, each a group that folds; a folder opens its photos from any of those pages.
- `Ctrl+Shift+C` still opens Collections; Stack photos, Similar photos, Filters and View stay in the bar over the grid.
- README in 10 languages; every screenshot retaken.

## [1.129.0]

### Added
- **Sync and Backup keeps deletions in step**: a file LionPhotos sent to the Recycle Bin in the source folder that the destination still has (the same content, wherever and however it is named there) is found by the analysis, told on the page, and asked about at the end of the sync: *Send to the destination’s Limbo* or *Not now*. In the destination it is only marked to delete (in its catalog, or straight in the open collection): deleting stays the Limbo's.
  - The Recycle Bin history now keeps what each file was (its first and last 64 KB, or all of it when small); files deleted before this version are found by name and size, and the question says so.
  - Only the destination's files the source has nothing like are offered (a copy still in the source keeps a file out), nor those already in the destination's Limbo.
  - When there is nothing else to sync, the note on the page has *Review* to ask right away.
- Strings in 10 languages; README; e2e checks the whole path.

## [1.128.1]

### Changed
- The Tools icon no longer opens a menu: it opens the tool used last, and Overview, Repeated files, Organize, Recycle Bin history and Settings are the tabs at the top (Settings the last). README updated in 10 languages.

## [1.128.0]

### Changed
- **Settings is a page**, the last tab of the Tools (Overview · Repeated files · Organize · Recycle Bin history · Settings), in place of a dialog; also in the Tools menu and with `Ctrl+,`. The plugins' "Manage" opens it too.
- **People and pets opens to the faces in circles**, as on Collections' first page: the face (or a photo of them), the name, how many photos, and in yellow the suggestions waiting for a check; the right button has open, check faces, rename and delete. Mosaic, even grid, list and highlights stay a click away (the choice is remembered).
- README: `Ctrl+,` in the shortcuts; the Tools screenshots retaken.

## [1.127.0]

### Changed
- **Places** joined Collections: the Places tab left the activity bar, and Collections has *Places* in its switch, a shelf of places on *All* (the cities read from the photos, with their country, and one's own places) and a Places group in its side bar tree. *New collection* can make a place. `Ctrl+9` still opens Places, and Places now has the side bar.
- **Tools and Settings in one entry**: the Tools icon opens a menu with Overview, Repeated files, Organize, Recycle Bin history and Settings; the gear at the bottom of the activity bar is gone.
- Collections' counts agree everywhere (switch, side bar, shelf): one list of the places shown.
- README in 10 languages: Collections with places, the Tools menu; every screenshot retaken.

## [1.126.0]

### Added
- **Collections**: albums, people and pets and labels behind one tab of the activity bar (`Ctrl+Shift+C`), in place of three.
  - *All*, its first page: one search for the three, *New collection* (an album, a person, a pet or a label), the faces waiting for a check, then a shelf of each kind — people and pets as round faces, albums as covers with two more of their photos, labels as cards with three of theirs — each with *See all*.
  - A switch at the top of Collections, Albums, People and pets and Labels (All · Albums · People and pets · Labels, with how many of each).
  - One tree in the side bar for the three: albums by year, people and pets, labels, each group folding, with one search field.
  - An album, person, pet or label opened into Photos keeps the Collections tab on.
- New icon for Collections; strings in 10 languages; README section and screenshot (all screenshots retaken with the new activity bar).

### Changed
- The Albums, Labels and People and pets tabs left the activity bar; their pages, shortcuts (`Ctrl+Shift+A`, `Ctrl+Shift+L`, `Ctrl+7`, `Ctrl+8`) and everything in them stay.

## [1.125.1]

### Documentation
- Every README screenshot retaken with this version (City blue, English), from the same public-domain photos: Photos, list, the More menu, search, highlights, albums, inside an album, places on the map, viewer, lens correction, description, crop, export, repeated files and Reorganize.
- New section in the README, in 10 languages: keep a copy in step on another disk, with two new screenshots (Sync and Backup, and its report).
- The old names of the sync ("Sync with the master", in Tools) replaced in every language by Sync and Backup, its own tab after the Limbo.
- New `tools/make-demo.py` (builds the demonstration collection and an SD card from the photos credited in the README) and `tools/readme-shots.js` (takes the screenshots from it).

## [1.125.0]

### Changed
- Sync and Backup has its own tab in the activity bar, right after the Limbo, with a short name (pt-BR "Sinc. e Backup", en "Sync & Backup"); it is no longer one of the Tools.
- On the sync page, "Source folder" and "Destination folder" are the headings of their cards: larger and bold, with a larger icon, in the yellow and green of each card. "Current folder" / "Selected folder" and the folder name come below them, one step smaller.

## [1.124.0] — 2026-12-07

### Changed
- **"Sync with the master" is now "Sync and Backup"** — the Tools tab, the page title and the project panel's button (pt-BR: *Sincronização e Backup*).
- Its two folders are now **Source folder** (was *Folder to sync*) and **Destination folder** (was *Master folder*) — pt-BR: *Pasta de origem* and *Pasta de destino*. In all 10 languages; READMEs updated.

## [1.123.0] — 2026-12-07

### Changed
- **The history of syncs has a button of its own**, *History*, on the right of the *Sync with the master* title, with how many syncs are kept. It opens the history as a page — the line map of the syncs and the comparison of one with the others — in place of the analysis and the report, with *Back*. A click on a sync opens its report (and leaves the history). With no sync yet the button is off and says the reports will be kept there. The history no longer sits at the end of the page.

## [1.122.0] — 2026-12-07

### Removed
- **The Backup tab** (Tools, `Ctrl+0`) and its copy operation. *Sync with the master* does what it did — photos compared by content, verified copies, nothing replaced or deleted — with the content index, the simulation, the report and the catalogs merged; to keep a copy on another disk, sync the collection into that disk's folder. Old *backup copy* entries stay readable in the history of operations.

### Changed
- The two cards that lived on the Backup page — **the catalog in the collection's folder** (`.lionphotos`) and **the metadata in .xmp files** (with its conflicts dialog) — are now at the end of the *Sync with the master* page.
- The project panel's *Check the backup* button opens *Sync with the master*.

### Added
- **The charts of a sync report open their photos, as a gallery with Back.** A month or a year of the calendar of new photos, a label created in the master, a ring of the nested circles (new / synced / editing conflict) and a petal of the wheel (marks, descriptions, adjustments, albums, people, faces…) each open a gallery of those photos in the report's place: large thumbnails, the file name on hover, the editing-conflict triangle; a click opens the photo in the viewer with the others of the gallery, and *Back* returns to the report. *+N* among the labels created shows them all.

## [1.121.0] — 2026-12-06

### Added
- **How long the indexing still needs.** While the folders are indexed (Tools › *Sync with the master* › *Redo the indexing*), the progress now says *about 2 h 15 min left* — *in this folder* when the other folder comes after it — next to *N of M*. The status bar shows the same for the background index of the open collection (*Content index: N of M · about 25 min left*).
  - The estimate counts what is really left: only the files the index does not know yet (the ones already indexed are skipped in an instant), by their size — a RAW or a video takes longer than a JPEG — plus a small cost for each file. Both are measured as it goes and smoothed, so the estimate does not jump from one file to the next; one slow file (a disk waking up) moves it only a little.
  - It shows *estimating the time left…* for the first seconds, and *less than a minute left* at the end. Times are said as people say them: minutes, then hours and minutes rounded to 5, then hours, then days.
  - In the background, only the time spent working counts: the index waits while thumbnails are made, the person scrolls or the computer is on battery, so it may take longer than the estimate on a busy computer.

## [1.120.0] — 2026-12-06

### Added
- **Pause the indexing and continue it later** (Tools › *Sync with the master* › *Redo the indexing*). While the folders are indexed, **Pause** stops it and keeps where it was: the page then shows *Indexing paused in "…": N of M*, with **Continue** and **Discard**. The pause is kept in this computer's catalog, so **the computer can be turned off**: the next time the page is opened it offers to continue. Continuing picks up from the folder it was in — a folder already finished is not listed again, and the files already indexed are not read again. If the app is closed in the middle of the indexing, it counts as paused too (what was worked out is written before closing). *Stop* still stops without keeping anything to continue; what was done stays in the indexes either way.

## [1.119.0] — 2026-12-06

### Changed
- **The folders of a sync, in view, with where they are** (Tools › *Sync with the master*). Each card now shows its folder in a block of its own: a large icon of **where the folder is** — this computer's disk, an external disk (USB, memory card), a cloud drive (Google Drive, OneDrive, Dropbox, iCloud Drive…) or the network — the **folder's name in large type**, a tag with that place (*This computer*, *External disk*, *Google Drive*, *Network*…) and the path. The folder to sync keeps *Current folder* / *Selected folder* above it. The *From* and *To* of the list of photos to copy use the same icons.
- Where a folder is comes from what the system says of its disks and mounts, and from the folders the cloud apps make — the same as the menu of collections; nothing is sent anywhere.

### Fixed
- A sync report open when the merged catalog was read back did not always show *See the differences* and *See these photos* for the editing conflicts until it was drawn again: it is drawn again then.

## [1.118.0] — 2026-12-05

### Added
- **Redo the indexing** (Tools › *Sync with the master*, beside *Swap*). Brings the content index of both folders up to date — for when its indexing stopped half way (the app closed, the disk was pulled out), or for a folder that is not the open collection, such as the master on an external disk. Every file is listed; a line of the index that still matches its file (size and date, or the quick hash when only the date moved) is kept; the other files are worked out again; the files gone leave the index. One file at a time, with its progress on the page and *Stop* (what was done is kept). No photo is changed; a folder that cannot be written is worked out but not kept, and the notice says so. The analysis is asked again afterwards, with the new indexes.

## [1.117.0] — 2026-12-05

### Changed
- **Photos to copy: where each one is, and where it goes.** In the list of an analysis (Tools › *Sync with the master*), each group now shows **From** — the folder to sync (*Current folder* when it is the open collection) and the subfolder the photos are in now — and **To** — the master and the subfolder they will be copied into, with a *new folder* tag when the master does not have it yet. A photo that gets a new name (a different file with its name is already there) shows both names.

### Fixed
- An end-to-end check of the sync report waited too little for the merged catalog to be read back by the open collection.

## [1.116.0] — 2026-12-05

### Added
- **The content index of each collection, kept in its own folder** (`.lionphotos/index`). For each file it records what the file *is*: its size and date, a quick hash (the first and last 64 KB) and its SHA-256. It travels with the folder: **an external disk used by several computers** (the master, for instance) brings to each one what the others already worked out, so a sync with the master compares the two indexes instead of reading the photos again.
  - **Several computers, one disk, nothing broken.** Each computer only adds lines to a journal of its own (`index/<computer>.jsonl`); from time to time one of them folds everything into `index/base.jsonl` (written under a temporary name, then put in place) and empties its own journal — never another's. A disk pulled out in the middle loses at most the last line of a journal, which is skipped. A file removed leaves a mark, so an older line in another computer's journal does not bring it back.
  - **The same path on every system**: `/` between folders, the same Unicode form (macOS writes "ç" and "ã" differently), upper and lower case alike.
  - **Dates that move between computers**: within 2 seconds (FAT/exFAT) a date is the same; a file with the same size and another date (a disk read in another time zone, a copy that did not keep the date) keeps its line if its quick hash is still the same — 128 KB read instead of the whole file. A different size: the file changed, and it is worked out again.
  - **Worked out in the background, one file at a time**: first for free — a photo whose thumbnail was just made from the whole file (a JPEG, a PNG…) is hashed right away, from memory — then the rest, only while no thumbnail is waiting, nobody is scrolling and the computer is not on battery; the files with a "twin" of the same size first (only those can tie in a sync). The status bar shows *Content index: N of M*, with *Pause* / *Resume*. What this computer's catalog already knew (the hashes of Repeated files) goes into the index, and what the index brings goes into the catalog.
- **Sync with the master reads from the indexes.** A file that each folder's index knows is not read; one with only a quick hash is read whole only if it may tie with a photo on the other side. What an analysis works out is written into the index of the folder it came from. In the tests, a second analysis of the same folders reads no photo at all.
- **A folder without a content index says so** on its card: *This folder does not have its content index for comparing yet. When you click Analyse, LionPhotos creates the folder and the structures the sync needs (.lionphotos/index); no photo is changed.* A folder that cannot be written (a locked card, a read-only share) is compared without one, and its card says that too.

## [1.115.0] — 2026-12-05

### Added
- **Simulate before syncing** (Tools › *Sync with the master*). After the analysis, the button is now **Simulate**: it makes the whole report of what the sync will do — the nested circles, the wheel of what the photos will get, the calendar, and each photo with where it will be copied and every mark, description, adjustment, album, person and label it will get, and the editing conflicts it will raise — **with nothing copied and nothing written** in either folder. The report says it is a simulation and is kept in the history (a dashed station on the line map, a *simulation* tag; left out of the comparison with the real syncs). Then **Sync for real** (asked with the confirmation code, as before) copies the photos and merges the catalogs. Changing a folder, or analysing again, asks for a new simulation.
- **Photos kept in different folders on each side.** A photo is recognised by its content wherever it is: the master may keep it in another folder, with another name, than the other folder does. It is not copied again, and what was made of it on the other side (marks, descriptions, adjustments, albums, people…) goes to the master's copy, where it is. The report now says it, photo by photo: *In the other folder at "…": the same photo, recognised by its content*.

### Changed
- **The folders are in the order the photos go**: *Folder to sync* first, then the arrow, then *Master folder*. The folder to sync has a yellow background and the master a green one, both in the tones of the theme in use.
- **The collection open now is already chosen as the folder to sync**, when no folder was chosen yet (the usual case: this computer's photos to the master). Its card says **Current folder**; another folder chosen there says **Selected folder** (the path is under it).
- In a report, a photo is shown and opened (thumbnail, viewer, Edit) from whichever of the two folders is the open collection.

## [1.114.0] — 2026-12-05

### Added
- **Charts in the sync report** (Tools › *Sync with the master*):
  - **The photos of the other folder, nested.** Circles one inside the other: all the photos of the other folder; inside, the ones the master already had; inside those, the ones that got something; and inside those, the ones with an editing conflict. Each ring is labelled outside with its number: new, copied to the master; already the same; synced with no conflict; with an editing conflict. The size of each circle follows its number (the smallest are kept big enough to be seen).
  - **What the photos got**, as a wheel: one petal per kind — mark, descriptions, adjustments, albums, people, labels, places, faces (and projects, pets and category when there are any) — as big as the number of photos that got it. **A click on a petal filters the list** to those photos (again: all of them).
  - **When the new photos were taken**: a calendar of years and months, each month as dark as the number of photos copied from it, with the totals per year beside it and the month most of them come from. The date is the one the catalog read from the photo, or the file's date.
- **The history of syncs as a line map.** The master is the trunk; each folder synced with it (a card, a laptop, a disk) is a line of its own colour that comes into the trunk at each of its syncs. The bigger the station, the more photos; an amber ring marks a sync with conflicts. A click opens its report.
- **One sync against the others**, beside the map: parallel scales for new photos, synced photos, conflicts, albums and labels created, and the size copied. The other syncs are small dots; a path joins the one open (or the last). A measure where it is the highest ever is marked *record*.

### Changed
- The two bars of the 1.113.0 report gave way to the nested circles. The "Synced" tags of the list and the charts share one colour (blue), the "New in the master" ones another (magenta), whatever the theme.

## [1.113.0] — 2026-12-05

### Added
- **A report at the end of each sync** (Tools › *Sync with the master*). When a sync ends, the page shows what it did:
  - **A chart** with the two numbers that matter: the photos that were **new, copied to the master**, and the ones the master **already had and that were synced** (they got a mark, a description, an album, an adjustment… from the other folder). Under it, how much was copied, how many photos were already the same, and the files that could not be copied, if any.
  - **Each photo, with a small thumbnail and all that was done to it**: the file's name and folder; *New in the master* or *Synced*; where it was copied to (and its new name, when the name was taken); each thing it got, one per line — mark, description, audio description, author, headline, place, keywords, each adjustment with its value, the albums, projects, people, pets, places and labels it was put in, the faces that came with it; and, for an editing conflict, the fields in conflict, which edition is in use and *See the differences*.
  - **A click on the thumbnail shows the photo large**, in the viewer, with the other photos of the report beside it — and *Edit* right there.
  - The list can show all the photos, only the new ones, only the synced ones or only the conflicts. The albums, people and labels created in the master are listed too.
- **Sync history.** Every sync keeps its report: the history lists them with the date, the two folders and the totals, and a click opens a report again. The reports are kept on this computer, in the LionPhotos catalog (the last 60); nothing is written in the folders.

### Changed
- The card "Synced with the master" that showed only the totals of the last sync gave way to the report.

## [1.112.0] — 2026-12-05

### Added
- **Sync with the master** (Tools, `Ctrl+Shift+M`). Choose two folders — the master, and another one with photos the master may not have (a copy on another disk, a card, a laptop):
  - **The photos the master lacks are copied into it**, in the same folders and subfolders they are in. The folders are compared by content (as in Backup), so a photo the master already has somewhere else is not copied again. Each copy is checked against its original (SHA-256); a different file already there with the same name is never replaced (the copy gets a new name); nothing is deleted in either folder. Analysing only reads; syncing asks for the confirmation code.
  - **What was made of the photos in LionPhotos goes along**: the other folder's catalog (`.lionphotos`) is merged into the master's — albums, projects, people, pets, places and labels (the same one by its id, or one of the same kind and name; the others are new), their links following each photo to where it is in the master; marks, descriptions, audio descriptions, authors, headline, place, keywords, adjustments and crops; and the faces already found, for the photos the master had none for. Nothing of the master is removed.
  - **Editing conflicts.** When the same photo was edited differently on each side, **both editions are kept**. What only one side has is simply brought; only a field with different values on both sides is a conflict (the adjustments count as one thing: a look is never half of each). The **most recent edition is the one in use** — what was changed in LionPhotos is now dated, photo by photo.
- **A warning triangle on a photo with an editing conflict** — on its thumbnail, in the viewer and in the info panel. A click opens **the editions side by side**: each one drawn as it looks, where it came from and when it was made, and under them only what differs (mark, description, each adjustment…). There you can *Use this edition*, *Keep both for now*, or *Stay with the one in use* (asked twice) — the conflict is then settled, and the next sync with the same folder does not raise it again unless the photo is edited there once more. Only the catalog changes; the photo's file is never touched.
- **Filters › Only editing conflicts**, in Photos, with how many there are; after a sync, *See these photos* takes you there.

### Changed
- The catalog kept with the collection records when each photo's data was last changed (`at`) and, for a photo with a conflict, its other editions (`editions`). A catalog holding editions is written as format 2, which older versions of LionPhotos leave alone instead of losing them; without any, it stays format 1.

## [1.111.0] — 2026-12-04

### Added
- **Two themes after the classic cameras: Rangefinder and Rangefinder black** (the theme button in the status bar). Each part of the window is a part of the camera:
  - **Rangefinder** (light): the title bar and the status bar are the top plate, satin chrome engraved in black; the activity bar and the side bar are the body, black with a fine grain, the tab in use a light plate with a red dot; the photos lie on a warm paper white.
  - **Rangefinder black** (dark): black paint everywhere, with brass showing — on the lines where the plates meet, on what is selected and on the main buttons (their text dark, for contrast).
  - In both: one main colour (ink, or brass); amber, the colour of the distance scale, for the focus and for the frame of the selected photo (the bright lines of the viewfinder); red only for the dot and the Limbo. Counts and dates in figures of one width. The labels' circles take the colours of photographic filters (amber, red, green, cold blue, brown).
  - The app's own fonts; no new file. The window's buttons (Windows, Linux) follow the theme, and the window opens in it the next time.

## [1.110.0] — 2026-12-02

### Added
- **To the Limbo, a photo in a stack: this photo alone or the whole stack?** Sending to the Limbo a photo that stands for a stack (or is inside one) now asks which: "Only this photo" or "The whole stack (N photos)". The dialog shows the photo large and, under it, the photos of its stack small — the ones that will go lit, the others dimmed, following the choice. The answer is remembered for the next time; the option to send the RAW or JPG of the same shot follows the choice too. With several photos selected, the same question covers the stacks among them. Not asked in the window of repeated files, where the files are chosen one by one.

## [1.109.1] — 2026-12-01

### Fixed
- The end-to-end check of "no face or pet recognition on this computer" failed now and then (it did on the build of 1.109.0): the recognition, looking at photos at that moment, put its real state back in the middle of the check. The check now holds the state it pretends for as long as it lasts. Nothing changes in the app.

## [1.109.0] — 2026-12-01

### Fixed
- **A label taken off a stack goes off the whole stack**: taking a person (or a label, an album, a place…) off the photo standing for a stack took it off that photo alone; the photos behind it kept it and, no longer stacked with it, showed up alone in the person's page. Adding works the same way: what is done to the photo standing for a stack is done to every photo in it (and to a JPEG's raw file).

### Changed
- **No two labels of a kind with the same name.** Making a label, a person, a pet, an album, a place or a project whose name is already there (in any case) gives the one there is — in the photo's panel it is the one selected; on the pages of Labels, People, Albums… it is shown, with a word saying it already exists. Renaming one to the name of another of its kind is refused, with a word saying so.

## [1.108.0] — 2026-12-01

### Changed
- **Labels: circles or a list, nothing else.** The mosaic and the even grid are gone from Labels (they showed the same thing); the circles are how labels are shown, every label among them, and the list stays a click away.
- **Plain circles**: no tail, so they no longer look like speech bubbles. Two circles side by side never share a colour.

## [1.107.0] — 2026-12-01

### Added
- **Labels as speech bubbles**: a new way to see the labels (beside the mosaic, the even grid and the list). Each label is a bubble whose area follows how many photos it has; the one with most photos sits dark in the middle and the others fit around it, from the biggest to the smallest, never touching. The name breaks into up to three lines and its letters shrink until it fits; how many photos shows under it when there is room. A label keeps its colour from one time to the next and the same labels are always laid out the same way. A click opens the photos, the right button renames or deletes, Tab and Enter work too; the bubbles pop in once (not when the system asks for less motion).

### Changed
- The labels with fewer than 3 photos, under the mosaic, are bubbles too instead of a row of words.

## [1.106.0] — 2026-12-01

### Changed
- **Labels shown as the albums are — by size**: the labels with most photos first, each a tile of the albums' mosaic (its cover filling it, when, its name, how many photos, the categories of its photos; ⋯ and the right button to rename or delete). The even grid and the list are a click away.
- **A different photo on each cover**: labels given to the same photo (several words for one picture, as Claude's keywords) no longer all show that same picture — in order, each label takes a photo no label before it took. The page no longer looks full of repeated photos.
- **The labels of one or two photos are words**, in a cloud under the mosaic (with how many photos beside each), not covers of their own.
- **The side bar of Labels**: a search field on top, then every label, the ones with most photos first, with the categories of their photos and how many; a click opens its photos.
- People and pets: a different photo on each cover too, where it can be.

## [1.105.1] — 2026-12-01

### Fixed
- People and pets: “Show N more groups” (and any redrawing of the page — a name saved, news from the recognition) no longer sends the page back to the top; it stays where you were. Coming back from a person's page returns to where the list was left.

## [1.105.0] — 2026-12-01

### Added
- **The categories of each person's (pet's) photos, as for the albums**: in the side bar, in place of the person's icon, the mark of their only category, or a disc split in the share of personal, professional and not categorized when their photos mix them (the counts on the mouse); on their tile, the icons of the categories at the top right, as on the albums' covers.

## [1.104.0] — 2026-12-01

### Added
- **The side bar of People and pets**: as the folders and the albums have theirs — a search field on top, then the people and the pets (each opens and folds), in alphabetical order, each with their face and how many photos. A click opens their photos (the one open is marked); typing keeps only the names that contain it, accents and case aside (Esc clears it).

## [1.103.0] — 2026-12-01

### Changed
- **People and pets shown as the albums are**: each person (each pet) is a tile of the albums' mosaic — their cover filling it, when, their name with their face, how many photos; the whole tile opens their photos, and the suggestions waiting for a check are a yellow badge on it (a click shows them). Rename, delete and check the faces are in ⋯ (and the right button). The even grid, the list and the highlights are a click away, as in Albums.
- **The recognition in the top right corner**, small and always in the same place: how many photos are not analysed yet, how many suggestions wait for a check and how many faces have no name (a click on these goes to them); “Analyse N photos” (or how far a run is, with Pause and Stop); “Analyse again”; and in ⋯ automatic analysis, the faces set aside and when the photos were last analysed. The big recognition card is gone.
- The switch People | Pets, the field to add one and the layout buttons share one line.

### Added
- **Analyse again**: every face nobody confirmed is matched again against the people as they are now — a face nobody knew may now be suggested (the more faces you confirm, the more it finds), a suggestion that no longer holds goes back to the faces without a name, and those are grouped again. What you confirmed, said “not them” to, or set aside stays as it is; the photos not analysed yet are analysed after.

## [1.102.0] — 2026-12-01

### Changed
- **People and pets in one tab**: “People and pets” in the activity bar, with a switch at the top between the people and the pets (each with how many there are); Ctrl+7 opens the people, Ctrl+8 the pets, in the same tab.
- **One recognition for both**: one card — “Look for people and pets automatically”, one “Index now”, one progress (photos looked at, faces and animals found), pause and stop for both.
- **Each photo is looked at once for both**: the recognition page has the face and the pet models together; it decodes a photo (or the JPEG inside a raw file) once, turns it upright once, and finds its faces and its animals in the same pass. The pets' recognizer waits while the faces' one goes through the photos, and only looks at what is left (photos already looked at for faces). The other file of the same shot (raw + JPEG) still gives its faces and pets without looking again. Before, each photo was decoded twice, in two pages, one after the other.

## [1.101.3] — 2026-11-30

### Fixed
- The viewer's title no longer runs under the buttons beside it (Slideshow, the marks) on a narrower window: the name and the line under it (the RAW and Adjusted chips included) are cut with “…”.

## [1.101.2] — 2026-11-30

### Changed
- No small × at the end of the viewer's bar or of the Claude plugin's large view: “< Back”, at the start of the bar, is the way out (and Esc, as before).

## [1.101.1] — 2026-11-30

### Changed
- The description and audio description boxes of Claude's suggestions are 50% taller (four and a half lines instead of three), in the cards and beside the photo in the large view; they still grow by their corner.

## [1.101.0] — 2026-11-30

### Changed
- **A request from here shows how far it is**: a progress bar (photos looked at, of the ones the request goes through, with the percentage), the sessions and the notes recorded; what Claude is doing now, in words (“Seeing a session’s contact sheet”, “Looking at photos up close”, “Proposing albums”…); the photos being looked at now as large thumbnails (or the contact sheet of their session), and those already looked at as small ones with a check — a click shows one large. Claude writes its notes along the way in your language.

## [1.100.0] — 2026-11-30

### Added
- **The mosaic in Photos**: View ▾ › Mosaic shows the whole collection (or a folder) as the albums are shown — a row with a wide picture and squares, then a row of tall ones, again and again, month by month. The photos marked Great come out larger: the wide cell of a row goes to the first Great one in it, and a row of tall ones with a Great photo turns into a row with it wide. Marking a photo Great or taking the mark off redraws the mosaic. The choice is remembered; the even grid and the list are a click away.

### Changed
- **“< Back” is easy to find**: a filled light button, the first thing of the viewer's bar and of the Claude plugin's bordeaux bar.
- **Esc is “< Back”** in the Claude plugin's large view, also while writing in one of its fields.
- **Edit in the bordeaux bar**: in the Claude plugin's large view, Edit is in the bar, before the photo count; the foot of the panel keeps Confirm · Refuse and Previous · Skip.

## [1.99.0] — 2026-11-30

### Changed
- **No icons over the folders**: the side bar's folders no longer show action icons when the mouse passes over them. Their actions — labels for the folder, albums from the folder, rename, show in the file manager — are in the folder's menu, with a right click.

### Added
- **“< Back”** before the file's name in the viewer, and before the plugin's name in the Claude plugin's large view: back to where you were (as Esc). From the large view's Edit, it comes back to the review.

## [1.98.0] — 2026-11-30

### Changed
- **Keywords are labels**: the keywords Claude proposes are shown as label chips (one of your labels, or a new one, dashed), edited with × and a field (Enter or a comma; your labels offered as you type). When confirmed, each becomes one of your labels on the photo — seen in Labels and in search — and is still written in the file as a keyword. Keywords the photo already has as labels are not proposed again, and Claude is told to reuse your labels.

### Added
- **Previous and Skip** in the review seen large: to the suggestion before or after without confirming or refusing this one; what was edited stays until you answer.
- **Edit** in the large view: the photo opens in the viewer with its editing panel (adjustments, description, everything); closing it comes back to the review where it was.
- **The panel beside the photo is resizable**: drag its edge (or ← → on it; a double click puts it back), remembered; the photo is fitted again.

### Changed
- **The answers stay at the foot of the panel**: Confirm · Refuse, Previous · Edit · Skip are always in the same place at the bottom, after the suggestion, the marks, the category and the labels, which scroll above them.

## [1.97.0] — 2026-11-30

### Added
- **The review seen large**: a suggestion's photo opened from its card shows, beside the photo, what Claude proposes (editable) with Confirm and Refuse — each goes on to the next suggestion of the tab; the last one closes the view.
- **What one does while looking, in the Claude plugin's large view**: Great · OK · Limbo (also 1, 2, 3 and Delete), personal · professional · not categorized, and the photo's labels (with a field to write one), albums and people.
- **Albums and labels in the review cards**: each description card shows the photo's albums (+ to add, × to take off) and labels (with a field).
- **When Claude Code cannot be reached**: if the program found before is gone, the page says so as when it was never found; the warning has a link to the installation page (opened in the browser by a click) and says that LionPhotos finds it by itself when you come back; other failures say how to update or reinstall it.

### Fixed
- The Claude plugin's large view no longer covers the window's buttons (minimize, maximize, close): it opens under the title bar, like the viewer.

## [1.96.0] — 2026-11-29

### Added
- **"Claude Code was not found" said plainly**: a warning at the top of "Ask Claude from here" with what to do — the install command for this system (with Copy), sign in once, then "Look again" — and, next to the disabled "Ask Claude", why it cannot be clicked.
- **The Claude Code that comes with the Claude app, or with an editor’s Claude Code extension** (VS Code, Cursor, Windsurf), is found and used when there is no Claude Code installed on its own; winget installs too. A broken copy is skipped for the next one.
- **Copy the request for the Claude app**: the same complete request (the photos and fields chosen on the page) to paste in a new conversation in the Claude app, for when Claude Code is not there. The chosen photos and fields hold for that conversation until you cancel; if the Claude app is not connected yet, the page says to quit and reopen it.
- **Sign in to Claude Code**: when a request ends because Claude Code is not signed in, a button opens it in a window of its own to sign in with your Claude account.

## [1.95.0] — 2026-11-29

### Added
- **Ask Claude from LionPhotos itself.** The Claude tab runs the Claude Code installed on this computer (signed in with your Claude account; no API key) for one request, with only the LionPhotos tools — no shell, no files, no web — and shows its steps, Claude's summary, and a Stop button. The suggestions go to To review, as always; ask again to go on (photos already analysed are not sent again). Without Claude Code, the page says so and the Claude app works as before.
- **The analysis is always complete**: every chosen photo is looked at on its own (after a contact sheet of its session) and what Claude saw is recorded. **Checkboxes say what Claude fills in**: headline, description, audio description, keywords, place, labels, best photos, and whether to create albums; LionPhotos refuses suggestions of anything not checked.
- **Which photos**: the whole collection, a date or a range of dates, one or more albums, one of your labels, or the selection — optionally only the ones marked Great — with how many photos and sessions that is, and how many photos one request goes through. The connector's tools take the same choices (dates, albums, a label) in a conversation too.
- **The window opens as it was left**: its size and place, maximized or full screen, from the first frame — it no longer opens at a default size and grows a moment later while the app starts.

### Changed
- Launch: what the stacks need of each photo (thousands of rows) is read on the catalog's reading thread instead of the main process, which kept the window from resizing for a moment on a cold disk.

## [1.94.0] — 2026-11-29

### Added
- **Each analysis is recorded with the photo.** When Claude looks at a photo (on its own or on a contact sheet), its metadata gets “Analysis: Claude · date and time · LionPhotos version · the Claude client”, shown in Describe and written into the file with the rest of the metadata (XMP `lionphotos:Analysis`, when the metadata is written or the .xmp sidecars are kept in step).
- **A photo is not analysed again** unless the person asks: Claude gets what is already known of it instead of the picture (it can pass `reanalyze` only when asked).
- **A local index of what Claude saw** (`claude/index.json` in LionPhotos's data folder): after looking at photos, Claude records a factual description and keywords for each. Later questions are answered from it, as text (`lionphotos_search_index`), and the photos found — or any Claude wants to show (`lionphotos_show_photos`) — appear on the Claude tab, on the screen only: their thumbnails are never sent to Claude. The page shows how many photos the index has.

### Changed
- The connector asks Claude, in its instructions and with each picture, to use the pictures only to analyse them at that moment and not to save or upload them anywhere; the analysis lives in the local index and in the photos' metadata.

## [1.93.0] — 2026-11-29

### Added
- **The Claude plugin works for real: organize large collections with Claude.** Its tab stays in the side bar; on its page, the switch *Turn on local integration with the Claude client* (off until turned on) opens a local door for the Claude app — or Claude Code — on this computer. “Add to the Claude app…” writes LionPhotos into the Claude app's connectors with the typed code (the other connectors stay; a copy of the file is kept as .bak); the configuration and the Claude Code command can also be copied.
- Through the connector (an MCP server that LionPhotos's own program runs as Node), Claude reads the catalog (albums, projects, places, labels, keywords, examples of your texts), lists the photos and the **sessions** (the same day and folder; the ones it has seen are remembered, so it continues where it stopped), looks at **reduced copies** (1,024 px, never the originals) and **contact sheets** (up to 16 photos in one picture, with the sharpness measured on the computer), and proposes headlines, descriptions and audio descriptions (only for empty fields), keywords for whole sessions, albums (new, or photos added to an existing one), places (only for photos without one, with its confidence), labels and the best photos.
- **The review** on the Claude tab: the proposals by kind, with the photos (enlarged on a click), editable before confirming, one by one or all at once. Confirmed, they are written the same way as by hand (descriptions can be undone); a rejected best photo is not proposed again. Nothing is written before.
- What goes with each photo is chosen on the page: date and camera, folder and project, your names and texts; GPS and people's names off by default. The page shows what Claude has done (the activity) and how far it has gone through the collection.

### Changed
- LionPhotos itself still goes to no network: the Claude app sends what it gets to Anthropic under your account, and only after the integration is turned on and you ask Claude. The demonstration page of 1.90–1.92 is replaced by this one.

## [1.92.0] — 2026-11-29

### Added
- The Claude plugin's page is now a prototype of the plan for working with Claude — still a demonstration: nothing is sent, nothing is written.
  - **Where to start:** the tasks in the order to start with (description and keywords first, then best photos, albums, places, labels); the choice of photos takes albums and projects, and “Only those marked Great” is on by default.
  - **What goes with each photo:** a reduced copy (1,024 px on the longer side), never the original; date and camera, folder and project, your own names and texts as a style model — GPS and people's names off by default. Only the empty fields are asked for: what a photo already has is shown and stays.
  - **What would be sent, really prepared here:** each photo's reduced copy, its sharpness measured on this computer, and a contact sheet per session (one picture for several photos), kept in memory only; “See what would be sent” on each card shows the copy (enlarged on a click) and the context, and a line says what would have gone in all.
  - **The review:** the suggested texts are edited in the card; a correction becomes a style example for the next requests; a rejected best photo is not suggested again; the share accepted without editing is counted, with a note under 70%.
  - **Best photos:** the sharpest of each session, measured here, with the contact sheet Claude would look at for expression and composition.
  - **Searching by talking:** a request (“photos of the model in 2024”) read as words and years and searched in the catalog, without sending any picture.

## [1.91.0] — 2026-11-29

### Added
- The Claude plugin's page: a click on a photo of a suggestion enlarges it, to see it in detail — fitted to the screen, then zoomed (the wheel where the mouse is, a click or Z for the actual size, + and −, 0 to fit), moved by dragging, the previous and the next one with the arrows, Esc to close. Only to look: no marks, no panels, and while it is open no key reaches the rest of the app.
- A bordeaux bar on top of the Claude plugin's page and of the enlarged photo says where one is: “Claude organizer plugin · Demonstration · nothing is changed”.

## [1.90.0] — 2026-11-29

### Added
- A **Claude** plugin comes with LionPhotos, turned off. For now it is only a demonstration of how working with Claude will go: turned on in Settings › Plugins (under *Come with LionPhotos*), it gets its tab after To edit, where you simulate connecting, choose what to ask (description and keywords, labels, places, albums by context, best photos) and for which photos, watch it "look" at a few of them and review the suggestions. The page says plainly that it is a demonstration: nothing is sent, nothing is written to the photos or the catalog, and the suggestions are examples made on this computer from what the catalog already knows (folder, date, camera, labels). Confirming or rejecting changes only that page.

### Changed
- Settings › Plugins shows the plugins that come with LionPhotos apart from the ones you installed; those cannot be removed, and a package cannot take their id.

## [1.89.5] — 2026-11-29

### Changed
- The panel on the right keeps the state the person left it in: folded, it stays folded when photos are selected and opens only by hand (its rail's first button, a tab, H); open when the program was closed, it comes back open. (1.89.0 opened it with the first selection.)

## [1.89.4] — 2026-11-28

### Changed
- The OK mark is a plain tick, without the circle around it, everywhere it shows (thumbnails, panel, viewer, compare, labels, filters).

## [1.89.3] — 2026-11-28

### Changed
- On a photo's thumbnail only the star itself is larger (35%); its button and the group of marks keep the size they had before 1.89.2.

## [1.89.2] — 2026-11-28

### Changed
- On a photo's thumbnail the star (Great) is 35% larger, so the picks stand out in the grid.

## [1.89.1] — 2026-11-28

### Changed
- Photos: the panel on the right runs the whole height of the window, from the title bar down, like the side bar on the left. The bars of Photos (toolbar, selection, stacks) sit over the photos beside it; when that column is narrow, the toolbar buttons keep only their icons.
- A smoother start. Measured on a collection of 15,000 photos with stacks on, the work that blocks the window in the first seconds went from about 1 s to about 0.5 s: the date formatters are made once (they were made again for every month header), the changes that arrive together while a collection opens are drawn once, and the disk is read again for new files after the first screen is drawn, not during it.

## [1.89.0] — 2026-11-28

### Changed
- Photos opens with the panel on the right folded to its rail while no photo is selected; the first selection opens it (if it was open the last time). Folding or opening it by hand works as before.
- The marks (Great, OK, Limbo) are back in every tab of the panel: Organize, Adjust, Describe and Info.
- The category (Personal, Professional, Undefined) is in one line, icon and name side by side, each button as wide as its name needs.

## [1.88.3] — 2026-11-28

### Changed
- Organize tab: the category (Personal, Professional, Undefined) stands out like the marks: a group named "Category", three large buttons with their icons, the chosen one filled.
- "Not categorized" is now called **Undefined**, wherever the category shows (the panel, the filters, the title bar, the list), in the ten languages.

## [1.88.2] — 2026-11-28

### Changed
- Adjustments: the histogram is twice as tall (92 px; 60 px in a short window), so the shape of the lights and shadows reads better.

## [1.88.1] — 2026-11-28

### Changed
- Adjustments of a RAW file: one switch, **Develop the RAW (16 bits)**, with a line that says its state (off: the camera's 8-bit JPG; on: sensor data) and a "?" that opens the explanation. It replaces the two options side by side of 1.88.0.
- README (ten languages): the switch described in the presentation and under Beta test.

## [1.88.0] — 2026-11-28

### Changed
- Adjustments of a RAW file: the long note and the "develop mode" switch gave way to two named options side by side under "RAW file: edit on", **JPG** (8 bits, from the camera) and **RAW** (16 bits, developed), with one short line about the one chosen. The whole explanation is one click away, under "What changes?", closed until asked for.
- README (ten languages): the two sources of a RAW file are described in the presentation and under Beta test.

## [1.87.3] — 2026-11-28

### Changed
- The presentation of LionPhotos in the README was rewritten, in the ten languages: a one-minute summary, then what you do with it (open the folders as they are, find a photo, sort a shoot, organize without moving files, the panel with four tasks, quick edits, describe and deliver, free up space), why, for whom, and what it is and is not. The shortcuts table names the four tabs of the panel (O, E, D, I).

## [1.87.2] — 2026-11-28

### Changed
- "Stack photos": the line under the bar of Photos shows only while something is being worked out (the photos being read, the faces being looked for). Once done it goes; how many stacks and single photos there are stays in the status bar, at the foot.

## [1.87.1] — 2026-11-28

### Changed
- The panel with nothing selected is the same in its four tabs: a sentence that says there is no file selected for that tab's task (to organize, to adjust, to describe, to show information and metadata), over a faint grey sketch of what the tab shows for a file, with "---" where its data go.
- In the Adjust tab the photo is the same small picture beside its name as in Organize, Describe and Info, so the adjustments start higher in the panel.

## [1.87.0] — 2026-11-28

### Changed
- The info panel is opened and folded on its own rail: the first button there, above "Aa", shows "<" to open the panel and ">" to fold it (the key H does the same). The "i" button left the bar of Photos and of the Limbo.

## [1.86.3] — 2026-11-28

### Changed
- The marks (Great, OK, Limbo) are in the Organize tab of the panel alone: they are no longer repeated at the top of Adjust, Describe and Info. The keys 1, 2 and 3 mark from any tab.

## [1.86.2] — 2026-11-28

### Changed
- The band of a selection is shorter: Mark, Album, Export and Limbo left it and are under "More", where they already were (the same menu as the right click). Compare and More stay in sight.

## [1.86.1] — 2026-11-28

### Changed
- The marks in the panel always show their keys (1, 2, 3), as the viewer's bar does: beside the name when there is room, as a small keycap on the button's corner in a narrow panel.

## [1.86.0] — 2026-11-28

### Changed
- The marks (Great, OK, Limbo) are easy to find: in the panel of a photo or a selection they are a group named "Mark", three 44px buttons across the panel, each with its name and its colour even when off, and filled when on; with room, the key (1, 2, 3) shows too. In the viewer's bar they are one capsule with the same names, colours and keys; in a narrow window the names go and the large coloured icons stay.

## [1.85.3] — 2026-11-28

### Added
- The confirmation of "Write to the file" has a folded item, "See what is going to be written": opened, it lists what goes into each file (headline, description, audio description, keywords, author, place, instructions and the mark), field by field, before the code is typed.

## [1.85.2] — 2026-11-28

### Changed
- The switch of the tabs' names, at the top of the panel's rail, has its own look: an "Aa", smaller and paler than the tabs, with a rule under it — it read as one more tab.

## [1.85.1] — 2026-11-28

### Changed
- **"+" of a row in Organize opens that kind alone:** add a pet and the window shows the pets only; a person, the people only; a place, the places only; a project, the projects only. The category (personal or professional) and the other kinds are no longer repeated in that window: they are in the panel. *Labels…* in the menus and on a folder still opens the whole window.
- The switch of the tabs' names is at the top of the rail (it was at its foot).
- End-to-end check.

## [1.85.0] — 2026-11-28

### Changed
- **The panel of Photos, less crowded: four tabs as a rail of small icons** down its left edge — **Organize**, Adjust, Describe, Info (keys O, E, D, I) — and one tab's content at a time. The organization is now a tab of its own (it was a block over the tabs), and it is the tab the panel opens on. It replaces the three tabs across the top and the folding "Advanced controls" of 1.84.1.
- **Names beside the icons, or the icons alone:** each tab's name is written upwards beside its icon; the button at the foot of the rail leaves the icons alone (the name then on hover), remembered.
- **A click on the tab shown folds the panel** to the rail alone, and a click on any tab opens it again (H still shows or folds it). The × at the top of the panel is gone.
- **The photo small beside its name**, with its date and marks, in Organize, Describe and Info: the photo is already in the grid. Adjust keeps it large, for the live preview. "Photos of the day", "Similar" and what the photo shows are under Organize.
- The viewer's panel has the same four tabs (across its top, as before); in two panels, the organization leads the left one.
- Strings in the 10 languages; end-to-end checks.

## [1.84.1] — 2026-11-27

### Changed
- **"Advanced controls" in the panel of Photos:** the tabs (Adjust, Describe, Info) and what they show are now inside one item that starts folded. The panel opens with the organization and the photo (name, date, marks); a click on *Advanced controls* opens the tabs, and that choice is remembered. Asking for a tab by its key (E, D, I) or by a button opens it too. The viewer's panel is as before.
- Strings in the 10 languages; end-to-end check.

## [1.84.0] — 2026-11-27

### Added
- **Labels: your own words on the photos.** A new kind of label, free ("to print", "portfolio", "send to the client"), beside albums, people, pets, places and projects. **Labels** in the activity bar (Ctrl+Shift+L) shows each one as a card with its photos, like an album: open it, rename it, describe it, delete it (the photos stay). They are found by the search of the title bar, travel with the portable catalog, and a folder can have them too.
- **A field for labels in the panel:** write a word and press Enter (or a comma) to put it on the photo or on the whole selection; a word that already exists is reused, whatever its capitals, and suggested as you type. The field keeps the focus, for the next label; × takes a label off.

### Changed
- **The organization at the top of the panel**, over the tabs, in the panel of Photos and in the viewer's: category, labels, albums, people, pets, places and projects are in sight whatever the tab shown (they were inside *Describe*, under the description). It folds to one line, as before.
- README in the 10 languages; strings in the 10 languages; end-to-end check for the labels and for the organization over the tabs.

## [1.83.4] — 2026-11-23

### Fixed
- **LionPhotos opened and closed at once** (seen after installing an update): a copy left running with no window kept the one-instance lock, so every new start handed over to it and closed, and nothing came to the screen. A copy with no window now opens one when LionPhotos is started again, and closing always ends the process: asked to quit (the last window closed, the update, the system), it is ended a few seconds later if it is still there.

## [1.83.3] — 2026-11-19

### Fixed
- **Stack photos, off and on again, with "what the photos show" analysed** (Places › scenes): the stacks did not come back and the status bar lost its counts of stacks, single and unique photos. What the content model saw in each photo, read from the catalog a few moments after Photos opens, was put where the features keep how much of the picture is burnt out; the choice of the best photo of a stack then failed, and with it Photos and the status bar each time the stacks were made again (turned on, a filter, a decision). It now has a place of its own: the stacks, the counts and the line under the bar come back, and the burnt-out share counts again in the choice of the best photo.
- What the content model saw is now also asked for photos with some burnt-out light (before, only for photos with none), so they too are compared by what they show.
- A failure making the stacks no longer takes Photos and the status bar with it: the photos are shown unstacked, and the error goes to the log.
- Unit checks: with what the content model saw, the best photo of a stack is one of its photos and the burnt-out share stays a number; a photo with a number missing never puts the best outside its stack.

## [1.83.2] — 2026-11-19

### Fixed
- **Stack photos, off and on again:** the switch now turns on at the click and the line under the bar says what happens. When the main process was slow to answer (just after an update was installed, a large collection opening), turning it back on left the switch drawn off, the photos unstacked and the previous count under the bar; the stacks came only after the program was closed and opened again. While the stacks are being prepared, the line says *Preparing the stacks…*, and they show as soon as they are ready.
- Turned off while the photos were being read and on again before that reading stopped, the old reading went on and worked out, from the thumbnails, photos whose numbers were still to come from the catalog (hours of work on a large collection). It now stops for good; the new reading asks the catalog first and reads only what is missing.
- The person's decisions on stacks (made by hand, kept apart, best photo) are asked again for the collection just opened, also when Photos was drawn before the program heard of the new folder; an error answering them no longer leaves the stacks waiting forever.
- End-to-end check: off and on again, the switch and the line follow at once and the stacks come back.

## [1.83.1] — 2026-11-19

### Changed
- **Repeated files go to the Limbo, never straight to the Recycle Bin.** The extra copies are sent to the Limbo, with the Limbo's own question (no typed code), and wait there to be deleted for good or brought back; the Limbo is the only place in LionPhotos that sends files to the Recycle Bin. A copy in the Limbo is decided and leaves its group. Labels, tags (*Limbo* instead of *Recycle Bin*) and texts follow, in the 10 languages.
- **Repeated files: selection.** Each repeated file has a box, and each set of folders in *Where the copies are* one that selects all its files. A bar over the groups, in sight while scrolling, says how many are selected and has **Select all**, **Deselect all** and **Send N copies of the selected to the Limbo…**; the same button comes again **at the end of the page**. Both act only on the selected files (off with none). They replace the move of every extra copy at once at the top of the page; each group keeps its own button.
- README: Repeated files describes the folder sets, the selection and the send to the Limbo, in the 10 languages.
- End-to-end checks: the send acts only on the selected files, asks the Limbo's question, marks the copies for the Limbo, leaves them on the disk and takes their group off the list.

## [1.83.0] — 2026-11-18

### Added
- **Repeated files: where the copies are.** A new card above the groups lists the folders that repeat each other (a card and its backup, the same videos in two projects), each folder **in full** from the collection's name, with how many repeated files they share and how much space they would free. **Keep here** keeps the copy in that folder in all those files at once; each folder says whether it is kept in all, in some, or goes to the Recycle Bin. The six largest sets first, *Show all* for the rest.
- In each group, **Same choice for N more** repeats the copy chosen (its folder) in the other repeated files of the same folders.
- Under each copy, its folder is shown in full (wrapped), no longer cut at the start.

### Fixed
- Repeated files: **Show more** adds the next groups below the ones on screen instead of drawing the page again, so it no longer jumps to the top; any redraw (a copy chosen, a thumbnail made) keeps the page where it was scrolled to.
- Filling a field in the side panel of Photos (the city, the state, a place, a keyword…) no longer sends the panel back to the top: drawn again for the same photo or selection and tab, it stays where it was scrolled to — also when the redraw goes through a shorter panel first. Another photo or tab starts at the top.
- End-to-end checks for both.

### Documentation
- *See it in action* opens with the grid by month (a new screenshot, the panel closed); the list and the one menu follow side by side, smaller. *Quick edits*, *Albums* and *Your best photos* now come before the world map; the rest keeps its order. In the 10 languages.

## [1.82.4] — 2026-11-18

### Changed
- **Stacks without face or pet recognition.** When this computer cannot run the recognition of faces or pets (no graphics card able to, or too little memory — the same check as People and Pets), they are no longer used to tell stacks apart, nor asked for: similar photos are still stacked by how alike they are. A quiet line under the bar of Photos says so ("Faces and pets could not be used on this computer to tell stacks apart more precisely; similar photos are still stacked by how alike they are"), with the reason on hover. *Why are these (not) stacked?* says the people were not used on this computer.
- If the recognition becomes available (the graphics card turned on, *Try anyway* in People), the stacks are made again with faces and pets.
- End-to-end check of the stacks with recognition unavailable.

## [1.82.3] — 2026-11-18

### Changed
- The count of stacks, single photos and unique photos is said **once, in the status bar** (bottom left). The bar of Photos keeps only how many items it shows and their size, and the line under it says how many photos are in stacks, without repeating the number of stacks.

## [1.82.2] — 2026-11-18

### Changed
- **List rows** follow the tiles: no "show in the file manager" and no second Limbo button at the end of a row (the marks of the row have it; *File ▸ Show in the file manager* in the menu). Inside a label the × to take a photo out stays, and in the Limbo the Recycle Bin button.

### Documentation
- New screenshots for the README in every language, taken with this version: the Photos bar with *View ▾*, the neutral selection band, the viewer with its *More* menu, the list, the album, search, places, crop, lens, description, export, repeated files and Reorganize.
- New screenshot and caption, in 10 languages: **One menu** — the same under *More* and on the right click, with *File ▸* for what changes the disk.

## [1.82.1] — 2026-11-18

### Fixed
- The count of stacks and single photos in the status bar (bottom left) could stay on an older list — after a search, a day or a folder and back it could say "0 stacks · 10 single photos" while the bar of Photos said 1,641 stacks. It now always counts what Photos shows: it follows the filters, and it is said again whenever the stacks of Photos change. The two places always agree (end-to-end check).

## [1.82.0] — 2026-11-18

From the interface review of 18/11 (proposal B, and the changes for the 13/11 incident and the repeated paths).

### Changed
- **Photos bar:** *Stack photos* and *Similar photos ▾* stay as they were. Grid or list (mosaic and highlights inside a label), the size of the photos and the order are now under one **View ▾** button; *Only photos in no album* moved into **Filters** (with a chip while on). The bar goes from 11 controls to 7.
- **Selection band** in neutral colors in every theme, with the everyday actions in sight: **Mark ▾**, **Album ▾**, **Compare**, **Export…**, **More**, and the **Limbo** last, apart, in red text.
- **One menu for a selection:** *More* and the right click list the same actions in the same order: Open, Open with · Mark, Add to album, Category, Labels… · Compare side by side, Similar photos ▸ (Stack the selected, Similar photos of this day, Why are these (not) stacked?) · **File ▸** (Rename…, Duplicate, Move to folder…, Move to folders by date…, Show in the file manager, convert HEIC, video previews) · Export… · Send to the Limbo. Marking, Compare and Export are now on the right click too.
- A disabled menu item says why, under its name (Rename with more than one photo, Compare with one).
- The selection action is now called **Stack the selected** (Ctrl+G), so it is not confused with the *Stack photos* switch.
- **Tiles:** the corner no longer has "show in the file manager" and a second Limbo button (the marks under the photo have it); inside a label the × to take a photo out stays, and in the Limbo the Recycle Bin button.
- **Viewer:** one Limbo button (the "3" among the marks, also Delete; in the Limbo, the Recycle Bin); album, compare with the next photo, open in the default app, rename, show in the file manager and export moved into a **More** menu with the same names as the photos' menu. 18 controls become 13.
- The theme button in the status bar is a plain button (the colored pill read as a warning).

### Organize (the 13/11 incident)
- *Folders by date* and *Move to a folder* work **only on the photos selected**, never on "everything shown". With nothing selected their cards say so, with a button to go to Photos, and their buttons read "Select photos first". *Folders by album* keeps working on the albums ticked.
- **Reorganize the collection** is marked as the road for the whole collection, and the page opens by saying the tools below only act on what is selected or ticked.
- When folders by date would empty event folders into date folders, a **choice comes before the typed code**: where the first folders would go, then *Reorganize the collection (recommended)* — which opens its proposal, nothing moves — or *Mix them in date folders anyway*, which goes on to the usual confirmation.
- *Organize by date* left the selection's menu: it is now *File ▸ Move to folders by date…*, which opens Organize with the selection.
- End-to-end checks for the bar, the band, the one menu, the reason on a disabled item, the locked tools and the choice before mixing.

## [1.81.0] — 2026-11-18

### Added
- **Metadata kept in step with the `.xmp` sidecars**, as Lightroom, digiKam and darktable keep them. On the Backup page, *Metadata in the .xmp files* is turned on with the typed code (the dialog says how many sidecars are read and how many are made). From then on, what is written in LionPhotos (headline, caption, audio description, author and role, place, keywords, instructions, and the mark as stars: great 5, OK 3, to delete −1) goes to the `.xmp` next to each photo a moment later, and what another program wrote in it comes back to the catalog when the window comes to the front, after a refresh or with *Compare now*.
- For each photo, the values both sides last agreed on are kept: a field changed only in LionPhotos goes to the file, only in the file goes to the catalog. Changed on both sides, it is a **conflict**: nothing is overwritten, a notice says so, and *Resolve conflicts* shows each field with the value in LionPhotos and the value in the file to choose from (or all from one side).
- Only the properties LionPhotos knows are replaced in a sidecar; what other programs wrote there (develop settings, history, their own tags) stays. A sidecar is written aside and renamed over at once; the first time LionPhotos changes one it did not make, the original is kept in LionPhotos' data folder. A sidecar deleted by hand is made again from the catalog. The photos themselves are never touched.
- Turning it off stops all writing; nothing already written is removed.
- Unit tests (`npm run test:xmp`, in CI) and end-to-end checks: the typed code, a change here reaching the sidecar, one from another program coming back, a conflict settled in the dialog, turned off.

## [1.80.0] — 2026-11-18

### Changed
- Viewer, on a stack: **↑ goes to the next photo** of the stack and **↓ to the one before** (the other way round in 1.79.0).

### Added
- Viewer, on a stack: **B** sets the photo shown as the best of the stack (the ✦ moves to it, a notice says so); on a RAW + JPEG, the file shown becomes the one shown in Photos. The menus of the strip show the key. In the shortcuts window and the README.

## [1.79.0] — 2026-11-18

### Added
- Viewer: **↑ and ↓** go through the photos of the stack shown (and the two files of a RAW + JPEG), as a click on the strip below, round the stack (after the last, the first); ← → still go to the previous and next photo of the list. In the shortcuts window and the README.

## [1.78.1] — 2026-11-18

### Changed
- The probable total of unique photos reads as its neighbours, the number first: "1,641 stacks · 2,892 single photos · **4,533 unique photos (probable total)**", in the status bar and beside the title of Photos, in the 10 languages.
- The end-to-end test waits a moment more for an adjustment and a curve to be kept by the catalog on a busy machine (they could fail now and then).

## [1.78.0] — 2026-11-18

### Added
- *Stack photos* on: after the stacks and the single photos, their sum — **Probable total of unique photos** — each stack counted as one photo, as each photo alone (a RAW + JPEG is one photo). The same words and numbers in the status bar (bottom left) and beside the title of Photos; the tip says how it is counted.

## [1.77.1] — 2026-11-18

### Fixed
- The stacks and single photos (1.76.0) were only beside the title of Photos, which a narrow window cuts off. They are now also in the **status bar, bottom left**, after the photos, videos and size — "14,637 photos · 500 videos · 390 GB · 1,641 stacks · 3,120 single photos" — while *Stack photos* is on, updated as the stacks are made.

## [1.77.0] — 2026-11-18

### Changed
- The viewer on a stack: a photo of it sent to the Limbo (the bin button, Delete or 3) is asked as always; then it stays in the strip below, greyed with the Limbo mark, and **the next photo of the same stack shows**, so the stack stays on the screen until you move on. The strip's menu on a photo sent there brings it back to Photos.

## [1.76.0] — 2026-11-18

### Added
- Photos › *Stack photos* on: beside how many items there are (and their size), how many **stacks** and how many **single photos** are shown — "15,135 items · 390 GB · 1,643 stacks · 4,112 single photos". A RAW + JPEG counts as one single photo. Off, only the items, as before.

## [1.75.1] — 2026-11-18

### Changed
- One name for choosing the photo that stands for the others: **Set as the best** ("Definir como a melhor"), in a stack's menu and for the files of a RAW + JPEG (it was *Choose as the best* and *Use as cover*), in the 10 languages. An album's *Use as cover* keeps its name.

## [1.75.0] — 2026-11-18

### Added
- A RAW and its JPEG shown as one behave as the other stacks: a click on the little stack opens the photo, and the viewer shows **its files in the strip below** (the kind of each, RAW or JPG, and the cover marked); a click shows another of them.
- **Use as cover** (a file's menu in the strip, or the button beside it while that file is shown) chooses which file stands for the photo in Photos. The choice is kept in the catalog, as the best photo of a stack is, and goes before the automatic order (edited and starred, starred, edited…). A file whose picture cannot be read cannot be the cover.

## [1.74.0] — 2026-11-18

### Changed
- Photos › *Stack photos*: a RAW and its JPEG shown as one also have the **little stack** in the corner, with **2**: a click puts the two files side by side.
- The **cover** of a stack, and the file shown for a RAW + JPEG, follow one order: the photo edited and starred, then starred, then edited (OK first among the edited), then OK, then the sharpest and best exposed, as before. A photo chosen as the best by hand stays the cover.

## [1.73.0] — 2026-11-18

### Changed
- Photos › *Stack photos*: a RAW and its JPEG (one photo in two files) shown as one now say so: the badge reads **RAW+JPG** (or RAW+HEIF…), and its tip names both files, so the one behind is not taken for gone.
- The photo shown for a RAW + JPEG is the one edited (a RAW developed in LionPhotos shows as edited), else the JPEG.
- When a thumbnail is ready, a photo is edited or marked, the photo shown for a RAW + JPEG (or a stack) is worked out again and the grid follows: a tile could stay drawn as before, without its RAW badge.

## [1.72.0] — 2026-11-18

### Changed
- Similar photos › **Keep only the suggested** (on a group, or for the groups selected) now does it: the other photos go to the Limbo at once, with their raw twins as last chosen, and the photo suggested stays. No question is asked (the Limbo gives everything back), except what the others have and the suggested one has not (a caption, keywords, an album), offered to it first as before. The notice has the undo. *Keep only this one* in the side-by-side view works the same way.

## [1.71.0] — 2026-11-18

### Added
- The selection's **More** menu has **Why are these (not) stacked?**, as the photo's own menu: for 2 to 12 photos selected, it opens the window that says what was compared and why they are, or are not, in one stack. With other selections it is shown greyed, saying how many photos to select.

## [1.70.1] — 2026-11-18

### Fixed
- A submenu (*Add to album*, *Category*, *Marks* in the selection's *More*) opened far to the left, in the middle of the photos, when its menu was at the window's right edge. It now opens right against its menu, on the left side when there is no room on the right.
- The folder of the catalog kept with the collection (`.lionphotos`) could be made without its marks (`README.txt`, `.nomedia` for Android galleries, `.metadata_never_index` for Spotlight, hidden on Windows) when its first write was the one made on leaving the collection. They are now added whoever makes the folder, and to folders that already lack them. This was the check that failed on GitHub for 1.68.0.

## [1.70.0] — 2026-11-18

### Changed
- Photos selected: the bar of the view no longer gives way to the selection. Its filters, *Stack photos*, *Similar photos*, sort, zoom and modes stay where they are, and the selection's band (how many, *Send to the Limbo*, *More*) comes right under it, a little slimmer. The photos do not move when the band comes or goes.

## [1.69.1] — 2026-11-18

### Fixed
- The end-to-end test says again, at the end of its log, every check that failed (with what it saw), and on GitHub each one shows in the run's *Annotations*: a failure no longer hides in the middle of a long log.
- The test of the catalog kept with the collection waits a moment for its last file (`faces.json`), written by the catalog's own queue, before looking (it could fail on a slow disk).

## [1.69.0] — 2026-11-18

### Added
- **Stack photos** by hand, as in Lightroom: select two or more photos and choose *Stack photos* (a photo's menu, the selection's *More* menu, or `Ctrl+G`). They become one stack whatever they look like, shown as its best photo with the little stack and how many it holds, and the stack is kept in the catalog. *Unstack* (`Ctrl+Shift+G`) undoes a stack made by hand; on a stack found by likeness, it says its photos are not of the same stack. Both have an undo in the notice. A photo taken out of a stack made by hand (× in the viewer's strip, *Make single*) leaves it.

### Changed
- The words of Google Photos: **Stack photos** in place of "Group photos" (the switch), **Only stacks**, *Why are these (not) stacked?*, the stacks on the line under the bar, on the photo's badge, in the viewer's strip and in the sensitivity, in the 10 languages. The window that reviews similar photos keeps its groups.

## [1.68.0] — 2026-11-18

### Changed
- Photos › the similar photos, simpler: the control of three positions (All · Grouped · Only groups) is back to a switch, **Group photos**, and beside it one button, **Similar photos ▾**. Its menu has the sensitivity (a slider from *Almost the same* to *Alike*; the menu stays open while it is moved), **Only groups**, **Review similar photos…** (the window to compare and send to the Limbo) and **Why are these (not) grouped?** (for 2 to 12 photos selected).
- *Only groups* is no longer a filter chip: while it is on, the button *Similar photos* is marked. The sensitivity left the line under the bar, which now only says what is being done and what came of it.

## [1.67.0] — 2026-11-18

### Added
- Adjustments › **Curves**, as in digiKam: a square with the photo's histogram behind and the curve of the whole picture (RGB) or of its red, green or blue. A click on the curve adds a point (up to 16), dragging moves it while the photo follows, dragging it out of the square or a double click takes it off. The arrow keys move the chosen point (Shift: by 10), `[` and `]` choose another, Delete takes it off. Each channel has its own reset; a dot on a channel's tab shows it is changed.
- Curves are smooth and never turn back between two points (monotone cubic), drawn on the graphics card as one 256-colour table after contrast, and applied the same way when a copy is exported or saved. They are kept in the catalog with the other adjustments: undone with Ctrl+Z, copied and pasted, kept in presets, reset with the others, and shown in the summary of what was changed.
- `npm run test:curves` and a CI step check the curves; the end-to-end test drags a point and checks the photo, the histogram and the undo.

## [1.66.1] — 2026-11-18

### Changed
- README, in the 10 languages: *Tested on a large collection* — more than 70,000 photos on an external USB 3.1 drive, the interface easy to browse and fluid, the thumbnails of the whole collection taking longer the first time.

## [1.66.0] — 2026-11-17

### Added
- **Similar photos: a selection of groups.** Each group has a checkbox, and a bar above the groups says how many are selected, with *Select all* and *Clear selection* (and a checkbox for all, half-ticked when some are). *Send to the Limbo* applies to the groups selected only — the others are dimmed and left as they are — and the bar has *Keep only the suggested one* and *Keep all* for the groups selected. Every group is selected when the window opens, as before.

## [1.65.0] — 2026-11-17

### Added
- **Grouping similar photos uses what the photos show.** The content model (TinyCLIP) that reads what each photo shows, for the search, now helps the grouping too: two shots of the same moment show the same things even when the person turned or the camera moved, so they are grouped where their pixels alone would keep them apart. It can only make two photos alike, never less alike than their pixels say; photos not read by it yet are compared by their pixels, as before. "Why are these (not) grouped?" says how alike they are in what they show.
- **One control of three positions for the similar photos in Photos: All · Grouped · Only groups**, in place of the switch "Group similar photos", the switch "Only the grouped photos" of the line under the bar and "Grouped photos" in Filters › Type. *Only groups* shows its chip with the filters, whose × goes back to *Grouped*.

### Fixed
- The tests of the build (CI) could fail before they started: installing ffmpeg with apt could hang on a busy runner until its 4 minutes ran out. It now falls back to the static build of the ffmpeg-static package.

## [1.64.2] — 2026-11-17

### Changed
- README, in the 10 languages: two paragraphs under the beta note — *Impressive coverage* (the essentials of Lightroom's Library module and the best of Google Photos in one app, plus the Limbo, plugins with their own brand and 10 languages) and *Made from real use* (features born from real problems: a slow Google Drive, RAW+JPEG, comparing metadata before throwing a photo away).

## [1.64.1] — 2026-11-17

### Fixed
- **The Windows setup check of the build (CI) ran out of time.** It first installs the latest published release, to see the new setup replace the earlier one; it gave that setup the quiet switches of the earlier setup (Inno Setup), but the latest release now has the new setup (NSIS), which then opened its window and waited for a click until the job's 15 minutes ran out. The check now tells the two apart and gives each its own quiet switch, and every setup and uninstaller it starts is waited for 5 minutes at most, failing with a message instead of holding the job.

## [1.64.0] — 2026-11-17

### Added
- **How alike photos must be to be grouped, as a slider** — "Almost the same" on one end, "Alike" on the other — on the line under the bar of Photos (Group similar photos) and in the window of similar photos. Towards "Alike", more photos are grouped; the slider says what it asks (how alike, how far apart in time). "Why are these (not) grouped?" now says from which sensitivity two photos would be together, with a button to use it.
- **× on each photo of a group** — in the window of similar photos and in the viewer's strip — "Remove photo from the group" (with an undo); and the menu of a photo of the strip (right button): *Make single*, *Choose as the best*. *Make single* is also the name in the menu of a photo of a group.
- **Labels dialog: find an album as you type.** The field of albums (and of people, pets and places) is now "Find or add an album": the chips are filtered as one types (those chosen stay), Enter chooses the one with that name or the only one found, or names a new one, as the line under it says. Esc clears it.

### Changed
- **The grouping groups more.** It is more tolerant of a person who moved or a camera that moved (the picture is compared both finely and coarsely), a photo is compared with the latest few of a group (a pose that comes back), and the default sensitivity is looser than the "Similar" level was (a level chosen before is kept, never stricter than the new default).

## [1.63.0] — 2026-11-17

### Added
- **Photos grouped: the raw files come with their group.** A group that holds raw files says so on its photo, whatever the photo on top: the RAW label (bottom right, where it always is) with how many raw files the group holds; its tooltip names them. A raw file alone with its JPEG (the two files of one shot) is one photo too: the raw file behind its JPEG, the RAW label on it.
- **Raw files with no thumbnail yet are grouped too**, read from the JPEG the camera put inside them.

## [1.62.5] — 2026-11-17

### Added
- **"Why are these (not) grouped?"** — in the menu of two or more photos selected. Each photo beside the next one taken, with what the grouping saw: how alike the pictures are (and what the level asks), how far apart in time (and how far the level allows), whether the people are the same (or not looked at yet), a decision taken ("not of the same group") — and at which level they would be together, with a button to group at that level (or to undo the decision).
- **The levels of grouping on the line under the bar** of Photos (Almost the same · Similar · Same scene), as in the window of similar photos: a looser level groups more.

### Changed
- **People keep photos apart only when there is somebody else.** A face found in one shot of a sequence and not in the next (turned away, covered by a hand, missed) no longer keeps them apart; photos are apart when each has a face the other has not (the same place, other people), or named people differ.

## [1.62.4] — 2026-11-17

### Added
- **The viewer shows the group of the photo, as in Google Photos.** With *Group similar photos* on, a photo that stands for a group has the photos of its group in a strip below it ("3 similar photos"), its best one marked: a click shows another of them right there (its panel, marks and Limbo act on it), and *Choose what stays* opens the group to decide. The arrows go on to the next photo of Photos; a slideshow hides the strip.

## [1.62.3] — 2026-11-17

### Added
- **Grouped photos: only the groups of similar photos**, each as its best photo with its stack, the photos alone left out — in *Filters › Type* (beside All, Photos and Videos; it turns *Group similar photos* on with it), as a switch at the end of the line under the bar, and as a filter chip with its ×. Picking another type, or clearing the filters, gives every photo again.

### Changed
- The stack on a photo that stands for a group is a little larger, easier to see on a busy picture.

## [1.62.2] — 2026-11-17

### Changed
- **Faces and pets already found are never looked for again.** Grouping similar photos takes the faces and pets of the photos already looked at from the catalog (as before); the line under the bar now says how many came from there ("faces of 2 054 photos from the catalog"), and only the photos never looked at, or changed since, are looked at.
- **The raw file and the camera's JPEG of the same shot are looked at once.** When one of the two (same folder and name) was already looked at, the other takes its faces and pets from the catalog instead of being decoded and looked at again — half the work for collections shot in RAW+JPEG, by "Index now" too.

## [1.62.1] — 2026-11-17

### Added
- **"Group similar photos" says what it is doing**, in a line under the bar of Photos: the photos being read to group them (how many of how many, a bar and the time left), the faces being looked for in the photos of the groups, and then what came of it ("312 groups of similar photos · 1 204 of 14 648 photos are in a group").

### Fixed
- **With "Group similar photos" on, a large collection seemed to work without grouping, its thumbnails flashing.** Photos was drawn again every few seconds while the photos were read and every time faces were found, and grouped only at the very end. Now the newest photos are read first and the top of the grid is grouped as soon as they are (then again at the end); faces found meanwhile are read again at most every 15 seconds, and Photos is drawn again only when its groups changed. What each photo looks like is worked out in the background (a worker), so the window stays smooth while thousands are read.

## [1.62.0] — 2026-11-17

### Added
- **Group similar photos, in Photos** — a switch beside *Similar photos*, as *Only photos in no album*. Each group of similar photos shows as one photo, its best, with a little stack of photos and how many it holds in its top right corner; a click on it opens the group, to choose what stays. The count of Photos stays the count of every photo, and exporting or organizing what is shown takes the whole groups. While the photos are read the switch says how far it is; what each photo looks like is kept in the catalog (320 bytes a photo), so a collection is read once.
- **Similar photos know who is in them.** Two alike pictures with different people (or pets) are not of the same group — the same place and framing with other people make groups of their own, each with the same people. The faces and pets already found are used; the photos of the groups not looked at yet are looked at first (even with recognition not turned on), and they join People and Pets as any other. Under each photo of a group, its faces: a click names one (a new person, or one already known).
- **Side by side, as in a phone's burst.** Opened from a group of similar photos, each side says whether its photo stays or goes to the Limbo (a click, or the space bar), the strip shows it on every photo, and the photo's menu is there (*Choose as the best*, *Keep only this one*, *Take out of the group*). Back in the group, what was decided shows.
- **Before similar photos go to the Limbo, their metadata.** When the photos that go say something the one that stays does not — a title, a caption, the audio description, the author, the place, keywords, an album or a person, a star — the two are shown side by side, what is more complete (or more recent) ticked, to take to the photo that stays (written in the catalog, undone as any description). When the photo that stays has the most complete and most recent metadata, nothing is asked.

### Fixed
- **The folder menu of the side bar could take a second or two to open, or seem not to answer** (Windows): it waited for the system to say where each folder is (a PowerShell call), every minute. That is now asked at start and in the background, and the menu opens with what was last known; a second click while it opens no longer opens another.

## [1.61.0] — 2026-11-17

### Added
- **Similar photos, as the stacks of the phones' photo apps** (Google Photos' *photo stacks*, the iPhone's bursts and duplicates):
  - each group says how many photos it has;
  - each photo has a menu (its ⋯, or the right button): *Choose as the best*, *Keep only this one* (the others of the group go to the Limbo now, after asking, with an undo), *Take out of the group*, *Compare side by side*;
  - *Not the same*, on a group: alike pictures that are not one group (the same place and framing with different people, say) are pulled apart.
  - These decisions are kept in the catalog (and follow a photo renamed or moved by the app): a photo taken out of a group, or a group said not to be one, is not grouped together again, and the photo chosen as the best stays the one suggested to keep. Taking out and pulling apart have an undo.

### Fixed
- Similar photos: after a mark changed while the window was open, the groups could vanish (the photos were grouped again without what had been read of them).

## [1.60.0] — 2026-11-17

### Added
- **A folder opened before can come off the list** with the × beside it, in the folder menu of the side bar and on the welcome page. Only the line goes: the folder's catalog (albums, marks, captions, people) is kept, and opening the folder again puts it back on the list as it was. The notice that follows has *Undo*. In the menu, the Delete key does the same on the folder in focus, and the menu stays open to take off others.
- **Side by side: a strip with every photo being compared.** With more than two photos (a group of similar photos, the photos of a list), the strip under the two sides shows them all, in the order of the list they came from, the two shown saying *Left* and *Right*; a click puts a photo on the marked side. The bar says how many there are ("Two of 4 photos at a time"), so it is plain that two of them are shown at a time.

### Fixed
- **Comparing similar photos or repeated files looked like another order.** The best photo (or the copy kept) was always put on the left, whatever its place in the group, and the marked side was the right one. The two photos now keep the order of the group (the first of the two on the left); the best one, or the copy kept, says so beside its name (*Best*, *Keep*), and the marked side, which ← → change, is the other photo.

## [1.59.1] — 2026-11-17

### Fixed
- **The macOS package could not be built** (since 1.54.0): the licence and the third-party notices, put beside the program on Windows and Linux, landed inside the Mac app's `Contents/` folder, next to its code, where `codesign` refuses any file ("code object is not signed at all"). On macOS they now go in `Contents/Resources/`; Windows and Linux keep them beside the program.

## [1.59.0] — 2026-11-17

### Added
- **Repeated files: each copy says where it is and can be opened.** Under each copy, the whole folder where it is saved (to tell two copies of the same name apart), and four buttons: open it in LionPhotos, open it in the computer's program, show it in its folder, copy its path. Each group has **Compare side by side**: the copy kept on the left and another on the right, in LionPhotos's comparison; videos (and files it cannot draw) open in the computer's program, one window each, to put side by side.
- **Similar photos from the Photos bar**, beside *Only photos in no album*: the photos shown — a folder, a year, an album, with its filters — grouped across days (each group with its date), the best of each suggested, the rest to the Limbo after a choice. With a day shown, it is that day's, with the days before and after a click away, as before. Many groups are drawn 40 at a time.
- **README: the latest version published**, as a badge under the download buttons (in the ten languages): the buttons always give the latest release that was published, which may be older than the version of the README while a new one is being built.

### Fixed
- **Repeated files: choosing the copy on the right swapped the copies.** The copy kept was always moved first, so a click on the right one moved the names and pictures instead of the mark. The copies now stay where they are and only the mark moves (with many copies, the one kept is still among those shown).

## [1.58.0] — 2026-11-17

### Added
- **A plugin can give the app its name and logo**, as *Settings › Name and logo* does by hand: `"brand": { "name": …, "logo": "assets/…" }` in its `plugin.json` (the name up to 40 characters, one per language if it wants; the logo a PNG, JPEG, WebP or SVG of its own, fitted whole in a square). While the plugin is on, the title bar, the welcome page and the window's title show them, with "Powered by LionPhotos" beside the name.
  - One's own name and logo, set in *Settings › Name and logo*, go before the plugin's; that dialog says which plugin gives them and has *Use the plugin's* to go back to it. *Back to LionPhotos* leaves the plugin's too.
  - Turning the plugin off or removing it gives LionPhotos's name and logo back. The last plugin's are remembered, so the title bar does not flash LionPhotos at each start.
  - Settings › Plugins says which plugin gives the app its name and logo. Documented in [docs/PLUGINS.md](docs/PLUGINS.md).

## [1.57.4] — 2026-11-17

### Fixed
- **The release still could not be built** (1.57.2): the script that builds the content model, `tools/models/build.py`, and its `requirements.txt` were never in the repository — the line `models/` in `.gitignore`, meant for the built model, also left out `tools/models/`. The CI job found neither and stopped. The line is now `/models/` (only the built model, at the root), and the two files are in the repository.

## [1.57.3] — 2026-11-17

### Changed
- **The README tells the app as a story, illustrated as it goes** (in the ten languages). *See it in action* is now ten short chapters in the order one uses LionPhotos — your folders as they are, finding any photo, places on a world map, albums, highlights, quick edits, delivering, describing, freeing space, reorganizing the disk — each with a title, the problem in the user's words where there is one, two or three sentences, and its screenshot (or two side by side) with a caption right under the text it shows. The separate *What it solves* list became the chapters.

## [1.57.2] — 2026-11-17

### Fixed
- **The release could not be built** (1.57.0): the job that builds the content model stopped at once — the runner's own Python refuses packages and its Node could not read the list of categories — so the tests and the installers had no model to take. The job now sets up its own Python 3.12 and Node 24, shows each command in the log, and `tools/models/build.py` no longer hides Node's errors. Checked with the same commands in a clean environment: the model comes out the same, category for category.

## [1.57.1] — 2026-11-17

### Changed
- **The README, in the ten languages, opens with the app.** A new headline and promise, the screenshots right after the main picture (*See it in action*, with the reorganization of a collection and a link to download), then what it solves, why LionPhotos and who it is for, the download and the beta; the full list of features, the shortcuts and privacy come next, and the technical parts (running from source, how thumbnails stay fast, architecture, development) last. The search by what the photo shows is among the first things it names.

## [1.57.0] — 2026-11-17

### Added
- **Where each folder is.** An icon in front of each collection's folder — in the sidebar, in its menu ("Other folders opened before") and on the welcome page — says where it is: on this computer's disk, on an external disk (USB, memory card), on a cloud drive or on the network. A cloud folder also shows the service (Google Drive, OneDrive, Dropbox, iCloud Drive, Box, MEGA, pCloud, Nextcloud…), an external or network one a short word; the tooltip says it in full.
  - Worked out on the computer only: on Windows from what the system says of each drive (one PowerShell call, kept a minute: a USB disk counts as external even when Windows calls it fixed; Google Drive for desktop's drive by its name; mapped drives and `\\server\share` as the network); on macOS from `mount` (disks in /Volumes, SMB/NFS/AFP shares, ~/Library/CloudStorage); on Linux from /proc/mounts and /sys (USB disks, /media, NFS/SMB/SSHFS, rclone); and from the folders the cloud apps make, in several languages ("Meu Drive", "My Drive", "OneDrive - …", "Dropbox"…).

## [1.56.0] — 2026-11-17

### Added
- Search by what the photo shows. Type *praia*, *cachorro*, *aniversário* or *pôr do sol* — in Photos or in the search of the title bar (Ctrl+K) — and the photos that show it are found, whatever their names or folders. The title bar's search also lists what the photos show as its own group, with how many photos each.
  - A small model, TinyCLIP ViT-61M/32 (Microsoft, MIT), reads each thumbnail on this computer while "what the photos show" is analysed (the same run as the album suggestions; Ctrl+K offers to start it). It runs on the processor, on several threads, through ONNX Runtime Web: a fraction of a second per photo.
  - Each photo is compared with 605 kinds of scenes, events, objects, places and kinds of photo (black and white, blurred…), named in the ten languages of the app. A photo shows a category when it is among its closest four and at least 6 % likely.
  - The photo's "impression" (512 numbers) is kept in the catalog: a new list of categories in a later version is worked out again without reading the photos.
  - The info panel shows what a photo shows; each name searches Photos for it.
  - Nothing is downloaded and nothing leaves the computer: the model is part of the app (the installers grow by about 80 MB).

## [1.55.1] — 2026-11-17

### Fixed
- Big folders on a cloud drive (Google Drive, OneDrive…): a HEIC photo or a video waiting for its turn no longer stops the other thumbnail slots — before, a folder full of HEIC made one thumbnail at a time and looked stuck. The waiting files keep their place and go as soon as their lane is free.
- On a slow source (the thumbnails take more than a few seconds each), the next files are read ahead while the current ones are made, so the drive downloads them in parallel. The status bar tooltip says so, and suggests marking the folder "Available offline" in the drive's app.

## [1.55.0] — 2026-11-17

### Added
- **Similar photos of a day.** The shots that are, in practice, the same picture — a burst, the same pose a few times, a scene shot again and again — are grouped, and the one to keep is suggested: the sharpest and best exposed, or one already marked with a star or OK, or adjusted. The others are set to go to the Limbo; a click keeps or lets go each photo, a double-click compares the group side by side, and *Send to the Limbo* does it all at once after asking (only the catalog changes; *Undo* in the notice). Three levels: *Almost the same*, *Similar* (the default) and *Same scene*. Opened from the day in Photos (the *Similar photos* button beside the day's filter), from *Photos of the day* in the info panel and the viewer, and from a photo's menu; ‹ › go to the day before or after.
- How it works: everything is read from the thumbnails already made, on the computer — the light and shade in 16 × 16 squares (compared by correlation) and the colours in 4 × 4, among photos taken within a few minutes of each other; sharpness from a Laplacian, exposure from the burnt-out and blocked-up pixels. About 5 ms a photo: a day of 5,000 photos is read in about half a minute, with its progress and the time left, and kept for the session.
- **The raw file and its JPEG go to the Limbo together.** Sending a photo to the Limbo now offers to send the other file of the same shot too — on by default, remembered — and bringing it back brings both. Twins are the files with the same name in the same folder, or in its *Raw* and *Img* subfolders (as Organize leaves them) taken in the same second and numbered one after the other. Edited copies are never twins. The similar photos treat a raw file and its JPEG as one photo.

## [1.54.0] — 2026-11-17

### Changed
- **The Windows setup carries the whole app.** `LionPhotos-Setup.exe` was a 2 MB wizard (Inno Setup) that downloaded the app and the Electron runtime from GitHub while installing, which took about a minute and could fail halfway on a slow connection. It is now a standard setup (NSIS, made by electron-builder, in the app's 10 languages) with everything inside, about 150 MB: nothing is downloaded while it installs, it takes seconds and works offline. The app is packed (`app.asar`) and carries only the Chromium languages it is translated into, so it takes about 360 MB on disk instead of 409 MB. Still for one person with no administrator rights (`%LOCALAPPDATA%\Programs\LionPhotos`), or for everyone if chosen.
- **Windows on ARM** has its own setup, `LionPhotos-Setup-arm64.exe`, and both processors a portable version (`LionPhotos-win-x64.zip`, `LionPhotos-win-arm64.zip`): unzip and open `LionPhotos.exe`, nothing to install. The file names have no version, so the `…/releases/latest/download/…` links are always the newest.
- **Updating on Windows** (the version in the bottom-right corner): the new version's setup is downloaded with its progress shown, written to disk as it arrives (never held in memory) and checked against the release's SHA-256; then LionPhotos closes, the setup installs over it quietly and opens the new version. The setup is deleted once the new version runs.
- **From 1.53 or earlier:** run the new `LionPhotos-Setup.exe` once. It uninstalls the earlier installation first — the Inno Setup one, or one made with `install.ps1` — quietly, keeping the settings and the catalog, so Settings › Apps has one LionPhotos. (The earlier versions' update window cannot make this jump by itself.)

### Removed
- The Inno Setup wizard (`installer/`), its "Update LionPhotos" Start-menu shortcut and the copy it kept in `%LOCALAPPDATA%\LionPhotos-Installer`, and the Windows command-line installers (`install.ps1`, `install.cmd`) with the app bundle they downloaded (`lionphotos-<version>.zip`). macOS and Linux keep `install.sh`.

## [1.53.1] — 2026-11-17

### Fixed
- **The graphics card was checked three times at start-up.** Faces, pets and what the photos show each asked whether this computer can do recognition: three hidden pages trying WebGL and the same lines three times in the log. Now one check serves the three, and the log ends with one line saying whether recognition is available.
- **The graphics status was read too early.** It was taken as final as soon as any feature said "enabled" — and one always does (multiple raster threads) — so on a laptop with an RTX it still said WebGL and compositing were off, and a page had to try WebGL to find the card. Now it waits until compositing or WebGL says something (or 15 s), as meant.

## [1.53.0] — 2026-11-17

### Added
- **Name and logo.** *Settings › Name and logo* shows a name and a logo of one's own — an agency's, a studio's, a course's — in the title bar, on the welcome page and in the window's title (the one the taskbar shows), with a preview of the title bar while they are chosen. A name of one's own always comes with **Powered by LionPhotos** beside it; typing LionPhotos itself, or leaving it empty, keeps LionPhotos. About keeps LionPhotos's credits.
- The logo is any image (PNG, JPG, WebP, GIF or SVG, up to 15 MB), fitted whole in a square with a transparent margin, kept as a 160 px PNG; it can change alone, with the name left as LionPhotos. *Use LionPhotos's* puts the logo back, *Back to LionPhotos* both. Kept on this computer only; the collection's files and catalog do not change.

### Fixed
- **A click on the pencil moved the page.** Clicking the pencil on a cover down the page of Albums or Projects threw the page up. Every page is drawn again when something changes, and the browser's scroll anchoring then held another element still; it is off for the pages, so they stay where they were — after a pencil, a mark, a new name or a cover too.

## [1.52.0] — 2026-11-17

### Added
- **To edit.** A new tab, after Projects (Ctrl+Shift+E), for the albums and projects still to be worked on. The pencil on the cover of an album or a project — or *Mark to edit* in its ⋯ menu, in the lists, and in the bar of an open album or project — puts it at the end of the list; the cover then keeps the pencil with its place in the list (1, 2, 3…), and the tab shows how many wait.
- The list is in the order things are to be done, the first at the top: drag the rows (a line shows where they go), use the buttons (to the top, up, down) or Alt+↑ ↓ on a row; the right button has *to the bottom* too. Each row shows the cover, what it is (an album and its project, or a project with its status and client), how many photos, the period, and a project's due date — in red when late. *Done* (or Delete on the row) takes the pencil off, with Undo in the notice. An album or project opened from the list goes Back to it.
- Only the catalog changes. The list and its order go with the collection (the `.lionphotos` folder) to another computer; merging two albums keeps the pencil.

## [1.51.2] — 2026-11-16

### Fixed
- **HEIC and AVIF photos had no date, camera or place.** Their EXIF was never read: it is an item inside the file's `meta` box, often past the first 256 KB, not a block at the start as in a JPEG. It is now — date taken, camera, lens, exposure and GPS, so iPhone photos show on the map and sort by when they were taken. The HEIC/AVIF photos already in the catalog are read again in the background, a few at a time (not every photo: only these).
- **Photos dated 1 January 1980.** A file without the date the camera wrote (not read yet, or a HEIC that cannot be decoded) took its file date — and files downloaded zipped from Google Drive, or copied off some memory cards, all carry 1 January 1980, the "no date" of ZIP and FAT. Such a date is no longer used: the date in the file's name or folder is (`2021-11-14 - Planetário…`, `IMG_20211114_…`), when there is one.

## [1.51.1] — 2026-11-16

### Fixed
- **Windows Settings › Apps showed LionPhotos as taking 174 GB** (it takes about 400 MB). The files are installed from a copy assembled during the install, which Setup does not measure, so Windows guessed. Setup now measures the installed folder and writes its real size in the app's entry. Fixed at the next install or update.

## [1.51.0] — 2026-11-16

### Added
- **Slow files get a second chance** (a cloud drive such as Google Drive bringing them, a slow disk): a thumbnail that takes longer than 45 seconds is no longer marked as failed. It is tried again when the rest is done, one at a time: the file is first read whole (so the drive downloads it), then decoded with up to 4 minutes. Only if that fails too is it marked, and tried again at the next opening as before.
- **Pictures are decoded by what they are, not by their name:** a phone's HEIC copied as ".JPG", a JPEG saved as ".tif", a PSD or a PNG with the wrong extension now get their thumbnail (and go out in exports) instead of "could not be decoded" or "not a TIFF file".

## [1.50.2] — 2026-11-16

### Fixed
- **A tab of the tools not opening while a comparison ran.** The tools' tabs were drawn again at every progress of *Repeated files* (several times a second); a click whose press and release fell on two drawings of the tab was lost. They are now drawn again only when what they show changes. The same for the status bar's buttons (*Stop previews*, the selection) and *Cancel* in Repeated files. Reproduced and checked on a collection of 85,000 files.
- **Repeated files on a large collection.** While a comparison ran, the result of the last one was drawn again at every progress, asking for all its pictures each time; after it, every thumbnail made redrew the page. Both kept the main process busy for seconds at a time. The last result is now hidden while a new comparison runs, the page is drawn again only for copies on screen (at most once a second), and a file copied dozens of times shows its first 8 copies with *Show all copies* (opening the page went from 4.9 s to 0.2 s in the test).
- **Album suggestions with the same name** ("Raw 13-nov-2026" twice, from two photographers' folders) now say the folder above their own, so they can be told apart.

### Added
- Album suggestions while the folder is still being read say so: they come from the files read so far (and what the catalog already knew of them); suggest again when it ends.

## [1.50.1] — 2026-11-16

### Fixed
- **The window could stop answering after a while (tabs not opening)** with Tools › Overview open once the thumbnails had ended: the space used was measured again at every progress of the previews and faces — each measure reads the whole cache, seconds on a large catalog — piling up on the catalog thread, and falling back to the main process. It is now measured when the page opens and when the thumbnails end, one at a time, at most once a minute, and only on the catalog thread.
- **Places: a country with photos and nothing under it** (e.g. "Germany · 284 items" and no card): photos that say the country but not the city — a GPS far from every town of the offline list, or only the country in the file — had no card. The country now has its own card, saying how many have no city.

## [1.50.0] — 2026-11-15

### Added
- **Space used by LionPhotos** (Tools › Overview, and a line in Settings with *Details*): how much the thumbnails and previews take — the photos' thumbnails, the videos', those of adjusted photos, the previews — and the catalog file on this computer. Split **by root folder** (each drive or collection), with each one's hidden `.lionphotos` folder, and all of them together. Your photos are not counted.

### Fixed
- Recycle Bin history: a render while the history was still loading could show the page without its root folders.

## [1.49.0] — 2026-11-15

### Added
- **Recycle Bin history by root folder.** A table at the top shows, for each root folder (each drive or collection opened), how much was sent to the Recycle Bin, how much the Limbo freed and how much the repeated files — and all of them together. A click on one shows the whole page (totals, months, list) for that one alone; *All root folders* goes back. The oldest entries, logged without their root, are placed by the root folder their path lies in. In the list, with every root shown, a file's folder starts with its root's name.

## [1.48.1] — 2026-11-15

### Changed
- README (10 languages), *Beta test*: LionPhotos is being tested on a collection of more than 70,000 files on an external USB 3.1 hard disk — a common disk, not an SSD — where its performance has been satisfactory.

## [1.48.0] — 2026-11-15

### Added
- **Repeated files: the time still needed,** beside the progress — step by step: comparing the starts and ends goes by files ("about 20 minutes in this step"), the full SHA-256 by bytes. How much the second step reads is known only when the first one ends.

### Fixed
- **The thumbnails count stopped a few short of the end** (77,967 / 77,970) and stayed there. A photo shown on screen whose thumbnail was already made was added to the count but never counted as done. Besides the count, this held back what waits for the thumbnails to end: face recognition, reading the files' details, the previews. Now only tiles still without a thumbnail are counted, and the count ends whenever nothing is left to make.

## [1.47.1] — 2026-11-15

### Changed
- **The thumbnails count starts where it was left.** Thumbnails were already kept in the catalog and only the missing ones made, but the status bar counted only those (from zero at every opening), which looked like starting over. It now counts over the whole collection — "Thumbnails 25,670 / 77,970" — and its tooltip says how many were ready and how many are being made.

## [1.47.0] — 2026-11-15

### Added
- **How long the thumbnails and previews still need,** in the status bar beside their count: "about 38 minutes left", "about 3 h 20 min left". It comes from the pace of the last two minutes, so a slow start or the photos on screen made first do not throw it off for long; it is rounded more as it grows, and says "estimating the time…" for the first seconds.

## [1.46.2] — 2026-11-15

### Changed
- **README screenshots in City blue**, the default theme (they were in Watermelon), taken again on the current version: the side panel by task, the viewer on its Adjust tab, the lens corrections folded under *Corrections*.

## [1.46.1] — 2026-11-15

### Changed
- **Highlights says what it leaves out.** In Albums, People, Pets, Places and Projects, the *Highlights* view shows only what has photos marked with a star or OK: its button says so, and a line at its top says how many of how many are shown, with *Show all* to go to the full view.

## [1.46.0] — 2026-11-15

### Changed
- **Each folder is a collection of its own.** With another folder open (another drive, an external disk), the albums, projects, people, pets and places of the folders opened before are no longer listed — they were shown as "No photos yet". They stay in this computer's catalog and come back when that folder is opened again. A collection shows the labels linked to its files, the people with a face in its photos, the albums just made in it, and the project of its albums.
- **The other folders, a click away:** the collection's menu (the folder's name, at the top of the side bar) lists the other folders opened before, with how many files each has; a click opens that one.
- **Albums, highlights with nothing picked yet:** the albums are shown as in the mosaic, under a line saying no photo has a star or OK yet. The page said "Nothing picked yet" and the albums looked missing.

## [1.45.3] — 2026-11-15

### Changed
- README, "What it is — and what it is not": the other editors are called *more dedicated* software, not *more advanced*.

## [1.45.2] — 2026-11-15

### Changed
- **README, in the ten languages: "What it is — and what it is not".** LionPhotos is an organizer and a catalog first; it edits and corrects for quick, light work; it is not meant to replace Lightroom, Photoshop or other editors dedicated to developing digital photos, which keep the work with layers of treatment.

## [1.45.1] — 2026-11-15

### Changed
- **`LICENSE` is the MIT License text alone**, so GitHub (and other tools) name the license as MIT. The notices of the bundled third-party components moved, unchanged, to `THIRD-PARTY-NOTICES.md`, which goes in the application as well.

### Removed
- A folder of test pictures (`--help/`) that had been committed by mistake.

## [1.45.0] — 2026-11-15

### Added
- **Places: "this category has no places", instead of "no place yet".** With the personal, the professional or the uncategorized photos chosen in the title bar and no place among them, the page says so by name and shows, for each of the three, how many files have a place and how many places there are — with a button to go to the one that has them. The places of the other photos looked lost.

## [1.44.0] — 2026-11-15

### Added
- **Two photos with the same name: which one goes.** Before a plugin exports, the photos of an album that share a name (a raw file beside its JPEG, the same name from two folders) are shown side by side, and the person chooses which one goes; the other stays out of that export. Suggested: the adjusted one, else the one that is not raw, else the largest.

### Changed
- **A plugin export sends the photos as they are seen in LionPhotos:** what was adjusted — exposure, colour, black and white, crop, straightening, lens — goes adjusted, in every size of the page. An adjusted photo that cannot be drawn is reported with the ones that failed, never sent as the file is.
- **Raw files are never exported.** A raw photo goes as a JPEG made from it: its name and format on the page are the JPEG's, and with *Include the original files* its "original" is a full-size JPEG, not the raw file.

## [1.43.0] — 2026-11-15

### Added
- **Which photos a plugin exports:** *All*, *Great and OK* or *Only great*, chosen in the plugin's page and in the export window (remembered). Each album or project says how many of its photos go ("9 of 25 items"); one with none under the choice is shown faded and cannot be checked.
- **A preview of what goes:** *Preview*, on each card of a plugin's page, shows the cover large and the photos the export will take, each with its mark.
- **Open the album from the plugin's page and come back:** *Open* (on the card and in the preview) shows the album or project in Photos, to change what is needed; *Back* returns to the plugin's page as it was left — what was checked and where it was scrolled.

### Changed
- In a plugin's page, each card leads with the cover, large, and two more photos beside it.

## [1.42.4] — 2026-11-15

### Changed
- **Hiding the navigation is done in the navigation.** The button is at the end of the side bar's title (Albums, Projects, the collection's folders); hidden, the bar leaves a narrow strip with the button that brings it back. `Ctrl+B` does both. The button in the activity bar is gone — it was there in every view, and few have this bar.

## [1.42.3] — 2026-11-15

### Changed
- **About, in sight:** the credits (who created LionPhotos, the team, the license, the version) open from an *About* button, by name, at the foot of the activity bar. It was only a small link at the end of Settings (still there).

## [1.42.2] — 2026-11-15

### Changed
- **A photo with a title shows the title large and the file's name small:** at the top of the side panel and of the viewer's panel, and in the large view of the starred photos — where the title the file itself carries now counts too, not only one written in LionPhotos.

## [1.42.1] — 2026-11-15

### Fixed
- **A plugin's page stays where it is.** Checking a collection far down the page sent it back to the top; now only the card, the button and the count change, and the page keeps its place (also when an album changes meanwhile).

### Changed
- In a plugin's page, the *Export* button and the count of what is checked stay in sight at the top while the collections scroll.

## [1.42.0] — 2026-11-15

### Added
- **Set as album cover, from inside the album:** a right click on a photo of the album has *Set as album cover* (the same in the *More* menu); the photo that is the cover says *Album cover*. Only the catalog changes.

## [1.41.3] — 2026-11-15

### Fixed
- **The date rail no longer strikes out a year.** The mark of where the page is was a line across the rail, which crossed the year it passed over; it is now a short bar at the rail's edge, beside the years.

## [1.41.2] — 2026-11-15

### Changed
- **Photos of the day** is by the file's name, at the top of the side panel and of the viewer's panel — in every tab (Adjust, Describe, Info), not only at the foot of *Organization*. With several photos of one day selected it stays in *Organization*.
- In the lens adjustments, *By hand* is now **Corrections**.

## [1.41.1] — 2026-11-15

### Fixed
- **Windows setup:** its window comes in front of the other windows when it opens (it could stay behind the browser it was downloaded with, as if nothing had happened); opening it a second time says it is already open instead of starting another one; and its log says when the window appeared.

## [1.41.0] — 2026-11-15

### Added
- **Two photos side by side** (`V`, the *More* menu, a button in the viewer): to pick the best of a sequence. Both are shown as edited and zoom and move together; ← → change the photo of the active side (Tab or a click changes side), `1` `2` `3` `0` mark it.
- **Keyboard shortcuts** in one window: the `?` key, or the keyboard button in the status bar.
- **Export from the viewer** (a button, `Ctrl+E`), and the export window opens compact — the preset, where, a line saying what the preset does and the first names — with *More options* (remembered) for the file, the names, the metadata and the signature.
- **One computer at a time.** The collection's folder gets a lock (`.lionphotos/lock`) saying which computer has it open. A second computer writes nothing to the folder (its own catalog goes on working) until the lock is gone or stale (10 minutes), or the person chooses *Use here anyway*; it says so in a notice and in Backup.
- **The catalog goes to the backup.** Backup says whether the backup folder has the collection's catalog (albums, people, marks, descriptions, adjustments), and copies it — by a button, and after every copy of photos to the backup. Only LionPhotos' own folder is written; what was there stays as `.bak`.

### Changed
- **File-name pieces in the app's language:** `{date}-{album}-{photographer}-{n}` in English, `{data}-{álbum}-{fotógrafo}-{nº}` in Portuguese, and so on, in Export and Organize. Every language's words are understood, so a pattern kept from before goes on working.
- **The list fits its space:** no sideways scroll, the name first and the date whole; the less needed columns leave as the list narrows (counting the panel beside it). The category is a small mark, not "Not categorized" down every row.
- **Reorganize knows a copy:** a folder named as a backup, or whose photos are also in other folders, stays where it is, with a link to Repeated files, instead of becoming a theme.
- Inside an album, a person, a place…: the path says *Albums › Rome* (a click goes back), and a small one (up to 60 photos) has its months with their year, without the large year heading.
- A page's explanation (Albums, People, Pets, Places, Projects, Limbo, Repeated files, Recycle Bin history, Backup) is shown the first time, with *Got it*; after that a "?" beside the title shows it. The "Labels" line above those titles is gone.
- The status bar has one theme button with a menu, instead of the five themes side by side.
- In the viewer, *Adjusted · hold to see the original* is a button to press (the `\` key still works).
- People and Pets with nothing yet lead with *Index now*; creating one by hand comes second.

## [1.40.1] — 2026-11-15

### Added
- **See all the photos of the day.** A discreet link at the foot of *Organization*, in the side panel and in the viewer: it leaves the album, person, search or viewer the photo is being seen in and shows, in Photos, every photo and video taken that day (the photo stays selected). The day appears among the filters in use, with its × to show every day again.

## [1.40.0] — 2026-11-15

### Changed
- **The side panel by task: Adjust · Describe · Info.** Three tabs at the top of the panel, the same in the photos' panel and in the viewer, the last one remembered: Adjust has the adjustments; Describe has the title, caption and audio description, then the organization (category, albums, people…), then author and place; Info has the file and camera. `E`, `D` and `I` open the panel on their tab (the same key again folds it), and `H` shows or folds the panel, as the *Edit* button does.
- **Two panels in a wide viewer.** From 1680 px, the viewer shows Describe and Info on the left and Adjust on the right, with no tab to switch; a button keeps one panel instead (and goes back). The arrows keep clear of both panels.
- **Panels as wide as you want:** drag a panel's inner edge (300–480 px; the arrow keys on the focused edge, 20 px a step); the width is remembered, and a double-click puts it back.
- **Adjustments as an accordion:** opening a group folds the others, and a folded group says what was changed in it ("Exposure +0.3 · Contrast +12"). The lens's corrections *By hand* stay folded until asked for (or while one is in use). On short windows the histogram is lower.
- Section titles in plain sentence case; the note on how things are saved is one line ("Saved in the catalog · 7 fields not in the file yet"), its full explanation one click away.

### Fixed
- The crop's summary and *Undo crop* no longer run into each other in a narrow panel.
- The update window's title no longer turns with its icon; only the small icon turns, while checking or downloading.
- In the viewer's dark panel, the caption and the audio description were drawn in black, almost invisible; they now have the panel's text colour.

## [1.39.1] — 2026-11-15

### Changed
- **The version is back in the bottom-right corner of the status bar**, as in LionOrganizer, so both apps keep it in the same place; a click still opens the update window. README (10 languages) and `docs/INSTALL.md` say where it is.

## [1.39.0] — 2026-11-15

### Added
- **New versions, from the bottom-left corner.** The version now sits in the bottom-left corner of the status bar; a click opens a window that checks GitHub for a newer release and, when there is one, shows both versions, says how this copy is updated and asks. *Update now* uses the installer of the platform the app came from: the Windows setup wizard (in update mode) or `install.ps1`; on macOS the new `.dmg` (opened, the app closes to be replaced) or `install.sh`; on Linux the new AppImage put in place of this one, the `.deb` or `.rpm` opened in the system's software installer, or `install.sh`. Anything else opens the release page. Every download is kept only if its SHA-256 matches the release's `SHA256SUMS`, with progress shown in the window.
- **The only network access of the app, and only when asked:** nothing is checked in the background; the window says what is read and that nothing about the person or the photos is sent. README (10 languages) and `docs/INSTALL.md` say so.

### Changed
- **The same toolbar on every page:** in Photos and inside an album, a person, a pet, a place or a project, where you are (the path) comes first and the view modes are at the end of the row, as on the Albums, People, Pets, Places and Projects pages — then the info panel's switch, beside the panel.
- Inside an album, a person, a pet, a place or a project, *Show all photos* is gone: the back button and the Photos tab already lead there.

## [1.38.1] — 2026-11-14

### Changed
- **City blue's status bar is a pale blue-grey** (`#f3f6fc`, set apart from the white of the photos), its words and icons in cobalt and the chosen theme in coral; it still turns coral while something is being done. The colour stays at the top (the selection) and on the sides — Watermelon keeps its pink bar.

## [1.38.0] — 2026-11-14

### Added
- **City blue**, a new theme and **the new default**: the frame of the app in the cobalt of a blueprint, the status bar, the selection and the Limbo in the coral of the paths of an urban plan, the content on white — the same proportions of white and colour as the blue theme. In the status bar beside the others. Its colours are made from the other theme's rules by `tools/themes/make-city.py` (`theme-city.css`), so both stay alike.

### Changed
- **The blue theme is now called Watermelon** (its teal, pink and white); whoever chose it keeps it.

## [1.37.2] — 2026-11-14

### Documentation
- **New screenshots in the README** (all 10 languages): albums as a mosaic and as highlights, inside an album, the search of the title bar, places on the map, the viewer with the editing panel, lens correction, crop, the description, export, the list, repeated files and the reorganize proposal — real photos from the [WordPress Photo Directory](https://wordpress.org/photos/) (CC0, public domain), credited at the end of the README. The images are WebP (about 1.4 MB in all, instead of 2.7 MB of PNG).
- The README's Photos row and shortcuts describe the search of the title bar (Ctrl+K, Ctrl+F) and the four ways to see an album, a person, a pet, a place or a project.

## [1.37.1] — 2026-11-14

### Changed
- **Write to the files: a JPEG gets its metadata inside and in a `.xmp` next to it** (before: inside only). Inside, the author, caption, place and keywords travel with the photo when it is sent; beside it, programs that read sidecars find them too. A raw file still only gets the `.xmp`. Undo takes both back; a `.xmp` shared by a raw file and its JPEG goes back step by step.
- **The mark goes too, as the rating** Lightroom and Bridge show (`xmp:Rating`): great 5 stars, OK 3, to delete −1 (rejected); no mark leaves the file's rating as it is.
- **Said plainly in the panel:** what is typed is saved at once — in the catalog, with a recovery copy written by itself in the collection's `.lionphotos` folder (or only in the catalog on this computer, when that copy is off) — and the photos' files change only with *Write to the files*, which shows how many fields are not in the file yet. The writing's dialog says it too.
- Inside an album, a person…, the panel follows changes to every selected photo, not only the one clicked.

## [1.37.0] — 2026-11-14

### Added
- **Lens correction**, a new group in *Adjustments* (*Lens*):
  - **From the lens's profile** — the whole [Lensfun](https://lensfun.github.io) database (1,577 lenses and 1,059 cameras, about 1.2 MB, read only when a photo is corrected): the distortion (barrel, pincushion), the darker corners and the colour fringes undone. *Correct with the lens profile* finds the profile from the name the camera wrote (EF 24-105 f/4L, RF 24-105 F4 L, RF 50 F1.8, EF 85 f/1.8, EF-S 18-135, RF 24-240, RF 16 F2.8, EF-S 24 f/2.8…), with the photo's focal length, aperture and sensor (a full-frame lens on an APS-C camera fits too). *Choose the profile…* opens all of them, searched by name, maker or mount, the ones of the photo's focal length first; *None* leaves it to the hand. Three sliders say how much of the profile (0 as measured).
  - **By hand**, with or without a profile: *Distortion*, *Vertical* and *Horizontal* perspective (a building shot looking up stops leaning back), *Scale*, the *Corners* and their *Midpoint*, and the *Red/cyan* and *Blue/yellow* fringes. *Reset* puts them back to 0.
  - The picture is enlarged just enough to have no empty corner. Done on the graphics card, before the crop (the crop is made on the corrected picture), in the viewer — following the slider as it moves — the thumbnails, *Save edited copy* and the exports; for raw photos in develop mode too. The file never changes. Without a graphics card the group says why it is off.
  - The data is Lensfun's (CC BY-SA 3.0, its notice beside the file); none of its code. `tools/lensfun/build.py` makes the file again from a newer Lensfun. Test: `tools/test-lens.js`.


## [1.36.1] — 2026-11-14

### Changed
- **Inside an album, a person, a pet, a place or a project: the same four ways as the Albums page** — *Mosaic*, *Even grid* (every photo the same size, square, with the zoom), *List* and *Highlights*, side by side at the left. An album opens as a mosaic, the others as the even grid; the choice is kept for each kind. (The small mosaic button beside the sort is gone.)
- **Photos without its own search box** — the search is the one of the title bar (Ctrl+K, and now Ctrl+F too); the filters stay where they were. A search made there shows among the filters in use, as a chip *“…”* with its ×, and stands out when it hides everything.
- Inside an album, a person, a project…: the button to rename it (and edit its description) is right after its name, no longer at the far right.

## [1.36.0] — 2026-11-14

### Added
- **The search of the title bar** (click it, or Ctrl+K) searches the whole collection as you type: the photos (*See all N photos with “…”* opens them in Photos, and the best few open in the viewer), albums, projects, people, pets and places (made by hand or read from the photos), photographers, cameras, keywords and folders — grouped, with thumbnails and counts. ↑ ↓ choose, Enter opens, Esc closes; *Open another folder* (Ctrl+O) is at the bottom of the list. Accents and capitals do not matter.
- **Albums in an even grid** — beside the mosaic, the list and the highlights: every cover the same size (square), in up to five columns.

### Changed
- **Nothing shown? It says why.** When filters hide every photo, each one is listed plainly — the search “…” left on, a year, a mark, a category, the title bar's choice, “only this folder” — with how many items come back without it and a button to take it off (or all of them at once). The search box that hides everything stands out.
- Opening an album, a person, a project… puts aside the search and the year left in Photos (an album of 40 showed “0 items” because of an old search); they come back when the album is closed.
- The search of Photos ignores accents (*planetario* finds *Planetário*) and also looks at the camera.

## [1.35.0] — 2026-11-14

### Added
- **Raw photos: what the adjustments are made on, said in Adjustments** — on the JPEG the camera stored inside the file (8 bits), not on the raw data; the original never changes.
- **Develop mode (beta): edit on the raw data in 16 bits** — a switch in Adjustments (info panel and viewer). The raw file is developed on this computer from its sensor data with LibRaw (in WebAssembly, in a worker of the window): demosaicing, the camera's white balance and colour matrix, the clipped highlights blended back, in 16 bits and linear light, made a little brighter (the 99.5th percentile to a light grey) with a gentle S curve. It reaches the graphics card as 16-bit floating point with the light above white kept, so Exposure and Highlights bring back what the camera's JPEG had clipped; Temperature and Tint start from the camera's white balance. Turning, straightening and cropping are drawn there too. Half size (each side) for the screen and the thumbnails — about 1.4 s for a 24 MP CR3 — full size to save and export (about 4 s). The viewer says *RAW · Developed in 16 bits*; before/after (Y) compares with the camera's JPEG. Without WebGL 2 the switch is off and says why.
- Tested with the EOS R6 Mark II and the EOS R50 V (not yet in LibRaw's list of cameras, but its CR3 files develop).

### Notes
- Export and *Save edited copy* write 8-bit files (JPEG, PNG, TIFF) from the 16-bit development; 16-bit TIFF is next.

## [1.34.0] — 2026-11-14

### Added
- **Highlights inside an album, a person, a pet, a project or a place:** the button beside the sort (the same icon as in the collections) shows only its photos marked great or OK, one row each, like the Highlights of the collections — on the left the day, the photo's headline (else the first line of its caption, else its name), the mark, the camera, the place and who took it, and its caption; on the right the photo, large and as edited. A click opens it in the viewer with the other chosen ones; the button again goes back to the grid. The choice is kept.
- **Places in Highlights** too, beside grid, list and map: the places read from the photos (with their state and country above the name) and the ones made by hand.

## [1.33.0] — 2026-11-13

### Changed
- **Highlights: a different photo in each row.** A photo in more than one album (or person, pet, project) leads only one row: the one with the fullest description gets it, the others lead with another of their chosen photos. One whose chosen photos all lead other rows is shown smaller under the row of its best photo — its name, period and marks, opening its own chosen photos.
- Highlights show the description of each album or project under its name.

### Fixed
- **Edited photos shown as the file is, not as edited** — a photo turned black and white (or adjusted, or cropped) in LionPhotos appeared in colour, uncropped, in the Highlights, on the album covers of the mosaic, in the album mosaic inside an album, and in the small pictures of People, Pets, Places, Projects, the album pickers, the cover chooser and the album suggestions. They now show it as edited, like the grid and the viewer: the large pictures are drawn with the same adjustments (on the graphics card when there is one), the small ones use the edited thumbnail kept on disk.

## [1.32.0] — 2026-11-13

### Added
- **Highlights** — a third way to see Albums, People, Pets and Projects, beside the grid and the list: only the photos marked great (★) or OK (✓). One row each, like a portfolio page: on the left the name, large, its period (or the project's client and status, or an album's project) and how many great and OK photos out of all; on the right one chosen photo, big — the great ones first, then the newest — with ‹ › to go through the others. Labels with no chosen photo are left out; the most recent first. *See the chosen photos* (or the name, or the photo) opens its photos filtered to the chosen ones; going back puts the mark filter as it was. The big pictures are made from the photos only when their row comes near the screen, kept in memory only.
- The mark filter of Photos has **Great and OK** (the chosen photos), beside Great, OK and No mark.

## [1.31.1] — 2026-11-13

**Beta test.** LionPhotos is now published as a beta: complete for daily use, tested on a real collection, still to be tried on many computers and collections. The README says what it solves, who it is for, its strengths and what the beta means.

### Added
- **The map at the top of Places:** in the grid and the list, a wide strip shows the world with the places of the photos, *See on the map* and how many places and countries; a click (or Enter) opens the map. Only when some place has a position. The globe beside grid and list still opens it too.

### Changed
- The map keeps every place in view when the window changes size, until you move or zoom it yourself.
- README in the ten languages: what LionPhotos solves, who it is for, its strengths and the beta test, before the features.

### Fixed
- **Installed packages (`.dmg`, `.deb`, `.rpm`, AppImage): places from the GPS and the countries were empty.** The thread that reads the catalog loaded the place lists (`src/platform/geo`) from inside the app archive, which a thread cannot read; they are now kept beside it. (The Windows wizard and the command-line installers were not affected.) Found by running the end-to-end checks against the packaged app.

### Installers
- Checked for this release: the Windows wizard (`LionPhotos-Setup.exe`, Inno Setup 6.7.4, built from `installer/lionphotos.iss`, the same wizard as LionOrganizer's), the Linux packages, the release assets (reproducible), and `install.sh` end to end — install, start, a tampered download refused, uninstall.

## [1.31.0] — 2026-11-13

### Added
- **The places on a world map** (Places › the globe beside grid and list): drawn here from the countries' borders the app already has — no map service, nothing over the network; countries, not streets. A pin per place with its number of photos, at the mean position of its photos (or of its city, for a place written as text: *Roma*, *Florença*, *Nova York*… big cities are found by their names in other languages too); pins close together join and come apart as you zoom in. Hover for the name, click a pin for its cover and *open its photos*, click a group to zoom in on it; drag to move, the wheel or + − to zoom, the globe to see every place again. The places made by hand have no position and stay in the grid and list.

### Changed
- The cards of People, Pets, Places and Projects have square corners, like the photos in them.

### Fixed
- The catalog of a collection opened for the first time is now written to its folder (it waited for the collection to be opened again).
- A folder only looked at — nothing made of its photos yet — gets no `.lionphotos` folder.
- *Save now* while the catalog was being written on its own could fail (two writes at once): the folder is now read and written one step at a time, and a write left for a collection already closed is dropped.
- Places from the GPS: a district of a city is the city (*Rome*, not *Esquilino*), and a big city wins over a small town next to it (*New York City*, not *Hoboken*).

## [1.30.0] — 2026-11-13

### Added
- **The catalog travels with the collection.** What you made of the photos — albums, projects, people and pets with their faces, places, categories, marks, descriptions, adjustments and crops — is now also kept inside the collection, in a hidden `.lionphotos` folder, with paths relative to it. Another computer (another person's, or yours with the external drive under another letter) opens the collection with all of it.
  - Written there a few seconds after each change (the faces at most once a minute), to a temporary file then renamed, keeping the previous one as `.bak`; never over a version written elsewhere meanwhile.
  - Opening a collection, its folder's catalog is read when it was written elsewhere since this computer last saw it (by revision, not by clock). This computer's changes not written yet are first kept in `.lionphotos/conflicts`.
  - Labels have an id of their own, the same on every computer, so an album renamed elsewhere is the same album here; one deleted elsewhere is gone here; the albums of other collections are not touched.
  - The folder is hidden (and not indexed on Windows), with `.nomedia` and `.metadata_never_index` so galleries and Spotlight leave its face pictures alone, and a `README.txt` describing its plain-JSON format for other programs. A read-only drive is told, and the catalog stays on this computer; a catalog from a newer LionPhotos is not read nor written over.
  - Backup shows where it stands (written when, by which computer), with *Save now*, *Show the folder*, and a switch to keep the catalog only on this computer.
- **Places from the photos themselves.** Places now fill in by themselves from what each photo says: the place written in LionPhotos (Description › Place) or in the file (IPTC/XMP city, state, country), else its GPS position — the nearest city of 15 000 people or more within 30 km, and the country from the borders, worked out on this computer (cities from GeoNames, CC BY 4.0; no service is asked). They are shown by country, the most photographed first, with their cities (and state) as cards; a country or a city opens its photos, and they work like any place in the search, the filters, the info panel and album names. A country written as text (*Itália*, *Italy*, *EUA*) is one country. They cannot be renamed or deleted (change the photos' place instead); the places made by hand stay below, as before.

## [1.28.1] — 2026-11-13

### Added
- **Change an album's cover** from its card (⋯ › *Change cover…*) or its row in the list: its photos in a grid, the one on the cover now marked; a click picks, a double click (or *Use as cover*) uses it; *First photo* goes back to the automatic cover. Only the catalog changes. (*Use as cover* on a photo inside the album still works too.)
- **Find an album by name** in *Add to album*: a search field above the list (when there are more than six albums), accents and case ignored; the first album found is picked, so Enter adds to it; a name nobody has fills in *New album*.

### Fixed
- **Raw photos that opened black in the viewer** (Canon CR2, e.g. from an EOS 60D, shown as a tall black strip with “JPEG da câmera · 1336 × 3516”). A CR2 keeps its raw data as a lossless JPEG, bigger than the full-size preview the camera made, and the viewer took the biggest one; no picture engine draws a lossless JPEG. Only JPEGs that can be drawn (baseline or progressive) are taken now, checked from their first bytes before the rest is read: the viewer shows the camera's full-size picture (5184 × 3456), and editing, exporting and saving edited copies use it too.

### Changed
- Photos have square corners everywhere: the grid and its mosaic, album covers, lists, the info panel, suggestions and dialogs.

## [1.28.0] — 2026-11-13

### Added
- **Albums as a mosaic.** The Albums page lays its covers out like a magazine: in each year, a wide cover, squares and tall ones, in a rhythm that fills every line (four columns on a wide screen, three, two or one as it narrows). On each cover, at the bottom: the period in small capitals, the name in large white letters, the faces of the people (and pets) in most of its photos, and how many items it has. The slideshow is the circle at the top left, the categories a small pill at the top right, everything else in the ⋯ menu (or the right button). An album with a description shows it as a quote, over its cover in the dark. Covers larger than a thumbnail are drawn sharp from the photo itself, once, in memory only.
- **The photos inside an album as a mosaic** too: a line with a wide picture and squares, then a line of tall ones, and again, under each month. The button beside the sort order switches to the even grid (and its size slider) and back; the choice is kept.
- **Dates first, as in Google Photos and Apple Photos.** In the photos by date, each year opens with its number in large type and how many items it has; each month has its name, the days it has photos (*3 – 28 nov*) and its count. While scrolling, the month on screen stays at the top. With many photos (300 or more), a timeline of the years runs down the right side: point at it to see the month, click or drag to go there. The year headings of Albums, Projects, People, Pets and Places are larger too.
- **Duplicate.** *Duplicate* in the right-button menu, in *More* and with **Ctrl+D**: a copy of each chosen photo or video next to it (*IMG_1089 (cópia).jpg*), byte for byte and with the same dates, with its `.xmp` or `.dop` named the same way. In the catalog the copy starts with everything the original had — adjustments and crop, marks, description, category, albums, faces — so another edit can be tried without losing the first. It asks the typed code; the copies are selected afterwards; *Undo* sends them to the Recycle Bin. The originals never change.

### Changed
- **The selection is cleared on another screen.** Opening another album, project, person or folder, or going to another tab (Photos, the Limbo, Albums, People…), leaves nothing selected: a photo picked elsewhere no longer looks as if it belonged to what is shown now. Organize and Tools still act on the photos selected before them, and *N selected* in the status bar still leads to each selected photo.

### Fixed
- **Photos with no thumbnail.** A tile could stay empty for good when the window had an old picture of an item whose thumbnail was made meanwhile: an item on screen is now told again when its thumbnail already exists. A thumbnail that does not load is made again (once). A thumbnail that could not be made — often by chance, while the file was being moved or copied — is tried once more in each session (a Canon EOS RP raw file of the collection was one: its preview reads fine).
- Inside an album, a photo that changed (a thumbnail made, a mark) keeps its place and size in the mosaic.

## [1.27.0] — 2026-11-13

### Changed
- **Album cards with less on them.** The name moves under the cover, on the card itself, larger and on up to two lines, so it reads whatever the photo (and long names are no longer cut). Under it, one line: how many items and the period, in short (*128 itens · dez 2024 – jul 2026*); the size on disk is in its tooltip.
  - The cover is the cover alone: no shading, and the strip of three more photos is gone. The categories of its photos are small marks in its corner.
  - Clicking anywhere on the card opens the album. The slideshow is a button on the cover that shows when the pointer or the keyboard is on the card.
  - Everything else is in the **⋯** menu beside the name, which the right button opens too: slideshow, open, edit name and description, merge with another album, export photos, delete.
  - The list view stays as it was, with every action in sight.
- The side bar of Albums and Projects: one mark for the categories of each one's photos, a disc split in their shares when they mix, so the names keep more room.

## [1.26.2] — 2026-11-13

### Added
- **Merge two albums.** *Merge with another album…* on an album's card or row: pick the other album (with a search when there are many), give the name (the other album's at first) and see how many photos it will have. The photos of both end up in one album; the other is gone. What was left out of one album but is in the other comes in; what was left out of both stays out. The album kept keeps its description, cover and project, and takes those of the other when it has none. Only the catalog changes, nothing moves on disk; *Undo* in the notice puts both back as they were.
- On a narrow album card the slideshow button shows only its icon, so all of the card's actions fit on one line.

### Fixed
- The number of albums (or projects) at the top of the side bar now changes as soon as one is made, deleted or merged.

## [1.26.1] — 2026-11-13

### Added
- **People in album suggestions.** The one or two people (or pets) in most of an event's photos join its name, without articles: *Praia · Noah jan-2025*, *Itália · Ana e Pedro dez-2024*, *Aniversário · Noah 2025*, *Casamento · Júlia e Pedro 2025*. An event with no other sign is named by them (*Noah fev-2025*).
  - Only names given in the catalog (people and pets), never guessed; not when three or more people appear about as often (a party, a family lunch); never in professional photos.
  - **People through the year:** someone in many photos over at least four months of a year gets an album of the year (*Noah 2025*).
- **The preview of a suggestion:** *See photos* (or a click on its four photos) shows all its photos bigger; a click leaves one out of the album (or puts it back), a double click or the magnifier opens it in the viewer. Only what is kept goes in the album. The four photos of each suggestion are a little bigger too.
- The content categories planned for the coming model grow to 592: architectural styles and periods (Gothic, Baroque, Art déco, Brazilian modernism, brutalism, half-timbered…), materials (stone, brick, wood, exposed concrete, breeze blocks, tiles), elements (arches, columns, domes, balconies), houses and buildings, more of the city, places to visit, rooms and furniture.

## [1.26.0] — 2026-11-13

### Added
- **Countries and continents in album suggestions.** A trip abroad is named by its country (*Itália dez-2024*), two countries on different continents by both (*Chile e Argentina jul-2024*), several countries of one continent by the continent (*Europa jan-2025*). The country of each photo comes from its GPS position, worked out on this computer from the map's borders (Natural Earth, public domain; no service is asked); without GPS, from the folder's name, in the app's languages and more (*Itália*, *Italy*, *イタリア*; *EUA*, *Holanda*, *Inglaterra*). The country where most photos were taken (home) never names an album. Names that are also words or first names (*Peru*, *Israel*) count only beside a word of travel.
- 237 countries with their continent (the Americas in three: North, Central and the Caribbean, South) and their names.

### Changed
- Suggested album names use a short date: *Praia jan-2025*. Two suggestions with the same name in the same month get the day (*Praia 8-jan-2025*, *Praia 22-jan-2025*).

## [1.25.1] — 2026-11-13

### Changed
- The side bar of Albums and Projects: the categories of each one's photos (personal, professional, none) come before its name, in place of the album icon, in a slot of the same width for all so the names stay aligned (an album with no photos keeps its icon).

## [1.25.0] — 2026-11-13

### Added
- **Suggest albums** (*Albums* › *Suggest albums*): LionPhotos groups the photos as they were taken — a day, a weekend, a trip — and names each group by what it is about, for review before anything is made.
  - **What the photos show**, read on this computer from their thumbnails, on request (*Analyse the photos*): beach, mountains, snow, a cake, a wedding gown, food, cars, flowers, documents… (MobileNet and COCO-SSD, the models the pets already use; a few bytes per photo in the catalog; nothing is sent anywhere). Until then the suggestions come from the folders, places and dates.
  - **The name** comes from the most telling sign: the folder's own words (`Viagens/Floripa 2025/Raw` → *Floripa 2025*), a celebration with the person most photographed (*Birthday of Ana 2024*), a holiday by its date (*Christmas*, *New Year*, *Carnival*, *Easter* — they move every year), the place, the theme (*Beach · 10–12 Jan 2025*); a big event with no sign gets its dates.
  - **Subjects across the years** (food, flowers and plants, animals, dogs and cats, cars, planes, trains, boats, documents and screenshots) get albums of their own.
  - Each suggestion shows four of its photos and why it is proposed; names can be changed, any of them left out. Events already in an album, and names of existing albums, are not suggested again. Creating them only adds albums to the catalog.
- **Related files left behind** (*Tools* › *Organize*): an `.xmp` (Lightroom, Camera Raw), `.dop` (DxO)… alone in a folder after its photo was moved or renamed goes back next to the photo, with the photo's new name (`DANC2381.xmp` → `2025-12-12-…-0734.xmp`, `DANC2386-2.xmp` → `…-0736-2.xmp`). Whose it is comes from the history of operations (also through folders renamed later), else from the `.xmp` itself (the raw file's name and the second it was taken; a second with two photos is left alone). Typed code; it can be undone.
- The side bar of Albums and Projects shows the categories of each one's photos (personal, professional, none).

### Fixed
- **Organize by date left the `.xmp` behind** when the files were not split into `Raw/` and `Img/` (*Folders by date*): a photo's sidecars (`.xmp`, `.dop`…) now always go with it — with the raw file when the shot has one. The same when moving with *the files of the same shot* turned off.
- **Renamed, the raw file and its JPEG in sibling folders (`Raw/` and `jpg/`) got different numbers** (`…-0734.CR3`, `…-0735.JPG`): the files of one shot — the same name in the same event folder, unless the cameras' dates are seconds apart — now get one name, `.xmp` included, and go to the same date folder (a JPEG whose date was not read yet no longer lands in another month than its raw file).

## [1.24.3] — 2026-11-13

### Added
- **Albums and Projects in the side bar.** In *Albums* and *Projects* (and with an album or project open in *Photos*) the side bar lists them as a tree: one branch per year (the year of their most recent photo, newest first, the newest one open), and in each year the albums — or the projects — in alphabetical order, with how many photos each has. A project opens to its albums. A click opens the album or project; the one open is marked.

### Changed
- *Albums* and *Projects*: inside each year the cards (and the list) are in alphabetical order.

## [1.24.2] — 2026-11-13

### Changed
- **Viewer: nothing over the photo.** What used to float at the bottom of the photo — *RAW · camera JPEG 6000 × 4000* and *Adjusted in LionPhotos · hold \ for the original* — is now two small labels in the bar above, beside the date and size (the full explanation on hover).
- **Viewer: the photo's edge is visible.** A hairline is drawn around the photo where its edges are, so a dark photo (the moon in a black sky) no longer melts into the dark background. Zoomed in, the photo itself has it; it is hidden during the slideshow.

## [1.24.1] — 2026-11-13

### Added
- **Progress and Stop for long operations** (organize, move, reorganize, undo, sending to the Recycle Bin): after the typed code the dialog shows a bar, how many of how many and the file it is on; *Stop* ends it after that file. What was done stays done and can be undone (an undo stopped half-way can be run again for the rest).
- Organizing by year or by month warns when the files leave named folders (events): their photos would be mixed with others of the same month, and *Reorganize the collection* keeps each event in its own folder.

### Fixed
- Organizing, moving and undoing left the old folders behind, empty (an event folder with its empty `Raw/` and `jpg originais/`): folders left with nothing in them now go.
- *Reorganize the collection*:
  - loose photos in `Raw/` or `Img/` of a month folder (what *Organize by month* makes) keep their `Raw/` or `Img/` inside their new day folder;
  - folders named `Cr2`, `CR3`, `HIF`, `jpg originais…`, `JPG Editadas`, `Video`, `Photos-1-001` are parts of their event;
  - a folder named after a camera (`R50V`, `r6markII`) inside an event is part of it, not another event.

## [1.24.0] — 2026-11-13

### Added
- **Reorganize the collection** (*Tools* › *Organize* › *Analyze the collection*): LionPhotos reads how the folders are and proposes one structure **on the disk**, for review before anything moves.
  - **Events** (up to a month of photos): `<year>/<yyyy-mm-dd>-<name>`, the date of the first photo, the year taken out of the name (`Natal 2025` → `2025/2025-12-24-Natal`), separators unified, slips of letter case fixed (`FOtos` → `Fotos`). A camera with a wrong clock does not change the date.
  - **Long themes** (months of the same subject): `Themes/<name>`, or in the year they start.
  - **Waiting to be sorted** (`Organizar…`, `Triagem`, `Inbox`…) to `_Inbox/`; **gear tests** (`teste`, `lente`, camera models) to `_Gear/`.
  - **Loose photos** in a year or month folder: grouped by date (a pause of more than a day starts another), or to `_Inbox/`.
  - A **Videos/** folder gives each file to the event of its date.
  - A **subject folder** made of events (`Viagens/Chile 2024`, `Viagens/Gramado 2023`) stays; its events get their dates inside it. Folders of documents, folders already organized and what is already in `Themes/`, `_Inbox/` or `_Gear/` stay.
  - Optional: *Personal* and *Professional* as the top folders, by the category of each event.
  - The review: each folder with where it goes and why, its new name editable, any of them left out; the tree as it will be. One operation with the typed code: **whole folders are renamed into place**, with everything in them (raw files, `.xmp`, documents); albums, people, categories and the labels a folder had from the folders above go along; folders left empty go. Undo puts everything back.
- `tools/test-reorganize.js`; e2e for the review, the moves on the disk and the undo.

### Fixed
- Opening *Overview* (cache statistics) blocked the main process for about 2 s on a big catalog: now read by the catalog's own thread.
- On laptops with two graphics chips, the integrated one was used for WebGL (editing, viewer, recognition) even with an RTX there: the high-performance one is now asked for.

## [1.23.0] — 2026-11-13

### Added
- **Export photos** (*More* › *Export photos…*, the *Export photos* button of an album or project, `Ctrl+E`): the photos with their adjustments and crop as new files, in any folder (inside the collection or not), ready to deliver, publish or print. The originals never change.
  - **Presets:** Social networks, Client delivery, Print and Web, and your own (saved with a name; right click deletes one). The last settings are remembered.
  - **Format:** JPEG (quality 60–100), PNG, or TIFF (8 bits, for print labs and other editors). Every file carries the **sRGB colour profile**.
  - **Size:** original, longest side, Instagram portrait 1080 × 1350, Stories 1080 × 1920, Full HD, 4K, prints 10 × 15, 13 × 18 and 20 × 30 cm at 300 dpi (the box follows the photo's orientation). Never enlarged. Reduced by halves, then **output sharpening** for screens or for print.
  - **Names:** `{data}-{álbum}-{fotógrafo}-{nº}` by default (`2026-07-24-Formatura-Ana-Souza-001.jpg`), editable, with a preview. The photographer is the Author written in LionPhotos, else the camera's; a photo without one gets no hyphen left over, and the dialog says how many. Characters Windows refuses are replaced, "without accents" is optional, long names cut the album first, and an existing file is never overwritten (`-2`, `-3`).
  - **Metadata:** all; **without the place** (the GPS taken out of the EXIF and the XMP — the default for social networks); only the author; or nothing.
  - **Signature:** an optional text on the photo (corner or centre, opacity).
  - Typed code before writing; progress with *Cancel* (the photos already made stay whole); *Open folder* and *Undo* (the exported files go to the Recycle Bin) at the end.
- **Organize renames the files on the disk.** Besides moving them into date or album folders, *Organize* can now give each photo a new name (`{data}-{álbum}-{fotógrafo}-{nº}` by default, numbered by date in each folder). The raw file, its `.xmp`, the JPEG and the edited versions of the same shot keep the same name (`…-001.CR3`, `…-001.xmp`, `…-001.jpg`, `…-001-Edit.jpg`). *Keep the folders* renames them where they are. Off unless turned on; no file is overwritten; undo brings back the old names and folders.
- `tools/test-export.js` (names, profile, GPS removal, PNG and TIFF, sizes, sharpening — opened by Pillow when present) and `tools/check-imports.js` (every named import of the window's modules exists).

## [1.22.0] — 2026-11-13

### Changed (stabilization)
- **Opening a big collection no longer holds the main process.** The list of items is read on the catalog thread and handed to the window as bytes (`lionmedia://catalog/list`): the main process no longer turns it into one big message, which on a slower computer froze the app for about a second (`main process was blocked … library:open`).
- **Scanning and thumbnails use less of the main process:** the XMP packet is found in the file's bytes and only it is made text, instead of the first 256 KB of every photo.
- New `tools/bench-open.js`: a collection of 15 000 photos (hard links to the fixtures), measured. On the test machine, opened again: the grid in about 0,3 s, the main process never blocked more than about 60 ms; each page (Photos, Albums, People, Places, Projects, Overview, Duplicates, Recycle Bin history, Limbo) drawn in under 0,1 s; an album of 5 000 photos in about 0,16 s; selecting all 15 000 in about 30 ms.

## [1.21.2] — 2026-11-13

### Fixed
- **Organizing and moving keep every label.** A photo that was in an album, place, project or category through its folder lost it when *Organize* (or *Move to folder*) took it to another folder. Now what it had through its old folder, and its new folder does not give it, becomes its own — albums, people, pets, places, projects and category — so it is still in all of them after the move. A photo taken out of an album stays out; a photo's own category or project still wins. People and pets recognized by their face were already kept; undo keeps them too.

## [1.21.1] — 2026-11-13

### Fixed
- Pets › *Which pet is it?* suggested people's names: the People and Pets pages shared the same list of names. Each page now suggests only its own.

## [1.21.0] — 2026-11-13

### Added
- Beside the title of People, Pets, Places, Projects, Albums, the Overview and the Limbo, a tag says which photos the page is drawn from — all photos, the personal, the professional or the uncategorized ones — as chosen in the title bar (in the category's colour).

### Fixed
- Face recognition: when Chromium's feature status says WebGL is off, a hidden page now tries WebGL for real, and a real graphics card it finds is believed (a laptop whose chrome://gpu showed WebGL on its NVIDIA card was told it had none). The terminal shows `[faces] WebGL tried in a page: …`.

## [1.20.4] — 2026-11-13

### Changed
- “Photos in no album” is a switch beside *Filters* (no longer inside the menu); it is hidden in an album and in the Limbo.

## [1.20.3] — 2026-11-13

### Changed
- Portuguese: the filter is now called “Fotos sem álbum” (“Fotografias sem álbum” in Portugal).

## [1.20.2] — 2026-11-13

### Changed
- In an album, **Remove from album** is a button in the selection bar, next to *Send to the Limbo*, with how many photos it takes out (it was only in the *More* menu).
- Photos in an album **through their folder** can now be taken out of it one by one: the folder stays in the album with its other photos, and those leave it (adding them to the album again brings them back). It used to only say to remove the whole folder.

## [1.20.1] — 2026-11-13

### Changed
- Blue theme: what is selected — the ring around a photo, its check, a list row and the selection bar — is in the pink of the status bar, with dark text.
- In an album, the border of a photo of another category (pink) or of none (grey) is dashed and inside the photo, so it is never mistaken for the selection.

## [1.20.0] — 2026-11-13

### Added
- *Filters › Only photos in no album*: shows only the photos and videos not in any album yet, with a chip to turn it off. Opening an album turns it off.

## [1.19.0] — 2026-11-13

### Added
- **Albums show their categories**: next to an album's name — on its card and at the top of the album — one icon for each category its photos have: personal, professional and, new, an icon for **not categorized** (a dashed circle with a question mark, also used in the category switch). The tooltip says how many of each.
- An album **stays listed under every category it has photos of**, and opening it shows **all its photos**, whatever the title bar shows. Photos of another category than the album's (the title bar's, else the one most of its photos have) get a **pink border**; photos without a category, a **grey border**.

### Changed
- The **selection bar stands out** while something is selected: in the accent colour, with a check badge, a larger count and light buttons.

## [1.18.0] — 2026-11-13

### Added
- **More adjustments**, in groups that fold (Light, Colour, Detail, Effects): highlights, whites and blacks; **white balance** — temperature and tint, with an **eyedropper** (click a point that should be grey); vibrance; **black & white** with how bright the reds, greens and blues become; vignette (it follows the crop).
- **Sharpness, texture and clarity**, drawn on the graphics card. When the graphics card cannot be started they are greyed, with a note saying that because of an error starting the GPU they cannot be turned on.
- **Auto**: exposure, whites, blacks, contrast and vibrance worked out from each photo (for one photo or the selection; Ctrl+Z undoes it).
- **Presets**: save a photo's adjustments with a name and apply them to other photos.
- **Before and after** in the viewer (`Y`): the original on the left of a line you drag, the adjusted photo on its right.
- Crop: **9:16** next to 16:9 (each keeps its orientation).

### Changed
- The thumbnail of a cropped photo is made from the full picture: it is sharp, no longer an enlarged piece of the small thumbnail. Adjusted thumbnails are made again once.
- A second LionPhotos started while one is open says so in the terminal (the "Unable to move the cache" lines come from that).

## [1.17.0] — 2026-11-13

### Added
- **Recycle Bin history** in Tools (`Ctrl+5`): every file LionPhotos sent to the system's Recycle Bin, newest first — when, the file and its folder, its size and where it came from (the Limbo, Repeated files or a selection) — with a filter by origin, a search and *Copy list* (tab-separated, for a spreadsheet; nothing is written to the disk).
- The report of the space the **Limbo** freed: in all, this month and month by month, next to what Repeated files freed and the total sent to the Recycle Bin. Files sent before this version have no recorded size and are counted apart.

## [1.16.0] — 2026-11-13

### Added
- **Crop and straighten** (`C` in the viewer, or *Crop and straighten…* in Adjustments): the whole photo with a crop frame — drag inside to move it, the corners and sides to resize it. Free, or in a shape: Original, 1:1, 3:2, 4:3, 5:4, 16:9 (portrait ↔ landscape with `X`), and the social networks' — Instagram portrait 4:5 and grid 3:4, Instagram square, Stories/Reels/TikTok 9:16, YouTube 16:9, link previews 1.91:1, Pinterest 2:3, X and LinkedIn headers. *Keep the proportions* locks any crop's shape. The result's size in pixels is shown.
- **Rotate** by 90° either way, and **straighten**: a slider (±45°, tenths of a degree) or *Level by the horizon* — draw a line along the horizon and the photo turns to make it level (or upright, for a vertical line). The crop always stays on the picture: straightening makes it smaller as needed, with a fine grid while you straighten.
- Kept in the catalog like the other adjustments (the file never changes; Ctrl+Z undoes it). The thumbnails, the viewer (its zoom included) and *Save edited copy* follow the new shape; *Remove crop* goes back to the whole photo.
- *Add to an album* can show all the albums, the personal ones or the professional ones (at first what the title bar shows).

### Changed
- When an action takes photos off the screen (sent to the Limbo, moved to a category or folder not shown…), they leave the selection too. A filter you choose still keeps them (“N selected” shows them again).
- *Reset* in Adjustments resets the tones; the crop has its own *Remove crop*.

## [1.15.3] — 2026-11-13

### Fixed
- In the viewer, a click with the magnifier now zooms to 100 % at the point clicked, and a click on a zoomed photo goes back to fitting the screen (a drag still only moves it). A double click zooms once, as before.
- The RAW note and the "Adjusted in LionPhotos" note no longer sit on top of each other: they share one row at the bottom.
- Face recognition no longer believes a provisional "graphics acceleration off" answer at start-up on Windows: when every feature reads as off, it waits for the graphics process to report before deciding.

## [1.15.2] — 2026-11-12

### Changed
- "Write to the files" is greyed when nothing was written in LionPhotos for the selected photos (what the panel shows then comes from the files themselves); its tooltip says so. It used to answer with an error.

### Added
- `LIONPHOTOS_GPU_REPORT=1` opens Chromium's graphics report (chrome://gpu) in a window, to see why graphics acceleration is off on a computer.

## [1.15.1] — 2026-11-12

### Changed
- **Adjusted thumbnails are kept on disk**, in the catalog's thumbnail cache, like every other thumbnail: an adjusted photo shows at once in the grid, the panel and the viewer in every session, instead of being drawn again each time the app opens. Only the one of the current adjustments is kept; a new adjustment replaces it.
- **HEIC/HIF photos opened in the viewer are kept on disk** (in the app's cache, at most 2 GB, the ones looked at longest ago removed first): the next time they open at once instead of being decoded again.
- "Clear the thumbnail cache" also clears both, and counts them.

## [1.15.0] — 2026-11-12

### Added
- **HEIC, HEIF and HIF at full size in the viewer.** They used to show only their small thumbnail ("cannot be shown at full size here"). The thumbnail engine decodes the photo (libheif) and the viewer gets it as a JPEG, kept in memory for the last few only; "Opening at full size…" shows while it takes a moment, and the next photo is made ready. They can be adjusted and saved as an edited copy too.
- **HDR photos look right.** Canon and Sony HIF in HDR mode (PQ), and HLG photos, were grey and flat: their pixels are coded light in BT.2020 colours, not a picture for an ordinary screen. They are now converted — the light decoded, the diffuse white (203 nits) at the screen's white, the highlights above it rolled off smoothly, the colours brought into the screen's — in the thumbnails, the viewer and "Convert HEIC". Their thumbnails are made again once.
- **Double click in the viewer**: actual size (100 %) where it is clicked; at 100 %, back to fitting the screen. A single click no longer zooms (it ends a drag).

### Changed
- **Sending to the Limbo only asks for a confirmation**, wherever it is done: the button beside each photo, Delete, More › Send to the Limbo, the viewer's button and Delete (the next photo then shows). Only the catalog changes. The typed code is asked when photos go from the Limbo to the Recycle Bin, and for exports (and the other changes to files).
- Less memory: adjusted thumbnails are made at 640 px (200 kept at most); the viewer makes only the next photo ready ahead.

### Fixed
- XMP read with attributes on elements (1.13.0) also counts for the background re-read.

### Known
- A CR3 shot with HDR (PQ) keeps its previews in HEVC instead of JPEG: it still shows its small thumbnail. A sample file is needed to read them.

## [1.14.1] — 2026-11-12

### Changed
- **Adjusting in the viewer is instant and never flashes the unadjusted photo.** The adjusted picture is drawn on the graphics card on a canvas laid over the photo (the photo goes there once): moving a slider draws it again at full size, letting it go no longer loads the photo again (it used to show the original for a second or two while a JPEG of the whole picture was made), Ctrl+Z puts it back the same way. An adjusted photo opens with its adjusted thumbnail, never the original; the next and previous adjusted photos are made ready ahead. Without a graphics card, a smaller copy follows the slider and the full picture is drawn when it stops, with "Applying the adjustments…" when it takes a moment. In the grid and the panel the adjusted thumbnail is made before the change is kept, so it shows at once.
- **A selected photo is seen as it is**: no tint over it any more, and a thicker ring around it.

### Fixed
- **Dragging a zoomed photo in the viewer did not move it**: the browser started dragging the picture as a file. Pictures are no longer draggable that way anywhere in the app (`draggable` was dropped when false).
- A viewer opened again started at the zoom it was left at.

## [1.14.0] — 2026-11-12

### Added
- **Editing in the viewer.** "Edit" in the viewer's bar (or `I`) shows or folds the same panel as the photos' info panel, on the dark viewer: Organization (the category, albums, people, pets, places, projects), Adjustments (with the live preview over the picture), Description, Author and place, File and camera, and the footer with Undo, Next photo and Write to the file. Its sections fold and remember it; whether the panel is shown is remembered too. Typing in a field stays in the field (the viewer's keys do not act); Alt+↓ / Alt+↑ go to the next / previous photo keeping the field.
- **A photo moved out of the filter stays in view.** With "Personal photos" (or another category) chosen in the title bar, changing the category of the photo in the viewer no longer takes it away: its name turns grey and a note says which category it is now in and that, after closing the viewer, it is found with that category filter.

## [1.13.0] — 2026-11-12

### Added
- **Adjustments**: exposure (±2 stops), contrast, shadows and saturation, in the info panel, for one photo or for all the selected ones, with a histogram. While a slider moves, the panel's picture and the histogram follow it at once; a double click puts a slider back to 0; Reset takes them all off. Copy the adjustments of one photo and paste them on others.
  - The file never changes: the adjustments are in the catalog and are undone with Ctrl+Z, like the metadata. The thumbnails (marked "edited"), the panel and the viewer show the adjusted picture; in the viewer, hold `\` to see the original.
  - Drawn on the graphics card (WebGL); where it cannot be used (a virtual machine, a remote desktop) the processor does the same math, so the result is the same.
  - **Save edited copy…** (typed code) writes a new JPEG next to the original — `IMG_1089-edited.jpg` (in Portuguese, `-editada`) — drawn at full size by the same shader, with the original's EXIF (orientation set upright, its old thumbnail dropped), XMP and IPTC, plus what was written in LionPhotos; it keeps the original's date. Undo sends the copies to the Recycle Bin. Raw files are drawn from the JPEG the camera stored in them.
- **Zoom in the viewer**: −, a slider and + in the bar, from the size that fits the screen up to 400 %, and the percentage (a click switches fit ↔ actual size). The mouse wheel zooms where the pointer is; a zoomed picture is moved by dragging; `+` and `−`, `Z` (fit ↔ actual size) and Ctrl+0 (fit).

### Changed
- **The info panel, organized again** — the same order for one photo and for several:
  - at the top what it is: the picture (a mosaic for several), its name, date, camera, size and dimensions, the mark and the buttons (show in folder, open, copy the path);
  - **Organization**: the category as a one-line choice, then the albums, people, pets, places and projects it has, with + to add; the kinds it has none of fold into one "Add to" line;
  - **Adjustments**, **Description**, **Author and place**, **File and camera** (or **Files** for several).
  - Every section folds and remembers it; closed, it shows a summary of what it holds and what is missing ("No audio description", "Santa Maria in 10 of 12").
  - A footer that stays in view: Undo / Redo, **Next photo** (Alt+↓, Alt+↑ goes back — the same field keeps the focus, to describe a series) and Write to the files, with how many fields are not in the file yet.
- **The metadata fields** read like text until pointed at or focused; a description grows with its text. What the file says fills an empty field, marked "from the file"; a value written here and not yet in the file has an amber dot. The role and instructions are under "More fields". Keywords are chips: added to (or taken off) each selected photo's own list, undone in one step. With several photos and different values, "N different ▾" lists them to pick one for all.

### Fixed
- XMP properties written with attributes (a namespace declared on the element, as some programs do) were not read; the photos are read again in the background.

## [1.12.1] — 2026-11-12

### Fixed
- The project's panel showed "null" next to its status when the project had no "for whom".

### Changed
- In Portuguese, the headline field is called "Título" (it was "Manchete" in Brazil and "Título de notícia" in Portugal). It is still IPTC's Headline (`photoshop:Headline`).

## [1.12.0] — 2026-11-12

### Added
- **Undo and redo the metadata written in LionPhotos** (description, audio description, author, place, keywords…), for one photo or many at once: Ctrl+Z and Ctrl+Shift+Z (or Ctrl+Y) outside a text field, the "Undo: City (2 photos)" button at the top of the panel, or the notice after a change to several photos. The last 100 changes; only the catalog changes.
- **Undo "Write to the files"**, from the notice at the end or from the recent operations (in Organize), with the typed code: a JPEG gets back exactly the bytes it had — its previous header is kept in LionPhotos' own data and put back in front of the very same picture data, checked against the original — and keeps its dates; a `.xmp` gets back its previous text, or goes to the Recycle Bin when the writing made it. The current version goes to the Recycle Bin. A file changed since by another program is left as it is. The recent operations now offer Undo for every operation that can be undone (renames too).

### Changed
- **Selecting keeps what was picked.** Once photos are being picked — with the circle, Ctrl, Shift or Ctrl+A, or with several selected — a click anywhere on a photo adds it to the selection or takes it out, and every circle shows. A single click with nothing being picked still picks only that photo; Esc or × clears the selection.
- **Notices stand out more**: larger, with a colour per kind on the edge and a filled icon — green when something finished, the accent while it runs, amber for a warning — the first sentence as a title, the main button in the notice's colour, and more time to read them (at least 12 seconds when they have buttons; they stay while the pointer is over them). The progress notice has a thicker bar and the percentage, and a backup copy now shows one too.

## [1.11.0] — 2026-11-12

### Added
- **A photo's metadata as a newsroom writes it**, in the info panel, for one photo or for all the selected ones at once: headline, description, audio description, **author** and role, place (sublocation, city, state, country), keywords and instructions (an embargo, a restriction). Where the selected photos differ, the field says so, and what is typed goes on all of them. The names follow IPTC. Only the catalog changes; suggestions come from what was written before and from People and Places.
- **The author and the rest are read from the file's metadata**: IPTC (By-line, caption, city…) and XMP inside the file, and the `.xmp` next to a raw file (Lightroom, Bridge, darktable), besides EXIF. The sidecar comes first, then XMP, then IPTC, then EXIF. An empty field shows what the file says, and exports use it when nothing was written in LionPhotos. Photos already in the catalog are read again in the background.
- **Write to the files**: the metadata written in LionPhotos goes into the files themselves, so other programs see it — with the typed code, like every change to files. A JPEG gets it inside (XMP and IPTC; the picture's bytes stay the very same, EXIF and other programs' metadata are kept, the file keeps its dates) and its previous version goes to the Recycle Bin; any other file is not touched: a `.xmp` next to it gets the data (an existing one keeps its develop settings, and its previous version goes to the Recycle Bin).
- Search finds the author, the place and the keywords.
- **Export data, schema 2** (for plugins): per collection, the project's place, team and name, and how many photos are featured; per photo, author and role, headline, keywords, instructions, city, state, country, place, the places and people it has, `featured` (marked Great), the size of the picture made, and `web` — a smaller JPEG when the plugin asks for one with `photo.web`. `archive` points to the .zip. See [docs/PLUGINS.md](docs/PLUGINS.md).

### Fixed
- The description in the info panel was flush against the panel's edge.

## [1.10.1] — 2026-11-12

### Fixed
- The notice at the end of an export (three buttons: open the page, show the folder, show the .zip) squeezed its text into a column one letter wide. The buttons of a notice now go on a line under its text.

## [1.10.0] — 2026-11-12

### Added
- **Add to album** in the right-click menu of photos (and in the "More" menu of the selection): "New album…", then the albums, the ones used last first, with a check on those the selection is already in and the project each belongs to; with many albums, "All albums…" opens the full list.
- **A .zip with everything**, made next to the export folder (the page, `data.js` and the photos, under the folder's name), to send as one file. On by default in the export dialog; "Show the .zip" at the end. Skipped, with a note, past 4 GB.

### Fixed
- **An export could leave a page without photos.** `data.js` was written only at the end, so a page opened before the end, or an export stopped by one photo that could not be made, showed nothing. Now `data.js` is written at once and as the photos are made (with `progress`), one photo that fails is listed without a picture and the others go on, and the page has what was made even when the export is canceled or fails.

## [1.9.0] — 2026-11-12

### Added
- **Each plugin has its tab in the activity bar**, right after Projects, with its icon and name, while it is turned on. Its page shows what it is and the albums and projects (and the rest it takes) that have photos, as cards to pick; "Export N selected…" opens the export with them already checked. Turning a plugin off or removing it takes its tab away.
- `shortName` in `plugin.json`: the name under the plugin's icon in the activity bar.

## [1.8.0] — 2026-11-12

### Added
- **A project groups albums.** An album can belong to one project (chosen when it is created or edited, and shown on its card); a project's albums are the selections made from its photos.
- **The project's sheet**, above its photos: where it stands (in progress, selecting, delivered, archived), for whom, the place, the team (people from People) and the due date. Only the catalog changes.
- **Where the work stands**, in the same panel: photos and videos with their size and dates, how many are sorted (great, ok, to delete, not marked), raw files with an edited version, the photos chosen into its albums, the audio descriptions still missing, and a shortcut to Backup. Its albums are listed there, with "New album in the project" (the selected photos go in it) and "Bring an album". The panel can be folded.
- **Projects** can be filtered by where they stand; each card shows it, for whom and how many albums.

## [1.7.0] — 2026-11-12

### Added
- **Organize by day** (`2024/2024-07-14`) and **by day and theme** (`2024-07-14-theme`, the theme typed in Organize).
- **Organize by album**: each album checked goes to `year/year-month-day-album`, dated by its first photo; a photo in two albums goes with the one that starts first, and each album keeps its photos through its new folder.
- **Raw/ and Img/** inside each folder, for all of these: the camera's raw files (with their `.xmp`) in `Raw/`, JPG, PNG, HEIC… in `Img/`; videos stay in the folder. The files of the same shot go along. As always: the plan first, the typed code, undo.

### Changed
- The dot of a work (professional) photo is now the pink of the status bar.

## [1.6.0] — 2026-11-12

### Added
- **Plugins that export albums and projects as a page.** A plugin is a `.lionplugin` package (a ZIP with a `plugin.json`, a page model in `template/` and pictures in `assets/`) and nothing in it runs inside LionPhotos. Settings › Plugins installs one (checked strictly: only page files, no path outside the package, sizes bounded), turns it on or off and removes it; installing and removing ask for the typed code.
- **Export…** in Albums, in Projects and above an album's or a project's photos: the plugin, the albums and projects, the size of the photos, the original files or not, the plugin's own options; then the folder and the typed code. It runs in the background with its progress and can be canceled; at the end, "Open the page" and "Show in folder". The export folder has the page, a `data.js` with every photo's file name, description and audio description, and the photos as JPEGs (raw files through their largest preview); the photos themselves are not changed.
- An example plugin, **Simple gallery** (`plugins/simple-gallery`), `npm run plugin` to pack one and [docs/PLUGINS.md](docs/PLUGINS.md) to write one.
- Sort, zoom and the info panel stay in the bar while photos are selected.

## [1.5.0] — 2026-11-12

### Added
- **A description and an audio description for every photo**, in the info panel: for one photo, or written at once for several (different texts are shown as such and kept unless you write over them). The audio description is the text that screen readers say for whoever cannot see the picture. The description written in the file itself (EXIF, XMP) is offered with one click. Both are found by the search. Only the catalog changes.
- **Descriptions for projects, people, pets and places**, like albums: in the same "name and description" dialog, on their cards and lists, and above their photos, where they can be edited too.
- Above an album's or a project's photos, how many still have no audio description.

## [1.4.4] — 2026-11-12

### Added
- **Installers, the same way as LionOrganizer's.** A tag `vX.Y.Z` makes GitHub Actions build and publish the release: the Windows wizard (`LionPhotos-Setup.exe`, Inno Setup, 10 languages, per-user by default), the macOS disk image, the Linux `.deb`, `.rpm` and AppImage, the app bundle with its SHA-256 sums and build provenance.
  - One-line installers that always fetch the latest release and verify it: `install.ps1` (Windows), `install.sh` (macOS and Linux, with `--user` / `--system`, `--version`, `--uninstall`).
  - The Windows wizard and the scripts are small: they download the app bundle (about 30 MB) and the Electron runtime, both checked by SHA-256.
  - `docs/INSTALL.md`: every way to install, update and uninstall; the first launch without a paid certificate.
  - CI runs the translations check, the face tests, "Open with" tests and the end-to-end tests, and installs with the scripts on Linux and Windows.
- **The README in the 10 languages of the app**, the same way as LionOrganizer's: download buttons for every system, the one-line installers, the features as they are now, shortcuts, privacy, architecture and development; new screenshots of the current interface.

## [1.4.3] — 2026-11-12

### Added
- **Albums from the folders.** "From folders…" in Albums (and the album button on each folder of the tree) makes one album per folder checked, named after it: the first level, the folders with photos in them, or the ones you pick; optionally with the folder above in the name ("Italy · Rome"). Each album stays tied to its whole folder, so photos added to it later are in the album too. Folders that already are an album, or whose name an album already has, are shown and skipped. Only the catalog changes.

## [1.4.2] — 2026-11-12

### Added
- **Take a photo out of a person, a pet, a place, a project or an album, from its photos.** An × on each photo (on hover), and "Remove from “…”" on the right mouse button and in More, for the selection. The photo's own link goes, and the faces recognized in it stop pointing to that person (or pet). Photos that are in it through a whole folder stay, with a note on how to take the folder out. Only the catalog changes.

## [1.4.1] — 2026-11-12

### Changed
- **People and Pets look and work like Projects and Albums.** Each card shows photos of them, its name, how many items, the folders; clicking it opens their photos, under the People (Pets) tab, as a project does. The faces found and the suggestions to check are one button away: "Faces" on the card (the yellow count too), and "Check faces" above their photos.

## [1.4.0] — 2026-11-12

### Added
- **Open with**, on the right mouse button and in More: the photo and video programs of this computer that take the selected files — Adobe Photoshop, Lightroom Classic, Lightroom, Bridge, Premiere Pro, Capture One, DxO PhotoLab, Affinity, Luminar Neo, Topaz Photo AI, Canon Digital Photo Professional (Canon raw files only), darktable, RawTherapee, GIMP, Krita, Paint.NET, Pixelmator Pro, XnView MP, IrfanView, FastStone, VLC, Preview… with their icons, the last ones used first.
  - Windows: also every program registered for the file type (the list of Explorer's "Open with"), and Windows' own "Choose another app" for one file.
  - Linux: the installed applications that take images or videos (.desktop files, Flatpak and Snap included).
  - "Default program" and "Other program…" (the system's dialog; the program chosen stays in the list).
  - Everything is found on the computer itself, with no network; only the files' ids and a program found here travel from the window. Opening more than 20 files asks first.
- "Open" in the right mouse button menu.

## [1.3.3] — 2026-11-12

### Changed
- **A project's, album's, person's, pet's or place's photos stay in its tab.** The activity bar keeps Projects (Albums, People…) on while its photos are open, instead of jumping to Photos: they are shown the same way, but they are not the same thing. Photos in the activity bar shows all the photos again, and any other tab leaves them too, so Photos never comes back still filtered.

## [1.3.2] — 2026-11-12

### Fixed
- **Taking a face out of a person (×) threw the page somewhere else.** The page was drawn again from scratch, and when the faces above changed (new suggestions, a section growing or shrinking) the list moved under you. Now the face after the one you took out takes its place, exactly where it was; any other redraw keeps the first face in sight where it was.

## [1.3.1] — 2026-11-12

### Changed
- **No folder tree while a project, album, person, pet or place is open in Photos.** Its photos come from any folder, so the tree only took space; it comes back with "Show all photos" or "Back".

## [1.3.0] — 2026-11-12

### Added
- **Grid or list in Albums, People, Pets, Places and Projects**, with the same control as in Photos (kept per view). The list shows each one in a row: its picture (the face, for people and pets), name, how many items and how big, when the photos were taken, and the same actions as the card.
- **A line for each year** in those views: they are sorted by when their photos were taken, newest first, and grouped under the year of their most recent photo (how many in each year next to it); the ones without photos yet come last.

### Fixed
- **The grid redrew itself every few hundred milliseconds while faces or pets were being indexed** — each photo with a suggestion told the window that the people had changed, and the whole grid was drawn again (with the 1.2.0 graphics card option, indexing is fast, so this happened all the time). Indexing now sends its news at most every 4 seconds (what you do yourself still shows at once), and Photos redraws once after a burst of label changes.

## [1.2.1] — 2026-11-12

### Fixed
- **Thumbnails blinked** now and then: whenever the grid was drawn again (a label changed, a scan finished, the faces of old thumbnails were found…), every picture faded in again from white. Now only a picture that is really arriving fades in; one already in memory shows at once.

## [1.2.0] — 2026-11-12

### Changed
- **Thumbnails keep the faces in view.** A square thumbnail crops the picture; until now always around its centre, so in portrait photos heads were often cut. Now the crop is placed around the faces:
  - **New thumbnails:** while a thumbnail is made, the operating system's own face detector looks at the small picture (Chromium's Shape Detection API — Windows.Media.FaceAnalysis on Windows, Vision on macOS: fast, on this computer, nothing downloaded). The area-weighted centre of the faces — background faces count little — slightly above it, is kept in view.
  - **Thumbnails made before:** looked at in the background, a few at a time, only when no thumbnail or preview is waiting.
  - **Face recognition** (People), when on, gives the exact faces and wins over the detector.
  - **No face, or no detector** (Linux): a portrait picture keeps its upper part, where heads usually are; a landscape one, its centre.
  - The same crop for the grid, the list, the People and Pets cards, label cards and album covers. The info panel and the viewer still show the whole picture.

## [1.1.2] — 2026-11-12

### Changed
- **The info panel on the right is complete again**, as in 1.0: the photo, its marks, name, *Show in Explorer* / *Open in the default app* / copy the path, the category, then Albums, People, Pets, Places and Projects — each with its own *Add…* — and all the file, image or video, camera and authorship details. For several selected items, the same summary as before (photos, videos, size, period, formats, folders, marks and every section). A **×** at its top hides it; ⓘ in the header (or the I key) shows it again.
- **The status bar is back as before** — the totals, the selection (a click shows it), the theme and the language — the same as in LionOrganizer. *Settings* keeps *Format and category on thumbnails*, *Focus mode* and *About*.

### Added
- **Interface in 日本語 and 한국어** — all ten languages of LionOrganizer: English, Português (Brasil), Português (Portugal), Español, Français, Deutsch, Italiano, 简体中文, 日本語, 한국어.

## [1.1.1] — 2026-11-12

### Changed
- **The Limbo lists every photo and video marked to be deleted**, in the whole collection — no longer only those of the folder (or year, category, label) chosen in Photos. Its path shows just “Limbo”; only its own search and type filter apply. The Limbo's total and *Delete* take in all of them too.
- **The folder tree (and Dates) appears only in Photos.** Albums, People, Pets, Places, Projects, the Limbo and the Tools are organized their own way, not by folder, and get the whole width.

### Added
- **Face and pet recognition: “Use the dedicated graphics card”.** When Chromium has turned WebGL off although a graphics card is there (seen on a laptop with an RTX 3060 next to Intel graphics and Windows' basic display driver), the card offers to restart LionPhotos asking for the high-performance graphics card and ignoring Chromium's block list. *Back to the default graphics* takes it back. The log now prints Chromium's whole graphics feature status, and a line if the graphics process fails.
- **Interface in Italiano and 简体中文** (eight languages).

## [1.1.0] — 2026-11-12

A cleaner interface, following the study *Estudo de interface clean e minimalista*: the photo takes the centre, the frame steps back. No feature was removed — what is rare moved one click away.

### Changed
- **One navigation: the activity bar.** Photos, Albums, People, Pets, Places, Projects; then the Limbo (with how many wait there) and **Tools**. The row of 11 tabs is gone. Tools opens Overview, Repeated files, Organize and Backup, with a small switcher on top. The shortcuts are the same.
- **The side bar:** the collection is one line — its name opens a menu with *Refresh* (F5), *Change folder…* (Ctrl+O), *Subfolder levels* and *Show in Explorer*. Next to it, *Folders · Dates*. The folder tree starts right below. Album and label panels left the side bar (they are in the activity bar).
- **One header in Photos:** grid · list (icons), the path (Start › folder › subfolder) with how many items are shown and their size, search, *Filters*, the filters in use as chips, the sort (a menu), the thumbnail size and the info panel. The separate path row is gone.
- **The selection takes the header's place** instead of adding a band: × (or Esc) clears it, *N selected* shows them, *Send to the Limbo* and *More*.
- **A lean info panel:** the photo; its name with ★ ✓; when, with what camera, how big; the category in one compact control; **one row of chips** with what it belongs to (albums, people, pets, places, project) and **one “+ Add”**; *File and camera* folds away (remembered). Empty sections are no longer shown.
- **Quiet thumbnails:** only a video's length, RAW and the star; the category is a small dot (none when the title bar already shows only personal or professional photos). *Settings › Format and category on thumbnails* brings the badges back.
- **One accent colour** — the teal of the logo — for selection and the main buttons; red only for the Limbo and the Recycle Bin. In the blue theme the teal stays on the title bar and the activity bar; the side bar and the status bar are calm.
- **Sentence-case titles**; the mono font only for technical data.
- **The status bar** shows only what runs in the background (reading, thumbnails, previews) and the version. The counts live in the Photos header, the selection too.
- **Settings** (the gear in the activity bar): theme, language, *Format and category on thumbnails*, *Focus mode* and *About LionPhotos*. The theme and language pickers left the status bar.
- **Focus mode:** `\` hides the side bar, the info panel and the header — only the photos. `\` or Esc brings them back.
- In the list, a photo without a category shows plain muted text, so the categorized ones stand out.

### Added
- **Interface in Deutsch** (six languages now).

## [1.0.1] — 2026-11-12

### Changed
- **A cleaner Photos toolbar — one row:** *Grid · List*, the search, **Filters ▾** and the sort. *Filters* holds the type (All · Photos · Videos), the year, the mark and *Subfolders*, plus *Clear filters*; the filters in use show next to it as small chips, each with its own ×, and a number on the button. The big “See all years” bar is gone: the year is a chip (`2026 ×`), and its × shows every year again. The count, the thumbnail size and the info panel stay on the right.
- **A cleaner selection bar:** how many are selected and their size (× clears the selection, as does Esc), **Send to the Limbo** (*Bring back to Photos* in the Limbo) and **More ▾**. Marks, the category, albums and labels are in the info panel on the right; *More* has them too, for when the panel is closed, with *Open*, *Rename…*, *Move to folder…*, *Organize by date*, video previews, HEIC to JPG/PNG, the album's *Remove from album* / *Use as cover*, and *Move to the Recycle Bin*.

### Removed
- **Clients.** *Personal or professional* took their place. The Clients tab, the client of a project and the client in the Labels dialog, the panels and the search are gone; projects stay, on their own. Client labels made before stay in the catalog, unseen and unused; no file is touched.

## [1.0.0] — 2026-11-12

First stable version.

### Added
- **Interface in Português (Portugal), Español and Français** — five languages now (with English and Português (Brasil)); *Auto* picks the system's language. A Portuguese system that is neither Brazil nor Portugal falls back to the other Portuguese instead of English.
- **Face and pet recognition: “Try anyway”.** When the quick check says the computer has no usable graphics card, the card now shows the technical detail (what WebGL reported) and a **Try anyway** button: the recognition starts for real and stays on if it gets the graphics card; if it only gets the processor, the answer is no again — with the engine's own reason.

### Fixed
- **A computer with a good graphics card (e.g. an RTX 3060) could be told it does not support face recognition.** The check read Electron's feature status before the graphics process had reported, when it is only provisional. It now waits for the GPU information, refuses only on a clear “WebGL off” or a software renderer, and leaves the final word to the recognition engine itself. The graphics card and the engine in use are written to the log.
- **The window was cut off on the right** when the tab row or the title bar did not fit: the whole workbench grew wider than the window. It is now held to the window's width; the title bar keeps the app name and the photos dropdown whole and lets the search narrow; the tabs fit step by step — less padding, then the tools (Overview, Repeated files, Organize, Backup) show only their icon, then only the open tab keeps its name (each name on hover) — and scroll as a last resort.

## [0.9.2] — 2026-11-12

### Changed
- **License: MIT** (was GPL-3.0-or-later). `LICENSE`, `package.json`, every source file header, the READMEs and the About dialog say so. Bundled third-party components keep their own licenses — libheif/libde265 (LGPL v3, unmodified), face-api with TensorFlow.js (MIT), COCO-SSD and MobileNet models (Apache 2.0), the fonts (SIL OFL) — listed in `LICENSE` and the README.

## [0.9.1] — 2026-11-12

### Changed
- **Tab order:** Photos, then the labels — Clients, Projects, People, Pets, Places — then the Limbo, Albums, Overview, Repeated files, Organize, and **Backup last**. Shortcuts stay the same.

## [0.9.0] — 2026-11-12

### Added
- **Pet recognition, in the Pets tab** — like faces in People, on this computer only. LionPhotos finds the **dogs, cats, birds, horses, sheep and cows** in the photos and puts the animals that look alike together (a dog never with a cat; each group says the species). Under **Which pet is this?** type a name: every picture of the group gets the pet, and LionPhotos then **suggests** it in other photos — to confirm, “not them”, or *It is another pet…*. Each pet's card shows its picture and the suggestions waiting.
- The same **Look for pets automatically** switch (off by default), **Index now** and **last indexing** date; disabled, with the reason, on computers without the capacity. Faces and pets never use the graphics card at the same time: one waits for the other.
- Models (Apache-2.0, bundled, about 23 MB): COCO-SSD (SSDLite MobileNet v2) to find the animals and MobileNet v1 0.5 to describe each one. Telling two animals of the same breed apart is harder than telling people apart — which is why pets are only ever suggested.

- **Right mouse button** on one or more selected photos (grid or list): **Rename…** (one file; `F2` too), **Category** › Personal · Professional · Not categorized (the current one checked), **Send to the Limbo** (or *Bring back to Photos*). A photo not selected becomes the selection when right-clicked.
- **Rename a file** — with the confirmation code, and *Undo*. The extension stays; its Lightroom/DxO sidecar (`.xmp`, `.dop`) gets the new name too; the photo keeps its thumbnail, marks, labels and faces.

### Changed
- **Grid or list** is now the first control of the Photos toolbar — bigger, with its name, and the one in use filled in.

## [0.8.0] — 2026-11-12

### Added
- **Face recognition, in the People tab — on this computer only.** LionPhotos finds the faces in the photos (JPEG, raw, HEIC, TIFF, PSD — its own decoders) and puts similar faces together. Under **Who is this?**, type a name (a new person or one you have) for a group: every face of it gets the person, and the photos are marked with them. From then on, a face clearly like that person's in another photo is **suggested** — the photo gets the person at once, and the person's page lists the suggestions to check: ✓ confirm (or *Confirm all*), × “not them” (never suggested again), *It is someone else…*. × on a face takes it out of a group; *Ignore* puts strangers aside (they can come back).
- People show **their face** on their card and how many **suggestions** wait to be checked.
- **Look for people's faces automatically** — a switch, **off** by default: when on, new and changed photos are looked at after each refresh. **Index now** looks at the photos not looked at yet, once (with how many there are). Next to it, discreetly, the date and time of the **last indexing**. Progress, *Pause*, *Continue* and *Stop* while it works — in the background, one photo at a time, at a lower priority, and only once the thumbnails are done.
- **Computers without the capacity:** without graphics acceleration (a real graphics card with WebGL — software renderers do not count) or with less than 4 GB of memory, face recognition stays disabled and People says why. If the engine can only run on the processor, it stops and says the same.
- Taking a person off photos with *Labels…* counts as “not them” for their faces there; deleting a person makes their faces unknown again.
- Models: face-api (TensorFlow.js, MIT) with its SSD MobileNet, 68-landmark and face-recognition models, bundled (about 12 MB). Nothing is downloaded and nothing leaves the computer; only the LionPhotos catalog changes.
- `tools/test-faces.js`: who-is-who checked with synthetic faces (groups, naming, suggestions, “not them”, ignore, delete).
- **Personal or professional on every thumbnail** — a small *Personal* (house) or *Professional* (briefcase) tag beside the kind of file; nothing for a photo not categorized (only the icon on small tiles). The list has a **Category** column: Personal, Professional or Not categorized.

## [0.7.7] — 2026-11-11

### Changed
- **One photo selected: the same sections as for several.** Its info panel now shows **Category** (Personal · Professional · Not categorized), **Albums**, **People**, **Pets**, **Places** and **Clients and projects**, each with *Add…* and × to take one off — instead of a single list of labels.

## [0.7.6] — 2026-11-11

### Added
- **Category in the info panel, before Albums:** three buttons — **Personal**, **Professional**, **Not categorized** — for one photo or for the selection, with how many of the selected items are in each (dashed when only some are). A click sets the category of all of them; *Not categorized* takes off the files' own category, and the panel says how many still get one from their folder.

## [0.7.5] — 2026-11-11

### Added
- **Personal or professional.** Every photo can be personal or professional — a folder's choice covers everything inside it, a file's own wins (*Labels…* on a folder or on the selection, or the **Personal · Professional** buttons of the selection bar).
- **A picker next to the window buttons:** *All photos*, *Personal photos*, *Professional photos*, *Not categorized* — with how many of each. It sets what the **whole app** shows: the photos, the folder tree, the years, the Limbo, the Overview, the albums, people, pets, places, clients and projects (a label whose photos are all in the other category is left out of the lists), the counts. Privacy, and focus on the work at hand; *All photos* shows everything again. The choice is kept.
- **Several items selected: what they belong to.** The info panel now shows, besides count and size, the **period**, the **formats**, how many **folders**, the **marks**, **personal / professional**, and — with how many of the selected items have each one — their **albums**, **people**, **pets**, **places** and **clients and projects**. A click opens one; × takes it off the selected items (a folder's label stays with the folder); *Add…* puts all of them in an album or gives them a label.

## [0.7.4] — 2026-11-11

### Added
- **Raw files at full size in the viewer.** Every raw file carries a JPEG the camera made from it with its own settings — the picture Lightroom and the system viewers show before developing. LionPhotos now reads the **biggest** one: for Canon CR3 the full-size JPEG of its first track (not only the 1620 × 1080 PRVW box), CR2's IFD0, the NEF and DNG SubIFDs, RAF's embedded JPEG, and so on — turned upright as the camera recorded. A small note says what is shown (“RAW · Camera JPEG at full size · 6000 × 4000”). Zoom to actual size works, and the next and previous raw files are read ahead.

### Changed
- **The viewer opens below the title bar** instead of over it: the window buttons no longer cover its actions. Full screen (slideshow, `F`) still covers everything.

## [0.7.3] — 2026-11-11

### Fixed
- **No more freeze while a large collection opens** (“main process was blocked for 1323 ms” at start-up). The big reads of the catalog — every item of the collection, the thumbnails still to make, the list of collections — now run on a thread of their own with a read-only connection, so a slow or cold disk no longer holds the main process. The window receives the items as one compact JSON string instead of 15 000 objects.

### Changed
- The freeze warning in the log now says which request from the window ran last, and any request that keeps the main process busy for more than 250 ms leaves a line of its own (`slow request library:open: 412 ms`).

## [0.7.2] — 2026-11-11

### Changed
- **Blue theme: the open tab is unmistakable.** It takes the colour of the page under it, with bold dark text and a thick yellow bar on top; the other tabs are plain white text on the teal. The Limbo, while closed, shows its pink only as an underline and its count — the pink fill looked like a selected tab. Opened, the Limbo is like any open tab, with its name in pink.

## [0.7.1] — 2026-11-11

### Added
- **See all years.** With one year chosen (in the Dates panel, the Overview or the year filter), Photos shows a bar on top — “YEAR 2025 · 23 items” — with a big **See all years** button.
- **Start** (`Alt+Home`, or *Start* at the beginning of the path bar): back to the start page at once — the whole collection, every year, no label, no search, no mark filter.
- **“1 selected” leads to the item.** Clicking the selection in the status bar opens Photos (or the Limbo) scrolled to the selected item, which blinks; with several selected, each click goes to the next. Filters that hide it are cleared first.

### Fixed
- The Dates panel now follows the dates taken as they are read (it could list only the year of the file dates right after opening a collection).

## [0.7.0] — 2026-11-11

### Added
- **Photo albums.** A new **Albums** tab (`Ctrl+Shift+A`) with a card per album: a big **cover**, the name, how many items, the **period** (“Dec 2023 – Jul 2024”), a strip of three more photos, the description and its size. Create, rename, describe and delete albums there; deleting an album never touches the photos.
- **Add to album…** on every selection in Photos (and `A` in the viewer): pick an album by its cover or name a new one. Photos can come from any folder, and the same photo can be in several albums — only the catalog changes, nothing is copied.
- Inside an album (opened from its card or the side bar): **Remove from album** and **Use as cover** on the selection, and a **Slideshow** button next to *Back to Albums*. A folder can also be put in an album with *Labels…* — everything inside it follows.
- **Slideshow** in the viewer (`P`, or the *Slideshow* button): photos advance by themselves every 3, 5, 8 or 12 seconds, videos play to the end, it starts over after the last one; `Space` pauses, `F` fills the screen, the bar and arrows fade while the mouse rests.
- The album cover follows its file when the folder is renamed or the photo is moved by LionPhotos.

### Changed
- **The activity bar now chooses the side bar's panel** instead of repeating the tabs: **Folders** (the collection and its tree, as before), **Albums** (each with its cover, a click opens it, ▶ plays it), **Labels** (clients, projects, people, pets and places with their counts) and **Dates** (the years of the collection; a click shows that year in Photos). Clicking the panel already shown hides the side bar. The main views stay in the tabs, with their shortcuts.
- The count of repeated files is now on its tab (the Limbo's already was).

## [0.6.2] — 2026-11-11

### Added
- **A clear way back from a label's photos.** Opening the photos of a client, project, person, pet or place shows a bar on top: a big **“Back to People”** (or Projects, Pets…) button, what is shown (“PERSON · Daniel Michelon De Carli · 7 items”) and *Show all photos*. Back returns to the tab it came from, with the folder chosen before; `Alt+←` does the same.

## [0.6.1] — 2026-11-11

### Changed
- The mark “candidate to delete” is now **“Send to the Limbo”** everywhere (thumbnail, list, viewer, info panel, key `3`).
- Sending to the Limbo **asks first**: “Really send the file “IMG_1895.CR3” to the Limbo?” (or “Really send the 4 selected files to the Limbo?”). Bringing a photo back, and the other marks, still happen at once.

### Added
- **Send to the Limbo** in the selection bar, before *Move to Recycle Bin*: several selected photos at once. In the Limbo, the same place offers *Bring back to Photos*.

## [0.6.0] — 2026-11-11

### Added
- **Limbo**: a tab of its own (`Ctrl+L`) where the delete candidates wait, **out of Photos**. Marking a photo as a candidate takes it there at once; un-marking it brings it back. The Limbo shows what it is, **how much space its photos take** (in big type) and two ways out: **Delete N candidates** (to the Recycle Bin, with the confirmation code) and **Bring all back to Photos**. It respects the folder chosen in the tree and every filter.
- The Limbo stands out: in the **blue** theme its tab and button take the **pink of the status bar**; in the **light** theme a **pink** tab; in the **dark** theme the icon and text in the interface's **magenta**. Its count is on the tab and on the activity bar.

### Changed
- **The confirmation code has 3 characters** instead of 6 — still generated and checked by the main process, never pasteable, five attempts at most.
- The mark filter of Photos no longer lists “Delete candidate” (they are in the Limbo).

## [0.5.0] — 2026-11-11

### Changed
- **The blue theme is the default.** A new installation (or one where no theme was ever chosen) opens in blue; a theme chosen before is kept. The window also remembers the last theme, so it opens with the right colours from the first frame.
- **The space at stake, in big type**, in the confirmation of the Recycle Bin (“43,4 MB taken up by these 12 files — freed on the disk when the Recycle Bin is emptied”) and of backup copies (“to copy in N files”).

## [0.4.3] — 2026-11-11

### Changed
- The pink of delete-candidate rows in the list is 30% stronger (light content `#fce9ef`, dark theme `#412631`).

## [0.4.2] — 2026-11-11

### Fixed
- **In the list, a marked item jumped to the top** and left an empty gap where it was (star, OK or delete candidate alike). A row updated in place lost its position; it now keeps it. The same happened when a thumbnail arrived for a row on screen. The end-to-end test checks it.

## [0.4.1] — 2026-11-11

### Changed
- **Delete candidates in the list** get a tinted row: a very light pink on light content (light and blue themes); on the dark theme a grey 30% lighter than the table with 10% of pink in it.

### Fixed
- **A short freeze at the end of every refresh** (“main process was blocked for 1146 ms” in the log, with 15 000 items): the main process rebuilt and sent the whole item list to the window after each scan. Now it sends only what changed — nothing at all after a refresh without changes, so the window does not redraw either — and the whole list only when more than 4 000 items changed. Items moved or renamed by the app go with the next scan.

## [0.4.0] — 2026-11-11

### Added
- **Rename a folder from the tree**: the pencil beside each folder (or `F2` on the folder chosen in the tree). The new name is checked (no `\ / : * ? " < > |`, no trailing dot or space, no name already there; a change of letter case only works too), confirmed with the typed code, and **can be undone**. Every item inside keeps its thumbnail, preview, marks, hash and labels — nothing is made again — and the grid stays on the same folder under its new name.
- **The kind of file on every photo tile**: a small badge with the extension (`JPG`, `HEIC`, `PNG`…) and `RAW · CR3` for raw files, with the colour of its kind (original, edited, raw), as in the list.

### Changed
- **Delete candidates are quieter**: no diagonal stripes any more. On the grid, a dashed red-orange frame, a faded picture and the orange bin; in the list, a thin red-orange bar on the left, the faded thumbnail and the name struck through in grey.

### Fixed
- **People, Pets, Places, Clients and Projects**: a portrait cover photo spilled over the card and the name was written on top of it. The photos stay in their strip now; the name and counts sit on the card.

## [0.3.2] — 2026-11-11

### Fixed
- **10-bit HEIF (Canon and Sony HIF) without thumbnails.** A check added in 0.3.0 took a very dark photo for a failed HDR decode and refused it. Tested with a bright 10-bit 4:2:2 PQ file built like Canon's: the decoder reads these files correctly, so the check is gone — dark photos get their thumbnail and convert normally.

### Changed
- **HEIC/HIF thumbnails 20 to 100 times faster.** Almost every HEIF carries a small thumbnail picture (about 320 × 240); it is now taken out of the file and decoded alone (5–30 ms) instead of decoding the whole photo (0.5–5 s for 12 to 45 megapixels). Padded camera thumbnails are cropped back to their real size, rotation is kept, and files without one still decode the whole photo.

## [0.3.1] — 2026-11-11

### Fixed
- **Blue theme with Windows (or macOS) in dark mode**: the content took the dark background instead of the light one, because the system's dark-mode rule also applied to the blue theme. The blue theme now ignores the system setting, and is applied from the very first frame on startup.

## [0.3.0] — 2026-11-11

### Marks
- **Great (★), OK (✓) and candidate to delete** on every photo and video, set without opening it: buttons on the thumbnail, in the list, the viewer, the info panel and the selection bar, or the keys `1` `2` `3` (`0` clears; the same key again clears too).
- **Candidates to delete** get a dashed red-orange frame, a faded picture and an “Delete?” label; in the list the name is struck through.
- **Filter by mark** in the toolbar, with counts; with “Delete candidate” chosen, one button sends them all to the Recycle Bin (typed code).
- Marks change only LionPhotos’ catalog and stay with a file through scans, renames and moves.

### Backup by folders
- The disk-based backup plan becomes **folders**: choose a **master folder** and a **backup folder** on any disks, and compare them **by content**, subfolders included, whatever the names and places.
- Three lists, grouped by folder: **only in the master** (missing from the backup), **in both** (in the same place or elsewhere, with extra copies counted) and **only in the backup**.
- Quick by default (a file with the same subfolder, name, size and date on both sides is not read); **“Check the content of every file”** compares by SHA-256. Hashes already known from Repeated files are reused.
- **Copy what is missing** either way, into the same subfolders or into date folders (`YYYY/YYYY-MM`), in the background: typed code, free space checked first, written under a temporary name, **every copy checked against its original (SHA-256)**, never over an existing file, original dates kept. Lightroom/DxO sidecars (`.xmp`, `.dop`…) are included.
- `Ctrl+0` opens it.

### HEIC to JPG or PNG
- **Convert** selected HEIC/HEIF photos to **JPG** (quality 95%, the most compatible) or **PNG** (lossless), at **full resolution**, next to the originals (never replacing a file), in the background with the typed code.
- The **EXIF** (date taken, camera, lens, GPS…) goes along with the orientation reset (the pixels are already upright), and the **colour profile** (Display P3 on iPhones) is embedded, so colours stay the same. The new file keeps the photo's date.
- 10-bit HDR HEIF files that this decoder cannot read correctly (some Canon HIF) are refused instead of written dark, and get no thumbnail rather than a black one.

### Blue theme
- A fourth option next to Auto, Light and Dark: the **teal of the logo** on the title bar, activity bar, side bar and tabs, the content on white as in the light theme, and the **status bar in the pink** of the cover.

### Tests
- The end-to-end test also checks marks (kept by a scan, toggled) and backup (finds what is missing on each side, verified copy).

## [0.2.0] — 2026-11-11

### Thumbnails without the operating system
- **The window no longer freezes with large raw collections.** Thumbnails of HEIC, TIFF, PSD, camera raw and AVI files used to come from the operating system's thumbnailer, which on Windows runs on the same thread that draws the window: with thousands of CR3 files the interface stopped responding, with no error. That thumbnailer is gone. Every thumbnail is now made by LionPhotos' own decoders, in background workers, the same on Windows, macOS and Linux.
- **Camera raw** (CR3, CR2, NEF, NRW, ARW, SR2, ORF, RW2, RAF, SRW, PEF, DNG, 3FR, IIQ, ERF, RWL): the JPEG preview the camera stores inside the file is read (a few hundred KB, never the raw data) and turned upright with the camera's orientation. Raw files without one use the RGB copy many of them keep (DNG, NEF…).
- **CR3 metadata**: camera, date taken, exposure, aperture, ISO and orientation are now read (they were missing). Fujifilm RAF gets its EXIF from the embedded JPEG.
- **HEIC/HEIF** (iPhone): decoded with libheif in WebAssembly, in a worker of its own that is closed when idle, so its memory is given back.
- **TIFF**: strips and tiles; none, LZW, Deflate, PackBits and JPEG compression; 8 and 16 bits; RGB, gray, palette, CMYK and alpha. Only every n-th row is read and the reduced copy inside the file is used when there is one, so a 300 MB scan costs a few MB.
- **Photoshop PSD/PSB**: the flattened picture, reading only the rows needed; files saved without “Maximize compatibility” use the thumbnail Photoshop stores.
- **Camcorder MTS/M2TS** (AVCHD, H.264; HEVC where the machine decodes it) and **AVI** (Motion JPEG, H.264): a frame about one second in, skipping dark openings.
- Fewer decoding workers on small machines (1 up to 4 cores, 2 up to 8, 3 above), and big pictures are scaled down before anything else is done with them.
- A window that stops responding, or a main process blocked for more than a second, now leaves a line in the log with what the thumbnail engine was doing.

### Changed
- The video previews block has 50% more contrast than in 0.1.2.

## [0.1.3] — 2026-11-11

### Changed
- The video previews block has about 30% more contrast: a stronger yellow tint, border and edge, and darker text (measured against the page in the dark theme: 1.29 → 1.37).

## [0.1.2] — 2026-11-11

### Fixed
- **Closing the app while thumbnails were being made** printed “database is not open” and “statement has been finalized” errors: the thumbnail work now stops first (no new job, nothing more written) and only then the catalog is closed.
- **A thumbnail interrupted by a restart of the thumbnail page is never marked as failed** any more (before, it could stay without a thumbnail until the file changed); it is simply tried again. A file that brings the page down every time is given up on after three tries.
- **Formats** in the Overview: one name per format (JPG and JPEG, MP4 and MPEG-4 were listed apart while some files still had no metadata read).

### Changed
- The **video previews block** in the Overview keeps its highlight with a quieter look: a light yellow tint, a yellow edge and yellow details instead of a full yellow fill (the same in Repeated files).

## [0.1.1] — 2026-11-11

### Only the chosen folder
- LionPhotos reads **only the folder you open and its subfolders** — never the rest of the disk. Links, Windows junctions and folders whose real location is outside the chosen folder are skipped, and each folder is read once.
- **Refresh reads only the folder in focus** in the tree (and its subfolders); with the collection itself in focus, the whole collection. The rest stays listed as it was. `F5` does the same.
- Choosing a **whole disk** (`C:\`, `D:\`, `/Volumes/…`) or the **home folder** asks first, suggesting the folder where the photos are.
- The side bar says what is read: “Only “Fotos” and its subfolders are read — nothing else on the disk.”

## [0.1.0] — 2026-11-11

First version: browse, search and organize collections of photos and videos, in English and Português (Brasil).

### Browsing
- Virtualized **grid** (grouped by month, adjustable size) and **list** (folder, type, dimensions, size with bar, date, camera · author · codec), with *Show in folder* and *Move to Recycle Bin* on every item.
- **Viewer** with the thumbnail shown first, the original on top, next and previous loaded ahead, zoom to actual size and video playback.
- **Info panel** with the main metadata: format/container, dimensions, date taken, camera, lens, exposure, aperture, ISO, focal length, flash, GPS, author, copyright, title, software; for videos the video and audio codecs, resolution, frame rate, bit rate, duration and rotation.
- **Search** across name, folder and metadata; filters by type, year, kind (originals, edited, RAW, videos, other images) and label.
- **Collections**: folders opened before are listed on the welcome page and come back at once from the catalog.

### Thumbnails and previews
- 320 px WebP thumbnails in one SQLite cache, made once and remade only when a file's size or date changes; files moved or renamed outside the app keep theirs.
- What is on screen first, the rest in the background at a lower process priority, paused while scrolling.
- Optional **5-second video previews** for one video, a folder or every indexed video, made in the background (about 1.5 s each) and played on hover.

### Organizing
- **Move to folder** with `RAW / JPG / Edited / Videos` subfolders, taking the files of the same shot along (raw, Lightroom `.xmp`, edited and original JPEGs).
- **Organize by date** (`2024/2024-07`, `2024-07` or `2024`), **undo**, **Recycle Bin** — all with the typed confirmation code.
- **Repeated files** by content (SHA-256), with thumbnails side by side.
- **Labels**: clients, projects, people, pets and places on folders (inherited by everything inside) or single files, each with its own tab.

### Measured (20 000 photos, 2-core machine without GPU)
- Opening and scanning the folder: about 1 s; refreshing without changes: about 1 s; search: under 60 ms.
- Scrolling the list while thumbnails are being made: 17 ms per frame (median).
