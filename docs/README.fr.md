<div align="center">

<img src="../src/workbench/browser/media/logo.svg" width="96" height="96" alt="Logo de LionPhotos">

# LionPhotos

### Toutes les photos que vous avez prises, retrouvées en quelques secondes.

LionPhotos ouvre les dossiers où se trouvent déjà vos photos et vidéos (votre disque, un disque externe, un dossier dans le cloud) et vous permet de les retrouver, de les trier, de les décrire et de les livrer. Rien n’est importé, rien ne quitte votre ordinateur, et c’est gratuit.

<sub>par la <b>LionPhotos Team</b> · créé et conçu par <b>Daniel Michelon De Carli</b> · un frère de <a href="https://github.com/danielcarli/lionorganizer">LionOrganizer</a></sub>

[English](../README.md) · [Português (Brasil)](README.pt-BR.md) · [Português (Portugal)](README.pt-PT.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [Italiano](README.it.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

<p>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe"><img src="https://img.shields.io/badge/Windows-T%C3%A9l%C3%A9charger%20.exe-0194b2?style=for-the-badge&labelColor=161214" alt="Windows .exe"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg"><img src="https://img.shields.io/badge/macOS-T%C3%A9l%C3%A9charger%20.dmg-0194b2?style=for-the-badge&labelColor=161214" alt="macOS .dmg"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb"><img src="https://img.shields.io/badge/Linux-T%C3%A9l%C3%A9charger%20.deb-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .deb"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm"><img src="https://img.shields.io/badge/Linux-T%C3%A9l%C3%A9charger%20.rpm-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .rpm"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage"><img src="https://img.shields.io/badge/Linux-T%C3%A9l%C3%A9charger%20AppImage-0194b2?style=for-the-badge&labelColor=161214" alt="Linux AppImage"></a>
</p>

<a href="https://github.com/danielcarli/lionphotos/releases/latest"><img src="https://img.shields.io/github/v/release/danielcarli/lionphotos?label=derni%C3%A8re%20version&color=e5307a&labelColor=161214" alt="dernière version"></a>

<sub><a href="https://github.com/danielcarli/lionphotos/releases">Toutes les versions</a> · <a href="#télécharger">Comment installer</a></sub>

<img src="screenshots/photos-grid.webp" alt="LionPhotos : la grille de photos avec l'arborescence des dossiers et le panneau d'informations" width="900">

**Aucune importation** · **Rien ne quitte votre ordinateur** · **100 000 photos défilent comme 100** · **Gratuit et open source**

![Version 2.3.1](https://img.shields.io/badge/version-2.3.1-161214)
![Statut : version bêta](https://img.shields.io/badge/status-beta%20test-e5307a)
![Licence : MIT](https://img.shields.io/badge/license-MIT-0194b2)
![Plateformes : Windows, macOS, Linux](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-161214)
![Electron](https://img.shields.io/badge/Electron-45-eecd25)
![Langues : 10](https://img.shields.io/badge/UI%20languages-10-e5307a)

</div>

> **Version bêta.** LionPhotos est déjà utilisable au quotidien et testé sur une vraie collection d’environ 15 000 photos et vidéos, mais il est encore en bêta : il reste des aspérités, et mieux vaut garder une sauvegarde de la collection avant de la réorganiser pour la première fois. [Ce que bêta veut dire ici](#version-bêta).

## LionPhotos en une minute

**Un organiseur et un catalogue pour ceux qui photographient beaucoup.** Il réunit l’essentiel d’une photothèque (marques, albums, descriptions IPTC, RAW + JPEG, réglages qui ne touchent jamais au fichier) et ce qu’on attend d’une galerie moderne (personnes, animaux, lieux, recherche par ce que montre la photo, piles de photos similaires).

**Né de l’usage réel.** Ses fonctions viennent de vrais problèmes : un dossier cloud lent, des paires RAW + JPEG, la même photo à trois endroits, comparer deux prises avant d’en écarter une.

**Testé sur une grande collection.** Plus de 70 000 photos sur un disque dur externe USB 3.1 restent fluides à parcourir ; seules les premières vignettes de toute la collection prennent du temps.

## Ce que vous en faites

Les collections grandissent plus vite qu’on ne peut les trier. Voici les tâches pour lesquelles LionPhotos est fait.

### Ouvrir vos dossiers tels qu’ils sont

Sans importation et sans copie : LionPhotos lit les dossiers tels qu’ils sont, crée chaque vignette une fois et ne la refait que si le fichier change. 100 000 éléments défilent comme 100. Ce que vous faites des photos (albums, personnes, marques, descriptions, réglages, recadrages) est aussi conservé dans un dossier caché à l’intérieur de la collection : le même disque externe s’ouvre avec tout sur un autre ordinateur. Chaque dossier peut recevoir un surnom (*Donner un surnom…*, dans son menu en haut de la barre latérale), affiché partout à la place de la fin de son chemin — pratique quand plusieurs disques ont un dossier nommé *Photos*. Toute l’arborescence du dossier est lue ; *Arrêter* (`Échap`) garde ce qui a été lu, et *Reprendre* continue par les dossiers restants — même après avoir fermé l’application.

<p align="center"><img src="screenshots/photos-timeline.webp" alt="Photos" width="860"><br><sub><b>Photos</b> : une grille par mois, les années à portée de main sur le côté</sub></p>

<p align="center"><img src="screenshots/photos-list.webp" alt="Liste" width="49%"> <img src="screenshots/photos-menu.webp" alt="Le menu Plus" width="49%"><br><sub><b>Liste</b> : dossier, type, taille, date · <b>Plus</b> : un seul menu, le même que le clic droit</sub></p>

### Retrouver n’importe quelle photo

Cherchez par nom, dossier, appareil, auteur, description, album, étiquette, projet, personne, animal ou lieu, ou par ce que montre la photo : tapez *plage*, *chien* ou *anniversaire*. Les visages, les animaux et les scènes sont reconnus sur votre ordinateur.

<p align="center"><img src="screenshots/search.webp" alt="Recherche" width="860"><br><sub><b>Recherche</b> : dans la barre de titre, dans toute la collection</sub></p>

### Trier une séance en quelques minutes

Marquez en parcourant : `1` excellente, `2` OK, `3` vers les Limbes. *Empiler les photos* (dans la barre du haut, à côté du menu des catégories, avec *Photos semblables*) réunit les prises qui sont en pratique la même image et montre la meilleure de chaque pile ; *Comparer* en met deux ou plus côte à côte. Ce que vous écartez attend dans les Limbes, et seules les Limbes envoient des fichiers à la Corbeille. Le **Tri** (`T`, ou le bouton au-dessus des photos) montre la sélection, ou les photos affichées, une à une et en grand : une marque mène à la suivante, `Espace` passe, celles déjà marquées sont sautées, et à la fin on voit ce qui est allé où. Les marques sont ce que lit Lightroom : excellente = ★★★★★, OK = ★★★, Limbes = rejetée, comme le disent les boutons de marque ; les étoiles données dans Lightroom qui veulent déjà dire la même marque restent telles quelles.

<p align="center"><img src="screenshots/highlights.webp" alt="Sélection" width="860"><br><sub><b>Sélection</b> : seulement les photos marquées excellentes ou OK, comme un portfolio</sub></p>

### Organiser sans déplacer un fichier

Les albums, vos propres étiquettes, les personnes, les animaux, les lieux et les projets vivent dans le catalogue : une photo peut se trouver dans plusieurs, et les fichiers restent où ils sont. *Suggérer des albums* regroupe les photos telles qu’elles ont été prises et les nomme d’après ce qu’elles montrent ; les lieux se remplissent à partir du GPS et s’affichent sur une carte du monde dessinée sur votre ordinateur.

*Photos* contient aussi les collections : les boutons en haut mènent à *Toutes les photos* · *Collections* · *Albums* · *Personnes et animaux* · *Étiquettes* · *Lieux* et la barre latérale montre les dossiers puis les collections dans un seul arbre. *Collections* réunit albums, personnes et animaux, étiquettes et lieux : *Tout* montre une rangée de chacun, avec une recherche pour les trois et *Nouvelle collection* pour en créer un ; les boutons en haut mènent à un seul type, et la barre latérale les liste tous dans un arbre. *Outils* est une seule icône : Vue d’ensemble, Fichiers en double, Ranger, Historique de la Corbeille et Paramètres sont des onglets en haut. *Ranger les étiquettes* trouve les étiquettes qui sont le même mot deux fois, l’une dans l’autre ou sur exactement les mêmes photos, et les fusionne ; une étiquette sur une ou deux photos peut être fusionnée avec une autre, devenir un album ou être retirée. *Vérifier par lots*, dans Personnes, passe les visages suggérés une personne à la fois, en commençant par celles qui ont le plus de photos : `Entrée` les confirme tous et passe à la suivante.

<p align="center"><img src="screenshots/collections.webp" alt="Collections" width="860"><br><sub><b>Collections</b>: albums, personnes et animaux, étiquettes et lieux dans un onglet</sub></p>

<p align="center"><img src="screenshots/albums.webp" alt="Albums" width="49%"> <img src="screenshots/album.webp" alt="Dans un album" width="49%"><br><sub><b>Albums</b> : une mosaïque par année · <b>Dans un album</b> : mosaïque, grille régulière, liste ou sélection</sub></p>

<p align="center"><img src="screenshots/places-map.webp" alt="Lieux" width="860"><br><sub><b>Lieux</b> : sur une carte du monde dessinée sur cet ordinateur</sub></p>

### Un panneau, quatre tâches

À côté des photos, un panneau avec quatre onglets sur une réglette étroite : **Organisation** (marque, catégorie, étiquettes, albums, personnes, lieux), **Ajuster**, **Décrire** et **Infos** (le fichier et l’appareil). Les touches `O`, `E`, `D` et `I` ouvrent chacun, et `H` replie le panneau.

### Retoucher vite, sans toucher à l’original

Exposition, couleur, noir et blanc, recadrage, redressement, corrections d’objectif et de perspective et développement RAW, en direct, sur la carte graphique. Tout reste dans le catalogue : le fichier ne change jamais, et `\` montre l’original à tout moment. Pour un fichier RAW, l’interrupteur **Développer le RAW (16 bits)** fait passer les réglages du JPG 8 bits de l’appareil aux données du capteur.

<p align="center"><img src="screenshots/viewer.webp" alt="Visionneuse" width="49%"> <img src="screenshots/lens.webp" alt="Correction d’objectif" width="49%"><br><sub><b>Visionneuse</b> : avec le panneau de retouche · <b>Correction d’objectif</b> : perspective redressée à la main</sub></p>

### Décrire et livrer

Titre, description, audiodescription, auteur, lieu et mots-clés pour une photo ou pour cent, enregistrés pendant la saisie et lisibles par d’autres programmes (IPTC et XMP). Ils ne sont écrits dans les fichiers que si vous le demandez, après avoir vu ce qui sera écrit. Les recadrages existent aux formats de chaque réseau social, et les exports ont des noms cohérents, des tailles et les métadonnées que vous choisissez.

<p align="center"><img src="screenshots/metadata.webp" alt="Description" width="860"><br><sub><b>Description</b> : métadonnées IPTC, enregistrées pendant la saisie</sub></p>

<p align="center"><img src="screenshots/crop.webp" alt="Recadrage" width="49%"> <img src="screenshots/export.webp" alt="Exporter des photos" width="49%"><br><sub><b>Recadrage</b> : pour Instagram, Stories, YouTube… · <b>Exporter des photos</b> : noms cohérents, tailles pour chaque réseau</sub></p>

### Libérer de l’espace et ranger le disque, avec annulation

Les fichiers en double sont trouvés par leur contenu, et leurs copies en trop vont dans les Limbes. *Réorganiser la collection* propose une structure de dossiers claire (`2025/2025-12-24-Noël`) à relire avant que rien ne bouge. Chaque modification de fichiers montre son plan, demande un code de 3 caractères à saisir et peut être annulée.

<p align="center"><img src="screenshots/duplicates.webp" alt="Fichiers en double" width="860"><br><sub><b>Fichiers en double</b> : trouvés par leur contenu</sub></p>

<p align="center"><img src="screenshots/reorganize.webp" alt="Réorganiser la collection : la proposition, dossier par dossier, avant que rien ne bouge" width="860"></p>

### Gardez une copie à jour, sur un autre disque

*Sync. et sauvegarde*, onglet à part juste après les Limbes, compare deux dossiers par leur contenu : les photos qui manquent à la destination sont copiées dans les mêmes sous-dossiers, chaque copie vérifiée, rien remplacé ni supprimé. Albums, personnes, marques et descriptions suivent, une simulation montre tout d’abord, et un rapport garde ce que chaque synchronisation a fait. Les fichiers que LionPhotos a supprimés à la source et que la destination a encore sont retrouvés par leur contenu, et à la fin on vous demande s’il faut les envoyer aussi dans les Limbes de la destination. Chaque paire de dossiers synchronisée reste en haut de la page avec son état la dernière fois — à jour, ou tant de photos à copier — et *Vérifier à nouveau* refait l’analyse en un clic ; l’onglet indique combien de copies sont en retard.

<p align="center"><img src="screenshots/sync.webp" alt="Synchronisation et sauvegarde" width="49%"> <img src="screenshots/sync-report.webp" alt="Rapport de synchronisation" width="49%"><br><sub><b>Synchronisation et sauvegarde</b>: l’analyse, d’une carte SD vers la collection · <b>Rapport de synchronisation</b>: ce qui est arrivé, en cercles, mois et années</sub></p>

**Prêt à retrouver vos photos ?** [Téléchargez LionPhotos](#télécharger) pour Windows, macOS ou Linux : gratuit, sans compte, en 10 langues.

## Pourquoi LionPhotos

- **Vos dossiers, tels qu’ils sont.** Sans importation ni bibliothèque fermée : les photos restent où vous les avez mises, et vos autres programmes continuent de fonctionner avec elles.
- **Local et privé.** Sans compte et sans télémétrie ; il ne va sur internet que si vous lui demandez de chercher une nouvelle version. Les visages, les animaux et les scènes sont reconnus sur votre ordinateur. L’extension Claude est le seul chemin par lequel des photos sortent : seulement après avoir activé son intégration locale, et seulement quand vous le demandez à Claude — l’application Claude reçoit des copies réduites de LionPhotos et les envoie à Anthropic avec votre compte ; LionPhotos lui-même ne va toujours nulle part.
- **Rapide à toute taille.** La grille ne dessine que ce qui est à l’écran, et chaque vignette est créée une fois. Les grandes collections sur disques externes restent fluides.
- **Tous les formats.** JPEG, HEIC/HEIF, TIFF, PSD/PSB, RAW des grandes marques (CR3, CR2, NEF, ARW, RAF, DNG…) et vidéos (MP4, MOV, MTS, AVI…).
- **Sûr par conception.** Chaque modification de fichiers montre d’abord son plan, demande un code de 3 caractères à saisir et peut être annulée. Supprimer passe par les Limbes puis par la Corbeille, jamais définitivement.
- **Le catalogue voyage avec les photos,** dans un format JSON ouvert et documenté que d’autres programmes peuvent lire.
- **Organise pour de bon.** Albums, étiquettes, projets, personnes, animaux et lieux dans le catalogue et, quand vous le voulez, dossiers et noms de fichiers sur le disque, le RAW, le JPEG et les fichiers annexes d’une prise restant ensemble.
- **Gratuit et open source** (MIT), pour Windows, macOS et Linux, en 10 langues.

## Pour qui

- **Les photographes, professionnels et passionnés,** qui gardent leur travail dans des dossiers et sur des disques externes, photographient en RAW + JPEG et veulent trier, retrouver et livrer sans tout importer dans un catalogue.
- **Les équipes de communication et les studios** qui partagent une collection entre ordinateurs et personnes, ont besoin de noms cohérents, de crédits et de descriptions accessibles, et organisent le travail par projet et par client.
- **Les familles et tous ceux qui ont des années de photos de téléphone** éparpillées dans des dossiers, et veulent retrouver des personnes, des lieux et des moments et libérer de l’espace en sécurité.
- **Ceux qui tiennent à leur vie privée :** rien n’est envoyé, il n’y a pas de compte et rien ne passe par le réseau.

## Ce que c’est, et ce que ce n’est pas

LionPhotos est un **organiseur et un catalogue**. Son travail principal est de mettre de l’ordre : retrouver une photo, trier une séance, monter des albums et des projets et livrer le résultat.

Il **retouche et corrige** aussi, pour le travail rapide et léger dont la plupart des photos ont besoin : exposition, couleur, noir et blanc, recadrage et redressement, corrections d’objectif, développement RAW.

**Il n’a pas vocation à remplacer Lightroom, Photoshop ou d’autres éditeurs dédiés au développement des photos.** Les calques, la retouche locale et le montage restent à ces logiciels ; LionPhotos y ouvre la photo (*Ouvrir avec*) et reprend le résultat dans le catalogue.

## Télécharger

Téléchargez l'installateur de votre système. Les liens pointent toujours vers la **dernière version**, et chaque fichier est vérifié (SHA-256 et provenance de compilation signée).

- **Windows 10/11** (x64, ARM) : un installateur qui contient toute l'application (environ 150 Mo) : rien n'est téléchargé pendant l'installation, qui prend quelques secondes. → [`LionPhotos-Setup.exe`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe) · [ARM](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup-arm64.exe) · [`.zip` portable, sans installation](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-win-x64.zip)
- **macOS 11+** (Apple Silicon, Intel) : ouvrez le `.dmg` et faites glisser LionPhotos dans Applications. → [`LionPhotos-mac-universal.dmg`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg)
- **Linux** (x64) : `.deb` pour Ubuntu, Debian, Mint…, `.rpm` pour Fedora, RHEL, openSUSE…, ou l'AppImage pour toute distribution, sans installation. → [`.deb`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb) · [`.rpm`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm) · [AppImage](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage)

> Les installateurs ne sont pas encore signés avec un certificat payant. Au premier lancement, Windows peut afficher « Windows a protégé votre ordinateur » (**Informations complémentaires › Exécuter quand même**) et macOS demande d'autoriser l'application dans **Réglages Système › Confidentialité et sécurité › Ouvrir quand même**.

**Vous préférez le terminal ?** macOS et Linux :

```bash
curl -fsSL https://github.com/danielcarli/lionphotos/releases/latest/download/install.sh | bash
```

[Toutes les versions](https://github.com/danielcarli/lionphotos/releases) · [Guide d'installation](INSTALL.md) (en anglais) : détails, sécurité, mise à jour et désinstallation.

## Version bêta

LionPhotos est en **bêta**. Cela signifie :

- Il est utilisé tous les jours sur une vraie collection, et chaque version passe plus de 100 vérifications automatiques de bout en bout, mais il n’a pas encore servi sur beaucoup d’ordinateurs et de collections différents.
- **Testé sur une grande collection, sur un disque ordinaire :** plus de 70 000 fichiers sur un disque dur externe USB 3.1 — un disque dur classique, pas un SSD. Dans ce test, les performances se sont montrées satisfaisantes.
- Avant d’organiser, de renommer ou de réorganiser une collection pour la première fois, **gardez-en une sauvegarde** (« Sync. et sauvegarde », l’onglet juste après les Limbes, peut la copier sur un autre disque). Toute opération peut être annulée et rien n’est supprimé définitivement, mais une sauvegarde reste le filet le plus sûr.
- Les installateurs ne sont pas encore signés avec un certificat payant (voir [Télécharger](#télécharger)).
- Un fichier RAW est retouché, par défaut, sur le JPG que l’appareil a enregistré dedans (8 bits), qui s’ouvre aussitôt. L’interrupteur **Développer le RAW (16 bits)**, dans Réglages, retouche les données du capteur, développées sur cet ordinateur avec LibRaw, avec plus de marge dans les hautes lumières et les ombres. Il est nouveau et encore en réglage (ses couleurs ne sont ni celles de l’appareil ni celles de Lightroom) et demande une carte graphique avec WebGL 2. Le **?** à côté de l’interrupteur explique les deux sur place.
- Un problème ou une suggestion ? Ouvrez une [issue](https://github.com/danielcarli/lionphotos/issues) avec la version (dans la barre d’état) et ce que vous avez fait. LionPhotos n’envoie jamais rien de lui-même.

## Fonctionnalités

| | |
|---|---|
| **Photos** | Grille par mois ou liste avec dossier, type, dimensions, taille, date et détails ; sélection au clic, avec Ctrl et Maj ; zoom ; filtres par type, année, marque, catégorie et sous-dossiers, affichés en étiquettes qui se retirent d’un clic. L’arborescence des dossiers (ou les années) à gauche, le panneau d’informations à droite — les deux peuvent être masqués, ou tout avec le mode concentration (`\`). **La recherche dans la barre de titre** (Ctrl+K ou Ctrl+F) parcourt toute la collection pendant la saisie — photos, albums, projets, personnes, lieux, photographes, appareils, mots-clés, dossiers — et, quand les filtres masquent tout, la page dit lesquels, avec un bouton pour retirer chacun. Dans un album, une personne, un animal, un lieu ou un projet : mosaïque, grille uniforme, liste ou sélection. Grille ou liste, taille et ordre sont sous **Affichage** ; avec des photos sélectionnées, un bandeau propose Marquer, Album, Comparer, Exporter, **Plus** (le même menu que le clic droit, avec *Fichier* ▸ pour ce qui modifie le disque) et les Limbes en dernier. |
| **Visionneuse** | Taille réelle immédiatement (la miniature d'abord), fichiers RAW en taille réelle grâce au JPEG enregistré par l'appareil, ← → pour naviguer, `I` pour les informations, zoom à la taille réelle ; les vidéos se lisent avec des commandes. Le curseur de zoom va de la taille de l’écran à 400 % ; la molette zoome là où est le pointeur, glisser déplace la photo, `Z` alterne ajusté ↔ taille réelle. *Modifier* (ou `H`) affiche ou replie le même panneau que le panneau d’informations — catégorie, albums, réglages, description, auteur et lieu ; une photo déplacée vers une catégorie hors du filtre reste visible, grisée, avec une note indiquant où elle se trouve. Les HEIC, HEIF et HIF s’ouvrent aussi en taille réelle ; les photos HDR (PQ, HLG) sont converties pour un écran ordinaire, dans la visionneuse et les miniatures. Un double-clic zoome à 100 % au point cliqué, et revient. Suppr envoie la photo aux Limbes avec une simple confirmation. Le panneau montre une tâche à la fois — Ajuster, Décrire, Infos — et, dans une fenêtre de 1680 px ou plus, Décrire et Infos à gauche et Ajuster à droite ; faites glisser le bord d'un panneau pour l'élargir. |
| **Réglages** | Exposition, contraste, ombres et saturation dans le panneau d'informations, pour une photo ou plusieurs, avec histogramme et aperçu immédiat (sur la carte graphique, ou le processeur à défaut) ; copiez-les et collez-les sur d'autres photos. Le fichier ne change jamais : les réglages sont dans le catalogue (annulés avec Ctrl+Z), les miniatures et la visionneuse les montrent (maintenez `\` pour l'original) et *Enregistrer une copie retouchée* écrit un nouveau JPEG à côté de l'original, avec ses métadonnées. *Exporter les photos* (Ctrl+E) crée de nouveaux fichiers des photos retouchées dans n'importe quel dossier — JPEG, PNG ou TIFF, à la taille d'un réseau social ou d'un tirage, netteté de sortie, noms comme `2026-07-24-Remise-Ana-Souza-001.jpg`, toutes les métadonnées ou sans le lieu, une signature facultative — avec le profil sRGB ; les originaux ne changent jamais. |
| **Retouche** | Hautes lumières, blancs, noirs, balance des blancs (température, teinte et pipette), vibrance, noir et blanc avec mélange par couleur, vignetage et — sur la carte graphique — netteté, texture et clarté ; *Auto*, préréglages et avant/après dans la visionneuse (`Y`). **Recadrer et redresser** (`C`) : libre ou selon un format — les courants et ceux des réseaux sociaux (Instagram 4:5 et 3:4, Stories/Reels/TikTok 9:16, YouTube 16:9, lien 1,91:1, Pinterest, bannières X et LinkedIn) —, rotations de 90° et redressement en traçant une ligne sur l’horizon. Tout reste dans le catalogue ; le fichier ne change jamais. |
| **Correction d’objectif** | Distorsion, coins sombres et franges colorées de l’objectif annulés d’après son profil — toute la base [Lensfun](https://lensfun.github.io), environ 1 600 objectifs, trouvée par le nom écrit par l’appareil ou choisie dans une liste avec recherche — et à la main : distorsion, perspective verticale et horizontale (bâtiments qui basculent), échelle, coins et franges. Sur la carte graphique ; le fichier ne change jamais. |
| **Historique de la Corbeille** | Outils › *Historique de la corbeille* (`Ctrl+5`) liste chaque fichier que LionPhotos a envoyé à la Corbeille — quand, lequel, sa taille et d’où il venait (Limbo, Fichiers en double, sélection) — et indique l’espace libéré par le Limbo : au total, ce mois-ci et mois par mois. |
| **Panneau d'informations** | Toutes les métadonnées de la sélection, la catégorie, les albums, personnes, animaux, lieux et projets auxquels elle appartient — ajoutés ou retirés sur place. |
| **Description et métadonnées** | Titre, légende, audiodescription, auteur et fonction, lieu (sous-lieu, ville, région, pays), mots-clés et instructions, pour une photo ou plusieurs à la fois — seul le catalogue change. Ce que dit déjà le fichier (EXIF, IPTC, XMP, le `.xmp` d'un RAW) apparaît en indication et sert aux exports. *Écrire dans les fichiers* (avec le code saisi) l'inscrit dans le JPEG lui-même, l'ancienne version allant à la Corbeille, ou dans un `.xmp` à côté de tout autre fichier. Le JPEG reçoit aussi le même `.xmp` à côté : les données voyagent avec la photo envoyée et restent lisibles à côté. Toute modification peut être annulée (Ctrl+Z) et rétablie (Ctrl+Maj+Z) ; l’écriture dans les fichiers s’annule depuis la notification ou les opérations récentes, et les fichiers reviennent octet par octet. **Synchronisé avec les fichiers `.xmp`** (page Sauvegarde, activé avec le code saisi) : ce qui est écrit dans LionPhotos — description, lieu, mots-clés, la marque en étoiles — va tout seul dans le `.xmp` à côté de chaque photo, et ce que Lightroom, digiKam ou darktable y écrivent revient ; un champ modifié des deux côtés attend votre choix. Seuls les champs que LionPhotos connaît sont modifiés dans un sidecar, et les photos elles-mêmes ne sont jamais touchées. |
| **Albums** | Couverture, description et période ; *Ajouter à un album…* sur toute sélection, *Retirer de l'album*, *Utiliser comme couverture* ; **albums à partir des dossiers** (le premier niveau, les dossiers contenant des photos ou ceux que vous choisissez), liés au dossier entier ; diaporama plein écran. **Suggérer des albums** : les photos regroupées comme elles ont été prises et nommées d'après leur sujet — le dossier, ce que montrent les photos (lu sur cet ordinateur à partir des vignettes : plage, montagne, gâteau, robe de mariée, cuisine…), les fêtes d'après leur date, le lieu, la personne — et des albums d'un sujet au fil des années, à revoir avant de les créer. **Fusionner deux albums** en un seul (les photos des deux, sous le nom choisi ; seul le catalogue change, avec annulation). Affichés en mosaïque, grille régulière (toutes les couvertures de même taille), liste ou sélection. |
| **Projets, personnes, animaux, lieux** | Chacun dans son onglet, en grille ou en liste groupée par année. En ouvrir un affiche ses photos, sous son onglet ; une photo peut en être retirée d'un clic. L'étiquette d'un dossier vaut pour tout son contenu. Un projet regroupe des albums et a une fiche (état, pour qui, lieu, équipe, échéance) et un panneau d'avancement : triées, retouchées, choisies dans les albums, audiodescriptions. Les lieux se remplissent tout seuls à partir des photos (la position GPS ou le lieu inscrit) et s’affichent sur une **carte du monde** dessinée sur l’ordinateur. |
| **À traiter** | Le crayon sur la couverture d’un album ou d’un projet le place dans l’onglet **À traiter** (Ctrl+Shift+E), une liste dans l’ordre où les choses doivent être faites : faites glisser les lignes, ou utilisez les flèches ou Alt+↑ ↓, pour mettre en premier ce qui vient en premier. Sa place dans la liste s’affiche sur la couverture, un projet montre son échéance (en rouge en cas de retard) et *Terminé* retire le crayon. Seul le catalogue change, et la liste suit la collection. |
| **Nom et logo** | *Paramètres › Nom et logo* met votre propre nom et logo (d’une agence, d’un studio, d’un cours) dans la barre de titre, sur la page d’accueil et dans le titre de la fenêtre, avec un aperçu. Un nom à vous affiche toujours **Powered by LionPhotos** à côté ; À propos garde les crédits. Le logo (PNG, JPG, WebP, SVG) est placé entier dans un carré ; *Revenir à LionPhotos* annule. Conservé sur cet ordinateur. Un plugin peut aussi les définir tant qu’il est activé (`brand` dans son `plugin.json`) ; les vôtres passent avant. |
| **Visages et animaux** | face-api (TensorFlow.js) pour les visages, COCO-SSD et MobileNet pour les animaux, sur la carte graphique (WebGL). Groupes de visages semblables, suggestions que vous confirmez ou refusez, « ce n'est pas lui » mémorisé. Désactivé par défaut ; *Indexer maintenant* ou après chaque analyse. Personnes et animaux partagent un onglet (avec un sélecteur entre les deux) et une seule reconnaissance : chaque photo est décodée une fois, et ses visages et animaux sont trouvés dans le même passage. Chaque personne et chaque animal s’affiche comme un album, avec la reconnaissance dans le coin (ce qui reste à analyser ou vérifier, et *Analyser à nouveau* pour comparer encore les visages non confirmés). La barre latérale liste les personnes et les animaux, avec un champ de recherche. |
| **Marques et Limbes** | Excellente, correcte, à supprimer — sur la miniature, dans la liste, la visionneuse et le panneau d'informations ; touches `1` `2` `3` `0`. Les Limbes montrent toutes les candidates et l'espace qu'elles occupent, et les envoient à la Corbeille en une fois. **Sélection** : albums, personnes, animaux et projets avec seulement leurs photos marquées d’une étoile ou OK, un par ligne — le nom en grand, une photo choisie en grand — comme une page de portfolio. Les lieux aussi ; et dans chacun, ses photos choisies en grand, une par ligne. |
| **Ouvrir avec** | Les logiciels photo et vidéo de l'ordinateur pour les fichiers sélectionnés (Photoshop, Lightroom Classic, Bridge, Premiere Pro, Capture One, DxO PhotoLab, Affinity, darktable, GIMP, VLC…), les derniers utilisés en premier ; sous Windows, aussi tous les programmes enregistrés pour le type de fichier. |
| **Extensions** | Installez des paquets `.lionplugin` qui exportent albums et projets sous forme de page (HTML, CSS et JavaScript), avec les noms de fichiers, les descriptions et les audiodescriptions ; rien ne s’y exécute dans LionPhotos. Voir [PLUGINS.md](PLUGINS.md) (en anglais). Chaque extension activée a son onglet après À traiter, avec sa page : choisissez les albums et projets et exportez. LionPhotos est aussi fourni avec l’extension **Claude** (son onglet vient après À traiter) pour organiser les grandes collections avec Claude : activez l’*intégration locale avec le client Claude*, ajoutez LionPhotos à l’application Claude une fois et demandez-lui là. Claude regarde les photos séance par séance (copies réduites et planches contact) et propose titres, descriptions avec audiodescription, mots-clés, albums, lieux, étiquettes et les meilleures photos ; tout attend dans l’onglet Claude, et rien n’est écrit avant votre confirmation. Chaque photo analysée par Claude reçoit dans ses métadonnées qu’elle l’a été avec Claude, quand et avec quelle version de LionPhotos (cela va dans le fichier avec le reste) ; ce que Claude a vu est gardé dans un index local sur votre ordinateur, une photo n’est pas analysée à nouveau sans votre demande, et les questions suivantes sont traitées à partir de cet index — les photos trouvées s’affichent sur votre écran, leurs vignettes ne sont jamais envoyées. L’onglet Claude peut aussi demander à Claude sur place, via le Claude Code installé sur votre ordinateur (avec votre compte et seulement les outils de LionPhotos) : choisissez les photos (toute la collection, une date ou une période, un ou plusieurs albums, une étiquette, la sélection ; seulement les Excellentes si vous voulez), cochez ce que Claude remplit (titre, description, audiodescription, mots-clés, lieu, étiquettes, meilleures photos, nouveaux albums) et suivez ses étapes — l’analyse est toujours complète. Sans Claude Code installé à part, LionPhotos trouve aussi celui fourni avec l’app Claude ou l’extension Claude Code d’un éditeur, dit clairement quand il n’y en a aucun (avec comment l’installer) et peut copier la demande à coller dans l’app Claude. Une suggestion ouverte en grand montre ce qu’elle dit à côté de la photo — Confirmer ou Refuser passe à la suivante — avec Excellente · OK · Limbes, personnel · professionnel · sans catégorie, étiquettes, albums et personnes ; les cartes acceptent aussi albums et étiquettes. Les mots-clés proposés par Claude deviennent des étiquettes à la confirmation (et restent écrits dans les fichiers comme mots-clés) ; dans la vue agrandie, Précédente et Passer parcourent les suggestions sans y répondre. |
| **Vue d'ensemble** | Éléments, photos, vidéos, taille et période ; fichiers par genre, par année, formats, appareils, codecs ; le cache des miniatures. |
| **Ranger** | Dossiers par date (`2024/2024-07`, `2024-07`, `2024`, `2024/2024-07-14` ou `2024-07-14-thème`), dossiers par album (`2024/2024-07-14-album`), avec `Raw/` et `Img/` dedans si souhaité ; *Déplacer vers un dossier* avec sous-dossiers par genre ; les fichiers de la même prise suivent ; opérations récentes avec annulation. Les fichiers sont vraiment déplacés sur le disque et peuvent aussi être **renommés** (`{data}-{álbum}-{fotógrafo}-{nº}` par défaut, numérotés par date ; le RAW, le JPEG et le `.xmp` d'une vue gardent le même nom), ou seulement renommés sur place. **Réorganiser la collection** lit les dossiers tels qu'ils sont et propose une structure unique sur le disque — `2025/2025-12-24-Noel`, thèmes longs dans `Thèmes/`, ce qui attend le tri dans `_A-trier/`, essais de matériel dans `_Materiel/` — à vérifier (renommer ou écarter un dossier, voir l'arbre final) avant de déplacer des dossiers entiers, avec annulation. **Fichiers associés laissés seuls** (un `.xmp` ou `.dop` resté seul après le déplacement de sa photo) retournent à côté de leur photo, sous son nom. **Dupliquer** (Ctrl+D) : une copie à côté de la photo, avec ses réglages, son recadrage, ses marques et ses albums, avec le code saisi et l’annulation. Dossiers par date et *Déplacer* n’agissent que sur les photos sélectionnées ; toute la collection a un seul chemin, **Réorganiser**, vérifié avant que rien ne bouge. Quand des dossiers par date videraient des dossiers d’événement dans des dossiers de mois, LionPhotos demande d’abord et propose Réorganiser. |
| **Fichiers en double** | SHA-256 en trois étapes (taille → premiers/derniers 64 Ko → fichier entier), côte à côte avec leurs miniatures. Chaque copie montre le dossier où elle est enregistrée, s’ouvre dans LionPhotos ou dans le logiciel de l’ordinateur, se montre dans son dossier ou copie son chemin ; *Comparer côte à côte* place la copie gardée à côté d’une autre (les vidéos s’ouvrent dans le logiciel de l’ordinateur). Choisir une autre copie déplace la marque, pas les copies. Les dossiers qui se répètent sont montrés en entier, avec *Garder ici* pour tous leurs fichiers. Sélectionnez des fichiers en double (un par un, un ensemble de dossiers ou tous) et envoyez leurs copies en trop aux Limbes, depuis la barre du haut ou le bouton à la fin. |
| **Photos similaires** | Pour chaque jour, les prises qui sont en pratique la même image (une rafale, la même pose plusieurs fois) sont regroupées à partir des miniatures, sur l’ordinateur, la plus nette et la mieux exposée étant suggérée. Un clic garde ou laisse partir chaque photo ; les autres vont ensemble dans les Limbes, le RAW et son JPG comme une seule. Trois niveaux : presque identiques, similaires, même scène. Aussi depuis la barre de Photos, à côté de *Seulement les photos sans album* : les photos affichées — un dossier, une année, un album — sur plusieurs jours. |
| **Recherche par ce que montre la photo** | Tapez *plage*, *chien*, *anniversaire* ou *coucher de soleil* et trouvez les photos qui le montrent, quel que soit leur nom. Un petit modèle (TinyCLIP, MIT) lit chaque miniature sur l’ordinateur, avec le processeur, pendant l’analyse de « ce que montrent les photos », et la compare à 605 types de scènes, d’événements, d’objets et de lieux, nommés dans les dix langues de l’application. Le panneau d’informations montre ce que montre la photo ; chaque nom le recherche. Rien n’est téléchargé ni envoyé. |
| **Synchronisation et sauvegarde** | *Sync. et sauvegarde*, onglet à part juste après les Limbes (`Ctrl+Shift+M`) : choisissez le dossier principal et un autre dossier. Les photos qui manquent au principal (comparées par leur contenu) y sont copiées, dans les mêmes dossiers et sous-dossiers, chaque copie vérifiée et aucun fichier remplacé ni supprimé. Ce qui en a été fait dans LionPhotos — albums, personnes, étiquettes, marques, descriptions, réglages — s’ajoute au catalogue du principal. Une photo retouchée différemment des deux côtés est un **conflit d’édition** : les deux éditions sont conservées, la plus récente utilisée ; un triangle d’avertissement sur la vignette les ouvre côte à côte, avec seulement ce qui diffère, pour utiliser l’autre ou n’en garder qu’une. |
| **Convertir** | HEIC/HEIF → JPG ou PNG en pleine résolution, EXIF et profil de couleur conservés, à côté de l'original. |
| **Formats** | Photos : JPEG, PNG, GIF, WebP, AVIF, BMP, HEIC/HEIF, TIFF, PSD/PSB, RAW d'appareil (CR3, CR2, NEF, NRW, ARW, SR2, ORF, RW2, RAF, SRW, PEF, DNG, 3FR, IIQ, ERF, RWL). Vidéos : MP4, MOV, M4V, 3GP, WebM, MKV, MTS/M2TS, AVI. |
| **10 langues** | English, Português (Brasil), Português (Portugal), Español, Français, Deutsch, Italiano, 简体中文, 日本語, 한국어 — détectée depuis le système, modifiable dans la barre d'état. |
| **Thèmes** | Pastèque (le bleu canard du logo, rose et blanc ), Bleu ville (cobalt, corail et blanc, comme un plan d’urbanisme — par défaut), clair, sombre et automatique. |

## La sécurité d'abord

Les mêmes règles que LionOrganizer :

- **Code de confirmation à taper.** Chaque modification de fichiers — Corbeille, ranger, déplacer, renommer, convertir, annuler, vider le cache — affiche un code de 3 caractères à **taper** (le collage est désactivé). Le code est généré et vérifié par le processus principal ; cinq erreurs annulent l'opération.
- **Corbeille, pas de suppression définitive.**
- **Portée limitée.** L'interface n'atteint les fichiers que par les identifiants de la bibliothèque du dossier ouvert, jamais par leur chemin.
- **Lecture seule par défaut.** La navigation, les métadonnées, les miniatures, les aperçus, la recherche de doublons et « Ouvrir avec » ne modifient jamais vos fichiers. Albums, étiquettes, marques et visages ne changent que le catalogue de LionPhotos. Seule exception : ce que vous faites des photos est aussi écrit, en JSON, dans un dossier caché `.lionphotos` de la collection (seulement une fois quelque chose fait ; désactivable dans Sauvegarde).

## Raccourcis clavier

| Raccourci | Action |
|---|---|
| `Ctrl+O` | Ouvrir un dossier |
| `F5` | Chercher les fichiers nouveaux et modifiés |
| `Ctrl+K` · `Ctrl+F` | Rechercher dans toute la collection (barre de titre) |
| `Ctrl+1` · `Ctrl+Shift+C` · `Ctrl+Shift+A` | Photos · Collections · Albums |
| `Ctrl+Shift+E` | À traiter |
| `Ctrl+6` … `Ctrl+9` | Projets · Personnes · Animaux · Lieux |
| `Ctrl+L` | Limbes |
| `Ctrl+2` · `Ctrl+3` · `Ctrl+4` · `Ctrl+,` | Vue d'ensemble · Fichiers en double · Ranger · Paramètres |
| `Alt+←` · `Alt+Home` | Revenir d'un album, d'un projet ou d'une personne · toute la collection, sans filtres |
| `Ctrl+B` · `\` | Afficher/masquer la barre latérale · mode concentration (les photos seules) |
| `1` `2` `3` · `0` | Marquer la sélection excellente · correcte · à supprimer · effacer |
| `T` | Tri : la sélection (ou les photos affichées) une à une, une marque et à la suivante |
| `Ctrl+A` · `Entrée` · `H` · `Suppr` · `F2` · `Échap` | Tout sélectionner · ouvrir · panneau d'informations · Corbeille · renommer · vider la sélection |
| `O` · `E` · `D` · `I` | Panneau latéral sur Organisation · Ajuster · Décrire · Infos (la même touche à nouveau le replie) |
| `Ctrl+G` · `Ctrl+Shift+G` | Empiler · désempiler la sélection |
| `V` · `?` | Comparer côte à côte · Raccourcis clavier |
| `Ctrl+E` | Exporter les photos (la sélection, ou les photos affichées) |
| `←` `→` · `Espace` · `Échap` | Visionneuse : précédente/suivante · lecture/pause · fermer |
| `↑` `↓` · `B` | Visionneuse : les photos d’une pile (la bande du bas) : suivante/précédente · définir comme la meilleure |
| `P` · `F` · `A` | Visionneuse : diaporama · plein écran · ajouter à un album |

## Langues

| Langue | Code | | Langue | Code |
|---|---|---|---|---|
| English | `en` | | Deutsch | `de` |
| Português (Brasil) | `pt-BR` | | Italiano | `it` |
| Português (Portugal) | `pt-PT` | | 简体中文 | `zh-CN` |
| Español | `es` | | 日本語 | `ja` |
| Français | `fr` | | 한국어 | `ko` |

La langue suit celle du système et peut être changée dans la barre d'état. Les nombres et les dates suivent la langue choisie. Les catalogues de textes sont générés depuis `tools/nls/*.py` dans `src/nls/*.json`.

## Confidentialité

LionPhotos ne se connecte au réseau que lorsque vous le demandez : un clic sur la version, en bas à droite, cherche une nouvelle version sur GitHub, et la mise à jour télécharge l'installateur de votre système, vérifié (SHA-256) avant d'être utilisé. Pas de compte, pas de télémétrie, rien sur vous ou vos photos n'est envoyé. La reconnaissance des visages et des animaux s'exécute sur cet ordinateur, avec des modèles inclus dans l'application.

Le catalogue et les miniatures tiennent dans un seul fichier sur votre ordinateur :

```
%APPDATA%\LionPhotos\library.sqlite
```

*Vue d'ensemble › Vider le cache* efface les miniatures. Vos photos ne sont jamais touchées.

## Premiers pas

### Lancer depuis le code source (Windows)

1. Installez [Node.js LTS](https://nodejs.org).
2. Téléchargez ou clonez ce dépôt.
3. Double-cliquez sur **`start.bat`** — le premier lancement installe les dépendances.

Ou depuis un terminal :

```powershell
npm install
npm start
```

### Créer un installateur

Double-cliquez sur **`build-installer.bat`** (ou lancez `npm run dist`). Les installateurs sont créés dans `dist/`. Les versions publiées sont construites par GitHub Actions lorsqu'une étiquette `vX.Y.Z` est poussée.

## Comment les miniatures restent rapides

1. **Analyse** — uniquement le dossier choisi et ses sous-dossiers, seulement `readdir` + `stat` ; le contenu d'un fichier n'est jamais ouvert pour le lister. 20 000 fichiers prennent environ une seconde.
2. **Validité** — une miniature est enregistrée avec la taille et la date de modification de son fichier ; tant qu'elles correspondent, elle est réutilisée. Un fichier déplacé ou renommé hors de l'application garde sa miniature.
3. **Ordre** — ce qui est à l'écran d'abord, puis le reste du plus récent au plus ancien ; les aperçus seulement après toutes les miniatures.
4. **Moteur** — une page cachée à priorité plus basse décode tout avec le code de LionPhotos : images dans des Web Workers, fichiers RAW par leur aperçu JPEG intégré, TIFF et PSD en ne lisant qu'une ligne sur n, HEIC avec libheif en WebAssembly, vidéos avec WebCodecs. Le générateur de miniatures du système n'est jamais appelé.
5. **Stockage** — miniatures WebP de 320 px (8–25 Ko) dans un seul fichier SQLite, sans fichiers orphelins.

## Architecture

Les mêmes couches que [LionOrganizer](https://github.com/danielcarli/lionorganizer) et [Visual Studio Code](https://github.com/microsoft/vscode) : `base` ne connaît rien au-dessus d'elle, `platform` fournit les services du processus principal, `workbench` construit l'interface ; l'interface isolée (sandbox) ne parle au processus principal que par le pont `preload`.

```
src/
  base/            événements, formatage, i18n, utilitaires DOM, icônes, graphiques
  platform/
    library/       catalogue SQLite, analyse des dossiers, lecteurs de métadonnées (EXIF: JPEG, raw, HEIC, AVIF; PNG, MP4/MOV, Matroska)
    thumbs/        moteur de miniatures et d'aperçus + la page cachée (workers, muxer WebM)
    media/         lionthumb:// et lionmedia:// (par id de bibliothèque, avec plages d'octets)
    faces/         reconnaissance des visages et des animaux (page cachée sur la carte graphique, qui-est-qui dans le principal)
    labels/        albums, projets, personnes, animaux, lieux, personnel/professionnel
    operations/    opérations avec code à taper : Corbeille, ranger, déplacer, renommer, annuler, vider le cache
    openWith/      les logiciels photo et vidéo de l'ordinateur
    duplicates/    recherche par SHA-256 (partagée avec LionOrganizer)
  code/            point d'entrée electron-main, pont preload
  nls/             en.json … ko.json (générés depuis tools/nls)
  workbench/       parties de la mise en page, services et vues
```

Sécurité : `contextIsolation` et `sandbox` activés, pas de `nodeIntegration`, une Content Security Policy stricte, et chaque demande qui modifie des fichiers est validée dans le processus principal.

## Développement

| Commande | Ce qu'elle fait |
|---|---|
| `npm start` | Lance l'application |
| `npm run dist` | Crée les installateurs |
| `npm run test:e2e` | Test de bout en bout sur un dossier **jetable** (`npm run fixtures` en crée un) |
| `npm run test:i18n` | Chaque clé utilisée existe, chaque langue est complète, les paramètres correspondent |
| `npm run test:faces` | Qui-est-qui avec des visages synthétiques |
| `npm run test:openwith` | « Ouvrir avec » : registre Windows, fichiers `.desktop`, lancement |
| `npm run test:plugins` | Plugins |
| `npm run nls` | Génère `src/nls/*.json` depuis `tools/nls/*.py` |
| `npm run release:assets` | Crée dans `dist-release/` les fichiers de version utilisés par les installateurs |

```powershell
# le test de bout en bout modifie des fichiers : pointez-le toujours vers une copie jetable
$env:LIONPHOTOS_FOLDER="C:\temp\copie-photos"; npm run test:e2e
```

## Historique des versions

Voir [CHANGELOG.md](../CHANGELOG.md) (en anglais) — version actuelle : **2.3.1**.

## Crédits

LionPhotos a été **créé et conçu par Daniel Michelon De Carli**, étudiant en architecture et urbanisme, et il est maintenu par la **LionPhotos Team** avec ses contributeurs et traducteurs.

## Licence

Copyright © 2026 LionPhotos Team.

LionPhotos est open source sous **[licence MIT](../LICENSE)** : utilisez-le, copiez-le, modifiez-le et distribuez-le librement, en conservant la mention de copyright. Il est fourni **« tel quel », sans garantie** d'aucune sorte.

Les composants tiers inclus conservent leurs propres licences :

| Composant | Licence | Emplacement |
|---|---|---|
| [libheif](https://github.com/strukturag/libheif) avec libde265 (compilation WebAssembly de [libheif-js](https://github.com/catdad-experiments/libheif-js)) | GNU LGPL v3, non modifié | `src/platform/thumbs/electron-sandbox/vendor/libheif` |
| [face-api](https://github.com/vladmandic/face-api) avec TensorFlow.js et ses modèles de visages | MIT | `src/platform/faces/electron-sandbox/vendor/face-api` |
| Modèles [COCO-SSD et MobileNet](https://github.com/tensorflow/tfjs-models) | Apache 2.0 | `src/platform/faces/electron-sandbox/vendor/pets` |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.22 and the [TinyCLIP ViT-61M/32](https://huggingface.co/wkcn/TinyCLIP-ViT-61M-32-Text-29M-LAION400M) model (Microsoft; built by `tools/models/build.py`) | MIT · MIT | `src/platform/faces/electron-sandbox/vendor/onnxruntime-web` · `models/tinyclip` |
| Frontières et noms des pays de [Natural Earth](https://www.naturalearthdata.com) (1:50m) | Domaine public | `src/platform/geo` |
| [GeoNames](https://www.geonames.org) — cities15000 | CC BY 4.0 | `src/platform/geo/node/cities.json` |
| [LibRaw](https://www.libraw.org) 0.22 (raw development), in WebAssembly via [libraw-wasm](https://github.com/colorhythm/libraw-wasm) and [typed-cstruct](https://github.com/ssssota/typed-cstruct) | LGPL-2.1 or CDDL-1.0 · MIT · MIT | `src/platform/raw/electron-sandbox/vendor` |
| [Lensfun](https://lensfun.github.io) lens database (lens correction profiles), converted by `tools/lensfun/build.py` | CC BY-SA 3.0 (data only; none of Lensfun’s code) | `src/workbench/services/adjust/common/lensfun.json` |
| [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | SIL Open Font License 1.1 | polices |

## Photos des captures d’écran

Les photos des captures d’écran viennent du [WordPress Photo Directory](https://wordpress.org/photos/) et sont dans le domaine public ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)) : aucune attribution n’est requise, elles sont créditées ici avec gratitude. Les descriptions, appareils et dates sont ceux des photographes ; les lieux sur la carte ont été ajoutés pour la démonstration.

- **Rome:** [Isabel Gutierrez](https://wordpress.org/photos/photo/53469e1c45/), [salsel](https://wordpress.org/photos/photo/2456557419/), [Jupa](https://wordpress.org/photos/photo/3816aaf093/), Bigul Malayi ([1](https://wordpress.org/photos/photo/17168efb07/), [2](https://wordpress.org/photos/photo/616857a90c/), [3](https://wordpress.org/photos/photo/33768dc862/), [4](https://wordpress.org/photos/photo/42268dc85f/)), [karolishostinger](https://wordpress.org/photos/photo/35766e9c63/)
- **Lisbonne:** [Isabel Gutierrez](https://wordpress.org/photos/photo/35669e1d6f/), [MelissaH](https://wordpress.org/photos/photo/31968ae275/), KafleG ([1](https://wordpress.org/photos/photo/687685d279/), [2](https://wordpress.org/photos/photo/852685d283/), [3](https://wordpress.org/photos/photo/468685d28f/), [4](https://wordpress.org/photos/photo/667685d2c4/), [5](https://wordpress.org/photos/photo/501685d2ca/)), [Jeff Golenski](https://wordpress.org/photos/photo/3016a7fb59/)
- **Costa Rica:** [Harlyn Luna Brenes](https://wordpress.org/photos/photo/626af3dce8/), [Francisco Herrera](https://wordpress.org/photos/photo/18764e77d3/), wenmirandav ([1](https://wordpress.org/photos/photo/2786aefef5/), [2](https://wordpress.org/photos/photo/2776aefeba/), [3](https://wordpress.org/photos/photo/2016aeffe6/)), [alexandrachacaltana2303](https://wordpress.org/photos/photo/3846aeeac8/), [dmoreno2003](https://wordpress.org/photos/photo/4466af376b/), [dangrijal](https://wordpress.org/photos/photo/3516af7648/), [xbullscm](https://wordpress.org/photos/photo/7066af7fae/)
- **Lac de Garde:** xbullscm ([1](https://wordpress.org/photos/photo/836af4b8d6/), [2](https://wordpress.org/photos/photo/716af4b7c7/), [3](https://wordpress.org/photos/photo/1046af4b83/), [4](https://wordpress.org/photos/photo/8286af4b88/), [5](https://wordpress.org/photos/photo/3966af4b78/))
- **Architecture:** Joel Peralta ([1](https://wordpress.org/photos/photo/9656a6d336/), [2](https://wordpress.org/photos/photo/1866a70aeb/), [3](https://wordpress.org/photos/photo/8766a7044c/), [4](https://wordpress.org/photos/photo/9866a6d32f/), [5](https://wordpress.org/photos/photo/766a2f39b8/)), [Silvia Fernanda Marin Giraldo](https://wordpress.org/photos/photo/1656a972f2/), [dumanag](https://wordpress.org/photos/photo/7806a66cad/), [Manjil Aryal](https://wordpress.org/photos/photo/416a282c7f/), [Anup Kankale](https://wordpress.org/photos/photo/966a390efb/)
- **Ciel nocturne:** [shirishpoudel07](https://wordpress.org/photos/photo/8606a28c17/), Jeff Golenski ([1](https://wordpress.org/photos/photo/544620fdb6/), [2](https://wordpress.org/photos/photo/92361d465c/)), [vanessartavia](https://wordpress.org/photos/photo/3036ae9774/), [Natcha Boonroj](https://wordpress.org/photos/photo/512693d15a/), [Faisal Ahammad](https://wordpress.org/photos/photo/816ae8da24/)
- **Kyoto:** [Maruti Mohanty](https://wordpress.org/photos/photo/4746570441/), [Timi Wahalahti](https://wordpress.org/photos/photo/14766bbb55/), Wajari Velasquez ([1](https://wordpress.org/photos/photo/506a214832/), [2](https://wordpress.org/photos/photo/5236a216f0/), [3](https://wordpress.org/photos/photo/8366a216e4/), [4](https://wordpress.org/photos/photo/8976a21449/), [5](https://wordpress.org/photos/photo/296a2182a4/))
