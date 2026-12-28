/* Sticker pack 02: ROAD CERTIFIED. Badges for every Lagos rider.

   Pack 01 borrowed from the street (tickets, boards, the danfo). Pack 02 borrows from
   the things people collect and wear: rosettes, rank stripes, patches, stamps, name
   tags, seat maps, a dictionary card, a security hologram. Each one is a different
   die-cut shape, and five use a special finish (see FINISH): the art stays two colours,
   amber and ink, plus paper; the finish does the rest.

   Same rules as pack 01: drawn in mm at print size, a 2.4 mm white border, no prices,
   Pidgin for fun lines, plain English for anything about money or safety. */
(function () {
  const { C } = window.K;
  const sym = (fill) => window.K.symbolPaths(fill);
  const DIM = "#3A322B", MUTE = "#8C8178", PAPER = "#FBF9F5";
  const D = (x, y, s, fill, w, extra = "") => `<text x="${x}" y="${y}" font-family="Danfo" font-size="${s}" fill="${fill}" ${w ? `data-fitw="${w}"` : ""} ${extra}>`;
  const A = (x, y, s, fill, weight = 700, extra = "") => `<text x="${x}" y="${y}" font-family="Archivo" font-weight="${weight}" font-size="${s}" fill="${fill}" ${extra}>`;
  const X = (x, y, s, fill, w, extra = "") => `<text x="${x}" y="${y}" font-family="Archivo Expanded" font-weight="800" font-size="${s}" fill="${fill}" letter-spacing="-.3" ${w ? `data-fitw="${w}"` : ""} ${extra}>`;
  const f = (n) => (+n).toFixed(2);
  const rr = (x, y, w, h, r) => `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;
  const circle = (cx, cy, r) => `M${cx - r},${cy}A${r},${r} 0 1 0 ${cx + r},${cy}A${r},${r} 0 1 0 ${cx - r},${cy}Z`;
  const ellipse = (cx, cy, rx, ry) => `M${cx - rx},${cy}A${rx},${ry} 0 1 0 ${cx + rx},${cy}A${rx},${ry} 0 1 0 ${cx - rx},${cy}Z`;
  const symAt = (cx, cy, size, fill) => `<g transform="translate(${f(cx - size / 2)} ${f(cy - size / 2)}) scale(${f(size / 100)})">${sym(fill)}</g>`;
  const ring = (id, cx, cy, r, text, size, fill, extra = "") =>
    `<defs><path id="${id}" d="M${cx},${cy - r}A${r},${r} 0 1 1 ${cx - 0.001},${cy - r}"/></defs>` +
    `<text font-family="Archivo" font-weight="700" font-size="${size}" fill="${fill}" ${extra}><textPath href="#${id}" textLength="${f(2 * Math.PI * r - size * 0.4)}" lengthAdjust="spacing">${text}</textPath></text>`;

  /** Scalloped circle (rosette edge). */
  function scallop(cx, cy, R, r, n) {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, am = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2;
      const p = [cx + r * Math.cos(a), cy + r * Math.sin(a)], m = [cx + (R + (R - r)) * Math.cos(am), cy + (R + (R - r)) * Math.sin(am)];
      d += i === 0 ? `M${f(p[0])},${f(p[1])}` : `Q${f(m[0])},${f(m[1])} ${f(p[0])},${f(p[1])}`;
    }
    return d + "Z";
  }

  /** Postage-stamp edge: straight runs with half-round bites. */
  function perforated(w, h, r, pitch) {
    const side = (len) => { const n = Math.max(1, Math.round((len - 2 * r) / pitch)); return { n, gap: (len - n * 2 * r) / (n + 1) }; };
    const T = side(w), S = side(h);
    let d = `M0,0`;
    let x = 0;
    for (let i = 0; i < T.n; i++) { x += T.gap; d += `H${f(x)}A${r},${r} 0 0 0 ${f(x + 2 * r)},0`; x += 2 * r; }
    d += `H${w}`;
    let y = 0;
    for (let i = 0; i < S.n; i++) { y += S.gap; d += `V${f(y)}A${r},${r} 0 0 0 ${w},${f(y + 2 * r)}`; y += 2 * r; }
    d += `V${h}`;
    x = w;
    for (let i = 0; i < T.n; i++) { x -= T.gap; d += `H${f(x)}A${r},${r} 0 0 0 ${f(x - 2 * r)},${h}`; x -= 2 * r; }
    d += `H0`;
    y = h;
    for (let i = 0; i < S.n; i++) { y -= S.gap; d += `V${f(y)}A${r},${r} 0 0 0 0,${f(y - 2 * r)}`; y -= 2 * r; }
    return d + "Z";
  }

  /** Amplitude-modulated halftone dots inside a circle: bigger toward the bottom. */
  function halftoneDisc(cx, cy, R, pitch, fill, lo = 0.2, hi = 0.95) {
    let out = "";
    const c = Math.cos(Math.PI / 4), s = Math.sin(Math.PI / 4);
    for (let u = -R * 1.5; u <= R * 1.5; u += pitch) for (let v = -R * 1.5; v <= R * 1.5; v += pitch) {
      const x = cx + u * c - v * s, y = cy + u * s + v * c;
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy > (R - pitch * 0.2) ** 2) continue;
      const t = (y - (cy - R)) / (2 * R);
      const r = (pitch / 2) * (lo + (hi - lo) * t);
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
    }
    return `<g fill="${fill}">${out}</g>`;
  }

  /** Guilloché: a stack of phase-shifted rosette curves, as on banknotes and ID cards. */
  function guilloche(cx, cy, rx, ry, n, lobes, amp, stroke, width) {
    let out = "";
    for (let k = 0; k < n; k++) {
      const ph = (k / n) * Math.PI * 2 / lobes, sc = 1 - k * 0.018;
      let d = "";
      for (let i = 0; i <= 360; i++) {
        const t = (i / 360) * Math.PI * 2;
        const r = 1 + amp * Math.sin(lobes * t + ph * lobes) * Math.cos(3 * t + ph);
        d += `${i ? "L" : "M"}${f(cx + rx * sc * r * Math.cos(t))},${f(cy + ry * sc * r * Math.sin(t))}`;
      }
      out += `<path d="${d}Z"/>`;
    }
    return `<g fill="none" stroke="${stroke}" stroke-width="${width}">${out}</g>`;
  }

  const LIST = [
    {
      id: "01-road-certified", title: "Road certified.", line: "The pack's rosette. Every rider earns one.", w: 60, h: 86, finish: "foil",
      shape: scallop(30, 30, 29, 26.6, 26) + "M15.6,44 L27.4,49.4 L24.2,85.6 L19.8,80.4 L13.4,83.6 Z M46.6,83.6 L40.2,80.4 L35.8,85.6 L32.6,49.4 L44.4,44 Z",
      art: `
        <path d="M15.6,44 L27.4,49.4 L24.2,85.6 L19.8,80.4 L13.4,83.6 Z" fill="${C.amber}"/>
        <path d="M20.6,46.3 L22.6,47.2 L19.6,82 L17.6,82.8 Z" fill="${C.ink}"/>
        <path d="M44.4,44 L32.6,49.4 L35.8,85.6 L40.2,80.4 L46.6,83.6 Z" fill="${C.ink}"/>
        <path d="M39.4,46.3 L37.4,47.2 L40.4,82 L42.4,82.8 Z" fill="${C.amber}"/>
        <path d="${scallop(30, 30, 29, 26.6, 26)}" fill="${C.amber}"/>
        ${Array.from({ length: 52 }, (_, i) => { const a0 = (i / 52) * Math.PI * 2, a1 = ((i + 1) / 52) * Math.PI * 2; const p = (r, a) => `${f(30 + r * Math.cos(a))},${f(30 + r * Math.sin(a))}`; return i % 2 ? "" : `<path d="M${p(21.6, a0)}L${p(26.2, a0)}L${p(26.2, a1)}L${p(21.6, a1)}Z" fill="${C.amberStrong}"/>`; }).join("")}
        <circle cx="30" cy="30" r="21.4" fill="${C.ink}"/>
        <circle cx="30" cy="30" r="20.2" fill="none" stroke="${C.amber}" stroke-width=".3"/>
        ${ring("rc-ring", 30, 30, 16.9, "ROAD CERTIFIED \u2022 LAGOS RIDER \u2022 ", 2.9, C.amber, 'letter-spacing=".2"')}
        ${symAt(30, 30, 15.6, C.amber)}`,
      foil: `${ring("rc-ring-f", 30, 30, 16.9, "ROAD CERTIFIED \u2022 LAGOS RIDER \u2022 ", 2.9, "#000", 'letter-spacing=".2"')}${symAt(30, 30, 15.6, "#000")}<circle cx="30" cy="30" r="20.2" fill="none" stroke="#000" stroke-width=".3"/>`,
    },
    {
      id: "02-front-seat-chief", title: "Front seat chief.", line: "Rank stripes for the one who gives the driver directions.", w: 50, h: 62,
      shape: "M0,6 Q0,0 6,0 H44 Q50,0 50,6 V30 C50,46 38,56 25,62 C12,56 0,46 0,30 Z",
      art: `<rect width="50" height="62" fill="${C.amber}"/>
        <path transform="translate(2.6 2.8) scale(.896)" d="M0,6 Q0,0 6,0 H44 Q50,0 50,6 V30 C50,46 38,56 25,62 C12,56 0,46 0,30 Z" fill="none" stroke="${C.ink}" stroke-width=".7"/>
        ${[9.6, 16.4, 23.2].map((y) => `<path d="M9,${y + 9} L25,${y} L41,${y + 9}" fill="none" stroke="${C.ink}" stroke-width="4.2" stroke-linejoin="miter"/>`).join("")}
        ${D(25, 43.2, 11, C.ink, 32, 'text-anchor="middle"')}FRONT</text>
        ${X(25, 48.8, 3.3, C.ink, 21, 'text-anchor="middle"')}SEAT CHIEF</text>`,
    },
    {
      id: "03-window-seat", title: "Window seat. Back row.", line: "A seat map with your seat marked. Breeze dey.", w: 82, h: 50,
      shape: rr(0, 0, 82, 50, 5),
      art: (() => {
        const seat = (x, y, on) => `<rect x="${x}" y="${y}" width="5.4" height="5.4" rx="1.3" fill="${on ? C.amber : "none"}" stroke="${C.ink}" stroke-width=".55"/>`;
        let seats = seat(7.6, 12.6, false).replace('fill="none"', `fill="${C.ink}"`) + seat(20.6, 12.6) + seat(27, 12.6);
        [21.4, 28.8, 36.2].forEach((y, r) => [7.6, 14, 20.6, 27].forEach((x, c) => { if (!(r === 0 && c === 3)) seats += seat(x, y, r === 2 && c === 3); }));
        return `<rect width="82" height="50" fill="${C.cream}"/>
          <path d="M5,9.6 Q5,4.6 10,4.6 H30 Q35,4.6 35,9.6 V43.6 Q35,45.6 33,45.6 H7 Q5,45.6 5,43.6 Z" fill="${PAPER}" stroke="${C.ink}" stroke-width=".7"/>
          <path d="M8,7.2 H32" stroke="${C.ink}" stroke-width=".5" stroke-dasharray="1.2 .9"/>
          <circle cx="10.3" cy="9.4" r="1.5" fill="none" stroke="${C.ink}" stroke-width=".5"/>
          ${seats}
          <path d="M35,21 V27.4" stroke="${C.amber}" stroke-width="1.3"/>
          <g transform="translate(37.6 28.6) rotate(-90)">${A(0, 0, 1.7, C.ink, 700, 'letter-spacing=".2"')}DOOR</text></g>
          <path d="M33.6,38.9 C38,38.9 38.6,42.6 42.4,42.6" fill="none" stroke="${C.ink}" stroke-width=".5"/>
          <circle cx="33.4" cy="38.9" r=".8" fill="${C.ink}"/>
          ${D(41, 14.8, 8, C.ink)}WINDOW</text>
          ${D(41, 23.4, 8, C.ink)}SEAT.</text>
          ${A(41.2, 30.8, 2.9, C.ink, 600)}Back row. Breeze dey.</text>
          <rect x="41" y="38.8" width="35.6" height="6.4" rx="3.2" fill="${C.ink}"/>
          ${A(58.8, 43.2, 2.5, C.amber, 700, 'text-anchor="middle" letter-spacing=".35"')}MINE \u00B7 ALREADY PAID</text>`;
      })(),
    },
    {
      id: "04-third-mainland", title: "Third Mainland survivor.", line: "An embroidered-patch badge for the longest go-slow in town.", w: 104, h: 40,
      shape: "M7,0 H97 L104,7 V33 L97,40 H7 L0,33 V7 Z",
      art: `<rect width="104" height="40" fill="${C.ink}"/>
        <path d="M7.6,2.4 H96.4 L101.6,7.6 V32.4 L96.4,37.6 H7.6 L2.4,32.4 V7.6 Z" fill="none" stroke="${C.amber}" stroke-width=".55" stroke-dasharray="1.5 .9"/>
        ${halftoneDisc(86, 15.4, 8.6, 1.15, C.amber, 0.25, 1.0)}
        ${[29.6, 32, 34.4].map((y, i) => `<path d="M6,${y} ${Array.from({ length: 23 }, (_, k) => `q2,${i % 2 ? -0.9 : 0.9} 4,0`).join(" ")}" fill="none" stroke="${C.amber}" stroke-width=".42" opacity="${0.9 - i * 0.22}"/>`).join("")}
        <rect x="5" y="24.2" width="94" height="1.9" fill="${C.amber}"/>
        ${Array.from({ length: 16 }, (_, k) => `<rect x="${f(7.2 + k * 5.9)}" y="26" width="1.1" height="${k % 2 ? 2.4 : 3.4}" fill="${C.amber}"/>`).join("")}
        <g transform="translate(66 19.2)"><rect width="10.4" height="5" rx="1.2" fill="${C.amber}"/><rect x="1" y="1" width="2.2" height="1.6" fill="${C.ink}"/><rect x="3.9" y="1" width="2.2" height="1.6" fill="${C.ink}"/><rect x="6.8" y="1" width="2.2" height="1.6" fill="${C.ink}"/><rect x="0" y="2.9" width="10.4" height=".7" fill="${C.ink}"/></g>
        <g transform="translate(50 20.8)"><rect width="8" height="3.4" rx="1" fill="${C.cream}" opacity=".85"/></g>
        <g transform="translate(34 20.6)"><rect width="9" height="3.6" rx="1" fill="${C.cream}" opacity=".6"/></g>
        ${D(8, 12.6, 8.2, C.amber, 64)}THIRD MAINLAND</text>
        ${A(8.2, 18.4, 2.9, C.cream, 700, 'letter-spacing=".7"')}GO-SLOW SURVIVOR</text>`,
    },
    {
      id: "05-day-one", title: "Day one.", line: "A postage stamp for your first ride, franked in Lagos.", w: 48, h: 58,
      shape: perforated(48, 58, 1.15, 3.3),
      art: `<rect width="48" height="58" fill="${PAPER}"/>
        <rect x="4.4" y="4.4" width="39.2" height="49.2" fill="${C.amber}"/>
        ${symAt(24, 22.4, 19, C.ink)}
        ${D(24, 43, 9.6, C.ink, 31, 'text-anchor="middle"')}DAY ONE</text>
        ${A(24, 48.6, 2.5, C.ink, 700, 'text-anchor="middle" letter-spacing=".45"')}FIRST RIDE \u00B7 PAID</text>
        <g opacity=".92">
          <circle cx="35.6" cy="15" r="8.4" fill="none" stroke="${C.ink}" stroke-width=".45"/>
          <circle cx="35.6" cy="15" r="5.4" fill="none" stroke="${C.ink}" stroke-width=".3"/>
          ${ring("d1-pm", 35.6, 15, 6.6, "LAGOS \u2022 LAGOS \u2022 ", 1.55, C.ink)}
          ${[11.2, 14, 16.8, 19.6].map((y) => `<path d="M-1,${y} q3,-1.3 6,0 t6,0 t6,0 t6,0" fill="none" stroke="${C.ink}" stroke-width=".42"/>`).join("")}
        </g>`,
    },
    {
      id: "06-5-30-crew", title: "5:30 AM crew.", line: "First bus, first tap. A halftone sunrise over the road.", w: 66, h: 46,
      shape: "M0,46 V33 A33,33 0 0 1 66,33 V46 Z",
      art: `<rect width="66" height="46" fill="${C.cream}"/>
        <defs><clipPath id="sun530"><rect x="0" y="0" width="66" height="33"/></clipPath><path id="arc530" d="M8.4,33 A24.6,24.6 0 0 1 57.6,33"/></defs>
        <g clip-path="url(#sun530)">${halftoneDisc(33, 33, 17.5, 1.25, C.amber, 0.15, 1.02)}</g>
        <rect x="0" y="33" width="66" height="13" fill="${C.ink}"/>
        <path d="M33,33 L24,46 M33,33 L42,46" stroke="${C.cream}" stroke-width=".6"/>
        <path d="M33,34.2 V46" stroke="${C.amber}" stroke-width=".8" stroke-dasharray="1.6 1.4"/>
        <text font-family="Archivo Expanded" font-weight="800" font-size="4.7" fill="${C.ink}" letter-spacing=".5"><textPath href="#arc530" startOffset="50%" text-anchor="middle">5:30 AM CREW</textPath></text>
        ${A(4.6, 41.6, 2.3, C.amber, 700, 'letter-spacing=".35"')}FIRST BUS.</text>
        ${A(61.4, 41.6, 2.3, C.amber, 700, 'text-anchor="end" letter-spacing=".35"')}FIRST TAP.</text>`,
    },
    {
      id: "07-last-bus", title: "Last bus crew.", line: "A danfo, head on, at night. The stars and lamps glow in the dark.", w: 62, h: 58, finish: "glow",
      shape: rr(4, 7, 54, 49, 6) + rr(0, 15, 6, 9, 1.6) + rr(56, 15, 6, 9, 1.6) + rr(19, 1, 24, 8, 2),
      art: `<rect x="19" y="1" width="24" height="8" rx="2" fill="${C.ink}"/>
        ${A(31, 6.4, 2.6, C.amber, 700, 'text-anchor="middle" letter-spacing=".5"')}NIGHT</text>
        <rect x="0" y="15" width="6" height="9" rx="1.6" fill="${C.ink}"/><rect x="56" y="15" width="6" height="9" rx="1.6" fill="${C.ink}"/>
        <path d="${rr(4, 7, 54, 49, 6)}" fill="${C.amber}"/>
        <rect x="8" y="11" width="46" height="21" rx="3" fill="${C.ink}"/>
        <path d="M45.2,14.6 a5,5 0 1 0 3.4,7.6 a4,4 0 1 1 -3.4,-7.6 Z" fill="${C.cream}"/>
        ${[[13, 15.2, 0.55], [18.6, 21.4, 0.4], [24, 14.4, 0.5], [30.6, 19.6, 0.35], [35.4, 15.6, 0.45], [12.4, 26.2, 0.35], [39.6, 26.4, 0.4], [27.2, 26.8, 0.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.cream}"/>`).join("")}
        <rect x="4" y="34.4" width="54" height="6.4" fill="${C.ink}"/>
        ${X(31, 39.1, 3.4, C.amber, 44, 'text-anchor="middle"')}LAST BUS CREW</text>
        <circle cx="14.6" cy="47.6" r="4.6" fill="${C.cream}" stroke="${C.ink}" stroke-width=".7"/>
        <circle cx="47.4" cy="47.6" r="4.6" fill="${C.cream}" stroke="${C.ink}" stroke-width=".7"/>
        ${[0, 1, 2, 3, 4].map((k) => `<rect x="${f(23.2 + k * 3.4)}" y="44" width="1.8" height="6.4" rx=".6" fill="${C.ink}"/>`).join("")}
        <rect x="4" y="52.6" width="54" height="3.4" fill="${C.ink}"/>`,
      glow: `<path d="M45.2,14.6 a5,5 0 1 0 3.4,7.6 a4,4 0 1 1 -3.4,-7.6 Z" fill="#000"/>
        ${[[13, 15.2, 0.55], [18.6, 21.4, 0.4], [24, 14.4, 0.5], [30.6, 19.6, 0.35], [35.4, 15.6, 0.45], [12.4, 26.2, 0.35], [39.6, 26.4, 0.4], [27.2, 26.8, 0.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`).join("")}
        <circle cx="14.6" cy="47.6" r="4.2" fill="#000"/><circle cx="47.4" cy="47.6" r="4.2" fill="#000"/>`,
    },
    {
      id: "08-hold-on", title: "Hold on. I don pay.", line: "A BRT grab handle, die-cut with the hole for your finger.", w: 36, h: 84, evenodd: true,
      shape: "M3.5,0 H32.5 A3.5,3.5 0 0 1 32.5,7 H24 V50 A8,8 0 0 1 32,58 V74 A8,8 0 0 1 24,82 H12 A8,8 0 0 1 4,74 V58 A8,8 0 0 1 12,50 V7 H3.5 A3.5,3.5 0 0 1 3.5,0 Z M13,58 H23 A4,4 0 0 1 27,62 V72 A4,4 0 0 1 23,76 H13 A4,4 0 0 1 9,72 V62 A4,4 0 0 1 13,58 Z",
      art: `<rect width="36" height="7" fill="${C.ink}"/><rect x="2" y="1.6" width="32" height=".8" rx=".4" fill="${C.cream}" opacity=".5"/>
        <rect x="12" y="6" width="12" height="46" fill="${C.amber}"/>
        <path d="M13.4,7 V50 M22.6,7 V50" stroke="${C.ink}" stroke-width=".35" stroke-dasharray="1.2 .8"/>
        <g transform="translate(19.8 29) rotate(-90)">${D(0, 0, 8, C.ink, 36, 'text-anchor="middle"')}HOLD ON</text></g>
        <path d="M12,50 H24 A8,8 0 0 1 32,58 V74 A8,8 0 0 1 24,82 H12 A8,8 0 0 1 4,74 V58 A8,8 0 0 1 12,50 Z" fill="${C.ink}"/>
        ${A(18, 55.4, 2.3, C.amber, 700, 'text-anchor="middle" letter-spacing=".3"')}I DON PAY</text>
        ${A(18, 80.1, 2.1, C.amber, 700, 'text-anchor="middle" letter-spacing=".4"')}ONE TAP</text>`,
    },
    {
      id: "09-my-stop", title: "Hello, driver. Drop me here.", line: "A name tag for your stop. Write it on, stick it where the driver can see.", w: 80, h: 48, finish: "write",
      shape: rr(0, 0, 80, 48, 4),
      art: `<rect width="80" height="48" fill="#FFFFFF"/>
        <rect width="80" height="17" fill="${C.amber}"/>
        ${D(5.4, 12.6, 10, C.ink, 37)}MY STOP</text>
        ${A(74.6, 8.2, 2.5, C.ink, 700, 'text-anchor="end" letter-spacing=".35"')}HELLO, DRIVER.</text>
        ${A(74.6, 12.6, 2.5, C.ink, 600, 'text-anchor="end"')}Drop me here:</text>
        <path d="M7,38.4 H73" stroke="${C.ink}" stroke-width=".45" stroke-dasharray="1.4 1"/>
        ${A(7, 44.2, 2.1, MUTE, 600, 'letter-spacing=".3"')}PAID WITH PAYPADI</text>
        ${symAt(71.6, 43.2, 5, C.ink)}`,
    },
    {
      id: "10-scan-ring", title: "Point. Scan. Pay.", line: "A lens ring for your phone camera, with a hole for the lens.", w: 44, h: 44, evenodd: true,
      shape: circle(22, 22, 22) + circle(22, 22, 9.6),
      art: `<circle cx="22" cy="22" r="22" fill="${C.amber}"/>
        ${Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2, L = i % 5 ? 1.2 : 2.4; return `<path d="M${f(22 + 21 * Math.cos(a))},${f(22 + 21 * Math.sin(a))} L${f(22 + (21 - L) * Math.cos(a))},${f(22 + (21 - L) * Math.sin(a))}" stroke="${C.ink}" stroke-width="${i % 5 ? 0.3 : 0.5}"/>`; }).join("")}
        ${ring("scan-ring", 22, 22, 14.4, "POINT \u2022 SCAN \u2022 PAY \u2022 WAKA \u2022 ", 2.75, C.ink, 'letter-spacing=".1"')}
        <circle cx="22" cy="22" r="10.6" fill="none" stroke="${C.ink}" stroke-width="2"/>
        <path d="M22,17.2 l-1.3,-2.2 h2.6 Z" fill="${C.ink}"/>`,
    },
    {
      id: "11-i-dey-road", title: "I dey road.", line: "For your laptop lid: the status you can't set in the app.", w: 78, h: 50,
      shape: "M10,0 H68 A10,10 0 0 1 78,10 V28 A10,10 0 0 1 68,38 H28 L8,50 L14,38 H10 A10,10 0 0 1 0,28 V10 A10,10 0 0 1 10,0 Z",
      art: `<rect width="78" height="50" fill="${C.ink}"/>
        ${D(7.4, 19.2, 11.2, C.amber, 63)}I DEY ROAD.</text>
        ${A(7.6, 28.6, 3.3, C.cream, 600)}I go reply after my stop.</text>
        ${[0, 1, 2].map((k) => `<circle cx="${62 + k * 3.4}" cy="27.6" r="1.1" fill="${C.amber}" opacity="${1 - k * 0.3}"/>`).join("")}`,
    },
    {
      id: "12-waka", title: "Waka, verb.", line: "A dictionary card. Lagos English, defined.", w: 86, h: 42,
      shape: rr(0, 0, 86, 42, 2),
      art: `<rect width="86" height="42" fill="${PAPER}"/>
        ${[16.6, 21.6, 26.6, 31.6, 36.6].map((y) => `<path d="M0,${y} H86" stroke="${C.ink}" stroke-opacity=".1" stroke-width=".3"/>`).join("")}
        <path d="M0,12 H86" stroke="${C.amber}" stroke-width=".6"/>
        <rect x="6.6" y="3.2" width="30" height="11.6" fill="${C.amber}"/>
        ${X(5.6, 13.2, 11.4, C.ink, 32)}waka</text>
        ${A(41.4, 9.6, 3.1, C.ink, 500, 'font-style="italic"')}/w\u00E0\u00B7k\u00E1/ verb</text>
        ${A(6, 20.4, 3, C.ink, 500)}1. to walk; to go; to move on.</text>
        ${A(6, 25.4, 3, C.ink, 500)}2. what you do after you scan and pay.</text>
        ${A(6, 30.4, 3, C.ink, 500, 'font-style="italic"')}\u201CI don pay. Make I waka.\u201D</text>
        ${A(6, 37.6, 2.3, C.ink, 700, 'letter-spacing=".3"')}SEE ALSO: OWA, SHARP SHARP</text>
        ${symAt(79.4, 35.6, 6.4, C.ink)}`,
    },
    {
      id: "13-verified-rider", title: "Verified rider.", line: "A security hologram that says the safety line: check the name.", w: 68, h: 44, finish: "holo",
      shape: ellipse(34, 22, 34, 22),
      art: `<defs><linearGradient id="holo13" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#F3EEE6"/><stop offset=".3" stop-color="#E6E2EF"/><stop offset=".55" stop-color="#DDEDE7"/><stop offset=".8" stop-color="#F4E6CF"/><stop offset="1" stop-color="#EDE9E3"/></linearGradient>
          <path id="holo13ring" d="${ellipse(34, 22, 31.4, 19.6)}"/></defs>
        <ellipse cx="34" cy="22" rx="34" ry="22" fill="url(#holo13)"/>
        ${guilloche(34, 22, 27.6, 17.2, 14, 9, 0.11, C.amber, 0.22)}
        ${guilloche(34, 22, 18.6, 11.6, 9, 7, 0.14, C.ink, 0.12)}
        <ellipse cx="34" cy="22" rx="20" ry="9.4" fill="${PAPER}" opacity=".9"/>
        <text font-family="Archivo" font-weight="600" font-size="1.45" fill="${C.ink}" letter-spacing=".15"><textPath href="#holo13ring" textLength="157" lengthAdjust="spacing">${"CHECK THE NAME \u2022 EVERY TIME \u2022 ".repeat(4)}</textPath></text>
        ${X(34, 22.2, 5.6, C.ink, 33, 'text-anchor="middle"')}VERIFIED</text>
        ${A(34, 27.4, 2.6, C.ink, 700, 'text-anchor="middle" letter-spacing="1.2"')}RIDER</text>`,
      holo: `<ellipse cx="34" cy="22" rx="34" ry="22" fill="#000"/><ellipse cx="34" cy="22" rx="20" ry="9.4" fill="#fff"/>`,
    },
    {
      id: "14-amber-means-pay", title: "Red: stop. Amber: pay. Green: go.", line: "A traffic light where only the brand colour is lit.", w: 40, h: 86,
      shape: rr(0, 0, 40, 86, 8),
      art: `<rect width="40" height="86" fill="${C.ink}"/>
        ${[16, 43, 70].map((y, i) => `
          <circle cx="20" cy="${y}" r="12" fill="#000" fill-opacity=".35"/>
          <circle cx="20" cy="${y}" r="10.4" fill="${i === 1 ? C.amber : DIM}"/>
          ${i === 1 ? `<circle cx="20" cy="${y}" r="10.4" fill="none" stroke="${C.amberStrong}" stroke-width="1.2"/><path d="M13.6,${y - 5.4} A8.2,8.2 0 0 1 20,${y - 8.2}" fill="none" stroke="${C.cream}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>` : ""}`).join("")}
        ${A(20, 17, 2.7, MUTE, 700, 'text-anchor="middle" letter-spacing=".4"')}STOP</text>
        ${D(20, 46, 8.4, C.ink, 15, 'text-anchor="middle"')}PAY</text>
        ${A(20, 71, 2.7, MUTE, 700, 'text-anchor="middle" letter-spacing=".4"')}GO</text>`,
    },
  ];

  /** Special finishes: printed as an extra spot layer from the -foil / -glow / -holo masks. */
  const FINISH = {
    foil: "Gold foil on the ring text, the inner ring and the symbol.",
    glow: "Glow-in-the-dark ink on the stars, the moon and the headlamps.",
    holo: "Printed on holographic vinyl; the clear centre window keeps the words readable.",
    write: "Matte, writable laminate (ballpoint or marker). No gloss on this one.",
  };

  const S1 = window.Stickers;
  window.Stickers2 = { LIST, FINISH, group: S1.group, section: S1.section, size: S1.size, B: S1.B };
})();
