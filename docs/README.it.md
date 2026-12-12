<div align="center">

<img src="../src/workbench/browser/media/logo.svg" width="96" height="96" alt="Logo di LionPhotos">

# LionPhotos

### Tutte le foto che hai scattato, trovate in pochi secondi.

LionPhotos apre le cartelle dove le tue foto e i tuoi video si trovano già (il tuo disco, un disco esterno, una cartella nel cloud) e ti permette di trovarli, selezionarli, descriverli e consegnarli. Niente viene importato, niente lascia il tuo computer, ed è gratuito.

<sub>dal <b>LionPhotos Team</b> · creato e ideato da <b>Daniel Michelon De Carli</b> · fratello di <a href="https://github.com/danielcarli/lionorganizer">LionOrganizer</a></sub>

[English](../README.md) · [Português (Brasil)](README.pt-BR.md) · [Português (Portugal)](README.pt-PT.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Italiano** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

<p>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe"><img src="https://img.shields.io/badge/Windows-Scarica%20.exe-0194b2?style=for-the-badge&labelColor=161214" alt="Windows .exe"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg"><img src="https://img.shields.io/badge/macOS-Scarica%20.dmg-0194b2?style=for-the-badge&labelColor=161214" alt="macOS .dmg"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb"><img src="https://img.shields.io/badge/Linux-Scarica%20.deb-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .deb"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm"><img src="https://img.shields.io/badge/Linux-Scarica%20.rpm-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .rpm"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage"><img src="https://img.shields.io/badge/Linux-Scarica%20AppImage-0194b2?style=for-the-badge&labelColor=161214" alt="Linux AppImage"></a>
</p>

<a href="https://github.com/danielcarli/lionphotos/releases/latest"><img src="https://img.shields.io/github/v/release/danielcarli/lionphotos?label=ultima%20versione&color=e5307a&labelColor=161214" alt="ultima versione"></a>

<sub><a href="https://github.com/danielcarli/lionphotos/releases">Tutte le versioni</a> · <a href="#scarica">Come installare</a></sub>

<img src="screenshots/photos-grid.webp" alt="LionPhotos: la griglia delle foto con l'albero delle cartelle e il pannello informazioni" width="900">

**Nessuna importazione** · **Nulla lascia il tuo computer** · **100.000 foto scorrono come 100** · **Gratuito e open source**

![Versione 2.3.1](https://img.shields.io/badge/version-2.3.1-161214)
![Stato: versione beta](https://img.shields.io/badge/status-beta%20test-e5307a)
![Licenza: MIT](https://img.shields.io/badge/license-MIT-0194b2)
![Piattaforme: Windows, macOS, Linux](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-161214)
![Electron](https://img.shields.io/badge/Electron-45-eecd25)
![Lingue: 10](https://img.shields.io/badge/UI%20languages-10-e5307a)

</div>

> **Versione beta.** LionPhotos è già pronto per l’uso quotidiano ed è provato su una raccolta reale di circa 15.000 foto e video, ma è ancora in beta: qualche spigolo è da mettere in conto, ed è meglio avere un backup della raccolta prima di riorganizzarla per la prima volta. [Cosa vuol dire beta qui](#versione-beta).

## LionPhotos in un minuto

**Un organizzatore e un catalogo per chi scatta molte foto.** Riunisce l’essenziale di una libreria fotografica (contrassegni, album, descrizioni IPTC, RAW + JPEG, regolazioni che non toccano mai il file) e ciò che ci si aspetta da una galleria moderna (persone, animali, luoghi, ricerca per ciò che la foto mostra, pile di foto simili).

**Nato dall’uso reale.** Le sue funzioni vengono da problemi reali: una cartella cloud lenta, coppie RAW + JPEG, la stessa foto in tre posti, confrontare due scatti prima di scartarne uno.

**Provato su una raccolta grande.** Più di 70.000 foto su un disco rigido esterno USB 3.1 restano fluide da sfogliare; solo le prime miniature dell’intera raccolta richiedono tempo.

## Che cosa ci fai

Le raccolte crescono più in fretta di quanto si riesca a ordinarle. Questi sono i lavori per cui LionPhotos è fatto.

### Aprire le tue cartelle così come sono

Nessuna importazione e nessuna copia: LionPhotos legge le cartelle così come sono, crea ogni miniatura una volta e la rifà solo quando il file cambia. 100.000 elementi scorrono come 100. Ciò che fai con le foto (album, persone, contrassegni, descrizioni, regolazioni, ritagli) è conservato anche in una cartella nascosta dentro la raccolta, così lo stesso disco esterno si apre con tutto su un altro computer. Ogni cartella può avere un soprannome (*Dai un soprannome…*, nel suo menu in cima alla barra laterale), mostrato ovunque al posto della fine del percorso — utile quando più dischi hanno una cartella chiamata *Foto*. Viene letto tutto l’albero della cartella; *Ferma* (`Esc`) tiene ciò che è già stato letto, e *Riprendi* continua dalle cartelle mancanti — anche dopo aver chiuso l’app.

<p align="center"><img src="screenshots/photos-timeline.webp" alt="Foto" width="860"><br><sub><b>Foto</b>: una griglia per mese, con gli anni a portata di mano sul lato</sub></p>

<p align="center"><img src="screenshots/photos-list.webp" alt="Elenco" width="49%"> <img src="screenshots/photos-menu.webp" alt="Il menu Altro" width="49%"><br><sub><b>Elenco</b>: cartella, tipo, dimensione, data · <b>Altro</b>: un solo menu, lo stesso del clic destro</sub></p>

### Trovare qualsiasi foto

Cerca per nome, cartella, fotocamera, autore, descrizione, album, etichetta, progetto, persona, animale o luogo, oppure per ciò che la foto mostra: scrivi *spiaggia*, *cane* o *compleanno*. Volti, animali e scene sono riconosciuti sul tuo computer.

<p align="center"><img src="screenshots/search.webp" alt="Ricerca" width="860"><br><sub><b>Ricerca</b>: nella barra del titolo, in tutta la raccolta</sub></p>

### Selezionare un servizio in pochi minuti

Contrassegna mentre sfogli: `1` ottima, `2` OK, `3` nel Limbo. *Impila foto* (nella barra in alto, accanto al menu delle categorie, con *Foto simili*) riunisce gli scatti che in pratica sono la stessa immagine e mostra il migliore di ogni pila; *Confronta* ne mette due o più fianco a fianco. Ciò che scarti aspetta nel Limbo, e solo il Limbo manda i file nel Cestino. La **Selezione** (`T`, o il pulsante sopra le foto) mostra la selezione, o le foto visibili, una alla volta e in grande: un contrassegno porta alla successiva, `Spazio` salta, quelle già contrassegnate vengono saltate, e alla fine si vede cosa è andato dove. I contrassegni sono ciò che legge Lightroom: ottima = ★★★★★, OK = ★★★, Limbo = rifiutata, come dicono i pulsanti; le stelle date in Lightroom che significano già lo stesso contrassegno restano come sono.

<p align="center"><img src="screenshots/highlights.webp" alt="In evidenza" width="860"><br><sub><b>In evidenza</b>: solo le foto contrassegnate come ottime o OK, come un portfolio</sub></p>

### Organizzare senza spostare un file

Album, le tue etichette, persone, animali, luoghi e progetti vivono nel catalogo: una foto può stare in più di uno, e i file restano dove sono. *Suggerisci album* raggruppa le foto così come sono state scattate e le intitola in base a ciò che mostrano; i luoghi si compilano dal GPS e compaiono su un planisfero disegnato sul tuo computer.

*Foto* contiene anche le raccolte: i pulsanti in alto portano a *Tutte le foto* · *Raccolte* · *Album* · *Persone e animali* · *Etichette* · *Luoghi* e la barra laterale ha le cartelle e poi le raccolte in un unico albero. *Raccolte* riunisce album, persone e animali, etichette e luoghi: *Tutto* mostra una fila di ciascuno, con una ricerca per i tre e *Nuova raccolta* per crearne uno; i pulsanti in alto portano a un solo tipo, e la barra laterale li elenca tutti in un albero. *Strumenti* è un’unica icona: Panoramica, File ripetuti, Organizza, Cronologia del Cestino e Impostazioni sono schede in alto. *Riordina etichette* trova etichette che sono la stessa parola due volte, una dentro l’altra o sulle stesse foto, e le unisce; un’etichetta su una o due foto può essere unita a un’altra, diventare un album o essere tolta. *Controlla in blocco*, in Persone, passa i volti suggeriti una persona alla volta, a partire da quelle con più foto: `Invio` li conferma tutti e va avanti.

<p align="center"><img src="screenshots/collections.webp" alt="Raccolte" width="860"><br><sub><b>Raccolte</b>: album, persone e animali, etichette e luoghi in una scheda</sub></p>

<p align="center"><img src="screenshots/albums.webp" alt="Album" width="49%"> <img src="screenshots/album.webp" alt="Dentro un album" width="49%"><br><sub><b>Album</b>: un mosaico per anno · <b>Dentro un album</b>: mosaico, griglia uniforme, elenco o in evidenza</sub></p>

<p align="center"><img src="screenshots/places-map.webp" alt="Luoghi" width="860"><br><sub><b>Luoghi</b>: su un planisfero disegnato su questo computer</sub></p>

### Un pannello, quattro compiti

Accanto alle foto, un pannello con quattro schede su una barra stretta: **Organizzazione** (contrassegno, categoria, etichette, album, persone, luoghi), **Regola**, **Descrivi** e **Info** (il file e la fotocamera). I tasti `O`, `E`, `D` e `I` aprono ciascuna, e `H` ripiega il pannello.

### Modificare in fretta, senza toccare l’originale

Esposizione, colore, bianco e nero, ritaglio, raddrizzamento, correzioni dell’obiettivo e della prospettiva e sviluppo RAW, dal vivo, sulla scheda grafica. Tutto resta nel catalogo: il file non cambia mai, e `\` mostra l’originale in qualsiasi momento. Per un file RAW, l’interruttore **Sviluppa il RAW (16 bit)** sposta le regolazioni dal JPG a 8 bit della fotocamera ai dati del sensore.

<p align="center"><img src="screenshots/viewer.webp" alt="Visualizzatore" width="49%"> <img src="screenshots/lens.webp" alt="Correzione dell’obiettivo" width="49%"><br><sub><b>Visualizzatore</b>: con il pannello di modifica · <b>Correzione dell’obiettivo</b>: prospettiva raddrizzata a mano</sub></p>

### Descrivere e consegnare

Titolo, descrizione, audiodescrizione, autore, luogo e parole chiave per una foto o per cento, salvati mentre scrivi e leggibili da altri programmi (IPTC e XMP). Sono scritti nei file solo quando lo chiedi, dopo aver visto che cosa verrà scritto. I ritagli hanno i formati di ogni social network, e le esportazioni hanno nomi coerenti, dimensioni e i metadati che scegli.

<p align="center"><img src="screenshots/metadata.webp" alt="Descrizione" width="860"><br><sub><b>Descrizione</b>: metadati IPTC, salvati mentre scrivi</sub></p>

<p align="center"><img src="screenshots/crop.webp" alt="Ritaglio" width="49%"> <img src="screenshots/export.webp" alt="Esporta foto" width="49%"><br><sub><b>Ritaglio</b>: per Instagram, Stories, YouTube… · <b>Esporta foto</b>: nomi coerenti, dimensioni per ogni rete</sub></p>

### Liberare spazio e riordinare il disco, con annulla

I file doppi sono trovati dal loro contenuto, e le copie in più vanno nel Limbo. *Riorganizza la raccolta* propone una struttura di cartelle chiara (`2025/2025-12-24-Natale`) da rivedere prima che qualcosa si sposti. Ogni modifica ai file mostra il suo piano, chiede un codice di 3 caratteri digitato e si può annullare.

<p align="center"><img src="screenshots/duplicates.webp" alt="File doppi" width="860"><br><sub><b>File doppi</b>: trovati dal loro contenuto</sub></p>

<p align="center"><img src="screenshots/reorganize.webp" alt="Riorganizza la raccolta: la proposta, cartella per cartella, prima che qualcosa si sposti" width="860"></p>

### Tieni una copia aggiornata, su un altro disco

*Sinc. e backup*, scheda propria subito dopo il Limbo, confronta due cartelle in base al contenuto: le foto che mancano alla destinazione vengono copiate nelle stesse sottocartelle, ogni copia verificata, niente sostituito né cancellato. Album, persone, segni e descrizioni vanno con loro, una simulazione mostra tutto prima e un resoconto conserva ciò che ha fatto ogni sincronizzazione. I file che LionPhotos ha eliminato nell’origine e che la destinazione ha ancora vengono trovati in base al contenuto, e alla fine ti viene chiesto se mandarli anche nel Limbo della destinazione. Ogni coppia di cartelle sincronizzata resta in cima alla pagina con com’era l’ultima volta — in pari, o con tante foto da copiare — e *Controlla di nuovo* rifà l’analisi con un clic; la scheda mostra quante copie sono indietro.

<p align="center"><img src="screenshots/sync.webp" alt="Sincronizzazione e backup" width="49%"> <img src="screenshots/sync-report.webp" alt="Resoconto della sincronizzazione" width="49%"><br><sub><b>Sincronizzazione e backup</b>: l’analisi, da una scheda SD alla raccolta · <b>Resoconto della sincronizzazione</b>: ciò che è arrivato, in cerchi, mesi e anni</sub></p>

**Pronto a ritrovare le tue foto?** [Scarica LionPhotos](#scarica) per Windows, macOS o Linux: gratuito, senza account, in 10 lingue.

## Perché LionPhotos

- **Le tue cartelle, così come sono.** Nessuna importazione e nessuna libreria chiusa: le foto restano dove le hai messe, e gli altri tuoi programmi continuano a lavorarci.
- **Locale e privato.** Nessun account e nessuna telemetria; va su internet solo quando gli chiedi di cercare una nuova versione. Volti, animali e scene sono riconosciuti sul tuo computer. Il plugin Claude è l’unica via per cui le foto escono: solo dopo che ne accendi l’integrazione locale, e solo quando lo chiedi a Claude — l’app Claude riceve copie ridotte da LionPhotos e le invia ad Anthropic con il tuo account; LionPhotos in sé continua a non andare da nessuna parte.
- **Veloce a qualsiasi dimensione.** La griglia disegna solo ciò che è sullo schermo, e ogni miniatura è creata una volta. Le grandi raccolte su dischi esterni restano fluide.
- **Tutti i formati.** JPEG, HEIC/HEIF, TIFF, PSD/PSB, RAW delle principali marche (CR3, CR2, NEF, ARW, RAF, DNG…) e video (MP4, MOV, MTS, AVI…).
- **Sicuro per progetto.** Ogni modifica ai file mostra prima il suo piano, chiede un codice di 3 caratteri digitato e si può annullare. Eliminare passa dal Limbo e poi dal Cestino, mai definitivamente.
- **Il catalogo viaggia con le foto,** in un formato JSON aperto e documentato che altri programmi possono leggere.
- **Organizza davvero.** Album, etichette, progetti, persone, animali e luoghi nel catalogo e, quando vuoi, cartelle e nomi di file sul disco, con il RAW, il JPEG e i file collegati di uno scatto sempre insieme.
- **Gratuito e open source** (MIT), per Windows, macOS e Linux, in 10 lingue.

## Per chi è

- **Fotografi, professionisti e appassionati,** che tengono il lavoro in cartelle e su dischi esterni, scattano in RAW + JPEG e vogliono selezionare, trovare e consegnare senza importare tutto in un catalogo.
- **Team di comunicazione e studi** che condividono una raccolta tra computer e persone, hanno bisogno di nomi coerenti, crediti e descrizioni accessibili, e organizzano il lavoro per progetto e cliente.
- **Famiglie e chiunque abbia anni di foto del telefono** sparse nelle cartelle, e voglia ritrovare persone, luoghi e momenti e liberare spazio in sicurezza.
- **Chi tiene alla privacy:** niente viene caricato, non c’è account e niente passa dalla rete.

## Che cos’è, e che cosa non è

LionPhotos è un **organizzatore e un catalogo**. Il suo lavoro principale è mettere ordine: trovare una foto, selezionare un servizio, costruire album e progetti e consegnare il risultato.

Inoltre **modifica e corregge**, per il lavoro rapido e leggero di cui ha bisogno la maggior parte delle foto: esposizione, colore, bianco e nero, ritaglio e raddrizzamento, correzioni dell’obiettivo, sviluppo RAW.

**Non vuole sostituire Lightroom, Photoshop o altri editor dedicati allo sviluppo delle foto.** Livelli, ritocco locale e fotomontaggio restano a quei programmi; LionPhotos apre la foto in essi (*Apri con*) e riporta il risultato nel catalogo.

## Scarica

Scarica il programma di installazione per il tuo sistema. I link puntano sempre alla **versione più recente**, e ogni file viene verificato (SHA-256 e provenienza della build firmata).

- **Windows 10/11** (x64, ARM): un programma di installazione con tutta l'app dentro (circa 150 MB): durante l'installazione non si scarica nulla e bastano pochi secondi. → [`LionPhotos-Setup.exe`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe) · [ARM](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup-arm64.exe) · [`.zip` portatile, senza installare](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-win-x64.zip)
- **macOS 11+** (Apple Silicon, Intel): apri il `.dmg` e trascina LionPhotos in Applicazioni. → [`LionPhotos-mac-universal.dmg`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg)
- **Linux** (x64): `.deb` per Ubuntu, Debian, Mint…, `.rpm` per Fedora, RHEL, openSUSE…, oppure l'AppImage per qualsiasi distribuzione, senza installazione. → [`.deb`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb) · [`.rpm`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm) · [AppImage](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage)

> I programmi di installazione non sono ancora firmati con un certificato a pagamento. Al primo avvio, Windows può mostrare "PC protetto da Windows" (**Ulteriori informazioni › Esegui comunque**) e macOS chiede di consentire l'app in **Impostazioni di Sistema › Privacy e sicurezza › Apri comunque**.

**Preferisci il terminale?** macOS e Linux:

```bash
curl -fsSL https://github.com/danielcarli/lionphotos/releases/latest/download/install.sh | bash
```

[Tutte le versioni](https://github.com/danielcarli/lionphotos/releases) · [Guida all'installazione](INSTALL.md) (in inglese): dettagli, sicurezza, aggiornamento e disinstallazione.

## Versione beta

LionPhotos è in **beta**. Significa che:

- È usato ogni giorno su una raccolta reale, e ogni versione supera più di 100 controlli automatici end-to-end, ma non è ancora stato usato su molti computer e raccolte diversi.
- **Provato su una grande raccolta, su un disco comune:** più di 70.000 file su un disco rigido esterno USB 3.1 — un disco normale, non un SSD. In questa prova le prestazioni si sono dimostrate soddisfacenti.
- Prima di organizzare, rinominare o riorganizzare una raccolta per la prima volta, **tienine un backup** («Sinc. e backup», la scheda subito dopo il Limbo, può copiarla su un altro disco). Ogni operazione si può annullare e niente viene eliminato per sempre, ma il backup è la rete più sicura.
- I programmi di installazione non sono ancora firmati con un certificato a pagamento (vedi [Scarica](#scarica)).
- Un file RAW si modifica, di norma, sul JPG che la fotocamera ha salvato al suo interno (8 bit), che si apre subito. L’interruttore **Sviluppa il RAW (16 bit)**, in Regolazioni, modifica invece i dati del sensore, sviluppati su questo computer con LibRaw, con più margine su alte luci e ombre. È nuovo e ancora in messa a punto (i colori non sono quelli della fotocamera né di Lightroom) e richiede una scheda grafica con WebGL 2. Il **?** accanto all’interruttore spiega entrambe le modalità lì stesso.
- Hai trovato un problema o hai un suggerimento? Apri una [issue](https://github.com/danielcarli/lionphotos/issues) con la versione (nella barra di stato) e cosa hai fatto. LionPhotos non invia mai nulla da solo.

## Funzionalità

| | |
|---|---|
| **Foto** | Griglia per mese o elenco con cartella, tipo, dimensioni, peso, data e dettagli; selezione con clic, Ctrl e Maiusc; zoom; filtri per tipo, anno, contrassegno, categoria e sottocartelle, mostrati come etichette che si tolgono con un clic. L’albero delle cartelle (o gli anni) a sinistra, il pannello informazioni a destra — entrambi nascondibili, o tutto con la modalità concentrazione (`\`). **La ricerca nella barra del titolo** (Ctrl+K o Ctrl+F) cerca in tutta la raccolta mentre scrivi — foto, album, progetti, persone, luoghi, fotografi, fotocamere, parole chiave, cartelle — e, quando i filtri nascondono tutto, la pagina dice quali, con un pulsante per toglierli uno a uno. Dentro un album, una persona, un animale, un luogo o un progetto: mosaico, griglia uniforme, elenco o in evidenza. Griglia o elenco, dimensione e ordine sono in **Vista**; con foto selezionate, una fascia offre Contrassegna, Album, Confronta, Esporta, **Altro** (lo stesso menu del clic destro, con *File* ▸ per ciò che cambia il disco) e il Limbo per ultimo. |
| **Visualizzatore** | Dimensione piena subito (prima la miniatura), file RAW a dimensione piena tramite il JPEG salvato dalla fotocamera, ← → per scorrere, `I` per le informazioni, zoom alle dimensioni reali; i video si riproducono con i controlli. Il cursore dello zoom va dalla dimensione dello schermo al 400 %; la rotellina ingrandisce dove si trova il puntatore, trascinare sposta la foto, `Z` alterna adattata ↔ dimensione reale. *Modifica* (o `H`) mostra o comprime lo stesso pannello di modifica del pannello informazioni — categoria, album, regolazioni, descrizione, autore e luogo; una foto spostata in una categoria esclusa dal filtro resta visibile, in grigio, con un avviso che dice dove si trova. Anche HEIC, HEIF e HIF si aprono a dimensione reale; le foto HDR (PQ, HLG) vengono convertite per uno schermo comune, nel visualizzatore e nelle miniature. Il doppio clic ingrandisce al 100 % nel punto e torna indietro. Canc manda la foto nel Limbo con una semplice conferma. Il pannello mostra un'attività alla volta — Regola, Descrivi, Info — e, in una finestra di 1680 px o più, Descrivi e Info a sinistra e Regola a destra; trascina il bordo di un pannello per allargarlo. |
| **Regolazioni** | Esposizione, contrasto, ombre e saturazione nel pannello informazioni, per una foto o molte, con istogramma e anteprima immediata (sulla scheda grafica, o sul processore se manca); copiale e incollale su altre foto. Il file non cambia mai: le regolazioni sono nel catalogo (annullate con Ctrl+Z), miniature e visualizzatore le mostrano (tieni premuto `\` per l'originale) e *Salva copia modificata* scrive un nuovo JPEG accanto all'originale, con i suoi metadati. *Esporta foto* (Ctrl+E) crea nuovi file delle foto modificate in qualsiasi cartella — JPEG, PNG o TIFF, nella misura di un social network o di una stampa, con nitidezza in uscita, nomi come `2026-07-24-Laurea-Ana-Souza-001.jpg`, con tutti i metadati o senza il luogo e una firma facoltativa — con il profilo sRGB; gli originali non cambiano mai. |
| **Modifica** | Luci, bianchi, neri, bilanciamento del bianco (temperatura, tinta e contagocce), vividezza, bianco e nero con miscela per colore, vignettatura e — sulla scheda grafica — nitidezza, texture e chiarezza; *Automatico*, predefiniti e prima/dopo nel visualizzatore (`Y`). **Ritaglia e raddrizza** (`C`): libero o in un formato — quelli comuni e quelli dei social network (Instagram 4:5 e 3:4, Stories/Reels/TikTok 9:16, YouTube 16:9, link 1,91:1, Pinterest, copertine di X e LinkedIn) —, rotazioni di 90° e raddrizzamento tracciando una linea sull’orizzonte. Tutto resta nel catalogo; il file non cambia mai. |
| **Correzione dell’obiettivo** | Distorsione, angoli scuri e frange di colore dell’obiettivo annullati dal suo profilo — tutto il database [Lensfun](https://lensfun.github.io), circa 1.600 obiettivi, trovato dal nome scritto dalla fotocamera o scelto da un elenco con ricerca — e a mano: distorsione, prospettiva verticale e orizzontale (edifici che cadono all’indietro), scala, angoli e frange. Sulla scheda grafica; il file non cambia mai. |
| **Cronologia del Cestino** | Strumenti › *Cronologia del cestino* (`Ctrl+5`) elenca ogni file che LionPhotos ha spostato nel Cestino — quando, quale, la dimensione e da dove (Limbo, File ripetuti, selezione) — e mostra lo spazio liberato dal Limbo: in totale, questo mese e mese per mese. |
| **Pannello informazioni** | Tutti i metadati della selezione, la categoria, gli album, le persone, gli animali, i luoghi e i progetti in cui si trova — aggiunti o tolti direttamente lì. |
| **Descrizione e metadati** | Titolo, didascalia, audiodescrizione, autore e ruolo, luogo (sottoluogo, città, provincia/stato, paese), parole chiave e istruzioni, per una foto o molte insieme — cambia solo il catalogo. Ciò che il file già dice (EXIF, IPTC, XMP, il `.xmp` di un RAW) appare come suggerimento ed è usato dalle esportazioni. *Scrivi nei file* (con il codice digitato) lo scrive nel JPEG stesso, con la versione precedente nel Cestino, o in un `.xmp` accanto a ogni altro file. Il JPEG riceve anche lo stesso `.xmp` accanto: i dati viaggiano con la foto inviata e restano leggibili accanto a essa. Ogni modifica si può annullare (Ctrl+Z) e ripetere (Ctrl+Maiusc+Z); la scrittura nei file si annulla dall’avviso o dalle operazioni recenti, e i file tornano byte per byte. **Sincronizzato con i file `.xmp`** (pagina Backup, attivato con il codice digitato): ciò che si scrive in LionPhotos — descrizione, luogo, parole chiave, il contrassegno come stelle — va da solo nel `.xmp` accanto a ogni foto, e ciò che Lightroom, digiKam o darktable vi scrivono torna indietro; un campo cambiato da entrambe le parti aspetta la tua scelta. In un sidecar si cambiano solo i campi che LionPhotos conosce, e le foto stesse non vengono mai toccate. |
| **Album** | Copertina, descrizione e periodo; *Aggiungi all'album…* su qualsiasi selezione, *Togli dall'album*, *Usa come copertina*; **album dalle cartelle** (il primo livello, le cartelle con foto o quelle che scegli), legati all'intera cartella; presentazione a schermo intero. **Suggerisci album**: le foto raggruppate come sono state scattate e chiamate in base al soggetto — la cartella, ciò che mostrano le foto (letto su questo computer dalle miniature: spiaggia, montagna, torta, abito da sposa, cibo…), le feste dalla data, il luogo, la persona — e album di un soggetto negli anni, da rivedere prima di crearli. **Unire due album** in uno (le foto di entrambi, con il nome scelto; cambia solo il catalogo, ed è annullabile). Mostrati a mosaico, griglia uniforme (tutte le copertine della stessa misura), elenco o in evidenza. |
| **Progetti, persone, animali, luoghi** | Ognuno nella sua scheda, a griglia o in elenco raggruppato per anno. Aprirne uno mostra le sue foto, nella sua scheda; una foto si può togliere con un clic. L'etichetta di una cartella vale per tutto ciò che contiene. Un progetto raggruppa album e ha una scheda (stato, per chi, luogo, squadra, scadenza) e un pannello con l'avanzamento: smistate, modificate, scelte negli album, audiodescrizioni. I luoghi si compilano da soli dalle foto (la posizione GPS o il luogo scritto) e compaiono su una **mappa del mondo** disegnata sul computer. |
| **Da modificare** | La matita sulla copertina di un album o di un progetto lo mette nella scheda **Da modificare** (Ctrl+Shift+E), un elenco nell’ordine in cui vanno fatte le cose: trascina le righe, o usa le frecce o Alt+↑ ↓, per mettere per primo ciò che viene prima. Il posto nell’elenco si vede sulla copertina, un progetto mostra la sua scadenza (in rosso se in ritardo) e *Fatto* toglie la matita. Cambia solo il catalogo, e l’elenco segue la collezione. |
| **Nome e logo** | *Impostazioni › Nome e logo* mette il tuo nome e il tuo logo (di un’agenzia, uno studio, un corso) nella barra del titolo, nella pagina iniziale e nel titolo della finestra, con anteprima. Un nome tuo mostra sempre **Powered by LionPhotos** accanto; Informazioni mantiene i crediti. Il logo (PNG, JPG, WebP, SVG) viene messo intero in un quadrato; *Torna a LionPhotos* annulla. Resta su questo computer. Anche un plugin può impostarli finché è attivo (`brand` nel suo `plugin.json`); i tuoi vengono prima. |
| **Volti e animali** | face-api (TensorFlow.js) per i volti, COCO-SSD e MobileNet per gli animali, sulla scheda grafica (WebGL). Gruppi di volti simili, suggerimenti da confermare o rifiutare, "non è lui" ricordato. Disattivato per impostazione predefinita; *Indicizza ora* o dopo ogni scansione. Persone e animali condividono una scheda (con un selettore tra i due) e un solo riconoscimento: ogni foto viene decodificata una volta e i suoi volti e animali vengono trovati nello stesso passaggio. Ogni persona e ogni animale appare come un album, con il riconoscimento nell’angolo (cosa resta da analizzare o controllare, e *Analizza di nuovo* per confrontare ancora i volti non confermati). La barra laterale elenca persone e animali, con un campo di ricerca. |
| **Segni e Limbo** | Ottima, OK, da eliminare — sulla miniatura, nell'elenco, nel visualizzatore e nel pannello informazioni; tasti `1` `2` `3` `0`. Il Limbo mostra tutte le candidate e lo spazio che occupano, e le manda nel Cestino in un colpo solo. **In evidenza**: album, persone, animali e progetti con le sole foto segnate con stella o OK, uno per riga — il nome in grande, una foto scelta in grande — come una pagina di portfolio. Anche i luoghi; e dentro ciascuno, le foto scelte in grande, una per riga. |
| **Apri con** | I programmi per foto e video del computer per i file selezionati (Photoshop, Lightroom Classic, Bridge, Premiere Pro, Capture One, DxO PhotoLab, Affinity, darktable, GIMP, VLC…), prima gli ultimi usati; su Windows anche tutti i programmi registrati per il tipo di file. |
| **Plugin** | Installa pacchetti `.lionplugin` che esportano album e progetti come pagina (HTML, CSS e JavaScript), con nomi dei file, descrizioni e audiodescrizioni; niente viene eseguito dentro LionPhotos. Vedi [PLUGINS.md](PLUGINS.md) (in inglese). Ogni plugin attivo ha la sua scheda dopo Da modificare, con la sua pagina: scegli album e progetti ed esporta. LionPhotos include anche il plugin **Claude** (la sua scheda viene dopo Da modificare) per organizzare grandi collezioni con Claude: attiva l’*integrazione locale con il client Claude*, aggiungi LionPhotos all’app Claude una volta e chiedi lì. Claude guarda le foto sessione per sessione (copie ridotte e provini a contatto) e propone titoli, descrizioni con audiodescrizione, parole chiave, album, luoghi, etichette e le foto migliori; tutto aspetta nella scheda Claude, e niente viene scritto prima che tu confermi. Ogni foto analizzata da Claude riceve nei metadati che è stata analizzata con Claude, quando e con quale versione di LionPhotos (va nel file con il resto); ciò che Claude ha visto resta in un indice locale sul tuo computer, una foto non viene analizzata di nuovo se non lo chiedi, e le domande successive trovano risposta in quell’indice — le foto trovate appaiono sul tuo schermo e le miniature non vengono mai inviate. La scheda Claude può anche chiedere a Claude lì stesso, tramite il Claude Code installato sul tuo computer (con il tuo account e solo con gli strumenti di LionPhotos): scegli le foto (tutta la collezione, una data o un intervallo, uno o più album, un’etichetta, la selezione; solo le Ottime, se vuoi), spunta cosa compila Claude (titolo, descrizione, audiodescrizione, parole chiave, luogo, etichette, foto migliori, nuovi album) e segui i passi lì — l’analisi è sempre completa. Senza un Claude Code a parte, LionPhotos trova anche quello incluso nell’app Claude o nell’estensione Claude Code di un editor, dice chiaramente quando non ce n’è nessuno (con come installarlo) e può copiare la richiesta da incollare nell’app Claude. Un suggerimento aperto in grande mostra cosa dice accanto alla foto — Conferma o Rifiuta passa al successivo — con Ottima · OK · Limbo, personale · professionale · senza categoria, etichette, album e persone; anche le schede accettano album ed etichette. Le parole chiave proposte da Claude diventano etichette alla conferma (e restano scritte nei file come parole chiave); nella vista ingrandita, Precedente e Salta scorrono i suggerimenti senza rispondere. |
| **Panoramica** | Elementi, foto, video, peso e periodo; file per tipo, per anno, formati, fotocamere, codec; la cache delle miniature. |
| **Organizza** | Cartelle per data (`2024/2024-07`, `2024-07`, `2024`, `2024/2024-07-14` o `2024-07-14-tema`), cartelle per album (`2024/2024-07-14-album`), con `Raw/` e `Img/` dentro se si vuole; *Sposta in cartella* con sottocartelle per tipo; i file dello stesso scatto vanno insieme; operazioni recenti con annullamento. I file si spostano davvero sul disco e possono anche essere **rinominati** (`{data}-{álbum}-{fotógrafo}-{nº}` per impostazione predefinita, numerati per data; il RAW, il JPEG e l'`.xmp` di uno scatto tengono lo stesso nome), o solo rinominati dove sono. **Riorganizza la raccolta** legge le cartelle come sono e propone un'unica struttura sul disco — `2025/2025-12-24-Natale`, temi lunghi in `Temi/`, ciò che aspetta in `_Da-smistare/`, prove di fotocamere in `_Attrezzatura/` — da rivedere (rinominare o escludere qualsiasi cartella, vedere l'albero finale) prima di spostare cartelle intere, con annulla. **File collegati rimasti soli** (un `.xmp` o `.dop` rimasto solo dopo lo spostamento della foto) tornano accanto alla foto, con il suo nome. **Duplica** (Ctrl+D): una copia accanto alla foto, con regolazioni, ritaglio, segni e album, con codice digitato e annullabile. Cartelle per data e *Sposta* agiscono solo sulle foto selezionate; tutta la raccolta ha una strada, **Riorganizza**, rivista prima che qualcosa si sposti. Quando le cartelle per data svuoterebbero cartelle di evento in cartelle di mese, LionPhotos chiede prima e propone Riorganizza. |
| **File ripetuti** | SHA-256 in tre fasi (dimensione → primi/ultimi 64 KB → file intero), affiancati con le loro miniature. Ogni copia mostra la cartella dove è salvata, si apre in LionPhotos o nel programma del computer, si mostra nella sua cartella o ne copia il percorso; *Confronta affiancate* mette la copia tenuta accanto a un’altra (i video si aprono nel programma del computer). Scegliere un’altra copia sposta il segno, non le copie. Le cartelle che si ripetono sono mostrate per intero, con *Tieni qui* per tutti i loro file. Seleziona i file ripetuti (uno per uno, un insieme di cartelle o tutti) e manda le copie in più nel Limbo, dalla barra in alto o dal pulsante in fondo. |
| **Foto simili** | Per ogni giorno, gli scatti che in pratica sono la stessa immagine (una raffica, la stessa posa più volte) vengono raggruppati dalle miniature, sul computer, con la più nitida e meglio esposta suggerita da tenere. Un clic tiene o lascia andare ogni foto; le altre vanno insieme nel Limbo, il RAW e il suo JPG come una sola. Tre livelli: quasi uguali, simili, stessa scena. Anche dalla barra di Foto, accanto a *Solo foto senza album*: le foto mostrate — una cartella, un anno, un album — su più giorni. |
| **Ricerca per ciò che mostra la foto** | Scrivi *spiaggia*, *cane*, *compleanno* o *tramonto* e trova le foto che lo mostrano, qualunque sia il loro nome. Un piccolo modello (TinyCLIP, MIT) legge ogni miniatura sul computer, con il processore, mentre si analizza «cosa mostrano le foto», e la confronta con 605 tipi di scene, eventi, oggetti e luoghi, con nomi nelle dieci lingue dell’app. Il pannello informazioni mostra cosa mostra la foto; ogni nome lo cerca. Niente viene scaricato o inviato. |
| **Sincronizzazione e backup** | *Sinc. e backup*, scheda propria subito dopo il Limbo (`Ctrl+Shift+M`): scegli la cartella principale e un’altra cartella. Le foto che mancano nella principale (confrontate per contenuto) vi vengono copiate, nelle stesse cartelle e sottocartelle, ogni copia verificata e nessun file sostituito o eliminato. Ciò che ne è stato fatto in LionPhotos — album, persone, etichette, contrassegni, descrizioni, regolazioni — si aggiunge al catalogo della principale. Una foto modificata in modo diverso dalle due parti è un **conflitto di modifica**: si conservano entrambe le edizioni, la più recente in uso; un triangolo di avviso sulla miniatura le apre fianco a fianco, solo con ciò che cambia, per usare l’altra o tenerne una. |
| **Converti** | HEIC/HEIF → JPG o PNG a piena risoluzione, mantenendo EXIF e profilo colore, accanto all'originale. |
| **Formati** | Foto: JPEG, PNG, GIF, WebP, AVIF, BMP, HEIC/HEIF, TIFF, PSD/PSB, RAW della fotocamera (CR3, CR2, NEF, NRW, ARW, SR2, ORF, RW2, RAF, SRW, PEF, DNG, 3FR, IIQ, ERF, RWL). Video: MP4, MOV, M4V, 3GP, WebM, MKV, MTS/M2TS, AVI. |
| **10 lingue** | English, Português (Brasil), Português (Portugal), Español, Français, Deutsch, Italiano, 简体中文, 日本語, 한국어 — rilevata dal sistema, modificabile nella barra di stato. |
| **Temi** | Anguria (il verde petrolio del logo, rosa e bianco ), Blu città (cobalto, corallo e bianco, come una planimetria urbana — predefinito), chiaro, scuro e automatico. |

## Prima di tutto la sicurezza

Le stesse regole di LionOrganizer:

- **Codice di conferma digitato.** Ogni modifica ai file — Cestino, organizzare, spostare, rinominare, convertire, annullare, svuotare la cache — mostra un codice di 3 caratteri da **digitare** (incollare è disattivato). Il codice è generato e verificato dal processo principale; cinque tentativi sbagliati annullano.
- **Cestino, non eliminazione definitiva.**
- **Ambito limitato.** L'interfaccia raggiunge i file solo tramite gli identificativi della libreria della cartella aperta, mai tramite il percorso.
- **Sola lettura per impostazione predefinita.** Navigare, metadati, miniature, anteprime, la ricerca dei duplicati e "Apri con" non modificano mai i tuoi file. Album, etichette, segni e volti cambiano solo il catalogo di LionPhotos. Unica eccezione: ciò che fai con le foto viene scritto anche, in JSON, in una cartella nascosta `.lionphotos` nella raccolta (solo dopo che hai fatto qualcosa; si può spegnere in Backup).

## Scorciatoie da tastiera

| Scorciatoia | Azione |
|---|---|
| `Ctrl+O` | Apri una cartella |
| `F5` | Cerca file nuovi e modificati |
| `Ctrl+K` · `Ctrl+F` | Cerca in tutta la raccolta (barra del titolo) |
| `Ctrl+1` · `Ctrl+Shift+C` · `Ctrl+Shift+A` | Foto · Raccolte · Album |
| `Ctrl+Shift+E` | Da modificare |
| `Ctrl+6` … `Ctrl+9` | Progetti · Persone · Animali · Luoghi |
| `Ctrl+L` | Limbo |
| `Ctrl+2` · `Ctrl+3` · `Ctrl+4` · `Ctrl+,` | Panoramica · File ripetuti · Organizza · Impostazioni |
| `Alt+←` · `Alt+Home` | Torna da un album, progetto o persona · l'intera raccolta, senza filtri |
| `Ctrl+B` · `\` | Mostra/nascondi la barra laterale · modalità concentrazione (solo le foto) |
| `1` `2` `3` · `0` | Segna la selezione come ottima · OK · da eliminare · togli il segno |
| `T` | Selezione: la selezione (o le foto visibili) una alla volta, un contrassegno e alla successiva |
| `Ctrl+A` · `Invio` · `H` · `Canc` · `F2` · `Esc` | Seleziona tutto · apri · pannello informazioni · Cestino · rinomina · annulla la selezione |
| `O` · `E` · `D` · `I` | Pannello laterale su Organizzazione · Regola · Descrivi · Info (lo stesso tasto di nuovo lo ripiega) |
| `Ctrl+G` · `Ctrl+Shift+G` | Impila · disimpila la selezione |
| `V` · `?` | Confronta fianco a fianco · Scorciatoie da tastiera |
| `Ctrl+E` | Esporta foto (la selezione, o le foto mostrate) |
| `←` `→` · `Spazio` · `Esc` | Visualizzatore: precedente/successiva · riproduci/pausa · chiudi |
| `↑` `↓` · `B` | Visualizzatore: le foto di una pila (la striscia in basso): successiva/precedente · imposta come la migliore |
| `P` · `F` · `A` | Visualizzatore: presentazione · schermo intero · aggiungi all'album |

## Lingue

| Lingua | Codice | | Lingua | Codice |
|---|---|---|---|---|
| English | `en` | | Deutsch | `de` |
| Português (Brasil) | `pt-BR` | | Italiano | `it` |
| Português (Portugal) | `pt-PT` | | 简体中文 | `zh-CN` |
| Español | `es` | | 日本語 | `ja` |
| Français | `fr` | | 한국어 | `ko` |

La lingua segue quella del sistema e si può cambiare nella barra di stato. Numeri e date seguono la lingua scelta. I cataloghi dei testi sono generati da `tools/nls/*.py` in `src/nls/*.json`.

## Privacy

LionPhotos si collega alla rete solo quando lo chiedi: un clic sulla versione, nell'angolo in basso a destra, cerca una nuova versione su GitHub, e l'aggiornamento scarica il programma di installazione per il tuo sistema, verificato (SHA-256) prima di usarlo. Nessun account, nessuna telemetria, non viene inviato nulla su di te o sulle tue foto. Il riconoscimento di volti e animali gira su questo computer, con modelli inclusi nell'app.

Il catalogo e le miniature stanno in un unico file sul tuo computer:

```
%APPDATA%\LionPhotos\library.sqlite
```

*Panoramica › Svuota cache* cancella le miniature. Le tue foto non vengono mai toccate.

## Per iniziare

### Eseguire dal codice sorgente (Windows)

1. Installa [Node.js LTS](https://nodejs.org).
2. Scarica o clona questo repository.
3. Fai doppio clic su **`start.bat`** — la prima esecuzione installa le dipendenze.

Oppure da un terminale:

```powershell
npm install
npm start
```

### Creare un programma di installazione

Fai doppio clic su **`build-installer.bat`** (oppure esegui `npm run dist`). I programmi di installazione vengono creati in `dist/`. Le versioni pubblicate sono create da GitHub Actions quando viene inviato un tag `vX.Y.Z`.

## Come le miniature restano veloci

1. **Scansione** — solo la cartella scelta e le sue sottocartelle, solo `readdir` + `stat`; il contenuto di un file non viene mai aperto per elencarlo. 20 000 file richiedono circa un secondo.
2. **Validità** — una miniatura è salvata con la dimensione e la data di modifica del suo file; finché coincidono, viene riutilizzata. Un file spostato o rinominato fuori dall'app mantiene la sua miniatura.
3. **Ordine** — prima ciò che è sullo schermo, poi il resto dal più recente al più vecchio; le anteprime solo dopo tutte le miniature.
4. **Motore** — una pagina nascosta a priorità più bassa decodifica tutto con codice proprio di LionPhotos: immagini nei Web Worker, file RAW tramite la loro anteprima JPEG incorporata, TIFF e PSD leggendo solo una riga ogni n, HEIC con libheif in WebAssembly, video con WebCodecs. Il generatore di miniature del sistema non viene mai chiamato.
5. **Archiviazione** — miniature WebP da 320 px (8–25 KB) in un unico file SQLite, senza file orfani.

## Architettura

Gli stessi livelli di [LionOrganizer](https://github.com/danielcarli/lionorganizer) e [Visual Studio Code](https://github.com/microsoft/vscode): `base` non conosce nulla sopra di sé, `platform` fornisce i servizi del processo principale, `workbench` costruisce l'interfaccia; l'interfaccia isolata (sandbox) parla con il processo principale solo attraverso il ponte `preload`.

```
src/
  base/            eventi, formattazione, i18n, utilità DOM, icone, grafici
  platform/
    library/       catalogo SQLite, scansione delle cartelle, lettori di metadati (EXIF: JPEG, raw, HEIC, AVIF; PNG, MP4/MOV, Matroska)
    thumbs/        motore di miniature e anteprime + la pagina nascosta (worker, muxer WebM)
    media/         lionthumb:// e lionmedia:// (per id di libreria, con intervalli di byte)
    faces/         riconoscimento di volti e animali (pagina nascosta sulla scheda grafica, chi-è-chi nel principale)
    labels/        album, progetti, persone, animali, luoghi, personale/professionale
    operations/    operazioni con codice digitato: Cestino, organizzare, spostare, rinominare, annullare, svuotare la cache
    openWith/      i programmi per foto e video del computer
    duplicates/    ricerca tramite SHA-256 (condivisa con LionOrganizer)
  code/            punto di ingresso electron-main, ponte preload
  nls/             en.json … ko.json (generati da tools/nls)
  workbench/       parti del layout, servizi e viste
```

Sicurezza: `contextIsolation` e `sandbox` attivi, niente `nodeIntegration`, una Content Security Policy rigorosa, e ogni richiesta che modifica file viene convalidata nel processo principale.

## Sviluppo

| Comando | Cosa fa |
|---|---|
| `npm start` | Avvia l'app |
| `npm run dist` | Crea i programmi di installazione |
| `npm run test:e2e` | Test end-to-end su una cartella **usa e getta** (`npm run fixtures` ne crea una) |
| `npm run test:i18n` | Ogni chiave usata esiste, ogni lingua è completa, i segnaposto coincidono |
| `npm run test:faces` | Chi-è-chi con volti sintetici |
| `npm run test:openwith` | "Apri con": registro di Windows, file `.desktop`, avvio |
| `npm run test:plugins` | Plugins |
| `npm run nls` | Genera `src/nls/*.json` da `tools/nls/*.py` |
| `npm run release:assets` | Crea in `dist-release/` i file di versione usati dai programmi di installazione |

```powershell
# il test end-to-end modifica file: puntalo sempre a una copia usa e getta
$env:LIONPHOTOS_FOLDER="C:\temp\copia-foto"; npm run test:e2e
```

## Registro delle modifiche

Vedi [CHANGELOG.md](../CHANGELOG.md) (in inglese) — versione attuale: **2.3.1**.

## Riconoscimenti

LionPhotos è stato **creato e ideato da Daniel Michelon De Carli**, studente di architettura e urbanistica, ed è mantenuto dal **LionPhotos Team** insieme ai suoi collaboratori e traduttori.

## Licenza

Copyright © 2026 LionPhotos Team.

LionPhotos è open source con **[licenza MIT](../LICENSE)**: usalo, copialo, modificalo e distribuiscilo liberamente, mantenendo l'avviso di copyright. È fornito **"così com'è", senza alcuna garanzia**.

I componenti di terze parti inclusi mantengono le proprie licenze:

| Componente | Licenza | Dove |
|---|---|---|
| [libheif](https://github.com/strukturag/libheif) con libde265 (build WebAssembly di [libheif-js](https://github.com/catdad-experiments/libheif-js)) | GNU LGPL v3, non modificato | `src/platform/thumbs/electron-sandbox/vendor/libheif` |
| [face-api](https://github.com/vladmandic/face-api) con TensorFlow.js e i suoi modelli dei volti | MIT | `src/platform/faces/electron-sandbox/vendor/face-api` |
| Modelli [COCO-SSD e MobileNet](https://github.com/tensorflow/tfjs-models) | Apache 2.0 | `src/platform/faces/electron-sandbox/vendor/pets` |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.22 and the [TinyCLIP ViT-61M/32](https://huggingface.co/wkcn/TinyCLIP-ViT-61M-32-Text-29M-LAION400M) model (Microsoft; built by `tools/models/build.py`) | MIT · MIT | `src/platform/faces/electron-sandbox/vendor/onnxruntime-web` · `models/tinyclip` |
| Confini e nomi dei paesi di [Natural Earth](https://www.naturalearthdata.com) (1:50m) | Pubblico dominio | `src/platform/geo` |
| [GeoNames](https://www.geonames.org) — cities15000 | CC BY 4.0 | `src/platform/geo/node/cities.json` |
| [LibRaw](https://www.libraw.org) 0.22 (raw development), in WebAssembly via [libraw-wasm](https://github.com/colorhythm/libraw-wasm) and [typed-cstruct](https://github.com/ssssota/typed-cstruct) | LGPL-2.1 or CDDL-1.0 · MIT · MIT | `src/platform/raw/electron-sandbox/vendor` |
| [Lensfun](https://lensfun.github.io) lens database (lens correction profiles), converted by `tools/lensfun/build.py` | CC BY-SA 3.0 (data only; none of Lensfun’s code) | `src/workbench/services/adjust/common/lensfun.json` |
| [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | SIL Open Font License 1.1 | caratteri |

## Foto delle schermate

Le foto delle schermate provengono dal [WordPress Photo Directory](https://wordpress.org/photos/) e sono di pubblico dominio ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)): non serve l’attribuzione, e sono citate qui con gratitudine. Descrizioni, fotocamere e date sono dei fotografi; i luoghi sulla mappa sono stati aggiunti per la dimostrazione.

- **Roma:** [Isabel Gutierrez](https://wordpress.org/photos/photo/53469e1c45/), [salsel](https://wordpress.org/photos/photo/2456557419/), [Jupa](https://wordpress.org/photos/photo/3816aaf093/), Bigul Malayi ([1](https://wordpress.org/photos/photo/17168efb07/), [2](https://wordpress.org/photos/photo/616857a90c/), [3](https://wordpress.org/photos/photo/33768dc862/), [4](https://wordpress.org/photos/photo/42268dc85f/)), [karolishostinger](https://wordpress.org/photos/photo/35766e9c63/)
- **Lisbona:** [Isabel Gutierrez](https://wordpress.org/photos/photo/35669e1d6f/), [MelissaH](https://wordpress.org/photos/photo/31968ae275/), KafleG ([1](https://wordpress.org/photos/photo/687685d279/), [2](https://wordpress.org/photos/photo/852685d283/), [3](https://wordpress.org/photos/photo/468685d28f/), [4](https://wordpress.org/photos/photo/667685d2c4/), [5](https://wordpress.org/photos/photo/501685d2ca/)), [Jeff Golenski](https://wordpress.org/photos/photo/3016a7fb59/)
- **Costa Rica:** [Harlyn Luna Brenes](https://wordpress.org/photos/photo/626af3dce8/), [Francisco Herrera](https://wordpress.org/photos/photo/18764e77d3/), wenmirandav ([1](https://wordpress.org/photos/photo/2786aefef5/), [2](https://wordpress.org/photos/photo/2776aefeba/), [3](https://wordpress.org/photos/photo/2016aeffe6/)), [alexandrachacaltana2303](https://wordpress.org/photos/photo/3846aeeac8/), [dmoreno2003](https://wordpress.org/photos/photo/4466af376b/), [dangrijal](https://wordpress.org/photos/photo/3516af7648/), [xbullscm](https://wordpress.org/photos/photo/7066af7fae/)
- **Lago di Garda:** xbullscm ([1](https://wordpress.org/photos/photo/836af4b8d6/), [2](https://wordpress.org/photos/photo/716af4b7c7/), [3](https://wordpress.org/photos/photo/1046af4b83/), [4](https://wordpress.org/photos/photo/8286af4b88/), [5](https://wordpress.org/photos/photo/3966af4b78/))
- **Architettura:** Joel Peralta ([1](https://wordpress.org/photos/photo/9656a6d336/), [2](https://wordpress.org/photos/photo/1866a70aeb/), [3](https://wordpress.org/photos/photo/8766a7044c/), [4](https://wordpress.org/photos/photo/9866a6d32f/), [5](https://wordpress.org/photos/photo/766a2f39b8/)), [Silvia Fernanda Marin Giraldo](https://wordpress.org/photos/photo/1656a972f2/), [dumanag](https://wordpress.org/photos/photo/7806a66cad/), [Manjil Aryal](https://wordpress.org/photos/photo/416a282c7f/), [Anup Kankale](https://wordpress.org/photos/photo/966a390efb/)
- **Cielo notturno:** [shirishpoudel07](https://wordpress.org/photos/photo/8606a28c17/), Jeff Golenski ([1](https://wordpress.org/photos/photo/544620fdb6/), [2](https://wordpress.org/photos/photo/92361d465c/)), [vanessartavia](https://wordpress.org/photos/photo/3036ae9774/), [Natcha Boonroj](https://wordpress.org/photos/photo/512693d15a/), [Faisal Ahammad](https://wordpress.org/photos/photo/816ae8da24/)
- **Kyoto:** [Maruti Mohanty](https://wordpress.org/photos/photo/4746570441/), [Timi Wahalahti](https://wordpress.org/photos/photo/14766bbb55/), Wajari Velasquez ([1](https://wordpress.org/photos/photo/506a214832/), [2](https://wordpress.org/photos/photo/5236a216f0/), [3](https://wordpress.org/photos/photo/8366a216e4/), [4](https://wordpress.org/photos/photo/8976a21449/), [5](https://wordpress.org/photos/photo/296a2182a4/))
