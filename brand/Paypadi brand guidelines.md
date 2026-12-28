# Paypadi brand guidelines

Dec 19, 2026 · @k

## Brand overview

Paypadi is a wallet for danfo, keke and campus rides in Lagos: riders pay any driver by QR code or cab number for a flat ₦5, and drivers get every fare in full, at once. The brand borrows from the yellow danfo bus: amber body, black stripe, bold lettering, built to be read in a moving vehicle.

|  |  |
| --- | --- |
| Name | Paypadi (always one word, capital P in sentences; lowercase “paypadi” only inside the wordmark) |
| Promise | “Pay your ride in one tap.” |
| Audiences | Riders, called “commuters” in the app (top up, scan, pay), and drivers (receive fares, withdraw any time or take the optional 11pm nightly payout) |
| Market | Lagos, Nigeria (danfo, keke and campus routes): amounts in naira (₦), Nigerian phone numbers, local bank accounts. Paypadi is the payment side of Cablink, the campus ride network |
| Personality | Direct, quick, trustworthy, warm. Never corporate, never cute |

The three supporting messages, as used on the welcome screen:

1. Top up from any bank with your own account number
2. Scan the driver’s QR and you’re paid in a second
3. Drivers get paid out to their bank every day

## Brand foundations

Paypadi is born on the danfo. Every Lagos danfo has a yellow body with one black band along its side: amber is the bus, ink is the band, and the Paypadi “p” is cut through by that band. When someone sees amber and a black stripe, they should think: I can pay my fare here.

**Promise: Pay your ride in one tap.**

1. Top up from any bank. Every wallet has its own bank account number; money lands in seconds.
2. Pay any driver. Scan the driver’s QR or type their cab number, for a flat ₦5 fee shown before you confirm.
3. Every fare lands in full. Drivers pay nothing to receive; they withdraw any time or take the 11pm payout.

**Who we serve**

| Audience | Who they are | What they need from Paypadi |
| --- | --- | --- |
| Riders (“commuters” in the app) | Ride danfo, keke and campus routes every day | No hunting for change; top up from any bank app; ₦5 per fare; a receipt for every naira |
| Drivers | Danfo, keke and campus cab drivers | Paid by cab number or QR; every fare in full with a push alert; fixed-fare QR or any amount; withdraw any time or nightly payout; optional SMS alerts at ₦6 each |

**Personality: a helpful friend at the cab park.**

| Trait | What it means | We are | We avoid |
| --- | --- | --- | --- |
| Direct | Fewest words, clearest next step | Say it once | Waffle, filler, hedging |
| Quick | Built for a moving bus and a weak network | One tap, one screen | Extra steps and modals |
| Trustworthy | Money first: what it costs, where it sits | Fees shown up front | Small print and surprises |
| Warm | Local, human, never corporate | Talk to “you” | Jargon and blame |

## Logo

The logo is a “p” symbol plus the lowercase wordmark “paypadi”, drawn as vector paths and used in three forms.

| Form | What it is | Default size | Colour | Where it’s used |
| --- | --- | --- | --- | --- |
| Symbol | The “p” alone, square (viewBox 0 0 100 100) | 40 px | Foreground (ink on light, cream on dark) | Small spaces, headers |
| Mark | Symbol in ink at 78% of the tile, on an amber rounded square (corner radius = 24% of tile size) | 44 px | Ink #1A1714 on amber #F39200 | App icon, avatars, notifications |
| Wordmark (lockup) | Symbol + “paypadi”, horizontal, about 6:1 | 28–30 px tall | Foreground, or ink on amber | Welcome screen, website header, QR card |

**Rules**

- On amber, the logo is always ink #1A1714. On light backgrounds it is ink; on dark backgrounds it is cream #F5F3F1.
- Never place the logo in amber on white: contrast is too low.
- Recommended (not in the app’s code): keep clear space of at least half the symbol’s height on every side.
- Don’t stretch, outline, add shadows, or recolour the symbol to other palette colours.
- Don’t rotate the logo or retype the wordmark in another font or case (never “PayPadi”).
- Don’t place the logo straight on a busy photo: put it on a solid amber or ink panel first.
- The app icon and adaptive icon background are amber #F39200; the notification icon is tinted amber.
- Recommended minimum sizes: symbol 16 px, wordmark 20 px tall.

