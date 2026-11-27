/* =========================================================
   L'ANTRO — configurazione di Eleventy
   Sorgenti in src/, sito generato in _site/ (da pubblicare).
   ========================================================= */
import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio",
              "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/* "2021-11-29" oppure Date -> Date in UTC (le date del front matter sono giorni, senza ora) */
function toDate(d) {
  if (d instanceof Date) return d;
  const [y, m, g] = String(d).slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, g));
}
const iso = (d) => toDate(d).toISOString().slice(0, 10);
const dataIt = (d) => { const x = toDate(d); return `${x.getUTCDate()} ${MESI[x.getUTCMonth()]} ${x.getUTCFullYear()}`; };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" }[c]));

/* dimensioni reali delle immagini, lette una volta sola */
const sizeCache = new Map();
function dims(file) {
  if (!sizeCache.has(file)) {
    const p = path.join("src", "img", file);
    try {
      const { width, height } = imageSize(fs.readFileSync(p));
      sizeCache.set(file, { width, height });
    } catch (e) {
      console.warn(`[l'antro] immagine non trovata: img/${file}`);
      sizeCache.set(file, { width: 1280, height: 720 });
    }
  }
  return sizeCache.get(file);
}

/* testo dell'articolo (senza front matter) letto dal file .md */
function sorgente(inputPath) {
  const raw = fs.readFileSync(inputPath, "utf8");
  return raw.replace(/^---[\s\S]*?\n---\s*/, "");
}

/* fotogrammi citati nell'articolo: {% fotogramma "file", "alt", "didascalia" %} */
function fotogrammi(inputPath) {
  const out = [];
  const re = /\{%\s*fotogramma\s+(.+?)\s*%\}/g;
  let m;
  while ((m = re.exec(sorgente(inputPath)))) {
    const [file, alt, didascalia] = JSON.parse("[" + m[1] + "]");
    out.push({ file, alt, didascalia });
  }
  return out;
}

/* minuti di lettura: 200 parole al minuto, fotogrammi esclusi */
function minutiLettura(inputPath) {
  const t = sorgente(inputPath)
    .replace(/\{%\s*fotogramma[\s\S]*?%\}/g, " ")
    .replace(/\{%\s*spoiler\s+"([^"]*)"\s*%\}/g, " $1 ")
    .replace(/\{%[\s\S]*?%\}/g, " ")
    .replace(/<[^>]+>/g, " ");
  const parole = t.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(parole / 200));
}

