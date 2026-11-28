# L'Antro — sito di recensioni di cinema

Sito statico in italiano (HTML5 + CSS + JS vanilla, **nessun build step**): apri `index.html` con doppio click.

```
l_antro-main/
├─ index.html            Home: ultima recensione + anteprima (ultime 6 recensioni, ultimi 3 delle altre sezioni)
├─ recensioni.html       tutte le 78 recensioni a schede, in ordine di pubblicazione
├─ archivio.html         tutte le recensioni a elenco, in ordine di uscita internazionale del film
├─ registi.html          i 60 registi dei film recensiti
├─ autori.html           Chi siamo: il fondatore e unico autore, Paolo M.
├─ gallery.html          tutti i fotogrammi, con lightbox
├─ movies/               una pagina per recensione (schede 001–078 dell'archivio)
├─ img/                  <slug>_poster.webp, <slug>_sfondo.webp, <slug>_NN.webp
├─ assets/
│  ├─ css/style.css      design system (variabili CSS) + responsive
│  └─ js/main.js         header, menu, ricerca, lightbox, barra di lettura
└─ README.md
```

## Struttura

La **home è un'anteprima**: le Recensioni mostrano **le ultime sei**, le altre sezioni **gli ultimi tre caricamenti**, ognuna con un bottone rosso verso la pagina con l'elenco completo.

- **Home** — l'ultima recensione a tutto schermo (senza locandina), poi le anteprime di Recensioni, Registi, Chi siamo e Gallery.
- **Recensioni** (`recensioni.html`) — tutte le schede, dall'ultima pubblicata alla prima.
- **Archivio** (`archivio.html`) — le stesse schede a elenco con locandina, in ordine di uscita internazionale del film (dalla più recente).
- **Registi** (`registi.html`) — nota biografica e link alle recensioni. Ogni regista ha il ritratto preso da TMDB, salvato in `img/registi/<nome-regista>.jpg`.
- **Chi siamo** (`autori.html`) — L'Antro è stato fondato da **Paolo M.**, che è anche l'**unico autore** di tutti gli articoli.
- **Gallery** (`gallery.html`) — mosaico di tutti i fotogrammi con lightbox, dalla recensione più recente alla più vecchia.