## Colour

Paypadi is two colours: Amber #F39200 and Ink #1A1714. Everything else is warm neutrals (every grey leans brown, hue 28–36°) plus three status colours.

**Core brand colours**

| Name | Hex | RGB | CMYK | Use |
| --- | --- | --- | --- | --- |
| Amber | #F39200 | 243 146 0 | 0 40 100 5 | Primary buttons, wallet balance card, welcome screen, app icon, links in dark mode |
| Ink | #1A1714 | 26 23 20 | 0 12 23 90 | Logo and text on amber, “ink” buttons, bold divider bars |
| Cream | #F5F3F1 | 245 243 241 | 0 1 2 4 | Light-mode page background, text in dark mode |
| Espresso | #150E07 | 21 14 7 | 0 33 67 92 | Dark-mode page background, text on amber buttons |
| White | #FFFFFF | 255 255 255 | 0 0 0 0 | Cards in light mode, the QR card in both modes |

CMYK values are conversions for reference. For print, proof amber on the actual stock and match it against a Pantone guide before a large run.

**Full UI palette** (tokens in `global.css`; Tailwind classes `bg-<token>`, `text-<token>`)

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| background | #F4F2F0 | #130D06 | Page background |
| foreground | #221A11 | #F4F2F0 | Body text |
| card | #FFFFFF | #221A11 | Cards, list sections |
| primary | #F59300 | #F59300 | Primary buttons, balance card |
| primary-foreground | #130D06 | #130D06 | Text and icons on primary |
| secondary / muted | #EBE9E5 | #32281F | Secondary buttons, pressed rows, skeletons |
| muted-foreground | #5D544B | #A8A099 | Labels, captions, hints |
| accent | #FFECDB | #392914 | Soft amber highlight backgrounds |
| accent-foreground | #7C4804 | #FEB871 | Text on accent |
| link | #935606 | #F59300 | Ghost buttons, inline links |
| border | #E8E6E3 | #4A4036 | Hairlines, dividers |
| input | #90877F | #7A7066 | Input borders |
| ring | #B26A0A | #F59300 | Focus ring |
| destructive | #B5332C | #FE8476 | Errors, delete, debits |
| success | #08785E | #3FC69F | Completed payments, credits |
| warning | #A24C06 | #F79050 | Offline banner, pending states |
| ink / ink-foreground | #1A1714 / #F59300 | same | Dark tiles with amber content |

**Rules**

- Amber is for the one action or the one number that matters on a screen, not for decoration.
- Text on amber is always ink, never white.
- Tinted backgrounds use the status colour at 10% opacity with full-strength text (for example the offline banner: `bg-warning/10`, `text-warning`).
- Use the token, never a raw hex, in app code. Values were measured from the compiled stylesheet; the HSL values in `global.css` round to #F59300 for primary, while the logo and icon use exact #F39200.

## Typography

One family, Archivo, in five cuts. The wide Archivo Expanded ExtraBold is the brand’s display voice, used for headlines and money amounts. Archivo is free under the SIL Open Font License.

| Cut | Font file | Class | Use |
| --- | --- | --- | --- |
| Archivo Expanded ExtraBold | ArchivoExpanded-ExtraBold.ttf | `font-extrabold` | Headlines, balances, amounts, the cab number on the QR card |
| Archivo Bold | Archivo-Bold.ttf | `font-bold` | Section titles, names, emphasis |
| Archivo SemiBold | Archivo-SemiBold.ttf | `font-semibold` | Buttons, tab labels, inline links |
| Archivo Medium | Archivo-Medium.ttf | `font-medium` | Field labels, list-row titles, supporting points |
| Archivo Regular | Archivo-Regular.ttf | `font-normal` | Body text, captions |

**Type scale** (sizes in px, as used across the app’s screens)

