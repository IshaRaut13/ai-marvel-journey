# AI Marvel Journey: Project Manual

A React + Vite MCU watchlist tracker with accounts, community leaderboard,
detail pages (TMDB), and hosting on Vercel.

---

## 1. What the app uses

| Service | Purpose | Cost |
|---|---|---|
| React + Vite | The website itself | Free |
| GitHub | Stores the code | Free |
| Vercel | Hosts the live site | Free |
| Supabase | Accounts, progress, community | Free |
| TMDB | Posters, cast, trailers, streaming info | Free |

---

## 2. Folder structure

```
ai-marvel-journey/
├─ index.html
├─ package.json
├─ vite.config.js
├─ .gitignore
├─ .env                 (local only, never uploaded)
├─ .env.example         (placeholders only, safe to upload)
├─ GUIDE.md
├─ supabase/
│  └─ schema.sql
└─ src/
   ├─ main.jsx          (all pages and logic)
   ├─ catalog.js        (list of movies and shows)
   ├─ tmdb.js           (TMDB API helper)
   ├─ style.css
   └─ extra.css
```

Everything except `index.html`, `package.json`, `vite.config.js`, `.env`
and `supabase/` must be inside `src/`.

---

## 3. Environment variables

| Name | Value | Where to get it |
|---|---|---|
| `VITE_SUPABASE_URL` | `https://xxxx.supabase.co` | Supabase → Project Settings → Data API (or the Connect button) |
| `VITE_SUPABASE_ANON_KEY` | publishable (`sb_publishable_...`) or anon (`eyJ...`) key | Supabase → Project Settings → API Keys |
| `VITE_TMDB_API_KEY` | 32-character key | themoviedb.org → Settings → API (not the long `eyJ...` token) |

Rules:
- Names must start with `VITE_` and be spelled exactly (SUPABASE, not SUPBASE).
- No quotes, no spaces around `=`.
- NEVER use a `service_role` or `sb_secret_...` key in this app.
- Vite reads `.env` only at startup, so restart `npm run dev` after changes.
- Vercel's warning about a public prefix can be ignored for these three.
- Changes in Vercel only take effect after a redeploy.

Local `.env` example:
```
VITE_SUPABASE_URL=https://abcdxyz.supabase.co
VITE_SUPABASE_ANON_KEY=your_key_here
VITE_TMDB_API_KEY=your_tmdb_key_here
```

---

## 4. Run locally

```bash
npm install
npm run dev        # open http://localhost:5173
npm run build      # check it compiles before deploying
```

---

## 5. .gitignore

```
node_modules
dist
.env
.env.local
.env.*.local
.vercel
*.log
.vscode
.idea
.DS_Store
Thumbs.db
```

If you committed something by mistake:
```bash
git rm -r --cached node_modules .env
git add .gitignore
git commit -m "add gitignore"
```
If a real key was ever pushed, regenerate that key. Deleting the file
does not remove it from Git history.

---

## 6. Push to GitHub

First time:
```bash
git init
git add .
git commit -m "first version"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ai-marvel-journey.git
git push -u origin main
```

Every later change:
```bash
git add .
git commit -m "describe the change"
git push
```
Vercel redeploys automatically after each push.

Remote already exists:
`git remote set-url origin https://github.com/YOUR_USERNAME/ai-marvel-journey.git`

If GitHub asks for a password, use a Personal Access Token
(GitHub → Settings → Developer settings → Personal access tokens).

---

## 7. Deploy on Vercel

1. vercel.com → Add New → Project → import the repo.
2. Project Name: `ai-marvel-journey` (lowercase).
3. Framework Preset: Vite. Build: `npm run build`. Output: `dist`.
4. Add environment variables (or skip and add later), then Deploy.

### Add or change variables later
Project → Settings → Environment Variables (the page may be listed
under Environments → Production). Add each variable once, with all
three environments ticked. Use "Import .env" to paste several at once.

- "Variable already exists" means it is already saved. Edit it
  (⋯ → Edit) instead of adding it again.

### Redeploy (required after any variable change)
1. Project → Deployments.
2. ⋯ on the latest deployment → Redeploy.
3. Untick "Use existing Build Cache" → confirm.
4. Wait for Ready, then open the site and hard-refresh (Ctrl+Shift+R).

Backup method:
```bash
git commit --allow-empty -m "trigger redeploy"
git push
```

---

## 8. Supabase setup

1. supabase.com → New project → name `ai-marvel-journey`, region
   South Asia (Mumbai), save the database password.
2. SQL Editor → New query → paste ALL of `supabase/schema.sql` → Run.
   The "destructive operation" warning is safe to accept.
