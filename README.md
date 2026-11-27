# L'Antro — sito generato con Eleventy

Lo stesso sito di `l_antro-main-html`, ma costruito da **sorgenti**: ogni recensione è un file di testo,
header e footer sono scritti una volta sola, e home, liste, archivio, gallery, ricerca, sitemap e RSS
si aggiornano da soli. Il risultato resta un sito HTML statico, nella cartella `_site/`.

> **Regola d'oro:** si modificano i file in `src/`, mai quelli in `_site/`.
> `_site/` viene cancellata e rigenerata a ogni `genera-sito.bat`.

## Uso quotidiano

| Cosa | Come |
|---|---|
| Vedere il sito mentre lavori | doppio clic su **`anteprima.bat`**: si apre `http://localhost:8080` e la pagina si aggiorna a ogni salvataggio. Chiudi la finestra nera per fermarla. |
| Generare il sito da pubblicare | doppio clic su **`genera-sito.bat`**: il sito completo finisce in `_site/`. |

Serve **Node.js** (già installato su questo PC). La prima volta i `.bat` scaricano da soli Eleventy (`npm install`).

## Aggiungere una recensione

1. Copia `MODELLO-RECENSIONE.md` in `src/recensioni/` e rinominalo con lo slug del film (es. `the-shining.md`).
2. Copia le immagini in `src/img/`: `<img>_sfondo.webp`, `<img>_poster.webp`, `<img>_01.webp`, `<img>_02.webp`…
3. Compila i campi in cima al file e scrivi il testo (paragrafi separati da una riga vuota).
4. Se il regista è nuovo, aggiungilo in `src/_data/registi.json` (vedi sotto).
5. Lancia `genera-sito.bat` e pubblica `_site/`.

Fatto. In automatico:
- la recensione più recente (per `date`) diventa l'hero della home, la prima del footer e del feed RSS;
- compare in Recensioni (con i filtri per anno, paese, regista), in Archivio (ordinata per `uscitaArchivio`), nella ricerca e tra le correlate;
- i fotogrammi inseriti nel testo con `{% fotogramma %}` finiscono anche nella Gallery;
- precedente/successiva, conteggi ("78 schede", "398 fotogrammi"), sitemap, JSON-LD e `catalog.js` si aggiornano.

Se un'immagine manca, durante la generazione compare l'avviso `immagine non trovata: img/…`.

### Nel testo

```
{% fotogramma "nome_file_01.webp", "Descrizione per chi non vede", "Didascalia sotto l'immagine." %}

{% spoiler "Da qui in avanti si rivela il finale." %}
...paragrafi nascosti finché il lettore non apre il blocco...
{% endspoiler %}
```

Un fotogramma su tre (il 2°, il 5°, l'8°…) è più grande in automatico. Le dimensioni delle immagini vengono lette dai file.

## Dove sta cosa

```
l_antro-eleventy/
├─ src/
│  ├─ recensioni/*.md          una recensione per file (dati in cima + testo)
│  ├─ _data/registi.json       registi: nome, foto, generi, biografia, film (slug)
│  ├─ _data/site.json          indirizzo del sito (vedi "Pubblicare")
│  ├─ _includes/base.njk       head, header, ricerca, footer: comuni a tutte le pagine
│  ├─ _includes/recensione.njk  modello della pagina recensione
│  ├─ _includes/partials/      card, scheda regista, fotogramma, icone, footer
│  ├─ index.njk, recensioni.njk, archivio.njk, registi.njk, gallery.njk, autori.njk, 404.njk
│  ├─ generati.njk             catalog.js, sitemap.xml, feed.xml, robots.txt, manifest
│  ├─ assets/css/style.css     stile (copiato così com'è)
│  ├─ assets/js/main.js        interazioni (copiato così com'è)
│  └─ img/                     immagini (copiate così come sono)
├─ eleventy.config.js          filtri, shortcode, collezioni
├─ MODELLO-RECENSIONE.md       punto di partenza per una recensione nuova
├─ anteprima.bat · genera-sito.bat
└─ _site/                      IL SITO GENERATO (da pubblicare, non modificare)
```

Testi fissi di una pagina (es. la presentazione in Chi siamo): nel relativo `.njk` in `src/`.
Stile e colori: `src/assets/css/style.css`. Comportamenti (ricerca, filtri, lightbox): `src/assets/js/main.js`.

### Un regista nuovo

In `src/_data/registi.json`, in cima all'elenco (l'ordine è quello della pagina; i primi tre vanno in home):

```json
{
  "nome": "Nome Regista",
  "foto": "registi/nome-regista.jpg",
  "generi": "Horror, Thriller",
  "bio": "Due righe di biografia. Si può usare <em>corsivo</em>.",
  "film": ["slug-del-film"],
  "parole": "nome regista regia horror titoli"
}
```

## Pubblicare su GitHub Pages

1. In `src/_data/site.json` imposta l'indirizzo definitivo:
   - con un dominio tuo: `"url": "https://www.tuodominio.it/"` e `"percorso": "/"`;
   - senza dominio: `"url": "https://NOMEUTENTE.github.io/NOMEREPOSITORY/"` e `"percorso": "/NOMEREPOSITORY/"`.
2. Lancia `genera-sito.bat`.
3. Su github.com crea un repository pubblico (es. `lantro`) e carica **il contenuto** di `_site/` (non la cartella stessa),
   compreso il file nascosto `.nojekyll`.
4. Nel repository: *Settings → Pages → Build and deployment → Deploy from a branch*, ramo `main`, cartella `/ (root)`.
   Dopo un paio di minuti il sito è online all'indirizzo indicato.

Il caricamento dal sito di GitHub accetta al massimo 100 file per volta: le immagini vanno caricate a gruppi
(o con l'app gratuita GitHub Desktop, che carica tutto in un colpo). Per gli aggiornamenti successivi basta
ricaricare i file cambiati: di solito la pagina nuova in `movies/`, le sue immagini, e le pagine elenco
(`index.html`, `recensioni.html`, `archivio.html`, `gallery.html`, `registi.html`, `assets/js/catalog.js`, `feed.xml`, `sitemap.xml`).

## Note

- Le "correlate" statiche in fondo a ogni recensione (visibili senza JavaScript) seguono una regola fissa:
  stesso regista, poi stesso sottogenere, poi le recensioni più vicine nel tempo. Con JavaScript attivo `main.js` ne sceglie tre a caso.
- Le dimensioni (`width`/`height`) delle immagini sono lette dai file: in 288 fotogrammi della gallery il vecchio sito aveva valori sbagliati.
- Il sito originale scritto a mano resta in `../l_antro-main-html`; un backup completo è in `../l_antro-main_BACKUP_2026-11-25_1109`.