| Role | Size / line height | Cut | Example |
| --- | --- | --- | --- |
| Hero amount | 56 | Expanded ExtraBold | Amount entry |
| Display | 34–38 / 40, tight tracking | Expanded ExtraBold | “Pay your ride in one tap.” |
| Balance | 36, tight tracking | Expanded ExtraBold | Wallet card |
| Screen title | 26–28 | Expanded ExtraBold or Bold | Screen headers |
| Section title | 18–22 | Bold | Card and sheet titles |
| Button | 17 | SemiBold | All `ActionButton`s |
| Body large | 16 / 24 | Medium | List rows, welcome points |
| Body | 15 | Regular or Medium | Most text (the most-used size) |
| Small | 13–14 | Regular | Captions, hints, legal lines |
| Micro | 12 | Medium, sometimes uppercase | Badges, labels |

**Rules**

- Headlines are short, often split over two lines, with tight letter-spacing (`tracking-tight`).
- Use the font cut to set weight; never fake bold on Archivo Regular.
- Headline money amounts (balances, amounts being paid) are set in Expanded ExtraBold, always with the ₦ sign: ₦1,000.

## The stripe

The black band painted along every danfo is Paypadi’s main graphic device, used in three ways.

| Use | How | Where |
| --- | --- | --- |
| In the symbol | The “p” is cut in two by the band; that gap is the stripe | Logo, app icon, favicon |
| Under headlines | A full-bleed ink bar, edge to edge, under the hero line | Welcome screen, balance card, website hero, posters |
| As bullets and bands | Stripe bullets (two short bars, like the cut “p”) and moving bands of Lagos stops (Yaba, Oshodi, CMS) | Lists, website band, photos, social posts |

The stripe is ink on amber or cream, and amber on ink.

## Voice and tone

Paypadi talks like a helpful friend at the cab park: short sentences, everyday words, and always the next step. The examples below are real copy from the app.

**Principles**

1. **Say it in the fewest words.** “Pay your ride in one tap.”
2. **Talk to “you”, about real things.** “Scan the driver’s QR and you’re paid in a second.”
3. **Errors explain and tell you what to do.** “Too many lookups. Wait a minute and try again.”
4. **Reassure about money first.** “The bank transfer couldn’t start. Your money is back in your wallet.”
5. **Be honest about limits.** “This decides what you see. It can’t be changed later.”
6. **No blame, no jargon.** “That’s your own account.” not “Invalid recipient”.

**Examples by situation**

| Situation | Copy |
| --- | --- |
| Empty state (commuter) | “Add money to your wallet to start paying for rides.” |
| Empty state (driver) | “Show commuters your QR or cab number to receive your first fare.” |
| Wrong PIN | “That PIN is incorrect.” |
| Locked out | “Too many wrong PIN attempts. Your PIN is locked for 30 minutes.” |
| Not enough money | “You don’t have enough money in your wallet.” |
| Expired QR | “This QR code has expired. Ask the driver for a new one.” |
| Offline | “You’re offline. Check your connection and try again.” |
| Session ended | “Your session has ended. Please sign in again.” |
| Referral | “Got a code from a friend? You both get ₦200 after your first ₦1,000 in rides.” |
| Camera permission | “Paypadi uses your camera only to scan a driver’s QR code. Nothing is recorded or stored.” |

**Style rules**

- Sentence case everywhere, including buttons: “Create an account”, “Sign in”, “Save as beneficiary”.
- Contractions are fine (you’re, can’t, don’t). No exclamation marks in errors.
- Naira as ₦ with thousands separators (₦1,000); “commuter” and “driver” for the two roles; “wallet”, “top up”, “payout” for money movement.
- Tab names are one word: Home, Pay, Receive, History, Settings.
- No prices or fees on branded pieces (stickers, merch, flyers, posters, social, store graphics). Sell the benefit: no cash, no change, one tap, the driver gets the full fare. The app shows the fee before each payment.

## UI components

The app’s look comes from big, soft shapes: pill buttons, 24–28 px rounded cards, generous 16–24 px padding, and one thick ink bar as a signature accent.

**Shape and spacing**

| Token | Value | Use |
| --- | --- | --- |
| Base radius | 16 px (`--radius: 1rem`) | Inputs, small cards |
| `rounded-2xl` | 24 px | List sections, banners, sheets |
| `rounded-3xl` | 28 px | Wallet card, QR card |
| `rounded-full` | Pill / circle | All buttons, icon circles, avatars (the most-used shape) |
| Spacing | 4 px grid; gaps of 8–12 px within groups, 20–24 px between groups; 20–24 px screen padding | Layout |
| Hairline | 1 device pixel | Dividers between list rows |

