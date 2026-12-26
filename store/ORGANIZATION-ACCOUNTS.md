# Moving Paypadi to organization developer accounts

Google Play and the App Store both want a financial app like Paypadi published by a
company, not a person. This is the order to do it in, written on 26 December 2026.
Personal and company details (registration numbers, addresses, account IDs) are kept
out of this file on purpose, because the repository is public.

## What both stores will accept

- **A private limited company (Ltd) registered with CAC.** A CAC *business name* (the
  "BN" registration) doesn't count. In law it's a sole proprietorship, and Apple says
  sole proprietors must enroll as individuals. It doesn't accept them as organizations.
  Google needs a D-U-N-S number and the organization type "Company/business". Start
  with the limited company and both stores are covered.
- **The same legal name and address everywhere**: CAC, Dun & Bradstreet, Apple and the
  Google payments profile. Use one full street address with a house number, written
  the same way each time. A mismatch is the most common reason these checks fail.
- **A website on the company's own domain, and an email address on that domain.**
  Apple asks for both when it verifies an organization. Google verifies the website
  before it lets an account change type. `paypadi-website-main.vercel.app` is a
  Vercel address, not a domain the company owns.

## Steps, in order

| # | Step | Who | Time | Cost |
|---|------|-----|------|------|
| 1 | Register the limited company on the CAC portal | Founder(s): NIN, signatures, payment | 3–7 days | about ₦10,000 filing for ₦1m share capital, plus 0.75% stamp duty and portal charges |
| 2 | Buy a domain, point the website at it, create a mailbox on it | Anyone with the Vercel account | 1 day | about $10–15 a year, plus email |
| 3 | Get a D-U-N-S number for the company | A director | 5 business days to a few weeks | free |
| 4 | Convert the Apple account to an organization | The Apple account holder | 1–3 weeks | none beyond the yearly $99 |
| 5 | Move the Google Play app to an organization account | The Play account owner | a few days | $25 if a new account is needed |
| 6 | Update the app, the website and the store forms, then submit | Developer | 1 day | none |

### 1. Register the limited company

On the CAC portal choose **Register a company → Private company limited by shares**.
Propose two names. CAC has turned down a name before only because it contained the word
"pay", so make the second choice a name without it. The company name is what users will
see as the seller on the App Store; the app can still be called Paypadi.

Keep these from CAC for the later steps: the certificate of incorporation, the status
report (directors and shareholders) and the memorandum and articles.

### 2. Domain and email

Buy a domain (for example `paypadi.app`) and add it to the `paypadi-website-main`
project on Vercel. Create one mailbox on it, such as `hello@` or `support@`. Use that
address for the D-U-N-S request, Apple and Google.

### 3. D-U-N-S number

Use Apple's free lookup at <https://developer.apple.com/enroll/duns-lookup/>. Enter the
exact legal name and address from the CAC certificate. If the company isn't found,
submit the request there. Dun & Bradstreet may email or call to check details. Once the
number arrives, allow about two business days for Apple to receive it. Google Play
accepts the same number.

### 4. Apple: convert the existing account, don't start a new one

Don't enroll a second, organization account. App Store Connect can only transfer an app
that has had a version approved, and Paypadi never has. Converting the current account
keeps the Paypadi app record and its bundle ID `app.paypadi`. Note that **every app on
that account moves to the company**, not just Paypadi.

Ask through <https://developer.apple.com/contact/> (Membership and Account), or by
replying to an earlier Developer Support case. Message to send:

> Hello, I'd like to convert my Apple Developer Program membership from an individual
> to an organization account.
>
> Team ID: [team ID]
> Legal entity name: [company name, exactly as registered] (private company limited by
> shares, registered with the Corporate Affairs Commission, Nigeria, RC [number])
> D-U-N-S number: [number]
> Registered address: [address, exactly as on the D-U-N-S record]
> Website: [company website]
> Work email: [address on the company domain]
> Person with legal authority to sign for the company: [name], Director
>
> I can upload the certificate of incorporation and status report if you need them.
> Thank you.

Apple may call the director, ask for documents, or ask for a new D-U-N-S check. After
the conversion:

- accept the new agreements under **Agreements, Tax and Banking**, and enter the
  company's bank account and tax details;
- set the app's **Copyright** to the company name;
- reply to the App Review message on the Paypadi submission to say the app now comes
  from the company, then submit again.

The team ID stays the same, so the EAS signing credentials keep working.

### 5. Google Play: change the account type, or transfer the app

Only the owner of the Play Console account that holds `app.paypadi` can do this. There
are two ways:

- **Change that account's type** (best if it holds only Paypadi or other company apps).
  In Play Console go to the account details and choose **Change account type**. Google
  first asks you to verify the website, then for a new payments profile of type
  organization with the D-U-N-S number. The app stays where it is, so nothing has to be
  transferred. You can't change back afterwards, and every app on the account becomes
  the company's.
- **Open a new organization account and transfer the app** (best if that account holds
  personal apps). Open the new account for the company ($25, D-U-N-S, identity check).
  Once both accounts are fully registered and active, the old account's owner asks
  Play Console support to transfer `app.paypadi`. They usually reply within two
  business days. The package name and listing move with the app.

Then, in the organization account, fill in **App content → Financial features**
truthfully (digital wallet, peer-to-peer payments) and send the app for review again.

### 6. After the move

- Change `LEGAL.supportEmail` in `app/components/brand.tsx` to the company mailbox, and
  the website links to the new domain once it's live.
- Put the company's legal name on the Terms and Privacy pages of the website.
- If a new Play account is used, create a new Google service account key for
  `eas submit` in that account.
- Have documents ready that show who holds the money: the agreement or onboarding email
  from the payment partner (Paystack) and the bank behind the dedicated virtual
  accounts. Both stores may ask for them for a wallet app.

## What only a person can do

These can't be done for you by software: the CAC registration (NIN, signatures,
payment); confirming details if Dun & Bradstreet or Apple calls; signing in to Apple and
Play Console with two-factor authentication; paying fees; Google's identity check; and
accepting the agreements.
