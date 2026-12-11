// import React, {useEffect, useMemo, useState} from "react";
// import {createRoot} from "react-dom/client";
// import {createClient} from "@supabase/supabase-js";
// import {Search, Check, Film, Tv, LogIn, LogOut, User, Trophy, Sparkles, RotateCcw, ExternalLink, Filter, Star, X, ChevronDown} from "lucide-react";
// import catalog from "./catalog.json";
// import "./style.css";

// const env = import.meta.env;
// const hasSupabase = Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY);
// const supabase = hasSupabase ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY) : null;
// const allItems = [...catalog.movies, ...catalog.series];
// const groups = ["All","MCU","X-Men","Spider-Man","Sony Spider-Man","Spider-Verse","Fantastic Four","Blade","Ghost Rider","Legacy"];
// const shortName = (s) => s.replace("The ","").slice(0,2).toUpperCase();

// function App(){
//  const [session,setSession]=useState(null), [authOpen,setAuthOpen]=useState(false), [email,setEmail]=useState(""), [password,setPassword]=useState(""), [authMsg,setAuthMsg]=useState("");
//  const [progress,setProgress]=useState({}), [query,setQuery]=useState(""), [filter,setFilter]=useState("All"), [tab,setTab]=useState("watchlist"), [sort,setSort]=useState("release"), [posterMap,setPosterMap]=useState({});
//  const [busy,setBusy]=useState(false), [notice,setNotice]=useState(""), [showUnreleased,setShowUnreleased]=useState(false);
//  const total=allItems.length, watched=Object.values(progress).filter(x=>x.watched).length, percent=Math.round(watched/total*100);
//  const isCloud=Boolean(session && supabase);