**Buttons** (`ActionButton`): full-width pill, 56 px tall, 24 px side padding, 17 px SemiBold label, optional leading icon, spinner while loading, 50% opacity when disabled.

| Variant | Background | Label | Use |
| --- | --- | --- | --- |
| primary | Amber | Espresso | The main action on a screen |
| secondary | Muted | Foreground | Alternative actions |
| ghost | Transparent | Link colour | Tertiary actions, “Cancel” |
| destructive | Red at 10% | Red | Delete, sign out |
| ink | Ink | Amber | Main action on amber screens (welcome) |
| inkSoft | Ink at 10% | Ink | Second action on amber screens |

**Key components**

| Component | Look |
| --- | --- |
| Wallet balance card | Amber card, radius 28 px, 20 px padding; 15 px Medium label in ink at 80%; balance in 36 px Expanded ExtraBold ink; a full-width 8 px ink bar across the card; quick actions below in 13 px SemiBold |
| Signature ink bar | The brand’s core motif, taken from the black band painted along every danfo: a full-bleed ink bar (8–10 px) under the hero headline on the welcome screen and across the balance card |
| QR card | White card in both modes, radius 28 px, 24 px padding; 220 px QR in ink #1A1714; cab number in 34 px Expanded ExtraBold black; name 18 px Bold; caption 15 px grey |
| Fields | Label 14 px Medium muted above the input; hint 14 px muted, error 14 px red below; phone fields show a Nigerian flag and +234 prefix |
| Amount entry and keypad | Large 56 px amount above a custom number keypad, with haptic feedback on every key |
| PIN and OTP | Dot or box inputs with a custom keypad; biometric unlock offered after the PIN |
| List sections | Card-coloured rounded groups; rows 16 px Medium title + 13 px muted subtitle, 16 px side padding, 12 px vertical, darker background when pressed |
| Offline banner | Warning at 10% background, radius 24 px, 16 px padding, warning icon, 14 px text |
| Toasts | sonner-native toasts, top-centre, rich colours, title in Archivo SemiBold and description in Archivo Regular |
| Skeletons | Soft amber (accent) rounded blocks with a pulse while data loads |
| Tab bar | Five tabs: Home, Pay, Receive, History, Settings, each with a lucide icon |

## Iconography, imagery and motion

Icons are lucide outline icons; motion is quick and physical, with haptics on every meaningful tap.

**Icons**

