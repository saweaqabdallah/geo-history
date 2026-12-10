# Geo & History — Phase 6: Read-only sandbox identity

## What changed

- The preview page uses a separate named Firebase app/auth instance (`GeoHistorySandbox`).
- Its session persistence is browser-session-only, so the testing login does not replace the teacher's normal login in the admin tab.
- The preview requires a dedicated Firebase Authentication email/password account with the `geoHistoryTester: true` custom claim.
- The tester can read lessons (including unpublished), lesson content, exams (including unpublished), and exam answer keys.
- Firestore rules deny the tester all write paths. The tester must not have a document in `/teachers/{uid}`.
- Simulated student data remains in page memory only. No tester account is a real student or teacher.

## Before deploying

1. Back up the currently deployed `firestore.rules` and current `index.html`.
2. In Firebase Console → Authentication → Sign-in method, ensure Email/Password is enabled.
3. In Firebase Console → Authentication → Users, create a dedicated account such as `geo-history-tester@your-domain.example` with a strong unique password.
4. Do **not** create a `/teachers/{uid}` document for this account. Do not use your everyday teacher account as the tester.
5. Assign the custom claim using the Admin SDK script below.
6. Review `firestore-phase6.rules`, then deploy it as the project's Firestore rules.
7. Replace the hosted student `index.html` with `index-phase6.html` (rename it to `index.html` in the hosting `public` folder). Keep `admin.html` unchanged.
8. Deploy Hosting after Firestore rules are ready.

## Assign the custom claim (trusted environment only)

Use Google Cloud Shell or another trusted machine already authenticated as a project administrator. Do not put service-account private keys in the website or browser.

```bash
gcloud config set project geo-history-eg
gcloud auth application-default login
mkdir geo-history-tester-setup && cd geo-history-tester-setup
npm init -y
npm install firebase-admin
```

Copy `set-sandbox-claim.cjs` into this folder, then run:

```bash
node set-sandbox-claim.cjs geo-history-tester@your-domain.example
```

Replace the example email with the dedicated account you created. The script preserves any existing custom claims and adds `geoHistoryTester: true`.

## Deployment

From the project root, after copying `firestore-phase6.rules` over `firestore.rules` and the updated student page over `public/index.html`:

```bash
firebase deploy --only firestore:rules
firebase deploy --only hosting
```

Deploy rules first. If the new page is deployed before the rules, the tester will authenticate but will not be able to load private/unpublished course content.

## Required acceptance tests

1. Sign in to `/admin.html` with the normal teacher account.
2. Launch Testing Mode. In the preview tab, sign in with the dedicated tester account.
3. Confirm the admin tab remains signed in as the teacher.
4. Confirm the preview loads published and unpublished lessons for the selected grade, lesson content, published and unpublished exams, and exam keys.
5. Try Firestore writes as the tester (for example create a student profile, teacher application, lesson progress, exam result, forum post, activation-code change, or lesson edit). Every write must be denied.
6. Confirm normal teacher actions still work from the admin tab.
7. Confirm normal student sign-in, published-only lesson visibility, package checks, and ordinary progress/exam submission still work.
8. Close the preview tab and confirm its virtual progress/results disappear. Reopen preview and confirm a fresh session starts.
9. Sign in with a non-tester account in the preview and confirm access is rejected.
10. If the tester account is ever accidentally given a `/teachers/{uid}` document, confirm sandbox access is denied until that document is removed.

## Important status

The code and rules have received static checks only. No live Firebase deployment, emulator rules test, or browser-based end-to-end test has been performed. Do not call the sandbox secure/complete until the acceptance tests above pass against the actual Firebase project.
