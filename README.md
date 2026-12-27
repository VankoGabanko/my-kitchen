# Моята кухня / My Kitchen

A private, Bulgarian/English personal cookbook. React, TypeScript, Vite, Tailwind,
Supabase Auth/Postgres/Storage, GitHub Pages and an installable PWA.

## What is included

- Recipe CRUD, up to 6 automatically compressed JPEG photos, structured ingredients,
  ordered preparation steps, time, servings, notes and favourites.
- Category filters, search (title, ingredients, descriptions, steps, notes),
  sorting by name, time or date; custom bilingual categories.
- Portion scaling for numeric amounts, decimal commas and simple fractions.
  Text such as "to taste" stays unchanged. No automatic translation of recipe content.
- Print-friendly recipe page; complete JSON export including photos and categories.
  Import **adds copies** (does not overwrite recipes) and restores photos.
- A local demo without cloud setup; demo data stays in browser localStorage and
  has a smaller browser-dependent storage limit. Export a backup before clearing it.
- PWA installation on mobile and desktop. The app shell works offline after its first
  successful load; cloud data and cloud edits still require Internet. No private cloud
  data is cached by the service worker.

## Zero-cost deployment — do these steps in order

No paid API, credit card, subscription, custom domain, or server is needed.
Stay on free personal plans; do not activate any billing add-ons.
GitHub Pages is public on GitHub Free: application source is public, **recipe data is not**.
The Supabase publishable key is intentionally safe for client use *only with the RLS rules*.
Never use a service-role key, secret key, database password or personal password in this repository.

### 1. Create your Supabase free project

1. Visit https://supabase.com/dashboard and sign in or create a free account.
2. Create an organization on the Free plan if needed. Create a new project named
   `my-kitchen` in a nearby European region.
3. Choose a strong unique database password and keep it in your password manager.
   This is not your mother's login password. Do not send it to anyone or commit it.
4. Wait for project setup. Do not select any paid plan.

### 2. Create your mother's only account

1. In Supabase, go to Authentication → Users → Add user → Create user.
2. Enter her email and a strong unique password. Enable auto-confirm email if offered.
   Give her the password securely and separately; never commit it.
3. Copy the new user's **User UID** (a UUID, not email). Keep it for step 3.
4. In Authentication settings (Sign In / Providers), turn off **Allow new users to sign up**.
   Leave email/password sign-in enabled, and do not enable anonymous sign-ins.

### 3. Set up the database and photo bucket

1. Open `supabase/setup.sql` from this project in a text editor.
2. Replace the exact placeholder `REPLACE_WITH_MOTHERS_USER_UUID` with the UID from step 2.
   Keep the surrounding single quotes. Do not publish the modified SQL to GitHub.
3. In Supabase, SQL Editor → New query, paste the complete modified SQL and click Run.
   Run once in a new project. Confirm success; if it fails do not disable RLS.
4. Verify Table Editor shows `recipes` and `categories`, both with RLS enabled.
   Storage should contain a **private** `recipe-photos` bucket.
5. The SQL only grants recipe and photo access to your mother's exact UID, not
   every logged-in user. Public/anonymous database access is revoked.

### 4. Copy the browser-safe connection values

Get the Project URL (Connect dialog / project settings) and the **publishable** API key
(Project Settings → API Keys). A legacy **anon** key is also supported.
Do not use the service-role or secret key.

### 5. Create a GitHub repository and upload the code

1. Go to https://github.com/new. Create a **Public** repository called `my-kitchen`.
   No README, license or gitignore is required at creation; the project already has a README.
2. Extract the project ZIP on your Mac. Open Terminal and navigate to the extracted
   `my-kitchen` directory. Tip: type `cd ` (including space), drag the folder to
   Terminal, press Enter.
