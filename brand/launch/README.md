# Paypadi launch kit

Everything printed, worn, stuck or posted for the launch. All of it comes from code in this folder, so a copy change or a new cab number is one edit and a re-render, not a redraw.

| Folder | What it holds |
|---|---|
| `out/cab-stickers/` | In-cab QR stickers (samples). Real ones come from the generator. |
| `cab-stickers/generator.html` | Makes print-ready stickers for every driver from a CSV. |
| `out/sticker-pack/` | 14 die-cut stickers, an A4 kiss-cut sheet, and cut lines. |
| `out/whatsapp/` | The same 14 stickers as a WhatsApp pack. |
| `out/sticker-pack-2/` | Pack 02, "Road certified": 14 new badge stickers, finish layers, an A4 sheet and cut lines. |
| `out/whatsapp-2/` | Pack 02 as a WhatsApp pack. |
| `out/merch/` | Print artwork for the tees, bib, caps, tote, fan, pouch, wristband and lanyard, photo-real mockups (`photo-*.png`) and flat boards (`mock-*.png`). |
| `out/collateral/` | Flyers, the how-to card, posters, the roll-up banner, social posts, stories, headers, the Play feature graphic and the street-team badge. |
| `email/signature.html` | The email signature. |

## Art direction

The danfo is the brief. Lagos buses carry hand-painted slogans, a black stripe on yellow, and route names shouted from the door. The kit borrows that and adds nothing glossy:

- **Amber and ink only.** Cream or white sits behind the copy, and the QR is always ink on white. No gradients, glows or stock 3D.
- **Sign-writer headlines.** Each line is set to fill the same width, the way a painter letters a bus. The route band (stops split by the two-bar stripe) closes most pieces.
- **Pidgin where people actually say it, English where money is explained.** "Owa o!" and "Alert don land" are for fun. Fees, steps and safety are always plain English.
- **Every piece that explains paying also teaches the habit:** check the driver's name in the app before you confirm.

### Type

| Face | Use | Never |
|---|---|---|
| **Danfo** (Afrotype, SIL OFL), `fonts/Danfo-ELSH.ttf` | Slogans on stickers, merch, posters and social. Its `ELSH` axis: 0 regular, 50 comb, 100 claw (claw is for "OWA O!" only). | In the app, for body text, for amounts, or for anything under about 8 mm tall in print. |
| **Archivo Expanded ExtraBold** | Sub-headlines, cab numbers, amounts. | Long text. |
| **Archivo** | Everything else. | — |

Danfo is a launch face. The product UI keeps Archivo alone, as the brand guidelines say.

### Voice and lines

Direct, warm, a helpful friend at the cab park. No exclamation marks, no "revolutionary", no "seamless".

| Line | Where |
|---|---|
| No change? No wahala. | The lead line: flyers, posters, roll-up, tees, fan, X header |
| Pay your ride in one tap. | The plain-English promise under every lead line |
| Every fare lands in full. | Drivers |
| Alert don land. | Drivers, pouch, sticker |
| Scan am. Pay am. Waka. | How-to card, social, sticker |
| Gate to class. One tap. | Campus |
| Owa o! Fare don pay. | Sticker |
| Conductor, I don pay. | Sticker |
| Exact fare. No story. | Sticker |
| Born on the danfo. | Tee, sticker |
| We don land. | Launch-day post |

Before printing in volume, field-test the Pidgin lines with 10 drivers and 10 riders at two parks. Drop any line they read as mocking.

## In-cab QR stickers

Four formats share one layout: the lockup, a "No change needed" tag, **Scan to pay**, the steps (Open Paypadi → Pay → Scan), the route band, the QR, the cab number (40 pt or larger, per the guidelines), the driver's first name, and the check line "Before you pay, check the app shows Emeka · CAB-045". That last line is the defence against someone sticking their own code over a driver's: the app shows the name and cab number after every scan.

| Format | Size | Where |
|---|---|---|
| `seat` | A6, 105 × 148 mm | Back of each seat row, at eye level |
| `strip` | 210 × 74 mm | Above the door or behind the driver |
| `small` | A7, 74 × 105 mm | Keke dashboard, cab glovebox |
| `decal` | Ø 90 mm round | Inside the window, facing out. No QR: it tells people outside the cab takes Paypadi. |

### Making stickers for real drivers

1. Run `cab-stickers/export-drivers.sql` in the Supabase SQL editor. It exports approved drivers as `cab_number, user_id, name, vehicle, route, copies`.
2. Save it as a CSV **on your own computer only**. Never commit it, post it in a chat or put it on a shared drive. `cab-stickers/.gitignore` blocks CSVs here. Delete the file after the print run.
3. Open `cab-stickers/generator.html` in Chrome. Choose or paste the CSV, check the table (bad rows are listed with the reason), pick a format, and press **Print / Save PDF**. Run it once per format.
4. Each page is one sticker with 3 mm bleed and crop marks. Send the PDF to the printer as-is.

Nothing leaves the browser: the generator runs offline.