//  useEffect(()=>{ if(!supabase)return; supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s)); return ()=>subscription.unsubscribe();},[]);
//  useEffect(()=>{ if(!session||!supabase)return; let active=true; (async()=>{const {data,error}=await supabase.from("watch_progress").select("item_id,watched,watched_at,rating,notes"); if(active&&!error){const p={}; for(const r of data)p[r.item_id]={watched:r.watched,watched_at:r.watched_at,rating:r.rating,notes:r.notes}; setProgress(p);}})(); return ()=>{active=false};},[session]);
//  useEffect(()=>{ const key="marvelverse_guest_progress"; if(!session){try{setProgress(JSON.parse(localStorage.getItem(key)||"{}"))}catch{setProgress({})}} },[session]);
//  useEffect(()=>{ if(!env.VITE_TMDB_API_KEY)return; let cancelled=false; const cacheKey="marvelverse_posters_v1"; let cache={}; try{cache=JSON.parse(localStorage.getItem(cacheKey)||"{}")}catch{}
//  setPosterMap(cache);
//  const missing=allItems.filter(x=>!cache[x.id]);
//  (async()=>{for(let i=0;i<missing.length;i+=5){await Promise.all(missing.slice(i,i+5).map(async item=>{try{const r=await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${env.VITE_TMDB_API_KEY}&query=${encodeURIComponent(item.title)}`);const j=await r.json();const hit=(j.results||[]).find(z=>z.poster_path && (z.media_type==="movie"||z.media_type==="tv")); if(hit)cache[item.id]=`https://image.tmdb.org/t/p/w500${hit.poster_path}`}catch{}})); if(cancelled)return; setPosterMap({...cache}); try{localStorage.setItem(cacheKey,JSON.stringify(cache))}catch{} }})();
//  return ()=>{cancelled=true};},[]);
//  async function saveItem(itemId,next){
//    const updated={...progress,[itemId]:next}; setProgress(updated);
//    if(!session){localStorage.setItem("marvelverse_guest_progress",JSON.stringify(updated));setNotice("Saved on this device. Sign in to sync across devices.");return;}
//    setBusy(true); const {error}=await supabase.from("watch_progress").upsert({user_id:session.user.id,item_id:itemId,...next},{onConflict:"user_id,item_id"}); setBusy(false);
//    setNotice(error?`Cloud save failed: ${error.message}`:"Progress synced to your account.");
//  }
//  async function toggle(item){const old=progress[item.id]||{}; await saveItem(item.id,{...old,watched:!old.watched,watched_at:!old.watched?new Date().toISOString():null});}
//  async function signIn(e){e.preventDefault();setAuthMsg("");const {error}=await supabase.auth.signInWithPassword({email,password});setAuthMsg(error?.message||"Signed in.");}
//  async function signUp(e){e.preventDefault();setAuthMsg("");const {error}=await supabase.auth.signUp({email,password});setAuthMsg(error?.message||"Check your email to confirm your account, then sign in.");}
//  async function signOut(){await supabase.auth.signOut();setSession(null);setProgress({});}
//  const list=useMemo(()=>{let a=(tab==="upcoming"?catalog.upcoming:allItems).filter(x=>(filter==="All"||x.universe===filter|| (filter==="Spider-Man"&&x.universe==="MCU / Sony"))&&x.title.toLowerCase().includes(query.toLowerCase())); if(tab!=="upcoming")a=a.filter(x=>x.kind!=="Upcoming"); if(sort==="release")a.sort((x,y)=>x.year-y.year||x.title.localeCompare(y.title)); else if(sort==="az")a.sort((x,y)=>x.title.localeCompare(y.title)); else a.sort((x,y)=>Number(Boolean(progress[y.id]?.watched))-Number(Boolean(progress[x.id]?.watched))); return a;},[tab,filter,query,sort,progress]);
//  const reset=()=>{if(!confirm("Reset all watch progress? This cannot be undone."))return; if(session){supabase.from("watch_progress").delete().eq("user_id",session.user.id).then(({error})=>setNotice(error?.message||"Your cloud progress was reset."));}else localStorage.removeItem("marvelverse_guest_progress");setProgress({});};
//  const itemsByUniverse=Object.keys(progress).length;
//  return <div className="app-shell">
//   <header className="topbar"><a className="brand" href="#"><span className="brand-mark">M</span><span>MARVEL<span className="brand-light">VERSE</span></span></a><nav><a href="#watchlist">Watchlist</a><a href="#how">How it works</a></nav><div className="account">{session?<><span className="user-email"><User size={14}/>{session.user.email}</span><button className="btn ghost small" onClick={signOut}><LogOut size={15}/> Sign out</button></>:<button className="btn outline small" onClick={()=>setAuthOpen(true)}><LogIn size={15}/> Sign in</button>}</div></header>
//   <main>
//    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="red-dot"/> THE ULTIMATE MARVEL MARATHON</div><h1>EVERY UNIVERSE.<br/><em>YOUR</em> JOURNEY.</h1><p>From the first page to the multiverse. Track every Marvel movie and Loki season, one epic watch at a time.</p><div className="hero-actions"><a className="btn primary" href="#watchlist">Explore watchlist <Film size={17}/></a><span className="micro-copy">PERSONAL TRACKER · YOUR PROGRESS</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-a">A</div><div className="hero-caption">ASSEMBLE<br/><small>YOUR MARATHON</small></div><div className="floating-tag tag-top">INFINITE STORIES</div><div className="floating-tag tag-bottom">EST. YOUR WATCH ORDER</div></div></section>
//    <section className="stats"><div className="stat"><span className="stat-label">YOUR COMPLETION</span><strong>{percent}<small>%</small></strong><div className="progress-track"><i style={{width:`${percent}%`}}/></div><span className="stat-foot">{watched} of {total} watched</span></div><div className="stat"><span className="stat-label">ON YOUR LIST</span><strong>{total}</strong><span className="stat-foot">Movies + Loki seasons</span></div><div className="stat"><span className="stat-label">STILL TO WATCH</span><strong>{total-watched}</strong><span className="stat-foot">Your next adventure awaits</span></div><div className="stat badge-stat"><Trophy size={25}/><b>{percent===100?"MULTIVERSE LEGEND":percent>=75?"AVENGER ELITE":percent>=25?"HERO IN TRAINING":"ORIGIN STORY"}</b><span className="stat-foot">Your current rank</span></div></section>
//    <section id="watchlist" className="watch-section"><div className="section-heading"><div><div className="eyebrow">THE ARCHIVE</div><h2>Your watchlist<span>.</span></h2><p>Check off a title when you've watched it. Your progress updates automatically.</p></div><button className="btn ghost reset" onClick={reset}><RotateCcw size={15}/> Reset progress</button></div>
//     <div className="toolbar"><div className="tabs"><button className={tab==="watchlist"?"active":""} onClick={()=>setTab("watchlist")}><Film size={15}/> Released titles</button><button className={tab==="upcoming"?"active":""} onClick={()=>setTab("upcoming")}><Sparkles size={15}/> Coming soon <span className="count">{catalog.upcoming.length}</span></button></div><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search Marvel titles..."/></div></div>
//     <div className="filters"><div className="filter-label"><Filter size={14}/> UNIVERSE</div><div className="chips">{groups.map(g=><button key={g} onClick={()=>setFilter(g)} className={filter===g?"selected":""}>{g}</button>)}</div><label className="sort-label">SORT <select value={sort} onChange={e=>setSort(e.target.value)}><option value="release">Release year</option><option value="az">A–Z</option><option value="unwatched">Unwatched first</option></select></label></div>
//     <div className="results-line"><span>{list.length} TITLES {tab==="upcoming"?"ANNOUNCED":"IN THIS VIEW"}</span><span>{busy?"SYNCING…":isCloud?"CLOUD SYNC ON":"DEVICE SAVE"} <span className="sync-dot"/></span></div>
//     <div className="movie-grid">{list.map(item=>{const done=Boolean(progress[item.id]?.watched);const poster=posterMap[item.id];return <article className={`movie-card ${done?"watched":""}`} key={item.id}><button className="poster-button" onClick={()=>toggle(item)} aria-label={`${done?"Mark unwatched":"Mark watched"}: ${item.title}`}><div className={`poster ${poster?"has-poster":""}`} style={poster?{backgroundImage:`linear-gradient(180deg,transparent 45%,rgba(0,0,0,.82)),url("${poster}")`}:{}}>{!poster&&<><div className="poster-top">MARVELVERSE <span>{item.year}</span></div><div className="poster-initial">{shortName(item.title)}</div><div className="poster-fallback-title">{item.title}</div><div className="poster-bottom">A MARVEL STORY</div></>}{done&&<div className="watched-overlay"><span><Check size={24}/></span> WATCHED</div>}{tab==="upcoming"&&<div className="coming-tag">COMING SOON</div>}</div><span className={`check-toggle ${done?"checked":""}`}>{done?<Check size={15}/>:<span/>}</span></button><div className="movie-info"><div className="movie-meta"><span>{item.year}</span><span className="universe">{item.universe}</span></div><h3>{item.title}</h3><div className="movie-bottom"><span>{item.kind}</span>{tab!=="upcoming"&&<button className={`watch-action ${done?"done":""}`} onClick={()=>toggle(item)}>{done?"Watched":"Mark watched"}</button>}</div></div></article>})}</div>
//     {!list.length&&<div className="empty">No titles match that search. Try another name or universe.</div>}
//    </section>
//    <section className="series-callout"><div className="loki-symbol">ᛚ</div><div><div className="eyebrow">THE GOD OF STORIES</div><h2>Loki's journey is part of the archive.</h2><p>Both seasons are included in the released-title tracker. Find them by choosing the MCU universe or searching “Loki”.</p></div><button className="btn outline" onClick={()=>{setTab("watchlist");setFilter("MCU");setQuery("Loki");document.getElementById("watchlist").scrollIntoView({behavior:"smooth"})}}>Find Loki <ChevronDown size={16}/></button></section>
//    <section id="how" className="how"><div className="eyebrow">YOUR PROGRESS, YOUR WAY</div><h2>One watchlist. <em>Your own timeline.</em></h2><div className="how-grid"><div><span>01</span><h3>Create your account</h3><p>Sign up with your email. Your watch history belongs to your account.</p></div><div><span>02</span><h3>Track every title</h3><p>Tap a poster or “Mark watched”. Your completion percentage updates instantly.</p></div><div><span>03</span><h3>Share the site</h3><p>Send friends the same website link. They sign in separately and keep their own progress.</p></div></div></section>
//   </main><footer><a className="brand" href="#"><span className="brand-mark">M</span><span>MARVEL<span className="brand-light">VERSE</span></span></a><p>Unofficial fan-made tracker. Not affiliated with Marvel, Disney, Sony, or their partners.</p><span>BUILT FOR THE LOVE OF THE MULTIVERSE</span></footer>
//   {notice&&<div className="toast" onClick={()=>setNotice("")}>{notice}<button><X size={14}/></button></div>}
//   {authOpen&&<div className="modal-backdrop" onClick={()=>setAuthOpen(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setAuthOpen(false)}><X/></button><div className="eyebrow">SAVE YOUR MULTIVERSE</div><h2>Join the watchlist.</h2><p>Create an account or sign in to sync your progress across devices.</p>{!hasSupabase?<div className="setup-warning">Cloud accounts aren't configured yet. Follow the Supabase setup in README.md. You can still use this tracker in this browser; progress is saved locally.</div>:<form onSubmit={signIn}><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required minLength="6" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="btn primary full" type="submit">Sign in</button><button className="btn outline full" type="button" onClick={signUp}>Create account</button>{authMsg&&<p className="auth-msg">{authMsg}</p>}</form>}</div></div>}
//  </div>
// }
// createRoot(document.getElementById("root")).render(<App/>);
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import { Search, Check, Film, Tv, LogIn, LogOut, User, Users, Trophy, Sparkles, Shuffle, Star, X, Play, ArrowLeft, Clock, Flame, Lock } from "lucide-react";
import { items, upcoming, phases } from "./catalog.js";
import { hasTmdb, img, resolve, details, cached } from "./tmdb.js";
import "./style.css";
import "./extra.css";