- Library: [lucide](https://lucide.dev) (`lucide-react-native`), outline style, 20 px in buttons and rows, coloured with the text colour around them.
- On amber or in feature lists, icons sit in a 44 px ink circle, drawn in amber.
- Icons in use: Wallet, QrCode, Camera, CarFront, Bus, Landmark (bank), CreditCard, ReceiptText, Share2, Copy, Users, UserRound, Gift (referrals), Fingerprint, ScanFace, Smartphone, MessageCircle, MessageSquareText, Info, AlertTriangle, CheckCircle2, Check, WifiOff, Moon, Sun, Zap, Star, Eye, EyeOff, Keyboard, Search, PencilLine, ChevronRight, ChevronDown, MoreHorizontal, X, Delete.

**Imagery**

- The app has no photos or illustrations: visual interest comes from colour blocks (amber screens, the ink stripe), big type, and the QR code itself. The website, posters and social posts add documentary photos of Lagos danfo buses and drivers (see Photography).
- The QR code is always ink on white, so any scanner can read it in any light.

**Motion and feedback**

| Element | Behaviour |
| --- | --- |
| Press | Buttons and rows scale to 97% in 120 ms (ease-out) and spring back on release |
| Haptics: tap | Selection tick on keypad keys and toggles |
| Haptics: press | Light impact on main buttons |
| Haptics: success / error | System success and error patterns after a payment or a failed PIN |
| Loading | Spinners inside buttons (espresso on amber, amber on ink); pulsing skeletons for content |
| Theme | Light, dark, or follow the system (Settings → Appearance) |

## Website

The [website](https://paypadi-website-main.vercel.app) uses the same amber, ink and Archivo as the app, built around one motif: “the stripe cut through the Paypadi p, the black band painted along every danfo.” It is louder than the app: full-bleed colour sections, Lagos street photography and a giant amber “p”.

**Site tokens** (from `site.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--ground` | #F4F1EC | Page background |
| `--sand` | #E8E2D8 | Secondary surfaces |
| `--ink` | #1A1714 | Text, ink sections, buttons |
| `--ink-2` | #2B2521 | Button hover, inputs on ink |
| `--amber` | #F39200 | Hero “p”, amber sections, focus ring, text selection |
| `--amber-strong` | #FFA41F | Amber button hover |
| `--link` | #935706 | Links on light backgrounds |
| `--on-ink` / `--on-ink-soft` | #F4F1EC / #CFC8BD | Text on ink |
| `--r` | 8 px | Radius for buttons, inputs, cards |
| Motion | 120 ms press (scale 0.97), 180 ms hover, ease-out `cubic-bezier(.2,.8,.2,1)` | All interactions; reduced motion respected |

**Type on the web**: h1 uses Archivo Expanded ExtraBold, tracking -0.03em, line height 1.02; hero size `clamp(44px, 5.4vw, 92px)`. h2 is Archivo Bold, `clamp(36px, 4.4vw, 68px)`, tracking -0.025em. Lead text 22–32 px Medium; body 17 px / 1.5; small 15 px.

**Signature elements**

- **The stripe**: a full-width ink band across the danfo photo with an amber marquee of Lagos stops (CMS, Obalende, Yaba, Unilag gate, Ojuelegba, Oshodi, Ikeja Along, Berger, Iyana Ipaja, Lekki Phase 1).
- **Stripe bullets**: list bullets drawn as two bars with a gap, like the cut “p”.
- **Hero “p”**: the symbol in amber at 124% of the screen height, bleeding off the right edge; its two halves slide together on load.
- **Buttons**: square-shouldered blocks (8 px radius, 52 px tall, SemiBold 17 px). Primary is ink with cream text; `btn-amber` is amber with ink text.
- **Fare calculator**: an amber section that flips to ink in “Driver” mode, with ink pill chips for ₦100 / ₦200 / ₦300 / ₦500 / Other.
- **Boarding-ticket form**: the early-access form is an ink “ticket” with punched half-circles, a dotted tear line and an uppercase amber headline: “Get on board”.

**Page structure and headlines**

1. Hero: “Pay your ride in one tap.” Buttons: “Get early access”, “See how it works”.
2. How it works (ink and amber): “First, top up from any bank.” Steps: Top up, Find the driver, Pay, Keep the receipt.
3. Fares (amber, ink in driver mode): “Fares for riders”.
4. Features: “What Paypadi does”.
5. Photo band with the stripe and Lagos stops.
6. Drivers: “Every fare lands in full.” Includes “Paid in a second” and “Paid out at 11pm”.
7. Safety: “Where your money sits”. Partners named: Paystack, Titan Trust Bank, Termii, Cablink.
8. FAQ: “Questions riders ask”.
9. Early access ticket: “Get on board”.

**Photography**: documentary photos of yellow Lagos danfo buses and their drivers, from Wikimedia Commons (CC BY-SA 4.0, credited on the image and in the footer). App screenshots use sample names (for example “Emeka Okafor”, “Tolu Adeyemi”).

**Meta**: title “Paypadi · Pay your ride in one tap”; `theme-color` #F39200; favicon is the symbol in SVG and 32 px PNG; Apple touch icon is the 512 px app icon.

**Differences from the app**: the site uses an 8 px radius and square-shouldered buttons, while the app uses pill buttons and 16–28 px radii. The site’s ground (#F4F1EC) and link (#935706) are a hair off the app’s background (#F5F3F1) and light-mode link (#935606). Pick one value for each when you next touch either codebase.

## Photography

Photos show real streets and real rides: documentary pictures of Lagos danfo, keke and campus routes. The app itself uses no photos; they appear on the website, posters and social posts.

- Natural light, yellow buses, people at work. No stock smiles, no posed handshakes.
- Run an ink stripe band (with Lagos stop names) across busy photos to carry text or the logo.
- Credit every photographer and licence on the image.

| Photo | Photographer | Licence |
| --- | --- | --- |
| [Yellow danfo buses at Ijora badia, Lagos](https://commons.wikimedia.org/w/index.php?curid=82736271) | Omoeko Media | CC BY-SA 4.0 |
| [Yellow LAGOS BUS](https://commons.wikimedia.org/w/index.php?curid=80037166) (danfo driver) | ItunuIjila | CC BY-SA 4.0 |
| [Conductors commuting on the popular Yellow of Lagos - Danfo](https://commons.wikimedia.org/w/index.php?curid=88749818) | Eromonsele Emmanuel Oigiagbe | CC BY-SA 4.0 |

All three come from Wikimedia Commons. CC BY-SA requires the credit wherever the photo is used; replace them with commissioned photos when you can.

## Applications

Every printed or shared piece uses amber, ink and the stripe, with one message set big. Mockups of each are in the Paypadi brand book PDF.

| Item | Size | Layout | Rules |
| --- | --- | --- | --- |
| Driver QR sticker | A6, 105 × 148 mm vinyl | Amber header (“Scan to pay your fare”), white QR panel, cab number, driver name, “Open Paypadi → Pay → Scan” | QR always ink on white, never on amber; cab number in Archivo Expanded, at least 40 pt; no prices or fees on the sticker; laminate against sun and rain |
| Posters | A2 / A3 portrait | Amber rider poster; photo-led driver recruitment poster | One message per poster; stripe across the middle; logo top or bottom; a QR or a clear next step |
| Business cards | 85 × 55 mm | Front: the symbol on amber with the stripe. Back: cream, name in Archivo Expanded, role, contacts, lockup | Replace the sample name and details before printing |
| Social posts | 1080 × 1080 px | Amber for riders, ink for drivers, photos with a stripe band for place | One idea per post, set big |
| App icon | Shown at 180, 120, 76, 48 and 32 px | Ink symbol on amber #F39200 | Android adaptive icon: same symbol on amber; notification icon: the symbol tinted amber; favicon: the symbol alone |
| Link preview | 1024 × 500 share image | The promise plus an app screen; title “Paypadi · Pay your ride in one tap” | `theme-color` #F39200 tints the mobile browser bar amber; most people meet Paypadi through a WhatsApp link |

## Assets and source files

Every brand asset lives in the app repo; paths below are relative to `app/`.

| Asset | Location | Notes |
| --- | --- | --- |
| Logo vectors (symbol, lockup, wordmark) | `components/logo-paths.ts` | SVG path data; render with `LogoSymbol`, `LogoMark`, `Wordmark` in `components/brand.tsx` |
| Colour tokens | `global.css` (light and dark), `tailwind.config.js`, `lib/theme.ts` | `lib/theme.ts` holds hex values for native code (status bar, spinners) |
| Fonts | `assets/fonts/` | Archivo Regular, Medium, SemiBold, Bold; Archivo Expanded ExtraBold |
| App icon | `assets/images/icon.png` | Recovered at 192 px only; the website has a 512 px copy, and the App Store needs 1024 px |
| Android adaptive icon | `assets/images/adaptive-icon.png`, `adaptive-monochrome.png` | 432 px; background #F39200 |
| Splash | `assets/images/splash-icon.png` | 1152 px; shown at 160 px wide on #F39200 |
| Notification icon | `assets/images/notification-icon.png` | Tinted #F39200 |
| Legal and support links | `components/brand.tsx` (`LEGAL`) | Website, terms, privacy, delete-account, support email and WhatsApp |
| Brand book | Paypadi brand book.pdf | 47-page visual book: logo, colour, type, stripe, UI, website, photography, voice and application mockups |
| Photos | Website img/ folder | Three danfo photos, CC BY-SA 4.0; credits under Photography |

The original repo also had a `brand/paypadi/` folder (logo sheet, colour board, `contrast_check.py`) and Play Store graphics (`store/play/icon-512.png`, `feature-graphic-1024x500.png`). Those weren’t in the app bundle; if you have copies, add them back to the repo.