Ogni pagina recensione ha: briciole di pane, testata, immagine di sfondo del film a tutta larghezza, testo integrale dell'articolo dell'archivio con capolettera, fotogrammi intervallati con la didascalia dell'archivio, avviso spoiler dove l'articolo lo prevede, colonna laterale con locandina ufficiale, scheda film e box autore, e tre recensioni correlate. Le correlate sono scelte a caso a ogni caricamento da `assets/js/catalog.js`, mettendo prima gli altri film dello stesso regista (senza JS restano tre schede statiche nell'HTML).

**Sui contenuti**: i testi degli articoli e le didascalie sono quelli di `../archivio/<NNN - Titolo>/articolo_*.txt`, con i marcatori `[da verificare…]` rimossi. I dati delle schede film (cast, durata, musiche, fotografia, date di uscita) e le note sui registi sono stati compilati a parte e vanno ricontrollati prima della pubblicazione. Le date di pubblicazione sono mensili, in un giorno dell'ultima settimana del mese: dal 27 giugno 2020 (001) al 24 novembre 2026 (078). Ogni cartella dell'archivio ha anche `scheda_*.json` (dati della scheda film e nota sul regista; per 001–056 ricavati dalle pagine del sito) e i dubbi aperti sono raccolti in `../archivio/da_verificare_057-078.txt`.

## Style guide

| Token | Valore | Uso |
|---|---|---|
| `--surface` | `#121212` | sfondo sezioni |
| `--black` | `#000000` | header, footer, hero |
| `--red` | `#B3121B` | rosso sangue: bottoni, badge, barre, filetti (riempimenti) |
| `--red-text` | `#E5484D` | testo e icone rosse su fondo scuro (contrasto AA) |
| `--bone` | `#CFC6B8` | secondo tono: occhiello dell'articolo, citazioni, didascalie, firme |
| `--white` | `#FFFFFF` | titoli |
| `--text` | `#d8d8d8` | corpo dell'articolo |
| `--muted` | `#B3B3B3` | descrizioni e metadati |
| `--font-display` | Fraunces | titoli, logo, capolettera, citazioni |
| `--font-body` | Source Serif 4 | testo degli articoli, estratti |
| `--font-ui` | Inter | menu, metadati, bottoni, etichette |

Atmosfera: grana da pellicola su tutto il sito (`body::after`), vignettatura e lento zoom sull'hero (disattivato con `prefers-reduced-motion`), selezione del testo in rosso.

## Componenti aggiunti (novembre 2026)

- **Sottogenere** (`sub` in `catalog.js`): badge sulle card e nella testata della recensione, oggi non usato come filtro (i chip sono stati tolti), il campo resta nei `data-sub` delle card. Le assegnazioni sono una prima proposta editoriale, da ricontrollare.
- **Home**: dopo l'hero (ultima recensione) una card grande e quattro piccole (`grid--feature`, `card--feature`); fascia *Dall'archivio* con una recensione a caso di almeno due anni fa (scelta da `main.js`); *Chi siamo* come blocco autore unico.
- **Recensioni**: filtri per anno del film, paese, regista e ordinamento; si sommano alla ricerca.
- **Gallery**: filtro per film e caricamento a blocchi di 36 fotogrammi.
- **Pagina recensione**: tempo di lettura, pulsanti di condivisione, seconda parte con spoiler dentro `<details class="spoiler">`, un fotogramma su tre `article__figure--wide`, navigazione precedente/successiva.
- **Footer** su quattro colonne: chi siamo, esplora, ultime recensioni (aggiornate da `catalog.js`), feed RSS; riga sui diritti delle immagini.
- **File di produzione**: `.nojekyll` (pubblicazione statica senza build Jekyll), `404.html` (percorsi per GitHub Pages nel repository `/l_antro`), `robots.txt`, `sitemap.xml`, `feed.xml` (ultime 20), `manifest.webmanifest`.
- **GitHub Pages**: selezionare **Deploy from a branch**, branch `main`, cartella `/(root)`; GitHub Actions deve essere abilitato nel repository perché Pages esegue il deploy tramite una workflow gestita da GitHub (non serve aggiungerne una propria).

Il backup del sito prima di queste modifiche è in `../l_antro-main_BACKUP_2026-11-25/`.

Tutti i token stanno in `:root` in cima a `style.css`: cambiare palette = cambiare quelle righe.

## Funzioni

- **Ricerca** — la lente nell'header apre il campo su **ogni pagina** e cerca **solo tra le recensioni**: titolo (anche originale), regista, sceneggiatori e cast (es. «mia goth»). I risultati compaiono in tendina; con Invio si apre `recensioni.html?q=…` con la griglia filtrata. Cliccando una scheda in Registi si apre `recensioni.html?regista=…` con i film di quel regista. I dati stanno in `assets/js/catalog.js`.
- **Lightbox** — focus trap, navigazione da tastiera, chiusura con click fuori o ESC, contatore nella didascalia.
- **Accessibilità** — skip-link, `aria-*` coerenti, focus visibile, `prefers-reduced-motion`, menu mobile accessibile.
- **SEO** — meta e Open Graph in italiano, `lang="it"`, JSON-LD: `WebSite` + `SearchAction`, `Blog` con tutti i `BlogPosting` in home; `CollectionPage` + `ItemList` su `recensioni.html` e `archivio.html` (ognuna nel proprio ordine); `BlogPosting` completo (`author`, `about: Movie` con `director`) nell'articolo. Nessun `aggregateRating`, coerente con la scelta di non dare voti.
- **Performance** — immagini con `loading="lazy"` e `width`/`height` dichiarati (niente layout shift), font con `display=swap`, zero librerie esterne.

## Immagini

Tutte le immagini sono ospitate su **TMDB** (`https://image.tmdb.org/t/p/<size><path>`) e sono coerenti con il film di cui si parla:

| Dove | Cosa |
|---|---|
| Apertura di ogni recensione | locandina ufficiale (`w500`) su un fotogramma sfocato dello stesso film |
| Hero della Home | fotogramma del film in evidenza |
| Colonna laterale della recensione | locandina ufficiale sopra la scheda film |
| Card recensione, figure nell'articolo, gallery | fotogrammi reali scelti per corrispondere alla didascalia |
| Elenco in `archivio.html` | locandina originale (`w300`) accanto al titolo della recensione |
| Ritratti registi | foto profilo TMDB dei nove registi |
| Logo e favicon | `img/logo/logo-32.png`, `img/logo/logo-64.png`, `img/logo/logo-180.png` (pellicola a spirale) |
| Autore (Chi siamo, home, box autore) | ritratto di Tintin (disegno di Hergé, © Hergé / Moulinsart), `img/autori/paolo-m.webp`, 480×480 |

Le `size` usate: `w300` (ritratti), `w500` (locandine), `w780` (card e gallery), `w1280` (figure e hero), `original` (immagine grande della lightbox). Per passare a file locali basta sostituire gli `src`: se un'immagine non carica, `main.js` genera al volo un segnaposto SVG e il layout non si rompe, nemmeno offline.

## Personalizzare

Ogni sezione vive in **due posti**: l'anteprima in `index.html` (3 elementi) e la pagina completa. Aggiungendo qualcosa vanno toccati entrambi — l'anteprima è sempre una copia dei primi elementi della pagina completa.

**Nuova recensione.** Duplica una delle pagine in `movies/`, rinominala e aggiorna testo, fotogramma d'apertura (`.article__hero`), immagini intervallate (`<figure class="article__figure">`), sottogenere nel `badge--static`, minuti di lettura, la seconda parte con spoiler dentro `<details class="spoiler">`, la navigazione precedente/successiva (e quella "successiva" della recensione prima), scheda laterale, meta e JSON-LD. Poi:
1. in `recensioni.html` aggiungi un `<article class="card">` **in cima** al `#reviewGrid` (l'ordine è di caricamento), con `href`, `data-tags` (le parole chiave della ricerca), i `data-*` dei filtri (`data-slug`, `data-sub`, `data-year`, `data-country`, `data-director`, `data-date`, `data-title`), badge del sottogenere, immagine, occhiello, titolo, estratto e meta;
2. in `index.html` la recensione precedente all'ultima diventa la `card--feature` in cima al `#reviewGrid`: le card sono cinque, l'ultima recensione sta solo nell'hero;
2b. aggiungi la voce in cima a `assets/js/catalog.js` (slug, img, date, label, title, director, year, writers, cast, excerpt, sub, country, countries, runtime, readMin): da lì vengono ricerca, correlate, *Dall'archivio* e il footer;
2c. aggiungi l'URL a `sitemap.xml` e l'`<item>` in cima a `feed.xml`;
3. in `archivio.html` aggiungi un `<li class="revrow">` **al posto giusto secondo la data di uscita internazionale**;
4. nella pagina della recensione la locandina va in `<figure class="aside-poster">` sopra la `.filmcard`;
5. se è la più recente, aggiorna l'hero della home (fondo, titolo, testo e link).

**Nuovo autore.** Duplica un `<article class="crew">` in `autori.html` e, se è tra i tre più recenti, anche in `index.html`: iniziali nel monogramma, specialità, motto, biografia e `data-tags`.

**Nuovo regista.** Duplica un `<article class="dir">` in `registi.html` (e nell'anteprima della home se rientra nei tre): foto, generi, nome, nota e link ai film recensiti. La griglia è a 3 colonne e va a capo da sola.

**Nuova foto in gallery.** I fotogrammi del film più recente vanno **in cima** al `#galleryGrid` (ordine dal più recente al più vecchio); le classi `shot--wide`/`shot--tall` dipendono solo dalla posizione, quindi dopo l'inserimento va riallineato lo schema. Duplica un `<li class="shot">` in `gallery.html`: `data-full` è l'immagine grande della lightbox, `data-caption` la didascalia. Le classi `shot--wide` e `shot--tall` allargano la cella nel mosaico; il mosaico si chiude senza buchi con blocchi di 5 celle `wide, normale, tall, wide, normale`, più una coda `wide, normale, normale` ripetuta per riempire le righe che avanzano. L'anteprima in home usa `gallery--preview`, tre celle uguali senza `shot--wide`/`shot--tall`.

**Nuova voce di menu.** Header e footer hanno la stessa lista in tutte le pagine (ordine: Home, Recensioni, Archivio, Registi, Gallery, Chi siamo): vanno aggiornati insieme, ricordando il prefisso `../` nelle pagine dentro `movies/`.

## Prima di andare in produzione

- Se si usa un dominio personalizzato, aggiornare gli URL in `canonical`, Open Graph, JSON-LD, `robots.txt`, `sitemap.xml` e `feed.xml`.
- Ricontrollare i dati delle schede film e le note biografiche dei registi.
- Locandine e fotogrammi sono file locali in `img/`: verificare licenze e attribuzione prima di pubblicare.
- Servire via HTTPS con compressione e cache lunga su `assets/`.
