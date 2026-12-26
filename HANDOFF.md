# Handoff: start here

This note is for a new Claude session (or a new developer) picking up Paypadi.
Read it first, then `README.md`, `recovery/RECOVERY.md` and `BACKEND_CALLS.md`.

## What Paypadi is

A wallet for danfo, keke and campus rides in Lagos. Riders top up from any bank
(each wallet has its own bank account number) and pay a driver by scanning the
driver's QR or typing their cab number, for a flat ₦5 fee. Drivers receive every
fare in full and withdraw any time or take an 11pm payout. The app is live on the
App Store and Google Play. Website: https://paypadi-website-main.vercel.app

## How this repo came to be

The original source was lost and never pushed. In December 2026 it was rebuilt:

1. EAS build logs (via the Expo GraphQL API) gave the exact `package.json`,
   `eas.json` and resolved app config.
2. The production universal APK from the Play Console was decompiled (Hermes
   bytecode v98, hermes-dec), split into Metro modules, and each app module was
   rewritten as TypeScript. expo-router's route map gave the file names.
3. Checks done: `npx tsc --noEmit` passes with 0 errors, and
   `npx expo export --platform android` builds. **Not yet run on a device.**

Details, including what is approximate, are in `recovery/RECOVERY.md`.
The original file list is in `recovery/ORIGINAL_FILE_LIST.txt`.

## Stack

Expo SDK 56, React Native 0.85, expo-router, NativeWind v4 with
react-native-reusables, Supabase, TanStack Query (persisted), zustand,
sonner-native, lucide-react-native. EAS project `@sheriffys-team/sheriffy`
("Sheriffy" under "Sheriffy's team" on expo.dev).

## Brand

`brand/` holds:

- `Paypadi brand book.pdf`: the 47-page visual brand book (logo, colour,
  type, the stripe, UI, website, photography, voice, application mockups).
- `Paypadi brand guidelines.md` / `.docx`: the written guidelines, with tokens,
  type scale, components and rules.

Core: amber #F39200 and ink #1A1714; Archivo (Regular, Medium, SemiBold, Bold) plus
Archivo Expanded ExtraBold for display; the black "stripe" from the danfo band
cuts through the "p" symbol. Logo paths are in `app/components/logo-paths.ts`.

## Store review status (December 2026)

Both stores are rejecting the app. **Read `store/README.md`**: it has the rejection
reasons, the steps to fix them and the answers for the store forms.

- **Google Play** (rejected 18 Dec 2026): financial apps must be published from an
  **organization** developer account. This is an account change, not a code change.
- **App Store** (rejected Sep–Nov 2026): the reason is only shown in App Store Connect.
  Most likely Guideline 5.1.1(ix), the same organization requirement.
- Both need a CAC **limited company** (a business name doesn't qualify), a D-U-N-S
  number and a company domain. Step-by-step: `store/ORGANIZATION-ACCOUNTS.md`.
- Code fixes for review are done (26 Dec 2026): `SYSTEM_ALERT_WINDOW` blocked, 1024 px
  icon, iOS privacy manifest, permission-screen wording, and a support route when
  account deletion is blocked.

## Open items

- Move the app to organization developer accounts on Google Play and Apple (see
  `store/README.md`), then build and submit again.
- Test the app on a real iPhone and Android phone before shipping a build from this repo.
- The business-card and sticker mockups in the brand book use sample names
  (Tolu Adeyemi, Emeka Okafor). Replace them before printing.
- The danfo photos are CC BY-SA 4.0 from Wikimedia Commons and need their credit
  wherever they are used (see the Photography section of the guidelines).

## Access a new session will need

- This GitHub repo connected to the session.
- An Expo access token (expo.dev → Account settings → Access tokens), given
  through the environment's secret settings, never pasted into chat. Needed only
  for EAS builds, submits or reading build logs.
- Network access to `api.expo.dev` (and `expo.dev`) if EAS is used from a cloud session.
