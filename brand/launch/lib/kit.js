/* Paypadi launch kit helpers. Plain browser JavaScript, no build step.
   Needs lib/logo.js and lib/qrcode.js loaded first. */
(function () {
  const L = window.PAYPADI_LOGO;
  const C = {
    amber: "#F39200", ink: "#1A1714", cream: "#F5F3F1", espresso: "#150E07",
    white: "#FFFFFF", ground: "#F4F1EC", sand: "#E8E2D8", amberStrong: "#FFA41F",
  };

  const paths = (list, fill) => list.map((d) => `<path fill="${fill}" d="${d}"/>`).join("");

  /** The "p" on its own. */
  function symbol(color = C.ink, attrs = "") {
    return `<svg class="logo" viewBox="${L.symbol.viewBox}" ${attrs} role="img" aria-label="Paypadi">${paths(L.symbol.paths, color)}</svg>`;
  }
  /** Symbol + wordmark lockup. */
  function lockup(color = C.ink, attrs = "") {
    return `<svg class="logo" viewBox="${L.lockup.viewBox}" ${attrs} role="img" aria-label="Paypadi">${paths(L.lockup.paths, color)}</svg>`;
  }
  /** "paypadi" alone. */
  function wordmark(color = C.ink, attrs = "") {
    return `<svg class="logo" viewBox="${L.wordmark.viewBox}" ${attrs} role="img" aria-label="Paypadi">${paths(L.wordmark.paths, color)}</svg>`;
  }
  /** App mark: ink symbol at 78% on an amber rounded square (radius 24%). */
  function mark(attrs = "", bg = C.amber, fg = C.ink) {
    return `<svg class="logo" viewBox="0 0 100 100" ${attrs} role="img" aria-label="Paypadi"><rect width="100" height="100" rx="24" fill="${bg}"/><g transform="translate(11 11) scale(.78)">${paths(L.symbol.paths, fg)}</g></svg>`;
  }
  /** Raw symbol path data, for composing inside other SVGs. */
  const symbolPaths = (fill) => paths(L.symbol.paths, fill);

  /** QR code as one crisp SVG path. Always ink on white in print.
      ecl Q (25% recovery) survives scuffs on a bus seat. */
  function qr(text, { ecl = "Q", fg = C.ink, bg = C.white, quiet = 4, attrs = "" } = {}) {
    const q = window.qrcode(0, ecl);
    q.addData(text, "Byte");
    q.make();
    const n = q.getModuleCount();
    const size = n + quiet * 2;
    let d = "";
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (q.isDark(r, c)) {
          let run = 1;
          while (c + run < n && q.isDark(r, c + run)) run++;
          d += `M${c + quiet} ${r + quiet}h${run}v1h-${run}z`;
          c += run;
        } else c++;
      }
    }
    return {
      modules: n,
      svg: `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" ${attrs} role="img" aria-label="QR code">${bg === "none" ? "" : `<rect width="${size}" height="${size}" fill="${bg}"/>`}<path fill="${fg}" d="${d}"/></svg>`,
    };
  }

  /** Stripe bullet: the two bars of the cut "p", used between stops. */
  function bullet(color = "currentColor") {
    return `<svg viewBox="0 0 16 10" aria-hidden="true"><rect y="0" width="16" height="3.6" fill="${color}"/><rect y="6.4" width="16" height="3.6" fill="${color}"/></svg>`;
  }
  const STOPS = ["CMS", "Obalende", "Yaba", "Unilag gate", "Ojuelegba", "Oshodi", "Ikeja Along", "Berger", "Iyana Ipaja", "Lekki Phase 1"];
  function stops(list = STOPS, { upper = false } = {}) {
    return `<span class="stops">${list.map((s) => `${bullet()}<span>${upper ? s.toUpperCase() : s}</span>`).join("")}</span>`;
  }

  /** Shrink an element's font until it fits its box on one line. */
  function fit(el, { min = 4 } = {}) {
    const style = getComputedStyle(el);
    let size = parseFloat(style.fontSize);
    el.style.whiteSpace = "nowrap";
    while ((el.scrollWidth > el.clientWidth + 0.5) && size > min) {
      size *= 0.97;
      el.style.fontSize = size + "px";
    }
  }

  /** SVG text that fills a set width exactly: <text data-fitw="60" font-size="10">.
      Sign writers fill the board; so do we. data-maxsize caps the growth. */
  function fitSvgText(root = document) {
    root.querySelectorAll("text[data-fitw]").forEach((t) => {
      const want = parseFloat(t.dataset.fitw);
      const size = parseFloat(t.getAttribute("font-size"));
      let len = t.getComputedTextLength();
      if (!len) {
        // Text inside <mask> or <defs> is never laid out: measure a visible copy.
        const probe = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        probe.setAttribute("style", "position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:visible");
        const copy = t.cloneNode(true);
        probe.appendChild(copy); document.body.appendChild(probe);
        len = copy.getComputedTextLength();
        probe.remove();
      }
      if (!len) return;
      let next = size * (want / len);
      if (t.dataset.maxsize) next = Math.min(next, parseFloat(t.dataset.maxsize));
      t.setAttribute("font-size", next.toFixed(3));
    });
  }

  /** Stacked display lines, sign-writer style: every line fills the same width.
      <g data-stack="id" data-y="20" data-gap="3"> holds <text data-fitw data-cap> lines (no y needed).
      A line with data-band='{"fill":"#1A1714","pad":[4,4],"x":-3,"w":216}' gets a full band behind it.
      Anything marked data-follow="id" data-offset="6" is moved to sit that far below the stack. */
  const CAP = { Danfo: 0.716, "Archivo Expanded": 0.686, Archivo: 0.686 };
  function layoutStacks(root = document) {
    root.querySelectorAll("g[data-stack]").forEach((g) => {
      let y = parseFloat(g.dataset.y || "0");
      const gap = parseFloat(g.dataset.gap || "0");
      [...g.children].filter((t) => t.tagName.toLowerCase() === "text").forEach((t, i) => {
        const size = parseFloat(t.getAttribute("font-size"));
        const cap = parseFloat(t.dataset.cap || CAP[t.getAttribute("font-family")] || 0.716);
        const band = t.dataset.band ? JSON.parse(t.dataset.band) : null;
        if (band && i > 0) y += band.pad[0];
        const base = y + size * cap;
        t.setAttribute("y", base.toFixed(3));
        if (band) {
          const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
          r.setAttribute("x", band.x); r.setAttribute("width", band.w);
          r.setAttribute("y", (base - size * cap - band.pad[0]).toFixed(3));
          r.setAttribute("height", (size * cap + band.pad[0] + band.pad[1]).toFixed(3));
          r.setAttribute("fill", band.fill);
          g.insertBefore(r, g.firstChild);
          y = base + band.pad[1] + gap;
        } else y = base + gap;
      });
      const end = y - gap;
      g.dataset.end = end;
      const id = g.dataset.stack;
      root.querySelectorAll(`[data-follow="${id}"]`).forEach((el) => {
        el.setAttribute("transform", `translate(${parseFloat(el.dataset.x || "0")} ${(end + parseFloat(el.dataset.offset || "0")).toFixed(3)})`);
      });
    });
  }

  /** A route line in SVG: stops separated by the two-bar stripe bullet.
      <g data-stops="CMS|Obalende|Yaba" data-size="3" data-fill="#F39200" data-x="0" data-y="0" data-upper="1" data-repeat="2"> */
  function layoutStopRows(root = document) {
    const NS = "http://www.w3.org/2000/svg";
    root.querySelectorAll("g[data-stops]").forEach((g) => {
      const size = parseFloat(g.dataset.size), fill = g.dataset.fill, upper = g.dataset.upper === "1";
      let list = g.dataset.stops.split("|");
      const rep = parseInt(g.dataset.repeat || "1", 10);
      list = Array.from({ length: rep }, () => list).flat();
      let x = parseFloat(g.dataset.x || "0");
      const y = parseFloat(g.dataset.y || "0");
      const bw = size * 0.9, gap = size * 0.55;
      for (const stop of list) {
        const b1 = document.createElementNS(NS, "rect"), b2 = document.createElementNS(NS, "rect");
        for (const [r, dy] of [[b1, -size * 0.62], [b2, -size * 0.62 + size * 0.36]]) {
          r.setAttribute("x", x.toFixed(3)); r.setAttribute("y", (y + dy).toFixed(3));
          r.setAttribute("width", bw.toFixed(3)); r.setAttribute("height", (size * 0.2).toFixed(3)); r.setAttribute("fill", fill);
          g.appendChild(r);
        }
        x += bw + gap;
        const t = document.createElementNS(NS, "text");
        t.setAttribute("x", x.toFixed(3)); t.setAttribute("y", y);
        t.setAttribute("font-family", "Archivo"); t.setAttribute("font-weight", "700");
        t.setAttribute("font-size", size); t.setAttribute("fill", fill);
        t.setAttribute("letter-spacing", (size * 0.04).toFixed(3));
        t.textContent = upper ? stop.toUpperCase() : stop;
        g.appendChild(t);
        x += t.getComputedTextLength() + gap * 1.3;
      }
    });
  }

  /** mm to CSS px */
  const mm = (v) => v * 96 / 25.4;

  /** ?only=<name> shows one artboard alone, sized as the page. The renderer uses this for PDFs. */
  function isolate() {
    const only = new URLSearchParams(location.search).get("only");
    if (!only) return;
    document.body.classList.add("only");
    let found = null;
    document.querySelectorAll("section.art").forEach((s) => {
      if (s.dataset.name === only) found = s; else s.remove();
    });
    if (!found) return;
    const r = found.getBoundingClientRect();
    const st = document.createElement("style");
    st.textContent = `@page { size: ${r.width}px ${r.height}px; margin: 0 } html,body{width:${r.width}px;height:${r.height}px;overflow:hidden}`;
    document.head.appendChild(st);
  }

  /** Call once a page has built its artboards. */
  async function ready() {
    isolate();
    await document.fonts.ready;
    document.querySelectorAll("[data-fit]").forEach((el) => fit(el));
    fitSvgText();
    layoutStacks();
    layoutStopRows();
    window.__ready = true;
  }

  window.K = { C, symbol, lockup, wordmark, mark, symbolPaths, qr, bullet, stops, STOPS, fit, fitSvgText, layoutStacks, layoutStopRows, mm, ready };
})();