`route` is optional; separate stops with `|`. `copies` is optional too. By default a danfo gets 3 seat stickers, 1 strip and 2 decals; a cab gets 2 seat stickers; a keke gets 2 small ones.

`promo-seat-danfo` is a copy for ads and posts. Its QR opens the download page, so anyone who scans the picture gets the app, not a sample driver. Never print the `sample-` files for a bus: their QRs point at fake drivers.

## Sticker pack

- **Die-cut singles:** `out/sticker-pack/<id>.pdf`, with the cut line in `cut/<id>-cut.svg` (spot colour `CutContour`, magenta, hairline). Most sticker printers ask for exactly this.
- **Kiss-cut sheet:** `sheet-a4.pdf` with `cut/sheet-a4-cut.svg`.
- **WhatsApp:** `out/whatsapp/` has 14 WebP files (512 px, all under 100 KB) and `tray.png` (96 px). WhatsApp only takes packs that come through an app. The quickest route is a sticker-maker app from the Play Store or App Store: import the WebP files in order and use `tray.png` as the icon. A pack built into the Paypadi app itself is a later option.

### Pack 02: Road certified

Pack 01 borrows from the street: tickets, boards, the danfo. Pack 02 borrows from things people collect and wear: a rosette, rank stripes, an embroidered patch, a postage stamp, a name tag, a seat map, a dictionary card and a security hologram. No design or format repeats pack 01, and each sticker has its own die-cut shape.

| Sticker | Idea |
|---|---|
| 01 Road certified | Rosette with ribbon tails. Gold foil. The pack's tray icon. |
| 02 Front seat chief | Rank-stripe shield for whoever gives the driver directions |
| 03 Window seat | Bus seat map with your seat marked: "Mine · already paid" |
| 04 Third Mainland survivor | Embroidered-patch look, the bridge in traffic |
| 05 Day one | Perforated postage stamp with a Lagos postmark, for a first ride |
| 06 5:30 AM crew | Halftone sunrise over the road |
| 07 Last bus crew | A danfo head-on at night. The stars, moon and lamps glow in the dark. |
| 08 Hold on. I don pay. | BRT grab handle, die-cut with a finger hole |
| 09 My stop | Writable name tag: "Hello, driver. Drop me here:" |
| 10 Point. Scan. Pay. | Lens ring for a phone camera, with a hole for the lens |
| 11 I dey road. | Speech-bubble status for a laptop lid |
| 12 Waka, verb | Dictionary card |
| 13 Verified rider | Holographic seal with the safety line in the micro-text: "Check the name, every time" |
| 14 Amber means pay | Traffic light with only the brand colour lit |

**Special finishes.** The art stays amber, ink and paper; the finish does the rest. Each `-foil`, `-glow` or `-holo` file is the spot layer for that sticker: solid black where the finish goes, the same size and registration as the single. Send it with the single's PDF and name the finish:

- `01-road-certified-foil`: gold foil on the ring text, the inner ring and the symbol.
- `07-last-bus-glow`: glow-in-the-dark ink on the stars, the moon and the headlamps.
- `13-verified-rider-holo`: print on holographic vinyl, with white ink under the centre window so the words stay readable.
- `09-my-stop`: matte writable laminate, so a ballpoint or marker takes. No gloss.
- `08-hold-on` and `10-scan-ring` have inner cuts (the finger hole and the lens hole). Their cut files hold both paths.

Same files as pack 01: `out/sticker-pack-2/<id>.pdf`, `cut/<id>-cut.svg`, `sheet-a4.pdf` with `cut/sheet-a4-cut.svg`, and `out/whatsapp-2/` with its own `tray.png`.

## Merch

**Photos.** `out/merch/photo-tees.png`, `photo-tee-front.png`, `photo-street-team.png` and `photo-accessories.png` are photo-real renders built from the real print files, so they always match what goes to the printer. Use them for the store listing, socials and pitch decks. Before a big order, shoot real samples: the renders show the design, but not the exact fabric colour or how a print house's ink sits.

| Item | Spec |
|---|---|
| Tee 01, back | "No change? No wahala." One-colour screen print, 300 × 380 mm. Ink on amber, or amber on black. The "No wahala" knockout is true negative space, so no white ink. |
| Tee 01, chest | The symbol, 90 mm, left chest |
| Tee 02 | "Born on the danfo." Full-colour DTF, 280 × 230 mm, on cream |
| Street-team bib | Amber mesh, reflective bands. Back: "Ask me about Paypadi" plus the download QR. Ink and white. |
| Caps | Embroidered symbol on the front, "OWA O!" on the side |
| Tote | Natural canvas, one colour: every stop, one tap |
| Hand fan | 220 mm card on a wooden handle. Front: the lead line. Back: steps plus the QR. |
| Pouch, wristband, lanyard, keyring, pin | See `out/merch/photo-accessories.png` |

## Collateral

