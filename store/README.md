# Getting Paypadi through App Store and Google Play review

Status on 26 December 2026, and what to do next. Read this before the next submission.

## Why the stores rejected the app

### Google Play: the developer account type, not the code

The rejection of 18 December 2026 for `app.paypadi` says:

> Issue found: Violation of Play Console Requirements. Some types of apps can only be
> distributed by organizations. [...] We found an issue in the following area(s):
> **Developer Account**

Since 31 August 2024, Google Play only accepts apps that offer **financial products and
services** from an **organization** developer account. Paypadi holds money in wallets and
moves it between people, so it is a financial app. A personal developer account cannot
publish it, whatever the code does. A new build won't fix this.

To fix it (full steps in [`ORGANIZATION-ACCOUNTS.md`](ORGANIZATION-ACCOUNTS.md)):

1. Register a **private limited company** with CAC. A CAC business name is a sole
   proprietorship and doesn't qualify.
2. Get a **D-U-N-S number** for the company. It's free from Dun & Bradstreet and takes
   a few days to a few weeks.
3. The owner of the Play Console account that holds `app.paypadi` either changes that
   account's type to **Organization** (the app stays put), or opens a new organization
   account and asks Play support to transfer the app to it. The package name, listing,
   reviews and users all move with it.
4. In the organization account, fill in **App content → Financial features** truthfully
   (digital wallet, peer-to-peer payments), then send the app for review again.

Don't try to get round this by declaring that the app has no financial features. That's
misrepresentation and can get the developer account suspended.

### Apple App Store: read the reason in App Store Connect

Apple rejected submissions on 16 September, 31 October, 14 November and 30 November
2026. The emails only say "There's an issue with your submission". The reason itself is
on the App Review page in App Store Connect (Apps → Paypadi → App Review), so check it
there and reply to it there.

The most likely cause is the same as on Google Play. Apple's **Guideline 5.1.1(ix)**
says apps that provide services in highly regulated fields, such as banking and financial
services, "should be submitted by a legal entity that provides the services, and not by
an individual developer". The submissions came from an individual Apple developer
account. If that is the reason:

1. With the same limited company and D-U-N-S number, ask Apple Developer Support to
   **convert the existing individual account to an organization**. Don't enroll a
   second account: App Store Connect only transfers apps that have had a version
   approved, and Paypadi hasn't, so a new account couldn't take it over. The request
   text is in [`ORGANIZATION-ACCOUNTS.md`](ORGANIZATION-ACCOUNTS.md).
2. Expect Apple to ask who holds the money. Have documents ready that show the
   arrangement with the licensed provider (Paystack, and the bank behind the dedicated
   virtual accounts) and the business registration.
3. The team ID doesn't change when an account is converted, so the EAS credentials
   keep working. Build again and submit.

If App Store Connect gives a different guideline, deal with that one. The code fixes
below cover the other rejections financial apps commonly get.

## What changed in the app for review

- **Android: "Display over other apps" blocked.** The release build asked for
  `SYSTEM_ALERT_WINDOW` (added by the React Native template). The app doesn't use it,
  and overlay access is a fraud signal reviewers and security scanners look for in a
  payments app. It's now in `blockedPermissions` in `app/app.json`.
- **App icon at 1024 × 1024.** `app/assets/images/icon.png` was only 192 px. It's now
  rendered from the vector logo at 1024 px, without transparency, as the App Store
  requires. The adaptive (Android) icons and favicon were rendered again from the
  vector too, so they are sharp at every size.
- **iOS privacy manifest.** `ios.privacyManifests` in `app/app.json` now declares the
  reasons for the "required reason" APIs the app and its libraries use, no tracking,
  and the data the app collects. Use the same answers in App Store Connect (see below).
- **Permission prompts (Guideline 5.1.1).** The screen shown before the camera
  permission prompt had an "Allow camera" button, and the Face ID screen had an
  "Enable Face ID" button. Apple rejects custom screens before a permission request
  whose button says "Allow" or similar. Both now say "Continue", and both can still be
  skipped.
- **Account deletion is never a dead end (Guideline 5.1.1(v), Play account deletion
  policy).** Deleting an account is blocked while there's money in the wallet or a
  payout is on its way, and commuters can't withdraw. The delete screen now offers to
  close the account through support (email or WhatsApp) when the user can't clear
  those themselves.

## Before you submit

### Test the build on real phones

This code was recovered from the published app and has **not yet run on a device**.
Build a preview first and go through sign-up, top-up, paying a driver, a driver
withdrawal and account deletion on one iPhone and one Android phone:

```bash
cd app
eas build --platform all --profile preview
```

### Demo accounts for the reviewers

Reviewers can't receive a Nigerian SMS, so give them accounts that sign in with
**phone number + password** (sign-in doesn't need an OTP):

- a **commuter** with a transaction PIN set and some money in the wallet, and
- a **driver** with a cab number and a payout bank account.

Put the phone numbers, passwords and PINs in App Store Connect (App Review Information →
Sign-in required) and in Play Console (App content → App access). **Never commit them to
this repository** (it's public). Add a note like:

> Paypadi is a wallet for paying danfo, keke and campus ride fares in Lagos. Sign in
> with the commuter account to top up and pay; sign in with the driver account to see
> a driver's QR code, received fares and withdrawals. Money is held by our licensed
> payment partner, Paystack. Transaction PIN for both accounts: ____.

### App Store Connect answers

- **App Privacy**: Data collected and linked to the user, not used for tracking, for
  App Functionality only: Name, Email Address, Phone Number, User ID, Other Financial
  Info (bank account for payouts, wallet balance), Purchase History (transactions),
  Customer Support (problem reports), Other Diagnostic Data (app version and phone model
  in problem reports). Keep this in step with `ios.privacyManifests` in `app/app.json`.
- **Privacy Policy URL**: https://paypadi-website-main.vercel.app/legal.html#privacy
- **Support URL**: https://paypadi-website-main.vercel.app
- **Encryption**: the app uses only standard HTTPS (`ITSAppUsesNonExemptEncryption` is
  false).

### Play Console answers

- **Data safety**: the same data types as above, all collected, none shared, encrypted
  in transit, and users can ask for deletion.
- **Account deletion URL**: https://paypadi-website-main.vercel.app/legal.html#delete-account
- **Financial features**: digital wallet, peer-to-peer payments (see above).
- **Permissions**: camera (scan driver QR codes), biometrics (unlock and approve
  payments), notifications (payment alerts).

## Build and submit

```bash
cd app
eas build --platform all --profile production
eas submit --platform all --profile production
```

Only submit once the app is under the organization accounts, or the stores will reject
it again for the same reason.