const env = import.meta.env;
const hasSupabase = Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY);
const supabase = hasSupabase ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY) : null;
const GUEST = "marvelverse_guest_progress";
const initials = (s) => s.replace(/^The /, "").slice(0, 2).toUpperCase();
const ago = (d) => { const s = (Date.now() - new Date(d)) / 1000; return s < 60 ? "just now" : s < 3600 ? `${Math.floor(s / 60)}m ago` : s < 86400 ? `${Math.floor(s / 3600)}h ago` : `${Math.floor(s / 86400)}d ago`; };
const byId = (id) => items.find((i) => i.id === id) || upcoming.find((i) => i.id === id);

function useRoute() {
  const [h, setH] = useState(location.hash);
  useEffect(() => {
    const f = () => { setH(location.hash); window.scrollTo(0, 0); };
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  return h.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
}

function getBadges(progress) {
  const w = (id) => progress[id]?.watched;
  const n = items.filter((i) => w(i.id)).length;
  const phaseDone = (p) => items.filter((i) => i.phase === p).every((i) => w(i.id));
  const rated = items.filter((i) => progress[i.id]?.rating).length;
  const shows = items.filter((i) => i.type === "tv" && w(i.id)).length;
  return [
    { label: "First Steps", desc: "Watch your first title", got: n >= 1 },
    { label: "Hero in Training", desc: "Watch 10 titles", got: n >= 10 },
    { label: "Infinity Saga", desc: "Finish Phases 1–3", got: [1, 2, 3].every(phaseDone) },
    { label: "Streaming Hero", desc: "Watch 5 shows", got: shows >= 5 },
    { label: "Critic", desc: "Rate 5 titles", got: rated >= 5 },
    { label: "Halfway There", desc: "Watch 50%", got: n >= items.length / 2 },
    { label: "Multiverse Legend", desc: "Watch everything", got: n === items.length },
  ];
}

function App() {
  const route = useRoute();
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [progress, setProgress] = useState({});
  const [art, setArt] = useState(cached());
  const [notice, setNotice] = useState("");
  const [f, setF] = useState({ q: "", type: "all", phase: 0, status: "all", sort: "release" });
  const user = session?.user;
  const flash = useCallback((m) => setNotice(m), []);

  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(""), 3200); return () => clearTimeout(t); }, [notice]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      try { setProgress(JSON.parse(localStorage.getItem(GUEST) || "{}")); } catch { setProgress({}); }
      return;
    }
    let live = true;
    (async () => {
      const { data: prof } = await supabase.from("profiles").select("username,is_public").eq("user_id", user.id).maybeSingle();
      if (live) setProfile(prof);
      const { data, error } = await supabase.from("watch_progress").select("item_id,watched,watched_at,rating,notes");
      if (!live || error) return;
      const p = {};
      data.forEach((r) => (p[r.item_id] = { watched: r.watched, watched_at: r.watched_at, rating: r.rating, notes: r.notes }));
      let guest = {};
      try { guest = JSON.parse(localStorage.getItem(GUEST) || "{}"); } catch {}
      const merge = Object.entries(guest).filter(([id, v]) => !p[id] && (v.watched || v.rating || v.notes));
      if (merge.length) {
        await supabase.from("watch_progress").upsert(merge.map(([id, v]) => ({ user_id: user.id, item_id: id, watched: !!v.watched, watched_at: v.watched_at || null, rating: v.rating || null, notes: v.notes || null })), { onConflict: "user_id,item_id" });
        merge.forEach(([id, v]) => (p[id] = v));
        localStorage.removeItem(GUEST);
        flash(`Imported ${merge.length} titles from this device.`);
      }
      if (live) setProgress(p);
    })();
    return () => { live = false; };
  }, [user?.id]);

  useEffect(() => {
    if (!hasTmdb) return;
    let dead = false;
    (async () => {
      const todo = [...items, ...upcoming].filter((i) => !cached()[i.id]);
      for (let i = 0; i < todo.length; i += 6) {
        await Promise.all(todo.slice(i, i + 6).map((x) => resolve(x).catch(() => null)));
        if (dead) return;
        setArt(cached());
      }
    })();
    return () => { dead = true; };
  }, []);

  async function save(id, patch) {
    const next = { ...(progress[id] || {}), ...patch };
    const all = { ...progress, [id]: next };
    setProgress(all);
    if (!user) { localStorage.setItem(GUEST, JSON.stringify(all)); flash("Saved on this device. Sign in to sync."); return; }
    const { error } = await supabase.from("watch_progress").upsert(
      { user_id: user.id, item_id: id, watched: !!next.watched, watched_at: next.watched_at || null, rating: next.rating || null, notes: next.notes || null },
      { onConflict: "user_id,item_id" });
    flash(error ? `Cloud save failed: ${error.message}` : "Synced ✓");
  }
  const toggle = (item) => { const w = !!progress[item.id]?.watched; return save(item.id, { watched: !w, watched_at: !w ? new Date().toISOString() : null }); };
  const signOut = async () => { await supabase.auth.signOut(); setSession(null); location.hash = "#/"; };
  const ctx = { user, profile, setProfile, progress, art, f, setF, save, toggle, signOut, flash };

  const page = route[0];
  return (
    <div className="app-shell">
      <Header ctx={ctx} />
      <main>
        {page === "auth" ? <Auth ctx={ctx} />
          : page === "title" ? <Detail id={route[1]} ctx={ctx} />
          : page === "community" ? <Community ctx={ctx} />
          : page === "u" ? <Profile name={route[1]} ctx={ctx} />
          : <Home ctx={ctx} />}
      </main>
      <footer>
        <a className="brand" href="#/"><span className="brand-mark">M</span><span>AI MARVEL<span className="brand-light"> JOURNEY</span></span></a>
        <p>Unofficial fan project, not affiliated with Marvel, Disney or Sony. This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming data via JustWatch.</p>
      </footer>
      {notice && <div className="toast" onClick={() => setNotice("")}>{notice}<button><X size={14} /></button></div>}
    </div>
  );
}

