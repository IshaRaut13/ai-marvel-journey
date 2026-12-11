const KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE = "https://api.themoviedb.org/3";
const CK = "mj_art_v2";
export const hasTmdb = Boolean(KEY);
export const img = (p, size = "w500") => (p ? `https://image.tmdb.org/t/p/${size}${p}` : null);

async function get(path, params = {}) {
  const u = new URL(BASE + path);
  u.searchParams.set("api_key", KEY);
  Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u);
  if (!r.ok) throw new Error(`TMDB error ${r.status}`);
  return r.json();
}
export const cached = () => { try { return JSON.parse(localStorage.getItem(CK) || "{}"); } catch { return {}; } };

export async function resolve(item) {
  const hit0 = cached()[item.id];
  if (hit0) return hit0;
  const q = item.search || item.title;
  const j = await get(`/search/${item.type}`, item.type === "movie"
    ? { query: q, year: item.year }
    : { query: q, first_air_date_year: item.showYear || item.year });
  const hit = (j.results || []).find((r) => r.poster_path) || (j.results || [])[0];
  if (!hit) return null;
  let poster = hit.poster_path;
  if (item.season) { try { poster = (await get(`/tv/${hit.id}/season/${item.season}`)).poster_path || poster; } catch {} }
  const out = { tmdbId: hit.id, poster, backdrop: hit.backdrop_path };
  const all = cached(); all[item.id] = out;
  try { localStorage.setItem(CK, JSON.stringify(all)); } catch {}
  return out;
}

export const details = (type, id) =>
  get(`/${type}/${id}`, { append_to_response: "credits,videos,watch/providers", language: "en-US" });