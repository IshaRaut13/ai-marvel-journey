# MARVELVERSE — personal Marvel watchlist

A cinematic, responsive React + Vite tracker. It includes a curated release-order catalogue of Marvel Comics-based theatrical feature films (live-action and animated) through the released 2026 Spider-Man: Brand New Day, plus both Loki seasons. Upcoming announced titles are shown separately and do not affect completion.

## Included
- Search and filter by universe; sort by release date, title, or unwatched first.
- Mark titles watched from their poster or button; live progress percentage and counts.
- Guest mode saves to this browser using localStorage.
- Supabase email/password accounts sync progress privately per user.
- Optional TMDB poster lookup. Without a TMDB key, branded fallback artwork is shown.
- Responsive desktop/mobile layout.

## 1. Run locally
Install Node.js 20 or newer, then:

```bash
npm install
cp .env.example .env
npm run dev
```

The site works immediately in guest mode. To enable accounts/cloud sync, complete the Supabase setup below.

## 2. Supabase accounts and private progress
1. Create a free project at https://supabase.com/.
2. In Project Settings → API, copy the Project URL and anon/publishable key into `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Open the Supabase SQL Editor and run `supabase/schema.sql`.
4. In Authentication → Providers, enable Email.
5. For production, configure the Site URL and allowed Redirect URLs to your deployed Vercel URL.
6. Restart `npm run dev`.

The app uses Supabase Auth and row-level security. Each signed-in user can read/write only rows whose `user_id` equals their authenticated user ID. Never put a Supabase service-role key in this frontend.

## 3. Optional movie posters
1. Create an account at https://www.themoviedb.org/ and request an API key.
2. Set `VITE_TMDB_API_KEY` in `.env`.
3. Restart the dev server. The app searches TMDB for poster artwork and caches results in the browser.
4. TMDB attribution is required by its terms. Add the current TMDB logo/attribution and required notice to your public deployment if you use its API. Review https://www.themoviedb.org/documentation/api/terms-of-use.

Poster matching is best-effort and uses title search; verify the artwork before public release. The site remains usable without TMDB.

## 4. Deploy to Vercel and share
1. Push this folder to a GitHub repository.
2. Import the repository at https://vercel.com/new.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add the same `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and optional `VITE_TMDB_API_KEY` under Vercel → Project → Settings → Environment Variables.
5. Redeploy after adding variables.
6. In Supabase Auth URL configuration, set Site URL to your Vercel domain and add that domain to Redirect URLs.
7. Share your Vercel URL. Friends create their own accounts; each person's progress is private and separate.

## 5. Catalogue notes
This is a practical fan-watchlist, not a claim to include every Marvel adaptation ever made. It focuses on released theatrical feature films based on Marvel characters, across major live-action and animated screen universes, plus Loki S1/S2 as specifically requested. It excludes unreleased projects, TV movies, shorts, one-off specials, serials, and most direct-to-video animation. The Fantastic Four (2015) title is included as the Fox reboot; the MCU Fantastic Four: First Steps (2025) is also included. Spider-Man: Brand New Day is included as a 2026 release. Upcoming announced titles remain in a separate tab until release.

## 6. Build
```bash
npm run build
```

## Sources and trademarks
The catalogue is compiled from public filmography/release-order references and should be checked before treating it as exhaustive. Marvel, character names, film titles, and associated marks belong to their respective rights holders. MARVELVERSE is an unofficial fan project and is not affiliated with Marvel/Disney/Sony.
