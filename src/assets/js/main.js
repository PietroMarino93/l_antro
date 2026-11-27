/* =========================================================
   L'ANTRO — main.js
   Header · menu · ricerca · lightbox gallery · progress di lettura
   Lo stesso file serve tutte le pagine: ogni blocco
   controlla di avere gli elementi che gli servono prima di attivarsi.
   ========================================================= */
(function () {
  "use strict";

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------------------------------------------------
     1. Header allo scroll, back-to-top, barra di lettura
     --------------------------------------------------------- */
  const header   = $("#header");
  const toTop     = $("#toTop");
  const progress  = $("#readProgress");
  const progressBar = progress ? $("span", progress) : null;

  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-stuck", y > 40);
    if (toTop) toTop.hidden = y < 600;

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (max > 0 ? Math.min(y / max, 1) * 100 : 0) + "%";
    }
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ---------------------------------------------------------
     2. Menu mobile + voce attiva
     --------------------------------------------------------- */
  const burger = $("#burger");
  const nav    = $("#nav");

  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
  }
  if (burger && nav) {
    burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (e) => { if (e.target.closest(".nav__link")) setMenu(false); });
  }

  /* Evidenzia la voce di menu della sezione a schermo (solo home) */
  const links = $$(".nav__link").filter((a) => a.getAttribute("href").startsWith("#"));
  const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) =>
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id)
        );
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------------------------------------------------------
     3. Ricerca: su ogni pagina cerca SOLO tra le recensioni
        (titolo, titolo originale, regia, sceneggiatura, cast).
        Risultati in tendina; Invio porta a recensioni.html?q=…
        dove la griglia viene filtrata. recensioni.html?regista=…
        mostra i film di un regista (link dalle schede regista).
     --------------------------------------------------------- */
  const searchToggle = $("#searchToggle");
  const searchPanel  = $("#searchPanel");
  const searchInput  = $("#searchInput");
  const searchClose  = $("#searchClose");
  const searchForm   = $("#searchForm");
  const searchStatus = $("#searchStatus");
  const noResults    = $("#noResults");
  const CATALOG      = Array.isArray(window.LANTRO_REVIEWS) ? window.LANTRO_REVIEWS : [];
  const mainScript   = $('script[src$="assets/js/main.js"]');
  const BASE         = mainScript ? mainScript.getAttribute("src").replace("assets/js/main.js", "") : "";
  const onReviews    = /(^|\/)recensioni\.html$/.test(location.pathname);

  const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

  /* indice: per ogni recensione i campi cercabili già normalizzati */
  const INDEX = CATALOG.map((r) => ({
    r,
    fields: [
      ["title",    [r.title, r.original || ""].concat(r.alias || [])],
      ["director", [r.director]],
      ["cast",     r.cast || []],
      ["writers",  r.writers || []]
    ].map(([kind, values]) => ({
      kind,
      values: values.filter(Boolean).map((v) => ({ raw: v, n: " " + norm(v) + " " }))
    }))
  }));

  /* match: la frase cercata deve comparire all'inizio di una parola di un campo */
  function findMatches(raw) {
    const q = norm(raw);
    if (!q) return [];
    const needle = " " + q;
    const out = [];
    INDEX.forEach(({ r, fields }) => {
      for (const f of fields) {
        const hit = f.values.find((v) => v.n.includes(needle));
        if (hit) { out.push({ r, kind: f.kind, who: hit.raw }); return; }
      }
    });
    return out;
  }

  function hint(m) {
    if (m.kind === "writers") return "sceneggiatura di " + m.who;
    if (m.kind === "cast")    return "con " + m.who;
    return "regia di " + m.r.director;
  }

  /* tendina dei risultati nel pannello di ricerca */
  let resultsBox = null;
  if (searchPanel) {
    resultsBox = document.createElement("ul");
    resultsBox.className = "search-results";
    resultsBox.id = "searchResults";
    resultsBox.hidden = true;
    $(".search-panel__inner", searchPanel).appendChild(resultsBox);
  }

  function renderDropdown(raw) {
    if (!resultsBox) return;
    const q = raw.trim();
    if (!q) {
      resultsBox.hidden = true; resultsBox.innerHTML = "";
      if (searchStatus) searchStatus.textContent = "";
      return;
    }
    const matches = findMatches(q);
    if (searchStatus) {
      searchStatus.textContent = matches.length
        ? `${matches.length} recension${matches.length === 1 ? "e" : "i"} per “${q}”.`
        : `Nessuna recensione per “${q}”.`;
    }
    if (onReviews) { resultsBox.hidden = true; return; }   // qui filtra direttamente la griglia
    const shown = matches.slice(0, 8);
    resultsBox.innerHTML = shown.map((m) => `
      <li><a class="search-result" href="${BASE}movies/${m.r.slug}.html">
        <img src="${BASE}img/${m.r.img}_sfondo.webp" alt="" width="96" height="54" loading="lazy" decoding="async">
        <span><strong>${escHtml(m.r.title)}</strong> <em>(${m.r.year})</em><br>
        <small>${escHtml(hint(m))}</small></span></a></li>`).join("") +
      (matches.length > shown.length
        ? `<li><a class="search-result search-result--all" href="${BASE}recensioni.html?q=${encodeURIComponent(q)}">Vedi tutte le ${matches.length} recensioni →</a></li>`
        : "");
    resultsBox.hidden = !matches.length;
  }

  /* filtro della griglia in recensioni.html */
  const reviewCards = onReviews ? $$("#reviewGrid .card") : [];
  const slugOf = (card) => {
    const a = card.querySelector('a[href*="movies/"]');
    return a ? a.getAttribute("href").replace(/^.*movies\//, "").replace(/\.html$/, "") : "";
  };
  const filterNote = onReviews ? document.createElement("p") : null;
  if (filterNote) {
    filterNote.className = "filter-note";
    filterNote.hidden = true;
    const grid = $("#reviewGrid");
    if (grid) grid.parentNode.insertBefore(filterNote, grid);
  }

  /* "Nessun risultato" tiene conto sia della ricerca (.is-filtered) sia dei filtri (.is-off) */
  function updateEmpty() {
    if (!onReviews || !noResults) return;
    noResults.hidden = reviewCards.some((c) =>
      !c.classList.contains("is-filtered") && !c.classList.contains("is-off"));
  }

  function filterGrid(slugs, label) {
    if (!onReviews) return;
    reviewCards.forEach((c) => c.classList.toggle("is-filtered", !!slugs && !slugs.has(slugOf(c))));
    const n = slugs ? reviewCards.filter((c) => slugs.has(slugOf(c))).length : reviewCards.length;
    updateEmpty();
    if (filterNote) {
      filterNote.hidden = !slugs;
      if (slugs) filterNote.innerHTML = `${label} · ${n} recension${n === 1 ? "e" : "i"} · <a href="recensioni.html">mostra tutte</a>`;
    }
  }

  function applyQuery(raw) {
    renderDropdown(raw);
    if (!onReviews) return;
    const q = raw.trim();
    if (!q) { filterGrid(null); return; }
    filterGrid(new Set(findMatches(q).map((m) => m.r.slug)), `Risultati per “${escHtml(q)}”`);
  }

  function openSearch(open) {
    if (!searchPanel || !searchToggle) return;
    searchPanel.hidden = !open;
    searchToggle.setAttribute("aria-expanded", String(open));
    searchToggle.setAttribute("aria-label", open ? "Chiudi la ricerca" : "Apri la ricerca");
    if (open) { searchInput.focus(); }
    else { searchInput.value = ""; applyQuery(""); searchToggle.focus(); }
  }

  if (searchToggle && searchPanel) {
    searchToggle.addEventListener("click", () => openSearch(searchPanel.hidden));
    searchClose.addEventListener("click", () => openSearch(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !searchPanel.hidden) openSearch(false);
    });

    let debounce;
    searchInput.addEventListener("input", (e) => {
      clearTimeout(debounce);
      const value = e.target.value;
      debounce = setTimeout(() => applyQuery(value), 100);
    });

    /* Invio: su recensioni.html filtra in pagina, altrove va a recensioni.html?q= */
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = searchInput.value.trim();
      if (!q) return;
      if (onReviews) {
        applyQuery(q);
        history.replaceState(null, "", "?q=" + encodeURIComponent(q));
        const grid = $("#reviewGrid");
        if (grid) grid.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        location.href = BASE + "recensioni.html?q=" + encodeURIComponent(q);
      }
    });
  }

  /* Parametri da URL su recensioni.html: ?q=mia+goth  oppure  ?regista=Ti%20West */
  if (onReviews) {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    const regista = params.get("regista");
    if (regista) {
      const slugs = new Set(CATALOG.filter((r) => r.director === regista).map((r) => r.slug));
      filterGrid(slugs, `Film diretti da <strong>${escHtml(regista)}</strong>`);
    } else if (q && searchInput) {
      openSearch(true);
      searchInput.value = q;
      applyQuery(q);
    }
  }

  /* ---------------------------------------------------------
     4. Lightbox della gallery
     --------------------------------------------------------- */
  const lightbox   = $("#lightbox");
  const lbFigure   = $("#lightboxFigure");
  const lbTitle    = $("#lightboxTitle");
  let lastFocused = null;
  let currentShot = -1;

  const visibleShots = () =>
    $$(".js-zoom").filter((btn) => {
      const cl = btn.closest(".shot").classList;
      return !cl.contains("is-filtered") && !cl.contains("is-off") && !cl.contains("is-more");
    });

  function showShot(index) {
    const shots = visibleShots();
    if (!shots.length) return;
    currentShot = (index + shots.length) % shots.length;
    const btn = shots[currentShot];
    const caption = btn.dataset.caption || "";

    const img = document.createElement("img");
    img.src = btn.dataset.full;
    img.alt = caption;
    img.decoding = "async";

    const cap = document.createElement("figcaption");
    cap.textContent = shots.length > 1
      ? `${caption} — ${currentShot + 1} di ${shots.length} (usa ← →)`
      : caption;

    lbTitle.textContent = caption || "Immagine";
    lbFigure.replaceChildren(img, cap);
  }

  function openLightbox(btn) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    showShot(visibleShots().indexOf(btn));
    lightbox.hidden = false;
    document.body.classList.add("is-locked");
    $("#lightboxClose").focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lbFigure.replaceChildren();
    document.body.classList.remove("is-locked");
    if (lastFocused) lastFocused.focus();
  }

  document.addEventListener("click", (e) => {
    const zoom = e.target.closest(".js-zoom");
    if (zoom) { e.preventDefault(); openLightbox(zoom); return; }
    if (e.target.closest("[data-close]")) closeLightbox();
  });

  /* ---------------------------------------------------------
     5. Tastiera: Esc, frecce, focus trap nella lightbox
     --------------------------------------------------------- */
  document.addEventListener("keydown", (e) => {
    const lbOpen = lightbox && !lightbox.hidden;

    if (e.key === "Escape") {
      if (lbOpen) return closeLightbox();
      if (searchPanel && !searchPanel.hidden) return openSearch(false);
      if (nav && nav.classList.contains("is-open")) return setMenu(false);
    }
    if (!lbOpen) return;

    if (e.key === "ArrowRight") { e.preventDefault(); showShot(currentShot + 1); }
    if (e.key === "ArrowLeft")  { e.preventDefault(); showShot(currentShot - 1); }

    if (e.key === "Tab") {
      const focusables = $$('button, [href], input, [tabindex]:not([tabindex="-1"])', lightbox)
        .filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last  = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------------------------------------------------
     6. Fallback immagini: poster generato se la rete non risponde
     --------------------------------------------------------- */
  const PALETTES = [
    ["#2b0a0c", "#E50914"], ["#0d1b2a", "#3d5a80"], ["#1b1005", "#c47f1a"],
    ["#0f1f14", "#2f8f5b"], ["#1a0f24", "#7b3fa0"], ["#241206", "#d0562a"]
  ];
  function placeholder(seedText, w, h) {
    let seed = 0;
    for (let i = 0; i < seedText.length; i++) seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0;
    const [a, b] = PALETTES[seed % PALETTES.length];
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>` +
      `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
      `<rect x="${w * .5 - 26}" y="${h * .5 - 20}" width="52" height="40" rx="4" fill="#000" opacity=".4"/>` +
      `<path d="M${w * .5 + 26} ${h * .5 - 10}l16-10v40l-16-10z" fill="#000" opacity=".4"/></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG" || img.dataset.fallback) return;
    img.dataset.fallback = "1";                 // evita loop infiniti
    img.src = placeholder(img.alt || img.src, +(img.getAttribute("width") || 800),
                                              +(img.getAttribute("height") || 450));
  }, true);                                     // capture: l'evento error non fa bubbling

  /* ---------------------------------------------------------
     6b. "Continua a leggere": tre recensioni a caso,
         prima quelle dello stesso regista (catalogo in catalog.js).
         Senza JS restano le tre schede statiche nell'HTML.
     --------------------------------------------------------- */
  const relatedGrid = $("#relatedGrid");
  const catalog = window.LANTRO_REVIEWS;
  if (relatedGrid && Array.isArray(catalog)) {
    const slug = decodeURIComponent(location.pathname.split("/").pop() || "").replace(/\.html$/, "");
    const current = catalog.find((r) => r.slug === slug);
    if (current) {
      const shuffle = (arr) => {
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
      };
      const others = catalog.filter((r) => r.slug !== slug);
      const same = shuffle(others.filter((r) => r.director === current.director));
      const rest = shuffle(others.filter((r) => r.director !== current.director));
      const picks = same.concat(rest).slice(0, 3);
      relatedGrid.innerHTML = picks.map((r) => `
        <article class="card">
          <a class="card__media" href="${r.slug}.html" tabindex="-1" aria-hidden="true">
            ${r.sub ? `<span class="badge">${escHtml(r.sub)}</span>` : ""}
            <img src="../img/${r.img}_sfondo.webp" alt="${escHtml(r.title)}" width="800" height="450" loading="lazy" decoding="async">
          </a>
          <p class="card__kicker"><time datetime="${r.date}">${r.label}</time> · Paolo M.</p>
          <h3 class="card__title"><a href="${r.slug}.html">${escHtml(r.title)}</a></h3>
          <p class="card__meta"><span>regia di ${escHtml(r.director)}</span><span class="dot" aria-hidden="true"></span><span>${r.year}</span>${r.readMin ? `<span class="dot" aria-hidden="true"></span><span>${r.readMin} min di lettura</span>` : ""}</p>
        </article>`).join("");
    }
  }

  /* ---------------------------------------------------------
     6c. Filtri di recensioni.html: sottogenere (chip), decennio,
         paese, regista, ordinamento. Lavorano sui data-* delle card
         e si sommano alla ricerca (?q=, ?regista=).
     --------------------------------------------------------- */
  const filters = $("#filters");
  const grid = $("#reviewGrid");
  if (onReviews && filters && grid) {
    const chips   = $$(".chip", filters);
    const fYear = $("#fYear"), fCountry = $("#fCountry"), fDirector = $("#fDirector"), fSort = $("#fSort");
    const fReset  = $("#fReset"), fCount = $("#filtersCount");
    let sub = "";

    function applyFilters() {
      const year = fYear.value, ctry = fCountry.value, dir = fDirector.value;
      reviewCards.forEach((c) => {
        const ok = (!sub  || c.dataset.sub === sub) &&
                   (!year || c.dataset.year === year) &&
                   (!ctry || c.dataset.country === ctry) &&
                   (!dir  || c.dataset.director === dir);
        c.classList.toggle("is-off", !ok);
      });
      const active = !!(sub || year || ctry || dir);
      const n = reviewCards.filter((c) => !c.classList.contains("is-off") && !c.classList.contains("is-filtered")).length;
      fReset.hidden = !active && fSort.value === "new";
      fCount.textContent = active ? `${n} recension${n === 1 ? "e" : "i"} corrispond${n === 1 ? "e" : "ono"} ai filtri.` : "";
      updateEmpty();
    }

    function applySort() {
      const by = fSort.value;
      const cmp = {
        new:  (a, b) => b.dataset.date.localeCompare(a.dataset.date),
        old:  (a, b) => a.dataset.date.localeCompare(b.dataset.date),
        year: (a, b) => (b.dataset.year - a.dataset.year) || b.dataset.date.localeCompare(a.dataset.date),
        az:   (a, b) => a.dataset.title.localeCompare(b.dataset.title, "it", { sensitivity: "base" })
      }[by];
      reviewCards.slice().sort(cmp).forEach((c) => grid.appendChild(c));
      applyFilters();
    }

    chips.forEach((chip) => chip.addEventListener("click", () => {
      sub = chip.dataset.sub;
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", String(on));
      });
      applyFilters();
    }));
    [fYear, fCountry, fDirector].forEach((s) => s.addEventListener("change", applyFilters));
    fSort.addEventListener("change", applySort);
    fReset.addEventListener("click", () => {
      fYear.value = fCountry.value = fDirector.value = "";
      fSort.value = "new";
      sub = "";
      chips.forEach((c, i) => { c.classList.toggle("is-on", i === 0); c.setAttribute("aria-pressed", String(i === 0)); });
      applySort();
    });
  }

  /* ---------------------------------------------------------
     6d. Gallery: filtro per film e caricamento a blocchi
     --------------------------------------------------------- */
  const gFilm = $("#gFilm");
  const galleryGrid = $("#galleryGrid");
  if (gFilm && galleryGrid) {
    const STEP = 36;
    const shots = $$(".shot", galleryGrid);
    const more = $("#galleryMore");
    const gCount = $("#galleryCount");
    let limit = STEP;

    function renderGallery() {
      const film = gFilm.value;
      const matching = shots.filter((s) => !film || s.dataset.film === film);
      shots.forEach((s) => s.classList.toggle("is-off", !!film && s.dataset.film !== film));
      matching.forEach((s, i) => s.classList.toggle("is-more", !film && i >= limit));
      if (film) shots.forEach((s) => s.classList.remove("is-more"));
      more.hidden = !!film || limit >= matching.length;
      gCount.textContent = film
        ? `${matching.length} fotogramm${matching.length === 1 ? "a" : "i"} da ${gFilm.options[gFilm.selectedIndex].text}.`
        : "";
    }
    gFilm.addEventListener("change", () => { limit = STEP; renderGallery(); });
    more.addEventListener("click", () => {
      const firstNew = shots.filter((s) => s.classList.contains("is-more"))[0];
      limit += STEP; renderGallery();
      const btn = firstNew && $(".shot__btn", firstNew);
      if (btn) btn.focus({ preventScroll: true });
    });
    renderGallery();
  }

  /* ---------------------------------------------------------
     6e. Condivisione della recensione
     --------------------------------------------------------- */
  const shareBox = $(".share");
  if (shareBox) {
    const canon = $('link[rel="canonical"]');
    const url = canon && !/lantro\.example/.test(canon.href) ? canon.href : location.href.split("#")[0];
    const title = document.title;
    const enc = encodeURIComponent;
    const hrefs = {
      whatsapp: `https://wa.me/?text=${enc(title + " " + url)}`,
      x:        `https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`
    };
    $$("[data-share]", shareBox).forEach((el) => {
      const kind = el.dataset.share;
      if (hrefs[kind]) { el.href = hrefs[kind]; return; }
      if (kind === "copy") {
        el.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(url);
            el.textContent = "Link copiato";
          } catch (err) {
            el.textContent = "Copia non riuscita";
          }
          el.classList.add("is-done");
          setTimeout(() => { el.textContent = "Copia link"; el.classList.remove("is-done"); }, 2200);
        });
      }
    });
  }

  /* ---------------------------------------------------------
     6f. Home, "Dall'archivio": una recensione a caso
         pubblicata almeno due anni fa
     --------------------------------------------------------- */
  const vault = $("#vault");
  if (vault && Array.isArray(catalog) && catalog.length) {
    const cutoff = new Date();
    cutoff.setFullYear(cutoff.getFullYear() - 2);
    const pool = catalog.filter((r) => new Date(r.date) < cutoff && r.excerpt);
    if (pool.length) {
      const r = pool[Math.floor(Math.random() * pool.length)];
      const href = `movies/${r.slug}.html`;
      const bg = $("#vaultBg");
      if (bg) bg.style.backgroundImage = `url('img/${r.img}_sfondo.webp')`;
      vault.innerHTML = `
        <a class="vault__poster" href="${href}" tabindex="-1" aria-hidden="true">
          <img src="img/${r.img}_poster.webp" alt="" width="440" height="660" loading="lazy" decoding="async">
        </a>
        <div class="vault__text">
          <p class="vault__eyebrow">Dall'archivio</p>
          <h2 class="vault__title" id="vault-title"><a href="${href}">${escHtml(r.title)}</a></h2>
          <p class="vault__meta">regia di ${escHtml(r.director)} · ${r.year} · recensione del ${r.label}</p>
          <p class="vault__excerpt">${escHtml(r.excerpt)}</p>
          <a class="btn btn--ghost btn--sm" href="${href}">
            Rileggi la recensione
            <svg width="16" height="16" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
          </a>
        </div>`;
    }
  }

  /* ---------------------------------------------------------
     6g. Footer: le ultime quattro recensioni dal catalogo
         (nell'HTML c'è già una copia statica)
     --------------------------------------------------------- */
  const footerLatest = $("#footerLatest");
  if (footerLatest && Array.isArray(catalog)) {
    footerLatest.innerHTML = catalog.slice(0, 4).map((r) =>
      `<li><a href="${BASE}movies/${r.slug}.html">${escHtml(r.title)} <span>${r.year}</span></a></li>`).join("");
  }

  /* ---------------------------------------------------------
     7. Anno corrente nel footer
     --------------------------------------------------------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