function Header({ ctx }) {
  const { user, profile, signOut } = ctx;
  return (
    <header className="topbar">
      <a className="brand" href="#/"><span className="brand-mark">M</span><span>AI MARVEL<span className="brand-light"> JOURNEY</span></span></a>
      <nav><a href="#/">Watchlist</a><a href="#/community">Community</a></nav>
      <div className="account">
        {user ? (<>
          <a className="user-email" href={profile ? `#/u/${profile.username}` : "#/"}><User size={14} />{profile?.username || user.email}</a>
          <button className="btn ghost small" onClick={signOut}><LogOut size={15} /> Sign out</button>
        </>) : <a className="btn outline small" href="#/auth"><LogIn size={15} /> Sign in</a>}
      </div>
    </header>
  );
}

function Poster({ item, art, children }) {
  const a = art[item.id];
  return (
    <div className="poster">
      {a?.poster && <img className="poster-img" loading="lazy" alt={item.title} src={img(a.poster)} onError={(e) => (e.currentTarget.style.display = "none")} />}
      <div className="poster-top">AI MARVEL JOURNEY <span>{item.year}</span></div>
      <div className="poster-initial">{initials(item.title)}</div>
      <div className="poster-fallback-title">{item.title}</div>
      <div className="poster-bottom">A MARVEL STORY</div>
      {children}
    </div>
  );
}

