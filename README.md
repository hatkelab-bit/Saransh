# How Well Do You Know Me?

A responsive, dark-purple quiz website built with HTML, CSS and vanilla JavaScript. Supabase is optional: without it, the quiz and scoring still work and submissions are saved only in that browser's local storage.

## Project files

- `index.html` — page structure
- `style.css` — responsive theme and animations
- `config.js` — Supabase project URL and publishable key
- `profile.js` — public-facing profile settings
- `questions.js` — question text, options and factual answer key
- `script.js` — quiz flow, scoring, review and leaderboard
- `supabase.sql` — database table, indexes, grants and RLS policies
- `assets/bg.png` — optional background
- `assets/me.png` — optional profile picture
- `assets/questions/q1.png` … `q15.png` — optional question banners

## 1. Configure Supabase

1. Create a free project at [supabase.com](https://supabase.com/).
2. Open **Project Settings → API** (the exact menu label may vary).
3. Copy the **Project URL** and the **publishable key** (or legacy `anon` public key).
4. Open `config.js` and paste them into `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.

Example:

```js
window.QUIZ_CONFIG = {
  SUPABASE_URL: "https://YOUR-PROJECT-REF.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "YOUR-PUBLISHABLE-KEY",
  TABLE_NAME: "quiz_submissions"
};
```

Only use the publishable/anon public key in a static website. **Never use the `service_role` key or any secret key in frontend code or GitHub.**

## 2. Create the database

1. In your Supabase project, open **SQL Editor**.
2. Create a new query.
3. Paste all of `supabase.sql`.
4. Run it.
5. In **Table Editor**, confirm that `quiz_submissions` exists.

The supplied RLS policies intentionally allow anonymous visitors to insert and read every submission, because the leaderboard and answer-detail view are public. This means nicknames and submitted answers are visible to anyone who can access the site. Do not enter private information. The browser calculates scores, so this is a fun social quiz, not a tamper-proof contest.

## 3. Upload to GitHub

1. Create a GitHub repository named `how-well-do-you-know-me` (or any name you like).
2. Upload the contents of this project folder. `index.html` must be at the repository root, not inside another nested project folder.
3. Commit the files.

You can upload from GitHub's website on mobile: open the repository → **Add file → Upload files** → select the project files.

## 4. Enable GitHub Pages

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`.
4. Save. Wait for GitHub Pages to publish, then open the URL shown on the Pages settings screen.

After editing files, commit the changes and GitHub Pages will publish the update.

## 5. Add images later

Keep these exact paths and lowercase filenames:

- `assets/bg.png` — page background (suggested 1920×1080)
- `assets/me.png` — profile image (square works best, e.g. 600×600)
- `assets/questions/q1.png` through `assets/questions/q15.png` — question banners (suggested **1200×600**, 2:1)

Replace the placeholder files with your images. If a profile image is missing, the site displays a styled icon. If a question banner is missing, the CSS gradient remains visible. The background image is subtle so text stays readable.

## Editing questions and answers

Edit `questions.js`. For a text-scored factual answer, update `accepted`. For a multi-select question, update both `options` and `correct`. Multi-select scoring is all-or-nothing: all correct options and no extras. Questions 11–15 are not scored.

## Local testing

Open `index.html` in a browser. The quiz works without Supabase; local submissions are stored in that browser only. For a more realistic local test, use a simple static server or GitHub Pages. Supabase requests require the configured URL/key and the SQL setup above.

## Privacy and safety notes

- The shared leaderboard is public by design. Anyone can read names, scores and all submitted answers.
- The nickname field is limited to 1–30 characters.
- The page does not ask for a birth year and does not store one.
- The birthday answer is only the day and month supplied in the answer key.
- Because this is a static client-side quiz, the answer key is visible in downloaded JavaScript and the score can be manipulated by a determined visitor. Do not use it for prizes or anything requiring trusted scores.
- If you want less personal exposure, change Q1's accepted answer to a nickname rather than a full name before publishing.