| Piece | Size | Notes |
|---|---|---|
| Commuter flyer | A5, two-sided | Front: the lead line. Back: three steps, the check-the-name box, the QR. |
| Driver flyer | A5, two-sided | Front: "Every fare lands in full." Back: how to join and what you get. |
| Campus flyer | A5, two-sided | "Gate to class. One tap." |
| How-to card | A6, two-sided | For drivers to hand to riders |
| Posters | A2 park, A3 drivers, A3 campus | The flyer fronts, with the QR |
| Roll-up | 850 × 2000 mm | Keep the bottom 150 mm clear: it sits in the stand. |
| Instagram posts | 1080 × 1350 | Launch, how it works, drivers |
| Stories | 1080 × 1920 | Also for WhatsApp Status |
| X / LinkedIn header | 1500 × 500 | |
| Play feature graphic | 1024 × 500 | For the store listing |
| Street-team badge | CR80, 54 × 86 mm | Front: photo and name. Back: "Never share your PIN." |
| Email signature | `email/signature.html` | Upload `email-logo-280x52.png` to the website first; the steps are in the file. |

## Print specs

- **Bleed:** 3 mm on every print PDF (5 mm on the roll-up). Trim and crop marks are in the generator output.
- **Colour:** the PDFs are RGB. Ask for a proof and match amber to **CMYK 0 40 100 5**. If they print spot colour, ask for the nearest Pantone and check it against a printed swatch. Ink is near-black, so print it as rich black (60 40 40 100) on large areas.
- **Stickers in the bus:** outdoor-grade vinyl with a **matte** laminate. Gloss glare stops phones scanning. The window decal is clear vinyl with face adhesive, stuck on the inside of the glass.
- **QR size:** a phone reads a code from about 10 times its width. The seat sticker's 64 mm code works from about 60 cm, which is seat-row distance. Don't print it smaller.
- **Test before the run:** print one seat sticker, laminate it, and scan it from 50 cm in a moving bus with an older Android and an iPhone.

## Things to check before launch

1. **The sticker law.** I couldn't verify a report that Lagos restricts slogans and stickers on commercial vehicles. So the kit keeps everything inside the bus, and the decal sits on the inside of the glass. Ask LASG/LAMATA and the park unions (NURTW/RTEAN) before putting anything on the outside. The kit uses no state or LAMATA marks.
2. **The pay link in the QR.** Each sticker holds `https://paypadi-website-main.vercel.app/pay?u=<driver id>`. A phone camera opens it in Paypadi when the app is installed. Without the app it opens the website's `/pay` page, which offers the download, so every sticker is also a download point. This needs an app build that includes the web-link setup in `app.json`, and the Android fingerprint in the website's `.well-known/assetlinks.json`; see the website README. The scanner still reads the older `paypadi://pay?u=…` codes. **Settle the final domain before a big print run.** If it changes, change `PAY_HOST` in `lib/cab-sticker.js` and `PAY_LINK_HOSTS` in `app/lib/qr.ts` together, and keep the old domain serving `/pay` for stickers already in cabs.
3. **The download address.** QRs on merch and collateral point to `https://paypadi-website-main.vercel.app`. If the domain changes, update `SITE` in `pieces/merch.html` and `pieces/collateral.html`, and the URL in `email/signature.html`, then re-render.
4. **No prices on branding.** Fees and prices stay off every branded piece: stickers, merch, flyers, posters, social and store graphics. The app shows the fee before each payment. The copy leans on no cash, no change, one tap, and drivers getting the full fare.
5. **Promises in the copy.** "Drivers get every naira" and "the 11pm payout" come from the brand guidelines. If either changes, search this folder and re-render.

## Rebuilding

```bash
node brand/launch/tools/render.mjs              # every piece
node brand/launch/tools/render.mjs collateral   # one piece
python3 -I brand/launch/tools/post.py           # cut lines and WhatsApp packs for both sticker packs
```

The merch photos come from Blender's Python module (Cycles on the CPU, about 2 to 3 minutes a scene):

```bash
python3.13 -m venv ~/bl && ~/bl/bin/pip install bpy pillow opencv-python-headless scipy   # bpy needs the Python it was built for
node brand/launch/tools/render.mjs merch                  # print files first
~/bl/bin/python brand/launch/tools/merch3d/render.py      # every scene; or name some: tees tee-front street accessories
QUICK=1 ~/bl/bin/python brand/launch/tools/merch3d/render.py tees   # small, fast preview (*-quick.png, don't commit)
```

Texture maps are cached in `out/merch/.build/` (ignored by git). Delete a file there to rebuild it after changing a print file.

The renderer uses the Playwright and Chromium already on the machine. `post.py` needs `opencv-python-headless` and Pillow. Every artboard is a `<section data-name>` in `pieces/*.html`. Open a piece in a browser to see it, or add `?only=<name>` to see one artboard alone.

## Licences

- Danfo, by Afrotype (Seyi Olusanya and others): SIL Open Font License 1.1. See `fonts/OFL-Danfo.txt`.
- Archivo, by Omnibus-Type: SIL Open Font License 1.1. See `fonts/OFL-Archivo.txt`.
- `lib/qrcode.js`, the QR encoder by Kazuhiko Arase: MIT. The licence is in the file header.