export default function (eleventyConfig) {
  /* ---------- file copiati così come sono ---------- */
  eleventyConfig.addPassthroughCopy({ "src/img": "img" });
  eleventyConfig.addPassthroughCopy({ "src/assets/css": "assets/css" });
  eleventyConfig.addPassthroughCopy({ "src/assets/js/main.js": "assets/js/main.js" });
  eleventyConfig.addPassthroughCopy({ "src/.nojekyll": ".nojekyll" });

  /* ---------- filtri ---------- */
  eleventyConfig.addFilter("dataIt", dataIt);
  eleventyConfig.addFilter("iso", iso);
  eleventyConfig.addFilter("rfc822", (d) => {
    const x = toDate(d);
    return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate(), 8, 0)).toUTCString().replace("GMT", "+0000");
  });
  /* Nei modelli Nunjucks l'escape HTML è già automatico: "esc" resta solo per leggibilità */
  eleventyConfig.addFilter("esc", (s) => s);
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v, null, 2));
  eleventyConfig.addFilter("dims", dims);
  eleventyConfig.addFilter("minuti", minutiLettura);
  eleventyConfig.addFilter("head", (arr, n) => (n < 0 ? arr.slice(n) : arr.slice(0, n)));
  eleventyConfig.addFilter("persone", (nomi) => (nomi || []).map((name) => ({ "@type": "Person", name })));
  eleventyConfig.addFilter("mappaPaesi", (arr) => (arr || []).map(paeseNorm));
  /* aggiunge una chiave a un oggetto (per costruire catalog.js) */
  eleventyConfig.addFilter("assegna", (obj, k, v) => { obj[k] = v; return ""; });
  eleventyConfig.addFilter("anno", () => new Date().getFullYear());
  /* nomi dei paesi uniformi per il filtro (USA -> Stati Uniti) */
  eleventyConfig.addFilter("paese", (p) => ({ USA: "Stati Uniti" }[p] || p));
  /* conteggi per i menu dei filtri di recensioni.html: [[valore, quante], …] */
  const conta = (arr, chiave) => {
    const m = new Map();
    for (const r of arr) { const k = chiave(r); m.set(k, (m.get(k) || 0) + 1); }
    return [...m.entries()];
  };
  const paeseNorm = (p) => ({ USA: "Stati Uniti" }[p] || p);
  eleventyConfig.addFilter("contaAnni", (arr) => conta(arr, (r) => r.data.anno).sort((a, b) => b[0] - a[0]));
  eleventyConfig.addFilter("contaPaesi", (arr) => conta(arr, (r) => paeseNorm(r.data.paese[0])).sort((a, b) => b[1] - a[1]));
  eleventyConfig.addFilter("contaRegisti", (arr) => {
    const cognome = (n) => n.split(" ").pop();
    return conta(arr, (r) => r.data.regia).sort((a, b) => (cognome(a[0]) < cognome(b[0]) ? -1 : cognome(a[0]) > cognome(b[0]) ? 1 : 0));
  });
  eleventyConfig.addFilter("perSlug", (coll, slug) => coll.find((r) => r.fileSlug === slug));
  /* "Titolo (Regista, anno)" */
  eleventyConfig.addFilter("etichetta", (d) => d.etichettaFilm || `${d.title} (${d.regia}, ${d.anno})`);
  /* tre correlate statiche (main.js le rimescola a ogni visita):
     prima lo stesso regista, poi lo stesso sottogenere, poi le recensioni più vicine nel tempo */
  eleventyConfig.addFilter("correlate", (coll, cur) => {
    const altri = coll.filter((r) => r.fileSlug !== cur.fileSlug)
      .sort((a, b) => Math.abs(a.date - cur.date) - Math.abs(b.date - cur.date));
    const peso = (r) => (r.data.regia === cur.data.regia ? 0 : r.data.sottogenere === cur.data.sottogenere ? 1 : 2);
    return altri.sort((a, b) => peso(a) - peso(b)).slice(0, 3);
  });

  /* ---------- shortcode dell'articolo ---------- */
  /* Un fotogramma su tre (il 2°, il 5°, l'8°…) ha la classe "wide" */
  const contatori = new Map();
  eleventyConfig.on("eleventy.before", () => contatori.clear());

  eleventyConfig.addShortcode("fotogramma", function (file, alt, didascalia) {
    const k = this.page.inputPath;
    const n = (contatori.get(k) || 0) + 1;
    contatori.set(k, n);
    const { width, height } = dims(file);
    const cls = n % 3 === 2 ? "article__figure article__figure--wide" : "article__figure";
    return `<figure class="${cls}">
<img src="../img/${esc(file)}" alt="${esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">
<figcaption>${esc(didascalia)}</figcaption>
</figure>`;
  });

  /* {% spoiler "Da qui in avanti si rivela il finale." %} … {% endspoiler %} */
  eleventyConfig.addPairedShortcode("spoiler", function (contenuto, nota) {
    const testo = (nota || "Da qui in avanti si rivelano la trama e il finale.").trim();
    return `<details class="spoiler">
<summary class="spoiler__summary">
<span class="spoiler__icon" aria-hidden="true">!</span>
<span class="spoiler__text">
<strong>La seconda parte contiene spoiler</strong>
<small>${esc(testo)} Tocca per continuare a leggere.</small>
</span>
</summary>
<div class="spoiler__body">

${contenuto.trim()}

</div>
</details>`;
  });

  /* ---------- collezioni ---------- */
  const recensioni = (api) => api.getFilteredByGlob("src/recensioni/*.md");

  /* ordine di pubblicazione, dalla più recente */
  eleventyConfig.addCollection("recensioni", (api) =>
    recensioni(api).sort((a, b) => b.date - a.date));

  /* archivio: ordine di uscita internazionale, dalla più recente */
  eleventyConfig.addCollection("archivio", (api) =>
    recensioni(api).sort((a, b) =>
      String(b.data.uscitaArchivio?.data || "").localeCompare(String(a.data.uscitaArchivio?.data || "")) || a.date - b.date));

  /* gallery: tutti i fotogrammi, dalla recensione più recente alla più vecchia */
  eleventyConfig.addCollection("fotogrammi", (api) => {
    const out = [];
    for (const r of recensioni(api).sort((a, b) => b.date - a.date)) {
      for (const f of fotogrammi(r.inputPath)) {
        out.push({ ...f, slug: r.fileSlug, recensione: r });
      }
    }
    return out;
  });

  /* Markdown: niente "virgolette intelligenti", HTML ammesso */
  eleventyConfig.amendLibrary("md", (md) => md.set({ html: true, typographer: false, linkify: false }));
}

export const config = {
  dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
  markdownTemplateEngine: "njk",
  htmlTemplateEngine: "njk",
  templateFormats: ["md", "njk"]
};