3. Table Editor should show `watch_progress` and `profiles`.
4. Authentication → Sign In / Providers → Email enabled.
   Turn "Confirm email" OFF while testing.
5. Authentication → URL Configuration:
   - Site URL: your real Vercel URL
   - Redirect URLs: add `https://YOUR-VERCEL-URL/**` and
     `http://localhost:5173/**`
6. Copy the URL and key (section 3).

Free projects pause after about a week of inactivity. Open the
dashboard and click Restore.

---

## 9. TMDB setup

1. Create an account at themoviedb.org and verify your email.
2. Profile → Settings → API → request a key (type: Developer,
   use: personal fan watchlist).
3. Copy the short 32-character API Key.
4. Add as `VITE_TMDB_API_KEY` locally and in Vercel, then redeploy.

If TMDB is slow or blocked on your network, try DNS 1.1.1.1 or a VPN.
To clear a stuck poster cache, run this in the browser Console:
`localStorage.removeItem("mj_art_v2")`, then refresh.

Keep the TMDB attribution in the footer if the site is public.

---

## 10. Test checklist (after any deploy)

- [ ] Home page loads (hero, stats, phases, countdown)
- [ ] Sign in page shows a form (not "Cloud accounts aren't configured")
- [ ] Create account works, username shows in the header
- [ ] Marking a title watched shows "Synced ✓"
- [ ] Supabase Table Editor shows rows in `watch_progress` and `profiles`
- [ ] Community page shows you on the leaderboard
- [ ] Detail page shows overview, cast, trailer (needs the TMDB key)
- [ ] Refresh keeps your progress
- [ ] Second account in an incognito window: profile compare works

---

## 11. Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| "Cloud accounts aren't configured" | Variables missing in the build | Check names, tick Production, redeploy without build cache |
| "Variable already exists" | Name already saved | Edit the existing row, don't add again |
| Invalid login credentials | Wrong password or no account | Create account first |
| Email not confirmed | "Confirm email" still on | Turn it off, delete the user in Authentication → Users, sign up again |
| Invalid API key | Wrong or secret key | Use the publishable or anon key; try the other type |
| Database error saving new user | SQL not fully run | Re-run the entire schema.sql |
| relation ... does not exist | SQL never run | Run schema.sql |
| Community page empty or errors | `grant execute` line didn't run | Re-run schema.sql |
| Email rate limit exceeded | Too many confirmation emails | Turn off Confirm email, wait, or use another email |
| Confirmation link goes to localhost | Site URL not updated | Fix Site URL in Supabase |
| Posters blank, 401 in Console | Wrong TMDB key | Use the 32-character key |
| Posters blank, no errors | Key missing or not redeployed | Add the variable, redeploy |
| Build fails: could not resolve ./catalog.js or ./extra.css | File not in `src/` or wrong capitalization | Move or rename it (Linux is case-sensitive), push |
| Blank page locally | Code error | F12 → Console → read the red error |
| Changed .env, nothing happened | Server not restarted | Ctrl+C, then `npm run dev` |
| Site shows old version | Browser cache | Ctrl+Shift+R |

---

## 12. Customizing

- Add or remove titles: edit `src/catalog.js`. Movie lines look like
  `M("078", 2027, "Title", 6)`, shows like `S("slug", 2027, "Title", 6)`.
  IDs must be unique, and existing IDs must never change, or users'
  saved progress for that title is lost.
- Update the countdown or upcoming titles: edit `upcoming` in `catalog.js`.
- Colors and layout: `src/style.css` and `src/extra.css`.
- Wrong poster for a title: add `search: "exact TMDB title"` to its entry.

---

## 13. Security notes

- Safe in the browser: Supabase URL, anon/publishable key, TMDB key.
- Never expose: service_role / secret keys, your database password.
- User data is protected by row-level security in `schema.sql`.
  Private notes are never shared. Only watched titles and ratings
  appear on public profiles.
- Users can hide themselves with the checkbox on the Community page.

---

## 14. Known caveats

- The series list and release order were written from memory and not
  verified. Check them against a reliable source.
- Release dates (e.g. Avengers: Doomsday) can change. Check before
  relying on the countdown.
- Poster matching is a title search, so occasional wrong matches can happen.
- This is an unofficial fan project, not affiliated with Marvel, Disney or Sony.

---

## 15. Quick command cheat sheet

```bash
npm install                      # install packages
npm run dev                      # run locally
npm run build                    # test production build
git status                       # see what will be committed
git add . && git commit -m "msg" && git push   # save and deploy
```
