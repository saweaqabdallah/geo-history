# Deploying the AI-crawler files safely (nothing here has been deployed)

## 0. What these files do NOT do
robots.txt / llms.txt / sitemap.xml only *advise* well-behaved bots. Real protection of students,
teachers, exams and results is **Firebase Authentication + Firestore Security Rules**. These
files change neither. Do not edit `firestore.rules` / `storage.rules` as part of this task.

## 1. Find your hosting folder
Open `firebase.json` → `hosting.public` (often `public`, `dist` or `.`). The three files must sit at the
ROOT of that folder:  `robots.txt`, `sitemap.xml`, `llms.txt`.
Gotcha: if you use a catch-all rewrite (`"source":"**","destination":"/index.html"`), a *missing* file
is answered with your homepage HTML and a 200 status. Existing files win over rewrites, so just make
sure the three files are really inside the hosting folder.

## 2. Merge the headers (optional but recommended)
Copy the 3 objects from `firebase-hosting-headers-MERGE.json` into your existing `hosting.headers` array.
This only sets Content-Type (UTF-8, so Arabic in llms.txt renders correctly) and a 1-hour cache.

## 3. Test on a PREVIEW channel first (not production)
    firebase hosting:channel:deploy ai-crawler-test --expires 2d
Use the preview URL it prints (call it $P). Then:
    curl -sI  $P/robots.txt  | head -5      # expect HTTP 200, text/plain
    curl -s   $P/robots.txt  | head -3      # expect "# Geo History ..." and NOT "<!doctype html>"
    curl -sI  $P/sitemap.xml | head -5      # expect 200, application/xml
    curl -s   $P/llms.txt    | head -3      # expect "# جغرافيا وتاريخ ..."
    curl -sI  $P/            | head -5      # expect 200
Run `python3 validate_ai_files.py` once more after copying.

## 4. Production — only after you approve
    firebase deploy --only hosting
Never `firebase deploy` without `--only hosting` for this change, so rules/functions are untouched.
After deploying, repeat the curl checks against https://geo-history-eg.web.app and confirm:
- https://geo-history-eg.web.app/robots.txt, /sitemap.xml, /llms.txt return 200 (not your homepage HTML)
- View-source of the homepage still shows canonical + meta robots "index, follow"
- Submit /sitemap.xml in Google Search Console and Bing Webmaster Tools
- OpenAI says robots.txt changes can take ~24 h to be picked up by its search crawler

## 5. Private routes — you must verify these (I could not)
I had no access to your code, so I could not enumerate private routes or test your rules. Please:
1. List every non-public page/file in the hosting folder (admin, teacher, student, test pages).
   For each one, add `<meta name="robots" content="noindex">` or an `X-Robots-Tag: noindex` header in firebase.json.
   Do NOT list them in robots.txt (that advertises them).
2. With the Firebase emulator (or a signed-out browser), confirm unauthenticated reads of
   users / results / progress / messages collections are DENIED, and that one student cannot read another's data.
3. Review the "test account" feature (see report): confirm it cannot reach real student data.

## 6. Add URLs to sitemap.xml later
Only after a URL returns 200, is public, and is indexable; then also add it to VERIFIED_PUBLIC in validate_ai_files.py.
