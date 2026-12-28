/* In-cab QR stickers. One builder, used by pieces/cab-stickers.html (samples)
   and cab-stickers/generator.html (a print run for real drivers).

   The QR always encodes the driver's pay link: https://<PAY_HOST>/pay?u=<driver user id>.
   A phone camera opens it in the app, or on the website's download page without it.
   PAY_HOST must match PAY_LINK_HOSTS[0] in app/lib/qr.ts.
   (see app/lib/qr.ts). Never put anything else in it, or the app's scanner will refuse it.

   Formats (trim sizes, all with 3 mm bleed):
     seat   105 x 148 mm  A6 portrait  back of each danfo row / cab headrest
     strip  210 x 74 mm   landscape    partition behind the driver, seen by every row
     small  74 x 105 mm   A7 portrait  keke backrest, tight spots
     decal  90 mm round   window decal reads from outside, printed on clear face-adhesive vinyl */
(function () {
  const { C } = window.K;
  const BLEED = 3;
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  /** The app stores vehicle as free text ("Toyota Hiace", "Keke NAPEP"), so match on words. */
  function kind(vehicle) {
    const v = String(vehicle || "").toLowerCase();
    if (/keke|napep|tricycle|maruwa/.test(v)) return "keke";
    if (/korope|minibus|micra/.test(v)) return "korope";
    if (/danfo|hiace|t3|volkswagen|vw|\bbus\b|coaster|sienna/.test(v)) return "danfo";
    if (/shuttle/.test(v)) return "shuttle";
    if (/cab|car|taxi|corolla|camry|sedan|saloon|uber|bolt/.test(v)) return "cab";
    return "ride";
  }

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PAY_HOST = "paypadi-website-main.vercel.app";
  const payload = (id) => `https://${PAY_HOST}/pay?u=${String(id).toLowerCase()}`;

  /** Same rule as app/lib/format.ts isCabNumber, so a sticker never shows a number the app rejects. */
  function cabOk(cab) {
    const c = String(cab || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    return /^[A-Z0-9]{3,12}$/.test(c) && /[A-Z]/.test(c);
  }
  function validate(d) {
    const errs = [];
    if (!cabOk(d.cab)) errs.push("cab number must be 3 to 12 letters or digits with at least one letter");
    if (!UUID.test(String(d.userId || ""))) errs.push("driver user id must be the driver's Paypadi user id (a UUID)");
    return errs;
  }

  /** "Emeka Okafor" + "keke" -> "Emeka's keke". Only the first name is printed. */
  function owner(d) {
    const v = kind(d.vehicle);
    const first = String(d.name || "").trim().split(/\s+/)[0];
    if (!first) return `This ${v} takes Paypadi`;
    return `${first}\u2019${/s$/i.test(first) ? "" : "s"} ${v}`;
  }
  const route = (d) => (d.route ? String(d.route).split(/\s*[•·|,;]\s*/).filter(Boolean) : null) || window.K.STOPS;
  const at = (v) => `calc(${BLEED}mm + ${v}mm)`;

  /** Top-right pill. Benefits only: prices and fees stay off branded pieces. */
  const tag = (h, bg = C.ink, fg = C.amber) =>
    `<div style="height:${h}mm;padding:0 ${h * 0.42}mm;border-radius:${h}mm;background:${bg};color:${fg};display:flex;align-items:center;font-weight:700;font-size:${h * 0.5}mm;letter-spacing:.04em;white-space:nowrap">NO CHANGE NEEDED</div>`;
  const steps = (size) =>
    `<div style="font-weight:600;font-size:${size}mm;display:flex;align-items:center;gap:${size * 0.55}mm;white-space:nowrap">Open Paypadi <span style="font-weight:700">\u2192</span> Pay <span style="font-weight:700">\u2192</span> Scan</div>`;
  /** Anti-tamper line: the app shows the driver's name and cab number after a scan.
      If someone sticks a fake code over this one, the rider sees the wrong name. */
  const trust = (d, top, size) => {
    const first = String(d.name || "").trim().split(/\s+/)[0];
    const who = first ? `${esc(first)} \u00B7 ${esc(String(d.cab).toUpperCase())}` : esc(String(d.cab).toUpperCase());
    return `<div style="position:absolute;left:${at(7)};right:${at(7)};top:${at(top)};font-weight:500;font-size:${size}mm;display:flex;align-items:center;gap:1.4mm;white-space:nowrap"><svg viewBox="0 0 10 10" style="width:${size}mm;height:${size}mm;flex:none"><circle cx="5" cy="5" r="5" fill="${C.ink}"/><path d="M2.6 5.2l1.6 1.6 3.3-3.5" fill="none" stroke="${C.amber}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Before you pay, check the app shows <b style="font-weight:700">${who}</b></span></div>`;
  };
  const band = (top, h, d, size) =>
    `<div class="band" style="top:${at(top)};height:${h}mm;left:0;right:0;font-size:${size}mm;padding-left:${BLEED + 2}mm">${window.K.stops(route(d), { upper: true })}${window.K.stops(route(d), { upper: true })}</div>`;

  function seat(d) {
    const q = window.K.qr(d.qrText || payload(d.userId), { attrs: 'style="width:100%;height:100%;display:block"' });
    return `
<section class="art" data-kind="print" data-bleed="${BLEED}" data-name="${esc(d.file || "seat")}" style="width:${105 + 2 * BLEED}mm;height:${148 + 2 * BLEED}mm;background:${C.amber}">
  <div style="position:absolute;left:${at(7)};top:${at(7.4)};height:6mm">${window.K.lockup(C.ink)}</div>
  <div style="position:absolute;right:${at(7)};top:${at(7.6)}">${tag(5.6)}</div>
  <div class="danfo" data-fit style="position:absolute;left:${at(6.4)};width:92.2mm;top:${at(18.2)};font-size:15.4mm;word-spacing:.12em">Scan to pay</div>
  <div style="position:absolute;left:${at(7)};top:${at(33.2)}">${steps(3.7)}</div>
  ${band(41, 8.6, d, 3.3)}
  <div style="position:absolute;left:${at(20.5)};top:${at(53.2)};width:64mm;height:64mm;background:${C.white};border-radius:2.4mm;overflow:hidden">${q.svg}</div>
  <div style="position:absolute;left:${at(7)};right:${at(7)};top:${at(120)};font-weight:600;font-size:2.7mm;display:flex;justify-content:space-between"><span>Can\u2019t scan? Type this cab number.</span><span>${esc(owner(d))}</span></div>
  <div class="x" data-fit style="position:absolute;left:${at(6.2)};width:92.6mm;top:${at(123.4)};font-size:14.2mm;letter-spacing:-.02em">${esc(String(d.cab).toUpperCase())}</div>
  ${trust(d, 140.6, 2.45)}
</section>`;
  }

  function strip(d) {
    const q = window.K.qr(d.qrText || payload(d.userId), { attrs: 'style="width:100%;height:100%;display:block"' });
    const rows = window.K.stops(route(d), { upper: true });
    return `
<section class="art" data-kind="print" data-bleed="${BLEED}" data-name="${esc(d.file || "strip")}" style="width:${210 + 2 * BLEED}mm;height:${74 + 2 * BLEED}mm;background:${C.amber}">
  <div class="band" style="top:${at(60)};bottom:0;font-size:3.4mm;padding-left:${BLEED + 72}mm;padding-bottom:${BLEED}mm">${rows}${rows}</div>
  <div style="position:absolute;left:${at(7)};top:${at(7)};width:60mm;height:60mm;background:${C.white};border-radius:2.4mm;overflow:hidden">${q.svg}</div>
  <div style="position:absolute;left:${at(75)};top:${at(7.6)};height:5.6mm">${window.K.lockup(C.ink)}</div>
  <div style="position:absolute;right:${at(7)};top:${at(7.6)}">${tag(5.6)}</div>
  <div class="danfo" data-fit style="position:absolute;left:${at(74.4)};width:129mm;top:${at(15.4)};font-size:13.4mm;word-spacing:.12em">Scan to pay</div>
  <div style="position:absolute;left:${at(75)};top:${at(28.4)}">${steps(3.4)}</div>
  <div style="position:absolute;left:${at(75)};top:${at(35.2)};font-weight:600;font-size:2.5mm">Can\u2019t scan? Type the cab number. \u00B7 ${esc(owner(d))}</div>
  <div class="x" data-fit style="position:absolute;left:${at(74.2)};width:128mm;top:${at(38.4)};font-size:14.2mm">${esc(String(d.cab).toUpperCase())}</div>
  ${trust(d, 54.2, 2.3).replace(`left:${at(7)}`, `left:${at(75)}`)}
</section>`;
  }

  function small(d) {
    const q = window.K.qr(d.qrText || payload(d.userId), { attrs: 'style="width:100%;height:100%;display:block"' });
    return `
<section class="art" data-kind="print" data-bleed="${BLEED}" data-name="${esc(d.file || "small")}" style="width:${74 + 2 * BLEED}mm;height:${105 + 2 * BLEED}mm;background:${C.amber}">
  <div style="position:absolute;left:${at(5.5)};top:${at(5.8)};height:4.6mm">${window.K.lockup(C.ink)}</div>
  <div style="position:absolute;right:${at(5.5)};top:${at(5.6)}">${tag(4.8)}</div>
  <div class="danfo" data-fit style="position:absolute;left:${at(5)};width:64mm;top:${at(14.6)};font-size:11mm;word-spacing:.12em">Scan to pay</div>
  ${band(25.6, 6.4, d, 2.5)}
  <div style="position:absolute;left:${at(12)};top:${at(34.6)};width:50mm;height:50mm;background:${C.white};border-radius:2mm;overflow:hidden">${q.svg}</div>
  <div style="position:absolute;left:${at(5.5)};right:${at(5.5)};top:${at(87.2)};font-weight:600;font-size:2.2mm;display:flex;justify-content:space-between"><span>Can\u2019t scan? Type</span><span>${esc(owner(d))}</span></div>
  <div class="x" data-fit style="position:absolute;left:${at(5)};width:64mm;top:${at(89.8)};font-size:8.4mm">${esc(String(d.cab).toUpperCase())}</div>
  ${trust(d, 99.2, 1.95).replace(`left:${at(7)};right:${at(7)}`, `left:${at(5.5)};right:${at(5.5)}`)}
</section>`;
  }

  /** Round window decal. Reads from outside: commuters at the stop see the cab takes Paypadi
      and learn its number before they board. Print on clear vinyl, face-adhesive, stuck inside the glass. */
  function decal(d) {
    const R = 45, b = BLEED, S = 2 * (R + b), c = S / 2;
    const id = esc(String(d.cab).replace(/[^A-Za-z0-9]/g, ""));
    return `
<section class="art" data-kind="print" data-round="${R}" data-bleed="${b}" data-name="${esc(d.file || "decal")}" style="width:${S}mm;height:${S}mm;background:transparent">
  <svg viewBox="0 0 ${S} ${S}" style="position:absolute;inset:0;width:100%;height:100%">
    <defs>
      <path id="arcTop-${id}" d="M ${c - 34.2} ${c} A 34.2 34.2 0 0 1 ${c + 34.2} ${c}"/>
      <path id="arcBot-${id}" d="M ${c - 38.4} ${c} A 38.4 38.4 0 0 0 ${c + 38.4} ${c}"/>
      <clipPath id="disc-${id}"><circle cx="${c}" cy="${c}" r="${R + b}"/></clipPath>
    </defs>
    <g clip-path="url(#disc-${id})">
      <circle cx="${c}" cy="${c}" r="${R + b}" fill="${C.amber}"/>
      <rect x="0" y="${c - 8.4}" width="${S}" height="16.8" fill="${C.ink}"/>
    </g>
    <circle cx="${c}" cy="${c}" r="${R - 2.6}" fill="none" stroke="${C.ink}" stroke-width=".6"/>
    <text font-family="Danfo" font-size="7.6" fill="${C.ink}" text-anchor="middle" letter-spacing=".3" word-spacing="1.4"><textPath href="#arcTop-${id}" startOffset="50%">PAY WITH PAYPADI</textPath></text>
    <text font-family="Archivo" font-weight="700" font-size="3.6" fill="${C.ink}" text-anchor="middle" letter-spacing=".55"><textPath href="#arcBot-${id}" startOffset="50%">NO CASH \u00B7 NO CHANGE NEEDED</textPath></text>
    <g transform="translate(${c - 6.2} ${c - 24.6}) scale(.124)">${window.K.symbolPaths(C.ink)}</g>
  </svg>
  <div class="x" data-fit style="position:absolute;left:${b + 12}mm;width:${2 * R - 24}mm;top:${c - 4.9}mm;font-size:9.4mm;color:${C.amber};text-align:center">${esc(String(d.cab).toUpperCase())}</div>
  <div style="position:absolute;left:0;right:0;top:${c + 11.4}mm;text-align:center;font-weight:600;font-size:3.1mm;line-height:1.25">Scan the code inside<br>or type the cab number</div>
</section>`;
  }


  window.CabSticker = { seat, strip, small, decal, validate, payload, owner, kind, BLEED, formats: { seat: [105, 148], strip: [210, 74], small: [74, 105], decal: [90, 90] } };
})();
