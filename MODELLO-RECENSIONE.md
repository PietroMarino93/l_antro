---
# =====================================================================
#  MODELLO PER UNA NUOVA RECENSIONE
#  1. Copia questo file in src/recensioni/ e rinominalo con lo "slug"
#     del film: minuscole e trattini, es. src/recensioni/the-shining.md
#     (diventerà la pagina movies/the-shining.html).
#  2. Copia le immagini in src/img/ con il prefisso scritto in "img":
#     <img>_sfondo.webp (fotogramma grande), <img>_poster.webp (locandina),
#     <img>_01.webp, <img>_02.webp ... (fotogrammi nel testo e nella gallery).
#  3. Compila i campi qui sotto e scrivi il testo dopo la riga "---".
#  Le righe che iniziano con # sono commenti: puoi cancellarle.
# =====================================================================

title: "Titolo del film"
date: 2026-12-28                 # data di pubblicazione (anno-mese-giorno)
img: "titolo_del_film"           # prefisso dei file immagine in src/img/
sottogenere: "Soprannaturale"    # es. Folk horror, Body horror, Slasher, Infetti, Creature...

regia: "Nome Regista"
sceneggiatura: ["Nome Sceneggiatore"]
anno: 2025
durata: 100                      # minuti
genere: ["Horror", "Drammatico"]
paese: ["Stati Uniti"]
cast: ["Attore Uno", "Attrice Due", "Attore Tre", "Attrice Quattro", "Attore Cinque", "Attrice Sei"]
castScheda: 6                    # quanti nomi del cast mostrare nella scheda
musiche: "Nome Compositore"      # facoltativo
fotografia: "Nome Direttore"     # facoltativo
uscita: {"data": "2025-10-31", "nota": "(USA)"}                # nella scheda laterale
uscitaArchivio: {"data": "2025-10-31", "nota": "uscita USA"}   # ordina la pagina Archivio

occhiello: "Due o tre frasi che riassumono il film e il giudizio: compaiono sotto il titolo e nella home."
estratto: "Facoltativo: versione breve dell'occhiello per le card. Se lo togli si usa l'occhiello."
descrizione: "Recensione di Titolo del film (2025) di Nome Regista: testo per Google e per le anteprime social."
parole: "titolo del film nome regista horror parole chiave per la ricerca paolo m"

# Facoltativi, solo se servono:
# titoloOriginale: "Titolo in lingua originale"
# titoloScheda: "Titolo mostrato nella scheda, se diverso"
# etichettaFilm: "Titolo originale (Regista, anno)"   # nella pagina Archivio
# altLocandina: "Locandina di ..."
---

Primo paragrafo della recensione. I paragrafi si separano con una riga vuota:
niente codice HTML, basta scrivere.

Secondo paragrafo.

{% fotogramma "titolo_del_film_01.webp", "Descrizione dell'immagine per chi non vede", "Didascalia che compare sotto il fotogramma." %}

Terzo paragrafo. Ogni fotogramma inserito qui compare anche nella Gallery.

{% spoiler "Da qui in avanti si rivelano i principali colpi di scena e il finale." %}

Tutto quello che sta tra "spoiler" ed "endspoiler" resta nascosto finché il lettore non lo apre.

{% fotogramma "titolo_del_film_02.webp", "Descrizione", "Didascalia." %}

Ultimo paragrafo. La firma "— P. M." viene aggiunta da sola.

{% endspoiler %}
