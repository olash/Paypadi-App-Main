# Paypadi

Expo (SDK 56) + expo-router app, with a Supabase backend.

New here? Read `HANDOFF.md` first.

```
app/        the mobile app (Expo project root — run all commands from here)
recovery/   notes and artifacts from rebuilding this repo after the source was lost
store/      App Store / Google Play review status, fixes and submission checklist
BACKEND_CALLS.md   every Supabase table, RPC and edge function the app calls
brand/      brand book (PDF) and written brand guidelines (Markdown, Word)
HANDOFF.md  context for whoever picks this up next
```

## Run it

```bash
cd app
npm install
npx expo start
```

The Supabase URL and publishable key come from `EXPO_PUBLIC_SUPABASE_URL` /
`EXPO_PUBLIC_SUPABASE_ANON_KEY` — set in `eas.json` for EAS builds; for local dev copy
`.env.example` to `.env` and fill them in.

## Build & ship

```bash
cd app
eas build --platform all --profile production
eas submit --platform all
```

EAS project: `@sheriffys-team/sheriffy` (projectId in `app.json`). Signing credentials are
stored on EAS, so builds from this repo update the existing store listings.
