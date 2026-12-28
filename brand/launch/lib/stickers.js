/* The launch sticker pack. Each sticker is drawn in millimetres at its printed size.
   A sticker = a shape + artwork clipped inside it + a 2.4 mm white die-cut border.
   The cut line is traced from the rendered edge (tools/cutlines.py), so it always
   matches the art exactly.

   Voice: original lines in the tradition of danfo slogans (the painted and vinyl
   sayings on Lagos buses). Pidgin where a Lagos rider would say it that way. */
(function () {
  const { C } = window.K;
  const B = 2.4; // white border, mm
  const sym = (fill) => window.K.symbolPaths(fill);
  const rr = (x, y, w, h, r) => `M${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x + r}Q${x},${y + h} ${x},${y + h - r}V${y + r}Q${x},${y} ${x + r},${y}Z`;
  const rra = (x, y, w, h, r) => `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;
  const circle = (cx, cy, r) => `M${cx - r},${cy}A${r},${r} 0 1 0 ${cx + r},${cy}A${r},${r} 0 1 0 ${cx - r},${cy}Z`;
  const ellipse = (cx, cy, rx, ry) => `M${cx - rx},${cy}A${rx},${ry} 0 1 0 ${cx + rx},${cy}A${rx},${ry} 0 1 0 ${cx - rx},${cy}Z`;
  const D = (x, y, s, fill, w, extra = "") => `<text x="${x}" y="${y}" font-family="Danfo" font-size="${s}" fill="${fill}" ${w ? `data-fitw="${w}"` : ""} ${extra}>`;
  const A = (x, y, s, fill, weight = 700, extra = "") => `<text x="${x}" y="${y}" font-family="Archivo" font-weight="${weight}" font-size="${s}" fill="${fill}" ${extra}>`;
  const X = (x, y, s, fill, w, extra = "") => `<text x="${x}" y="${y}" font-family="Archivo Expanded" font-weight="800" font-size="${s}" fill="${fill}" letter-spacing="-.4" ${w ? `data-fitw="${w}"` : ""} ${extra}>`;
  const bullet = (x, y, w, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${w * 0.225}" fill="${fill}"/><rect x="${x}" y="${y + w * 0.4}" width="${w}" height="${w * 0.225}" fill="${fill}"/>`;

  // Each: { id, title, w, h, shape (path d), art (svg inside the shape), extra (svg drawn unclipped), evenodd }
  const LIST = [
    {
      id: "01-mark", title: "The mark", line: "The app icon, for laptops and phone backs.", w: 56, h: 56,
      shape: rra(0, 0, 56, 56, 13.4),
      art: `<rect width="56" height="56" fill="${C.amber}"/><g transform="translate(6.16 6.16) scale(.4368)">${sym(C.ink)}</g>`,
    },
    {
      id: "02-no-change", title: "No change? No wahala.", line: "The launch line. A fare ticket with the stub torn for you.", w: 92, h: 52,
      shape: "M4,0H66A4,4 0 0 0 74,0H88A4,4 0 0 1 92,4V48A4,4 0 0 1 88,52H74A4,4 0 0 0 66,52H4A4,4 0 0 1 0,48V4A4,4 0 0 1 4,0Z",
      art: `<rect width="92" height="52" fill="${C.amber}"/>
        <rect x="70" y="0" width="22" height="52" fill="${C.ink}"/>
        <rect x="0" y="22.6" width="70" height="17.4" fill="${C.ink}"/>
        ${D(5.2, 18.6, 12, C.ink, 59.6)}NO CHANGE?</text>
        ${D(5.2, 35.8, 12, C.amber, 59.6)}NO WAHALA.</text>
        <g transform="translate(5.4 43.4)"><g transform="scale(${4.2 / 142.297})">${window.PAYPADI_LOGO.lockup.paths.map((d) => `<path transform="translate(166.806 12.5)" fill="${C.ink}" d="${d}"/>`).join("")}</g></g>
        <line x1="70" y1="5.4" x2="70" y2="46.6" stroke="${C.cream}" stroke-width=".55" stroke-dasharray="1.5 1.3"/>
        <g transform="translate(83.6 26) rotate(-90)">${D(0, 0, 9, C.amber, 38, 'text-anchor="middle"')}ONE TAP</text></g>`,
    },
    {
      id: "03-alert", title: "Alert don land.", line: "For drivers: the sound of a fare arriving.", w: 96, h: 30,
      shape: rra(0, 0, 96, 30, 9),
      art: `<rect width="96" height="30" fill="${C.ink}"/>
        <g transform="translate(6 6.5)"><rect width="17" height="17" rx="4.1" fill="${C.amber}"/><g transform="translate(1.87 1.87) scale(.1326)">${sym(C.ink)}</g></g>
        ${D(28, 16.2, 8, C.amber, 61.6)}ALERT DON LAND</text>
        ${A(28.2, 23.4, 3.25, C.cream, 500)}<tspan font-weight="700">\u20A6500</tspan> from Tolu \u00B7 Paypadi \u00B7 now</text>`,
    },
    {
      id: "04-owa", title: "Owa o! Fare don pay.", line: "What you shout at your stop. Already paid.", w: 64, h: 64,
      shape: circle(32, 32, 32),
      art: `<rect width="64" height="64" fill="${C.amber}"/>
        <circle cx="32" cy="32" r="28.2" fill="none" stroke="${C.ink}" stroke-width="3.4"/>
        <g transform="translate(26.2 11.4) scale(.116)">${sym(C.ink)}</g>
        <g class="claw">${D(32, 39.4, 14, C.ink, 42, 'text-anchor="middle" style="font-variation-settings:\'ELSH\' 100"')}OWA O!</text></g>
        ${A(32, 47.2, 3.6, C.ink, 700, 'text-anchor="middle" letter-spacing=".5"')}FARE DON PAY.</text>`,
    },
    {
      id: "05-danfo", title: "The danfo", line: "Yellow body, black band. Where the brand comes from.", w: 96, h: 47,
      // body + wheels (the border follows both)
      shape: "M7,4H84Q94,4 94,14V37Q94,40 91,40H5Q2,40 2,37V9Q2,4 7,4Z" + circle(21, 40, 7.2) + circle(75, 40, 7.2) + rr(0.4, 35.8, 5.6, 4, 1) + rr(87.6, 35.8, 8, 4, 1) + rr(13, 0.6, 58, 4.6, 1),
      noclip: true,
      art: `
        <g fill="${C.ink}"><rect x="13" y="0.6" width="58" height="1.4" rx=".7"/><rect x="16" y="0.6" width="1.3" height="4"/><rect x="34" y="0.6" width="1.3" height="4"/><rect x="51" y="0.6" width="1.3" height="4"/><rect x="68" y="0.6" width="1.3" height="4"/></g>
        <path d="M7,4H84Q94,4 94,14V37Q94,40 91,40H5Q2,40 2,37V9Q2,4 7,4Z" fill="${C.amber}"/>
        <g fill="${C.ink}">
          <path d="${rr(6, 8.6, 13, 11.2, 1.6)}"/><path d="${rr(21, 8.6, 16.4, 11.2, 1.6)}"/><path d="${rr(39.4, 8.6, 16.4, 11.2, 1.6)}"/><path d="${rr(57.8, 8.6, 13.6, 11.2, 1.6)}"/>
          <path d="M73.6,8.6H84.6Q90.6,8.6 90.6,14.6V19.8H73.6Z"/>
        </g>
        <path d="M24,18.4L30.4,9.6M27.4,18.4L33.8,9.6" stroke="${C.cream}" stroke-opacity=".28" stroke-width=".9"/>
        <g stroke="#C97A00" stroke-width=".5" fill="none"><path d="M38.4,8.2V33.4M56.8,8.2V33.4M72.6,8.2V36"/></g>
        <rect x="2" y="22.8" width="92" height="5.4" fill="${C.ink}"/>
        <g transform="translate(8 26.62)">${A(0, 0, 2.5, C.amber, 700, 'letter-spacing=".35"')}CMS \u2009\u2550\u2009 OBALENDE \u2009\u2550\u2009 YABA \u2009\u2550\u2009 OJUELEGBA \u2009\u2550\u2009 OSHODI</text></g>
        <rect x="52.6" y="30.2" width="3" height="1.1" rx=".5" fill="${C.ink}"/>
        <circle cx="91.2" cy="32.2" r="1.9" fill="${C.cream}" stroke="${C.ink}" stroke-width=".45"/>
        <rect x="0.4" y="35.8" width="5.6" height="4" rx="1" fill="${C.ink}"/><rect x="87.6" y="35.8" width="8" height="4" rx="1" fill="${C.ink}"/>
        ${[21, 75].map((x) => `<circle cx="${x}" cy="40" r="8.6" fill="${C.ink}" opacity=".9"/><circle cx="${x}" cy="40" r="7.2" fill="${C.ink}"/><circle cx="${x}" cy="40" r="3.4" fill="${C.cream}"/><circle cx="${x}" cy="40" r="1.2" fill="${C.ink}"/>`).join("")}`,
    },
    {
      id: "06-sharp-sharp", title: "Sharp sharp.", line: "Paid before the bus moves. A market price tag with no price on it.", w: 58, h: 58,
      shape: (() => { const n = 22, R = 29, r = 26.8, cx = 29, cy = 29; let d = ""; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2, am = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2; const p = [cx + r * Math.cos(a), cy + r * Math.sin(a)], m = [cx + (R + 2.2) * Math.cos(am), cy + (R + 2.2) * Math.sin(am)]; d += i === 0 ? `M${p[0].toFixed(2)},${p[1].toFixed(2)}` : `Q${m[0].toFixed(2)},${m[1].toFixed(2)} ${p[0].toFixed(2)},${p[1].toFixed(2)}`; } return d + "Z"; })(),
      art: `<rect width="58" height="58" fill="${C.amber}"/>
        <circle cx="29" cy="29" r="22.4" fill="none" stroke="${C.ink}" stroke-width=".55" stroke-dasharray="1.2 1"/>
        ${D(29, 25.2, 9, C.ink, 34, 'text-anchor="middle"')}SHARP</text>
        ${D(29, 35.6, 9, C.ink, 34, 'text-anchor="middle" style="font-variation-settings:\'ELSH\' 100"')}SHARP</text>
        ${A(29, 43.2, 3, C.ink, 700, 'text-anchor="middle" letter-spacing=".4"')}PAID IN ONE TAP</text>`,
    },
    {
      id: "07-any-stop", title: "Any stop. One tap.", line: "A destination board, minus the shouting.", w: 100, h: 22,
      shape: rra(0, 0, 100, 22, 11),
      art: `<rect width="100" height="22" fill="${C.ink}"/>
        <path d="${rra(2.2, 2.2, 95.6, 17.6, 8.8)}" fill="none" stroke="${C.amber}" stroke-width=".5"/>
        ${bullet(7.4, 9, 4.4, C.amber)}${bullet(88.2, 9, 4.4, C.amber)}
        ${D(50, 15.2, 9, C.amber, 70, 'text-anchor="middle"')}ANY STOP. ONE TAP.</text>`,
    },
    {
      id: "08-conductor", title: "Conductor, I don pay.", line: "No more arguing over change.", w: 76, h: 48,
      shape: "M8,0H68Q76,0 76,8V32Q76,40 68,40H27L9.5,48L14,40H8Q0,40 0,32V8Q0,0 8,0Z",
      art: `<rect width="76" height="48" fill="${C.cream}"/>
        ${D(7, 15, 8, C.ink, 46)}CONDUCTOR,</text>
        ${D(7, 32.6, 13, C.ink, 62)}I DON PAY.</text>`,
    },
    {
      id: "09-scan-am", title: "Scan am. Pay am. Waka.", line: "The whole app in three words. A luggage tag.", w: 58, h: 76, evenodd: true,
      shape: "M10,0H48L58,10V70Q58,76 52,76H6Q0,76 0,70V10Z" + circle(29, 8.6, 3.1),
      art: `<rect width="58" height="31" fill="${C.amber}"/><rect y="31" width="58" height="22" fill="${C.ink}"/><rect y="53" width="58" height="23" fill="${C.cream}"/>
        ${D(29, 27.4, 11, C.ink, 46, 'text-anchor="middle"')}SCAN AM.</text>
        ${D(29, 46.8, 11, C.amber, 38, 'text-anchor="middle"')}PAY AM.</text>
        ${D(29, 69.4, 12, C.ink, 32, 'text-anchor="middle"')}WAKA.</text>`,
    },
    {
      id: "10-every-fare", title: "Every fare lands in full.", line: "The driver promise, on a badge.", w: 62, h: 62,
      shape: circle(31, 31, 31),
      art: `<rect width="62" height="62" fill="${C.ink}"/>
        <defs><path id="ef-ring" d="M31,31 m-24.2,0 a24.2,24.2 0 1,1 48.4,0 a24.2,24.2 0 1,1 -48.4,0"/></defs>
        ${A(0, 0, 3.7, C.cream, 700, 'letter-spacing=".2"')}<textPath href="#ef-ring" textLength="150.5" lengthAdjust="spacing">EVERY FARE LANDS IN FULL \u2022 EVERY FARE LANDS IN FULL \u2022</textPath></text>
        <circle cx="31" cy="31" r="19.2" fill="${C.amber}"/>
        <g transform="translate(19.4 19.4) scale(.232)">${sym(C.ink)}</g>`,
    },
    {
      id: "11-keke", title: "Keke too.", line: "Every ride in Lagos, not just the bus.", w: 58, h: 72,
      shape: "M0,29A29,29 0 0 1 58,29V66Q58,72 52,72H6Q0,72 0,66Z",
      art: `<rect width="58" height="72" fill="${C.ink}"/>
        <rect y="53.6" width="58" height="18.4" fill="${C.amber}"/>
        ${D(29, 32.6, 16, C.amber, 42, 'text-anchor="middle"')}KEKE</text>
        ${D(29, 47.6, 12, C.cream, 30, 'text-anchor="middle"')}TOO.</text>
        ${A(29, 61.4, 3, C.ink, 700, 'text-anchor="middle" letter-spacing=".35"')}PAY ANY KEKE</text>
        ${A(29, 66.2, 3, C.ink, 700, 'text-anchor="middle" letter-spacing=".35"')}IN ONE TAP</text>`,
    },
    {
      id: "12-gate-to-class", title: "Gate to class.", line: "For campus riders. A varsity pennant.", w: 98, h: 42,
      shape: "M0,3Q0,0 3,0L95.4,19.4Q98,21 95.4,22.6L3,42Q0,42 0,39Z",
      art: `<rect width="98" height="42" fill="${C.ink}"/><rect width="9.6" height="42" fill="${C.amber}"/>
        <circle cx="4.8" cy="7" r="1.2" fill="${C.ink}"/><circle cx="4.8" cy="35" r="1.2" fill="${C.ink}"/>
        ${A(15, 14.6, 2.6, C.amber, 700, 'letter-spacing=".5"')}ONE TAP</text>
        ${D(14.6, 25.4, 8, C.amber, 56)}GATE TO CLASS</text>
        <g transform="translate(15 28.4)"><g transform="scale(${3.2 / 142.297})">${window.PAYPADI_LOGO.lockup.paths.map((d) => `<path transform="translate(166.806 12.5)" fill="${C.cream}" d="${d}"/>`).join("")}</g></g>`,
    },
    {
      id: "13-no-story", title: "Exact fare. No story.", line: "A bumper sticker. No excuses, no change.", w: 104, h: 26,
      shape: rra(0, 0, 104, 26, 3.4),
      art: `<rect width="104" height="26" fill="${C.cream}"/>
        <rect y="19.6" width="104" height="6.4" fill="${C.ink}"/>
        ${D(52, 15.4, 10, C.ink, 92, 'text-anchor="middle"')}EXACT FARE. NO STORY.</text>
        ${A(52, 23.9, 2.4, C.amber, 700, 'text-anchor="middle" letter-spacing=".55"')}PAYPADI \u2009\u2550\u2009 PAY YOUR RIDE IN ONE TAP</text>`,
    },
    {
      id: "14-born-on-the-danfo", title: "Born on the danfo.", line: "Where we come from, as a seal.", w: 84, h: 54,
      shape: ellipse(42, 27, 42, 27),
      art: `<rect width="84" height="54" fill="${C.ink}"/>
        <path d="${ellipse(42, 27, 38.6, 23.6)}" fill="none" stroke="${C.amber}" stroke-width=".55"/>
        ${D(42, 24.4, 9, C.amber, 40, 'text-anchor="middle"')}BORN ON</text>
        ${D(42, 36.8, 9, C.amber, 58, 'text-anchor="middle"')}THE DANFO</text>
        ${A(42, 44, 2.5, C.cream, 700, 'text-anchor="middle" letter-spacing=".7"')}LAGOS \u2009\u2550\u2009 PAYPADI</text>`,
    },
  ];

  /** One sticker as an SVG group, origin at the border's top-left. */
  function group(s, { border = true } = {}) {
    const clip = `clip-${s.id}`;
    const rule = s.evenodd ? 'fill-rule="evenodd" clip-rule="evenodd"' : "";
    return `<g transform="translate(${B} ${B})">
      ${border ? `<path d="${s.shape}" ${rule} fill="#fff" stroke="#fff" stroke-width="${2 * B}" stroke-linejoin="round"/>` : ""}
      <defs><clipPath id="${clip}"><path d="${s.shape}" ${rule}/></clipPath></defs>
      ${s.noclip ? s.art : `<g clip-path="url(#${clip})">${s.art}</g>`}
    </g>`;
  }
  const size = (s) => [s.w + 2 * B, s.h + 2 * B];

  /** Artboard for one sticker at print size, transparent around it. */
  function section(s) {
    const [w, h] = size(s);
    return `<section class="art sticker" data-kind="sticker" data-name="${s.id}" style="width:${w}mm;height:${h}mm">
      <svg viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" style="display:block;overflow:visible">${group(s)}</svg></section>`;
  }

  window.Stickers = { LIST, B, group, section, size };
})();