function Card({ item, ctx, soon }) {
  const p = ctx.progress[item.id] || {}, done = !!p.watched;
  const go = () => { if (!soon) location.hash = `#/title/${item.id}`; };
  return (
    <article className={`movie-card ${done ? "watched" : ""}`}>
      <div className="poster-button" role="link" tabIndex={0} onClick={go} onKeyDown={(e) => e.key === "Enter" && go()}>
        <Poster item={item} art={ctx.art}>
          {done && <div className="watched-overlay"><span><Check size={24} /></span> WATCHED</div>}
          {soon && <div className="coming-tag">COMING SOON</div>}
        </Poster>
        {!soon && <button className={`check-toggle ${done ? "checked" : ""}`} aria-label={`${done ? "Unmark" : "Mark"} ${item.title} as watched`} onClick={(e) => { e.stopPropagation(); ctx.toggle(item); }}>{done ? <Check size={15} /> : <span />}</button>}
      </div>
      <div className="movie-info">
        <div className="movie-meta"><span>{item.year}</span><span className="universe">{item.phase ? phases[item.phase] : "MCU"}</span></div>
        <h3>{item.title}</h3>
        <div className="movie-bottom">
          <span>{item.type === "tv" ? <><Tv size={10} /> Series</> : <><Film size={10} /> Movie</>}{p.rating ? <b className="mini-rate"> ★ {p.rating}</b> : null}</span>
          {!soon && <button className={`watch-action ${done ? "done" : ""}`} onClick={() => ctx.toggle(item)}>{done ? "Watched" : "Mark watched"}</button>}
        </div>
      </div>
    </article>
  );
}

function Countdown({ date, title }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = new Date(date + "T00:00:00") - now;
  if (ms <= 0) return <div className="countdown"><div className="eyebrow">NOW PLAYING</div><h3>{title}</h3></div>;
  const s = Math.floor(ms / 1000), parts = [["days", Math.floor(s / 86400)], ["hrs", Math.floor(s / 3600) % 24], ["min", Math.floor(s / 60) % 60], ["sec", s % 60]];
  return (
    <div className="countdown">
      <div><div className="eyebrow"><Flame size={12} /> ASSEMBLE IN</div><h3>{title}</h3></div>
      <div className="cd-boxes">{parts.map(([l, v]) => <div key={l}><b>{String(v).padStart(2, "0")}</b><small>{l}</small></div>)}</div>
    </div>
  );
}

