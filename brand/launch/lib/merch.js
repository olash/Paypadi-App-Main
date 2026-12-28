/* Merch artwork. Every function returns an SVG string whose viewBox is in millimetres
   at production size, so the same art goes to the printer (pieces/merch.html print
   artboards) and onto the flat mockups.

   Colours are kept to what a Lagos screen printer does cheaply:
   1 colour (ink) on amber garments, 2 colours (amber + cream) on ink garments.
   "Knockout" means the garment colour shows through the print. */
(function () {
  const { C } = window.K;
  const L = window.PAYPADI_LOGO;
  const lockup = (h, fill) => `<g transform="scale(${h / 142.297})">${L.lockup.paths.map((d) => `<path transform="translate(166.806 12.5)" fill="${fill}" d="${d}"/>`).join("")}</g>`;
  const sym = (fill) => window.K.symbolPaths(fill);
  const D = (x, y, s, fill, w, extra = "") => `<text x="${x}" y="${y}" font-family="Danfo" font-size="${s}" fill="${fill}" ${w ? `data-fitw="${w}"` : ""} ${extra}>`;
  const A = (x, y, s, fill, weight = 700, extra = "") => `<text x="${x}" y="${y}" font-family="Archivo" font-weight="${weight}" font-size="${s}" fill="${fill}" ${extra}>`;
  const bullets = (x, y, w, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${w * 0.225}" fill="${fill}"/><rect x="${x}" y="${y + w * 0.4}" width="${w}" height="${w * 0.225}" fill="${fill}"/>`;
  const svg = (w, h, body, extra = "") => `<svg viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" ${extra} style="display:block;overflow:visible">${body}</svg>`;
  const stopLine = (stops, x, y, size, fill, gap = 0.5) => {
    // Stops joined by stripe bullets, as one text run per stop.
    return `<text x="${x}" y="${y}" font-family="Archivo" font-weight="700" font-size="${size}" fill="${fill}" letter-spacing="${size * 0.08}">${stops.map((s) => s.toUpperCase()).join(" \u2009\u2550\u2009 ")}</text>`;
  };

  /** Tee back, 300 x 380 mm. One colour: ink on amber, with a knockout band. */
  let uid = 0;
  function teeBack(ink = C.ink, ground = "none") {
    const w = 300, h = 380, id = `tbk${uid++}`;
    return svg(w, h, `
      ${ground !== "none" ? `<rect width="${w}" height="${h}" fill="${ground}"/>` : ""}
      <mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="0" width="${w + 20}" height="${h}"><rect x="-10" width="${w + 20}" height="${h}" fill="#fff"/>${D(16, 214, 80, "#000", 268)}NO WAHALA.</text></mask>
      ${A(0, 16, 11, ink, 700, `letter-spacing="1.6"`)}BORN ON THE DANFO \u2009\u2550\u2009 LAGOS</text>
      ${D(-1.5, 112, 80, ink, 303)}NO CHANGE?</text>
      <rect x="0" y="130" width="${w}" height="104" fill="${ink}" mask="url(#${id})"/>
      ${stopLine(["CMS", "Obalende", "Yaba", "Ojuelegba", "Oshodi"], 0, 268, 12.6, ink)}
      <rect x="0" y="290" width="${w}" height="3" fill="${ink}"/>
      ${A(0, 318, 14, ink, 600)}Pay your ride in one tap.</text>
      <g transform="translate(0 340)">${lockup(30, ink)}</g>`);
  }
  /** Tee front left chest, 90 x 90 mm: the symbol alone. */
  function teeChest(ink = C.ink) {
    return svg(90, 90, `<g transform="scale(.9)">${sym(ink)}</g>`);
  }

  /** "Born on the danfo" tee front, 280 x 230 mm. Full colour (DTF transfer) on cream. */
  function bornFront() {
    const bus = window.Stickers.LIST.find((s) => s.id === "05-danfo");
    return svg(280, 230, `
      <g transform="translate(16 0) scale(2.6)">${bus.art}</g>
      ${D(140, 175, 40, C.ink, 276, 'text-anchor="middle"')}BORN ON THE DANFO</text>
      ${A(140, 205, 11, C.ink, 700, 'text-anchor="middle" letter-spacing="2"')}PAYPADI \u2009\u2550\u2009 LAGOS \u2009\u2550\u2009 2026</text>`);
  }

  /** Street-team bib, back panel 360 x 420 mm. Two colours on amber mesh: ink + white (QR panel). */
  function vestBack(qrText) {
    const q = window.K.qr(qrText, { ecl: "M", attrs: `x="232" y="262" width="110" height="110"` });
    return svg(360, 420, `
      ${A(180, 34, 22, C.ink, 700, 'text-anchor="middle" letter-spacing="3"')}ASK ME ABOUT</text>
      ${D(180, 118, 90, C.ink, 340, 'text-anchor="middle"')}PAYPADI</text>
      <rect x="-30" y="140" width="420" height="72" fill="${C.ink}"/>
      ${D(180, 192, 42, C.amber, 320, 'text-anchor="middle"')}\u20A65 FLAT. EVERY FARE.</text>
      ${A(18, 266, 21, C.ink, 700)}Riders:</text>
      ${A(18, 292, 17, C.ink, 500)}pay any danfo,</text>
      ${A(18, 314, 17, C.ink, 500)}keke or cab in one tap.</text>
      ${A(18, 352, 21, C.ink, 700)}Drivers:</text>
      ${A(18, 378, 17, C.ink, 500)}every fare lands in full.</text>
      <rect x="226" y="256" width="122" height="122" rx="8" fill="#FFFFFF"/>${q.svg}
      ${A(287, 400, 10.5, C.ink, 700, 'text-anchor="middle" letter-spacing="1"')}SCAN TO GET THE APP</text>`);
  }
  function vestFront() {
    return svg(150, 40, `<g>${lockup(30, C.ink)}</g>`);
  }

  /** Cap: front panel embroidery 55 x 55 mm, side 46 x 14 mm. One thread colour. */
  const capFront = (thread = C.ink) => svg(55, 55, `<g transform="scale(.55)">${sym(thread)}</g>`);
  const capSide = (thread = C.ink) => svg(46, 14, `${D(0, 12, 14, thread, 46, `style="font-variation-settings:'ELSH' 100"`)}OWA O!</text>`);

  /** Tote, 300 x 340 mm print on natural canvas. One colour: ink. A route board. */
  function tote(ink = C.ink) {
    const stops = ["CMS", "Obalende", "Yaba", "Unilag gate", "Ojuelegba", "Oshodi", "Ikeja Along", "Berger"];
    const rows = stops.map((s, i) => {
      const y = 50 + i * 33;
      return `${bullets(0, y - 17, 18, ink)}${D(28, y, 30, ink, 0)}${s.toUpperCase()}</text>`;
    }).join("");
    return svg(300, 340, `
      ${A(0, 12, 11, ink, 700, 'letter-spacing="1.6"')}EVERY STOP \u2009\u2550\u2009 ONE TAP</text>
      <rect x="0" y="20" width="300" height="3" fill="${ink}"/>
      ${rows}
      <rect x="0" y="${50 + 8 * 33 - 12}" width="300" height="3" fill="${ink}"/>
      <g transform="translate(0 ${50 + 8 * 33 + 6})">${lockup(24, ink)}</g>`);
  }

  /** Paper hand fan, 220 mm circle, two sides. Full colour. Back carries the app QR. */
  function fanFront() {
    return svg(220, 220, `
      <circle cx="110" cy="110" r="110" fill="${C.amber}"/>
      <clipPath id="fanclip"><circle cx="110" cy="110" r="110"/></clipPath>
      <g clip-path="url(#fanclip)">
        <rect x="0" y="112" width="220" height="44" fill="${C.ink}"/>
      </g>
      ${A(110, 44, 9, C.ink, 700, 'text-anchor="middle" letter-spacing="1.4"')}HOT BUS. LONG RIDE.</text>
      ${D(110, 101, 33, C.ink, 176, 'text-anchor="middle"')}NO CHANGE?</text>
      ${D(110, 146, 33, C.amber, 176, 'text-anchor="middle"')}NO WAHALA.</text>
      <g transform="translate(76 172)">${lockup(15, C.ink)}</g>`);
  }
  function fanBack(qrText) {
    const q = window.K.qr(qrText, { ecl: "M", attrs: `x="76" y="98" width="68" height="68"` });
    const step = (n, t, y) => `${A(110, y, 7.6, C.cream, 500, 'text-anchor="middle"')}<tspan font-weight="700" fill="${C.amber}">${n}</tspan>\u2002${t}</text>`;
    return svg(220, 220, `
      <circle cx="110" cy="110" r="110" fill="${C.ink}"/>
      ${D(110, 44, 15, C.amber, 118, 'text-anchor="middle"')}SCAN AM. PAY AM.</text>
      ${step(1, "Get Paypadi", 60)}${step(2, "Top up from any bank", 71)}${step(3, "Scan the code in the bus", 82)}
      <rect x="72" y="94" width="76" height="76" rx="6" fill="#FFFFFF"/>${q.svg}
      ${A(110, 182, 7, C.cream, 700, 'text-anchor="middle" letter-spacing="1"')}SCAN TO GET THE APP</text>
      ${A(110, 194, 6, C.amber, 600, 'text-anchor="middle"')}\u20A65 flat fee. Drivers get every naira.</text>`);
  }

  /** Driver waist pouch, 180 x 70 mm front print. Two colours on ink: amber + cream. */
  function pouch() {
    return svg(180, 70, `
      <g transform="translate(0 4)"><rect width="56" height="56" rx="13.4" fill="${C.amber}"/><g transform="translate(6.16 6.16) scale(.4368)">${sym(C.ink)}</g></g>
      ${D(66, 34, 24, C.amber, 114)}ALERT DON LAND</text>
      ${A(66.4, 52, 9.4, C.cream, 500)}\u20A6500 from Tolu \u00B7 just now</text>`);
  }

  /** Silicone wristband, 202 x 12 mm, debossed. */
  const wristband = () => svg(202, 12, `${A(101, 8.4, 6.2, C.ink, 700, 'text-anchor="middle" letter-spacing="1.2"')}PAY YOUR RIDE IN ONE TAP \u2009\u2550\u2009 PAYPADI</text>`);

  /** Lanyard, 20 mm ribbon. One 300 mm repeat, printed both sides, amber on ink. */
  function lanyard() {
    let body = `<rect width="300" height="20" fill="${C.ink}"/>`;
    for (let i = 0; i < 3; i++) {
      const x = i * 100;
      body += `<g transform="translate(${x + 6} 4)">${lockup(12, C.amber)}</g>${bullets(x + 86, 7.8, 8, C.amber)}`;
    }
    return svg(300, 20, body);
  }

  window.Merch = { teeBack, teeChest, bornFront, vestBack, vestFront, capFront, capSide, tote, fanFront, fanBack, pouch, wristband, lanyard };
})();
