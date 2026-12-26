# How this codebase was recovered

The original source was lost (never pushed). This repo was rebuilt on 2026-12-19 from:

1. **EAS (expo.dev)** — build logs for the 5 EAS builds contained the exact `package.json`,
   `eas.json` and resolved app config; one surviving project-metadata file listed every file in
   the original project (`ORIGINAL_FILE_LIST.txt`). The build binaries themselves had expired.
2. **The production Android APK** (version 1.0.0, versionCode 3) downloaded from Play Console:
   - fonts, launcher/adaptive icons, splash and notification icons extracted as-is;
   - `google-services.json` values read from the APK resources;
   - the Hermes JS bundle (bytecode v98) decompiled with `hermes-dec`, split into its ~4,200
     Metro modules, and the app's own 98 modules (screens, components, lib) mapped back to
     their original paths using expo-router's route table and surviving function names;
   - each module rewritten by hand into TypeScript/TSX. Strings, classNames, RPC names,
     query keys and routes were kept exactly as in the bytecode.

Verified: `npx tsc --noEmit` passes, and `npx expo export --platform android` bundles.
**Not yet verified on a device** — test every flow before shipping a release built from this.

## What is not original

- **Types** (`lib/types.ts` and prop types) — TypeScript types don't exist in a compiled
  bundle; they were reconstructed from how data is used.
- **Local names** of variables/constants inlined by the compiler were re-invented.
- **Unused UI components** (`components/ui/button, badge, avatar, alert-dialog, separator,
  switch, native-only-animated-view`) weren't in the bundle; regenerated from the
  react-native-reusables templates.
- **Config files** (`babel.config.js`, `metro.config.js`, `tsconfig.json`, `tailwind.config.js`,
  `global.css`, `components.json`, `.prettierrc`…) were rebuilt; `global.css` theme variables
  match the compiled stylesheet exactly.
- `app/+html.tsx` (web only) is the standard Expo template.
- `package-lock.json` was regenerated, so patch versions may be newer than the originals.

## Places marked `TODO(recovery)`

- `components/scanner.tsx` — 2nd argument to `goToAmount` (replace vs push) was ambiguous.
- `lib/errors.ts` — `RpcError` class body didn't decompile; rebuilt from how it's used.
- `lib/api.ts` — `transferFee` return type is a guess (not used by any screen).
- `lib/types.ts` — `WithdrawResult` shape partly guessed.

## Not recovered — get these yourself

- **Icon at full resolution**: the APK only had a 192 px icon. Done on 2026-12-26:
  `icon.png` (1024 px, no transparency), the adaptive icons and the favicon were rendered
  again from the vector logo in `app/components/logo-paths.ts`, matching the recovered ones.
- **Supabase backend** (`supabase/migrations`, functions, `config.toml`): it still lives in your
  Supabase project. Pull it with the Supabase CLI: `supabase link --project-ref pqxenzdifgcizldarwye`
  then `supabase db pull` and `supabase functions download <name>` for each edge function
  listed in `BACKEND_CALLS.md`.
- **website/, legal/, store/, brand/** folders from the original repo (see `ORIGINAL_FILE_LIST.txt`).
  The website/legal pages can be re-saved from wherever they are hosted.