function Home({ ctx }) {
  const { progress, f, setF } = ctx;
  const [tab, setTab] = useState("released");
  const watched = items.filter((i) => progress[i.id]?.watched).length, total = items.length, pct = Math.round((watched / total) * 100);
  const next = items.find((i) => !progress[i.id]?.watched);
  const badges = useMemo(() => getBadges(progress), [progress]);
  const rank = pct === 100 ? "MULTIVERSE LEGEND" : pct >= 75 ? "AVENGER ELITE" : pct >= 25 ? "HERO IN TRAINING" : "ORIGIN STORY";
  const set = (k, v) => setF({ ...f, [k]: v });
  const surprise = () => { const left = items.filter((i) => !progress[i.id]?.watched); if (left.length) location.hash = `#/title/${left[Math.floor(Math.random() * left.length)].id}`; };

  const list = useMemo(() => {
    const a = items.map((x, i) => ({ ...x, i })).filter((x) =>
      (f.type === "all" || x.type === (f.type === "movies" ? "movie" : "tv")) &&
      (!f.phase || x.phase === f.phase) &&
      x.title.toLowerCase().includes(f.q.toLowerCase()) &&
      (f.status === "all" || (f.status === "watched") === !!progress[x.id]?.watched));
    if (f.sort === "az") a.sort((x, y) => x.title.localeCompare(y.title));
    else if (f.sort === "unwatched") a.sort((x, y) => Number(!!progress[x.id]?.watched) - Number(!!progress[y.id]?.watched) || x.i - y.i);
    else if (f.sort === "rating") a.sort((x, y) => (progress[y.id]?.rating || 0) - (progress[x.id]?.rating || 0) || x.i - y.i);
    return a;
  }, [f, progress]);

  return (<>
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="red-dot" /> THE ULTIMATE MCU MARATHON</div>
        <h1>EVERY STORY.<br /><em>YOUR</em> JOURNEY.</h1>
        <p>Track every MCU movie and series, rate them, dig into cast and trailers, and see what your friends are watching.</p>
        <div className="hero-actions">
          {next ? <a className="btn primary" href={`#/title/${next.id}`}>Up next: {next.title} <Play size={16} /></a> : <span className="btn primary">All caught up!</span>}
          <button className="btn outline" onClick={surprise}><Shuffle size={16} /> Surprise me</button>
        </div>
      </div>
      <div className="hero-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-a">A</div><div className="hero-caption">ASSEMBLE<br /><small>YOUR MARATHON</small></div></div>
    </section>

    <section className="stats">
      <div className="stat"><span className="stat-label">YOUR COMPLETION</span><strong>{pct}<small>%</small></strong><div className="progress-track"><i style={{ width: `${pct}%` }} /></div><span className="stat-foot">{watched} of {total} watched</span></div>
      <div className="stat"><span className="stat-label">MOVIES</span><strong>{items.filter((i) => i.type === "movie" && progress[i.id]?.watched).length}<small>/{items.filter((i) => i.type === "movie").length}</small></strong></div>
      <div className="stat"><span className="stat-label">SERIES</span><strong>{items.filter((i) => i.type === "tv" && progress[i.id]?.watched).length}<small>/{items.filter((i) => i.type === "tv").length}</small></strong></div>
      <div className="stat badge-stat"><Trophy size={25} /><b>{rank}</b><span className="stat-foot">Your current rank</span></div>
    </section>

    <section className="watch-section">
      <Countdown date={upcoming[0].date} title={upcoming[0].title} />
      <div className="phase-grid">
        {Object.entries(phases).map(([p, name]) => {
          const ph = items.filter((i) => i.phase === +p), d = ph.filter((i) => progress[i.id]?.watched).length;
          return <button key={p} className={`phase-card ${f.phase === +p ? "on" : ""}`} onClick={() => set("phase", f.phase === +p ? 0 : +p)}>
            <span>{name}</span><b>{d}/{ph.length}</b><div className="progress-track"><i style={{ width: `${(d / ph.length) * 100}%` }} /></div></button>;
        })}
      </div>
      <div className="badges">{badges.map((b) => <span key={b.label} className={`badge ${b.got ? "got" : ""}`} title={b.desc}>{b.got ? <Trophy size={12} /> : <Lock size={12} />} {b.label}</span>)}</div>

      <div className="section-heading"><div><div className="eyebrow">THE ARCHIVE</div><h2>Your watchlist<span>.</span></h2><p>Click a poster for details, or tap the circle to mark it watched.</p></div></div>
      <div className="toolbar">
        <div className="tabs">
          <button className={tab === "released" ? "active" : ""} onClick={() => setTab("released")}><Film size={15} /> Released</button>
          <button className={tab === "upcoming" ? "active" : ""} onClick={() => setTab("upcoming")}><Sparkles size={15} /> Coming soon <span className="count">{upcoming.length}</span></button>
        </div>
        <div className="searchbox"><Search size={16} /><input value={f.q} onChange={(e) => set("q", e.target.value)} placeholder="Search MCU titles..." /></div>
      </div>
      {tab === "released" && <div className="filters">
        <div className="chips">
          {[["all", "All"], ["movies", "Movies"], ["shows", "Series"]].map(([k, l]) => <button key={k} className={f.type === k ? "selected" : ""} onClick={() => set("type", k)}>{l}</button>)}
          <span className="sep" />
          {[["all", "Any status"], ["unwatched", "Unwatched"], ["watched", "Watched"]].map(([k, l]) => <button key={k} className={f.status === k ? "selected" : ""} onClick={() => set("status", k)}>{l}</button>)}
        </div>
        <label className="sort-label">SORT <select value={f.sort} onChange={(e) => set("sort", e.target.value)}><option value="release">Release order</option><option value="az">A–Z</option><option value="unwatched">Unwatched first</option><option value="rating">My rating</option></select></label>
      </div>}
      <div className="movie-grid">
        {tab === "released" ? list.map((i) => <Card key={i.id} item={i} ctx={ctx} />) : upcoming.map((i) => <Card key={i.id} item={i} ctx={ctx} soon />)}
      </div>
      {tab === "released" && !list.length && <div className="empty">Nothing matches those filters.</div>}
    </section>
  </>);
}