3. Confirm `ls -la` shows `package.json`, `.github`, `src` and `supabase`.
4. Either use GitHub Desktop to add this existing folder and publish to your new public
   repository (ensure hidden .github directory is included), or use Terminal:

   ```bash
   git init -b main
   git add .
   git commit -m "Initial My Kitchen cookbook"
   git remote add origin https://github.com/YOUR_USERNAME/my-kitchen.git
   git push -u origin main
   ```

   If Git asks for identity or authentication, follow its instructions; GitHub
   Desktop or GitHub CLI authentication is preferable to generating tokens.
   Do not include any real user data, passwords, backup files or `.env.local`.

### 6. Configure GitHub Actions and Pages

1. In the repository, Settings → Secrets and variables → Actions → Variables →
   New repository variable. Create these two variables:

   | Name | Value |
   | --- | --- |
   | VITE_SUPABASE_URL | Your Project URL |
   | VITE_SUPABASE_PUBLISHABLE_KEY | Your publishable or legacy anon key |

2. Settings → Pages → Build and deployment → Source → **GitHub Actions**.
3. Go to Actions → Deploy cookbook to GitHub Pages → Run workflow → main.
   The included workflow installs dependencies, runs tests, builds and deploys.
   If a previous run failed before Pages was enabled, rerun it after step 2.
4. When it succeeds, Settings → Pages gives your live link, usually
   `https://YOUR_USERNAME.github.io/my-kitchen/`.
5. In Supabase Authentication → URL Configuration, set Site URL to that full Pages URL.
   Add the same URL to allowed redirect URLs if needed.

### 7. Check before adding real recipes

- Open the published site in a private/incognito browser. It should show login,
  not the local demo. Wrong credentials should fail and no signup button should exist.
- Sign in as your mother. Create a test recipe with a photo, add/edit a custom
  category, favourite the recipe, scale portions, print it, export/import a backup,
  sign out, then sign in again on another device to confirm cloud sync.
- Verify the photo bucket is private and the two tables have RLS enabled.
- Optionally create a temporary second Auth user from the dashboard, sign in
  and verify it cannot read or create recipes and cannot upload photos, then delete it.
- Delete test recipes and the temporary backup when finished.

### 8. Install on her phone

- iPhone: open the site in Safari → Share → Add to Home Screen.
- Android: open in Chrome → menu → Install app / Add to Home screen.
- Open the icon, sign in and add recipes.

### 9. Backups and free-tier maintenance

Supabase currently offers 500 MB database space, 1 GB file storage and 5 GB
uncached egress per month on Free. Free projects may pause following low activity
for a week. Resume in the Supabase dashboard; do not upgrade. Export a backup
regularly and store it privately, because it contains all recipes/photos unencrypted.
Import merges copies and can partially complete if storage/network fails; check
the collection before retrying. Do not upload backups to the public repository.
Free tiers can change; there is no guarantee of perpetual free cloud hosting.
If a service requests payment, stop and reassess.

Official guides:
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/actions/learn-github-actions/variables
- https://supabase.com/docs/guides/api/api-keys
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/storage/security/access-control
- https://supabase.com/docs/guides/platform/free-project-pausing

## Developer commands

Install Node.js 22+ (https://nodejs.org), then in the project folder:

```bash
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Without cloud configuration the app explicitly runs in local demo mode.
For local cloud development, copy `.env.example` to `.env.local` and fill in the
public URL/key. Keep the file out of Git (already ignored). Restart Vite after edits.
The build uses relative asset paths to support any GitHub Pages repository name.
The optional `tests/smoke.py` browser test targets the demo production preview; it requires
Python Playwright, Pillow and a compatible Chromium binary.

## Known scope

The recipe text stays in the language entered; the full interface and standard
categories switch between Bulgarian and English. Photo files are converted to JPEG
and resized to at most 1400px on the longest side; browser support for original HEIC
photos varies, so export as JPEG if needed. No AI or paid services are used.
Password recovery is an administrator-assisted process (Supabase dashboard).
Cloud access and policies must be verified after connecting your real Supabase project.