function Detail({ id, ctx }) {
  const item = byId(id);
  const [d, setD] = useState(null), [err, setErr] = useState(""), [trailer, setTrailer] = useState(false), [note, setNote] = useState("");
  const p = ctx.progress[id] || {}, soon = id?.startsWith("upcoming");
  useEffect(() => {
    setD(null); setErr(""); setTrailer(false);
    if (!item || !hasTmdb) return;
    let live = true;
    (async () => {
      try {
        const a = cached()[item.id] || (await resolve(item));
        if (!a) throw new Error("No match found on TMDB for this title.");
        const x = await details(item.type, a.tmdbId);
        if (live) setD(x);
      } catch (e) { if (live) setErr(e.message); }
    })();
    return () => { live = false; };
  }, [id]);
  useEffect(() => setNote(p.notes || ""), [id, p.notes]);
  if (!item) return <div className="detail"><div className="empty">Title not found. <a href="#/">Back</a></div></div>;

  const a = ctx.art[id];
  const idx = items.findIndex((i) => i.id === id), prev = items[idx - 1], nxt = items[idx + 1];
  const vid = d?.videos?.results?.find((v) => v.site === "YouTube" && v.type === "Trailer") || d?.videos?.results?.find((v) => v.site === "YouTube");
  const dirs = d ? (d.credits?.crew || []).filter((c) => c.job === "Director").map((c) => c.name) : [];
  const makers = (d?.created_by || []).map((c) => c.name);
  const prov = d?.["watch/providers"]?.results?.IN;
  const runtime = d?.runtime || d?.episode_run_time?.[0];

  return (
    <div className="detail">
      <div className="detail-hero" style={a?.backdrop ? { backgroundImage: `linear-gradient(180deg,#09090b99,#09090b 95%),url(${img(a.backdrop, "w1280")})` } : {}}>
        <a className="back" href="#/"><ArrowLeft size={16} /> Back to watchlist</a>
        <div className="detail-main">
          <div className="detail-poster"><Poster item={item} art={ctx.art} /></div>
          <div className="detail-info">
            <div className="eyebrow">{item.phase ? phases[item.phase].toUpperCase() : "MCU"} · {item.type === "tv" ? "SERIES" : "MOVIE"}</div>
            <h1>{item.title}</h1>
            {d?.tagline && <p className="tagline">“{d.tagline}”</p>}
            <div className="facts">
              <span>{(d?.release_date || d?.first_air_date || String(item.year)).slice(0, 10)}</span>
              {runtime ? <span><Clock size={13} /> {runtime} min</span> : null}
              {d?.number_of_seasons ? <span>{d.number_of_seasons} seasons</span> : null}
              {d?.vote_average ? <span><Star size={13} /> {d.vote_average.toFixed(1)} TMDB</span> : null}
              {(d?.genres || []).slice(0, 3).map((g) => <span key={g.id}>{g.name}</span>)}
            </div>
            {!hasTmdb && <div className="setup-warning">Add VITE_TMDB_API_KEY to load synopsis, cast, trailer and streaming info.</div>}
            {err && <div className="setup-warning">Couldn't load details: {err}</div>}
            {hasTmdb && !d && !err && <div className="skeleton" />}
            {d?.overview && <p className="overview">{d.overview}</p>}
            {(dirs.length || makers.length) ? <p className="credit"><b>{makers.length ? "Created by" : "Directed by"}</b> {(dirs.length ? dirs : makers).join(", ")}</p> : null}
            {!soon && <div className="detail-actions">
              <button className={`btn ${p.watched ? "outline" : "primary"}`} onClick={() => ctx.toggle(item)}>{p.watched ? <><Check size={16} /> Watched — undo</> : "Mark as watched"}</button>
              {vid && <button className="btn outline" onClick={() => setTrailer(true)}><Play size={16} /> Trailer</button>}
            </div>}
            {!soon && <div className="stars" aria-label="Your rating">{[1, 2, 3, 4, 5].map((n) => <button key={n} className={n <= (p.rating || 0) ? "on" : ""} onClick={() => ctx.save(id, { rating: p.rating === n ? null : n })}><Star size={24} /></button>)}</div>}
          </div>
        </div>
      </div>

      <div className="detail-body">
        {trailer && vid && <div className="trailer"><button className="modal-close" onClick={() => setTrailer(false)}><X /></button><iframe title="Trailer" src={`https://www.youtube.com/embed/${vid.key}?autoplay=1`} allow="autoplay; encrypted-media; fullscreen" allowFullScreen /></div>}
        {prov?.flatrate?.length ? <section><h2>Where to watch (India)</h2><div className="providers">{prov.flatrate.map((x) => <a key={x.provider_id} href={prov.link} target="_blank" rel="noreferrer"><img src={img(x.logo_path, "w92")} alt={x.provider_name} /><span>{x.provider_name}</span></a>)}</div></section> : null}
        {d?.credits?.cast?.length ? <section><h2>Cast</h2><div className="cast">{d.credits.cast.slice(0, 14).map((c) => <div key={c.id} className="cast-card">{c.profile_path ? <img src={img(c.profile_path, "w185")} alt={c.name} loading="lazy" /> : <div className="noface"><User /></div>}<b>{c.name}</b><small>{c.character}</small></div>)}</div></section> : null}
        {!soon && <section><h2>Your notes <small>(private)</small></h2><textarea className="notes" rows={4} value={note} placeholder="Thoughts, theories, favourite scene…" onChange={(e) => setNote(e.target.value)} onBlur={() => note !== (p.notes || "") && ctx.save(id, { notes: note })} /></section>}
        {!soon && <div className="prevnext">{prev ? <a href={`#/title/${prev.id}`}>← {prev.title}</a> : <span />}{nxt ? <a href={`#/title/${nxt.id}`}>{nxt.title} →</a> : <span />}</div>}
      </div>
    </div>
  );
}

function Auth({ ctx }) {
  const [mode, setMode] = useState("in"), [email, setEmail] = useState(""), [password, setPassword] = useState(""), [name, setName] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { if (ctx.user) location.hash = "#/"; }, [ctx.user]);
  async function submit(e) {
    e.preventDefault(); setMsg(""); setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username: name.trim() } } });
      if (error) setMsg(error.message);
      else if (!data.session) setMsg("Account created! Check your email to confirm, then sign in.");
    }
    setBusy(false);
  }
  return (
    <div className="auth-page">
      <div className="auth-art"><div className="hero-a">A</div><h2>Your journey,<br /><em>saved.</em></h2><p>Sync your progress across devices, rate titles and join the community leaderboard.</p></div>
      <div className="auth-card">
        <div className="tabs"><button className={mode === "in" ? "active" : ""} onClick={() => setMode("in")}>Sign in</button><button className={mode === "up" ? "active" : ""} onClick={() => setMode("up")}>Create account</button></div>
        {!hasSupabase ? <div className="setup-warning">Cloud accounts aren't configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</div> :
          <form onSubmit={submit}>
            {mode === "up" && <label>Username<input required pattern="[A-Za-z0-9_]{3,20}" title="3–20 letters, numbers or underscores" value={name} onChange={(e) => setName(e.target.value)} /></label>}
            <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Password<input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button className="btn primary full" disabled={busy}>{busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</button>
            {msg && <p className="auth-msg">{msg}</p>}
          </form>}
        <a className="btn ghost full" href="#/">Continue as guest</a>
      </div>
    </div>
  );
}

function Community({ ctx }) {
  const [board, setBoard] = useState(null), [feed, setFeed] = useState([]);
  useEffect(() => {
    if (!supabase) return;
    supabase.rpc("community_leaderboard").then(({ data }) => setBoard(data || []));
    supabase.rpc("recent_activity").then(({ data }) => setFeed(data || []));
  }, [ctx.profile?.is_public]);
  async function setPublic(v) {
    const { error } = await supabase.from("profiles").update({ is_public: v }).eq("user_id", ctx.user.id);
    if (!error) { ctx.setProfile({ ...ctx.profile, is_public: v }); ctx.flash(v ? "Your profile is public." : "Your profile is private."); }
  }
  if (!supabase) return <div className="detail-body"><div className="setup-warning">Community needs Supabase to be configured.</div></div>;
  return (
    <div className="watch-section community">
      <div className="section-heading"><div><div className="eyebrow">THE COMMUNITY</div><h2>Fellow marathoners<span>.</span></h2><p>See what other fans have watched. Only titles and ratings are shared, never your notes.</p></div></div>
      {ctx.user && ctx.profile ? <label className="privacy"><input type="checkbox" checked={ctx.profile.is_public} onChange={(e) => setPublic(e.target.checked)} /> Show my profile on the leaderboard and activity feed</label>
        : <p className="privacy"><a href="#/auth">Sign in</a> to appear here and compare lists.</p>}
      <div className="two-col">
        <div><h3><Trophy size={16} /> Leaderboard</h3>
          {board === null ? <div className="skeleton" /> : !board.length ? <p className="muted">No public profiles yet. Be the first!</p> :
            <ol className="board">{board.map((r, i) => <li key={r.username}><span className="rank">{i + 1}</span><a href={`#/u/${r.username}`}>{r.username}</a><div className="progress-track"><i style={{ width: `${(r.watched_count / items.length) * 100}%` }} /></div><b>{r.watched_count}/{items.length}</b></li>)}</ol>}
        </div>
        <div><h3><Users size={16} /> Live activity</h3>
          {!feed.length ? <p className="muted">Nothing yet.</p> : <ul className="feed">{feed.map((r, i) => { const it = byId(r.item_id); return it ? <li key={i}><a href={`#/u/${r.username}`}>{r.username}</a> watched <a href={`#/title/${it.id}`}>{it.title}</a>{r.rating ? <b className="mini-rate"> ★ {r.rating}</b> : null}<small>{ago(r.watched_at)}</small></li> : null; })}</ul>}
        </div>
      </div>
    </div>
  );
}

function Profile({ name, ctx }) {
  const [rows, setRows] = useState(null), [err, setErr] = useState("");
  useEffect(() => {
    setRows(null); setErr("");
    if (!supabase) return;
    supabase.rpc("public_progress", { p_username: name }).then(({ data, error }) => (error ? setErr(error.message) : setRows(data)));
  }, [name]);
  if (!supabase) return <div className="detail-body"><div className="setup-warning">Profiles need Supabase to be configured.</div></div>;
  const rating = Object.fromEntries((rows || []).map((r) => [r.item_id, r.rating]));
  const theirs = items.filter((i) => i.id in rating);
  const mine = (i) => !!ctx.progress[i.id]?.watched;
  const common = theirs.filter(mine), theyOnly = theirs.filter((i) => !mine(i));
  const Mini = ({ i }) => <a className="mini" href={`#/title/${i.id}`} title={i.title}><Poster item={i} art={ctx.art} />{rating[i.id] ? <b>★ {rating[i.id]}</b> : null}</a>;
  return (
    <div className="watch-section community">
      <a className="back" href="#/community"><ArrowLeft size={16} /> Community</a>
      <div className="section-heading"><div><div className="eyebrow">PROFILE</div><h2>{name}<span>.</span></h2>
        {rows && <p>{theirs.length} of {items.length} watched ({Math.round((theirs.length / items.length) * 100)}%)</p>}</div></div>
      {err && <div className="setup-warning">{err}</div>}
      {rows === null && !err && <div className="skeleton" />}
      {rows && !theirs.length && <p className="muted">This profile is private, doesn't exist, or hasn't watched anything yet.</p>}
      {theirs.length > 0 && <>
        {ctx.user && <div className="compare"><b>{common.length}</b> titles in common · <b>{theyOnly.length}</b> they've seen that you haven't</div>}
        {ctx.user && theyOnly.length > 0 && <><h3>Try next, from {name}'s list</h3><div className="mini-grid">{theyOnly.slice(0, 12).map((i) => <Mini key={i.id} i={i} />)}</div></>}
        <h3>Everything {name} has watched</h3>
        <div className="mini-grid">{theirs.map((i) => <Mini key={i.id} i={i} />)}</div>
      </>}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);