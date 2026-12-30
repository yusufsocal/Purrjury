// Optional accounts: sign in with Google to keep your streak and progress on every device.
// The game never needs this. Progress is always kept on the device (state.js); signed in, the daily puzzles also get
// a copy in Supabase, our database. If that's down or blocked, you just play on and it syncs another time.
// The other files call in here as window.something?.(), because an older cached page may not load this file.

// These three are meant to be public, the rules in supabase/setup.sql protect the data.
// The Google "client secret" and any Supabase key that starts with sb_secret_ must NEVER be in this repo.
// While one of them is empty, nothing about accounts shows on the site.
const ACCOUNT = {
  url: "https://vukjqlozneglycnobkke.supabase.co",   // Supabase project URL: https://something.supabase.co
  key: "sb_publishable_vIFRdGwctHdcff1thlZb_w_63p2qtjy",   // Supabase publishable key: sb_publishable_...
  googleId: "490616096232-l6795s1deb255fqmnrugpmakca3aps1t.apps.googleusercontent.com",   // Google client ID: ...apps.googleusercontent.com
};
const ACCOUNTS_ON = DAILY_MODE && Object.values(ACCOUNT).every(Boolean);

// Supabase's own library, a fixed version. The hash makes the browser refuse the file if anyone ever changes it.
const SUPABASE_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js";
const SUPABASE_HASH = "sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p";
const GOOGLE_JS = "https://accounts.google.com/gsi/client";

const SESSION_KEY = "purrjury-session";          // in localStorage: Supabase keeps you signed in with it
const LAST_ACCOUNT_KEY = "purrjury-account";     // whose progress is on this device
const OFFERED_KEY = "purrjury-signin-offered";   // the day the solved card offered to sign in
const OFFER_STREAK = 3;   // days in a row before it offers
const PAGE_ROWS = 1000;   // Supabase gives at most this many rows at a time
const UPLOAD_ROWS = 200;

// phones open links from these apps inside the app itself, where Google doesn't allow signing in
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Snapchat|Line\/|; wv\)/i.test(navigator.userAgent);

let db = null;            // the Supabase connection, made when it's first needed
let account = null;       // who is signed in ({id, email}), or null
let online = new Map();   // puzzle id -> the record Supabase has, as far as we know
let newestSeen = null;    // the newest change we've seen there, so the next sync only asks for what's new
let syncQueue = Promise.resolve();   // syncs wait for each other
let syncStatus = "";      // the line in the account card
const accountButton = document.getElementById("account-button");
const accountBox = document.getElementById("account");
const accountCard = document.getElementById("account-body");


// --- Small helpers ---

function remembered(key) { try { return localStorage.getItem(key); } catch { return null; } }
function remember(key, value) { try { localStorage.setItem(key, value); } catch {} }

function loadScript(src, hash) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    if (hash) { script.integrity = hash; script.crossOrigin = "anonymous"; }
    script.onload = resolve;
    script.onerror = () => { script.remove(); reject(new Error("couldn't load " + src)); };   // removed, so it can try again
    document.head.append(script);
  });
}

async function connect() {
  if (db) return;
  if (!window.supabase) await loadScript(SUPABASE_JS, SUPABASE_HASH);
  if (db) return;   // someone else finished first
  db = window.supabase.createClient(ACCOUNT.url, ACCOUNT.key, {
    auth: { storageKey: SESSION_KEY, detectSessionInUrl: false },   // the part after # is the game's own
    // keepalive: lets a save finish while the tab is closing (browsers only allow that for small ones)
    global: { fetch: (url, options = {}) =>
      fetch(url, { ...options, keepalive: document.hidden && (options.body?.length ?? 0) < 50000 }) },
  });
  db.auth.onAuthStateChange(event => {
    if (event !== "SIGNED_OUT") return;   // it also comes when you sign out in another tab
    setAccount(null);
    window.setUnlocked?.(false);
  });
}

function setAccount(user) {
  account = user ? { id: user.id, email: user.email ?? "" } : null;
  if (!account) { online = new Map(); newestSeen = null; syncStatus = ""; }
  accountButton.textContent = account ? "Account" : "Sign in";
}


// --- Putting two devices together ---

// Did anything happen on this puzzle? Only opening it doesn't count
const isPlayed = r => !!r && !!(r.solved || r.moves || r.hints || r.playedOn);

// The record to keep for a puzzle played on this device (mine) and online (theirs). Either can be missing.
// Solved beats unsolved. Both solved: the online one stays, so playing again elsewhere can't better your time.
// Neither solved: the one played longest.
function mergeRecords(id, mine, theirs) {
  if (!mine || !theirs) return mine || theirs;
  const best = mine.solved !== theirs.solved ? (mine.solved ? mine : theirs)
    : mine.solved ? theirs
    : mine.seconds >= theirs.seconds ? mine : theirs;
  // the streak only needs you to have played on the day itself, on either device
  const day = id.slice(6, 16);
  const playedOn = [mine, theirs].some(r => r.playedOn === day) ? day : best.playedOn ?? null;
  return { ...best, playedOn, sent: !!(mine.sent || theirs.sent) };   // sent: its row is in the sheet, never send it twice
}

// cardOpen is about this screen, not about your progress, so it isn't compared or uploaded
const SYNCED_FIELDS = SAVED_FIELDS.filter(f => f !== "cardOpen");
const syncedPart = r => Object.fromEntries(SYNCED_FIELDS.map(f => [f, r[f] ?? null]));
const sameRecord = (a, b) => !!a && !!b && JSON.stringify(syncedPart(a)) === JSON.stringify(syncedPart(b));


// --- Syncing ---

// what changed online since last time (the first time: everything)
async function download() {
  // a minute extra, for a save from another device that was still on its way in
  const since = newestSeen && new Date(new Date(newestSeen) - 60000).toISOString();
  for (let from = 0; ; from += PAGE_ROWS) {
    let query = db.from("progress").select("puzzle, record, updated_at").order("puzzle").range(from, from + PAGE_ROWS - 1);
    if (since) query = query.gte("updated_at", since);
    const { data, error } = await query;
    if (error) throw error;
    for (const row of data) {
      online.set(row.puzzle, row.record);
      if (!newestSeen || row.updated_at > newestSeen) newestSeen = row.updated_at;
    }
    if (data.length < PAGE_ROWS) return;
  }
}

async function syncOnce(id, pull) {
  if (account?.id !== id) return;   // signed out while waiting
  if (pull) await download();
  if (account?.id !== id) return;
  saveProgress();
  const saved = savedProgress();
  const open = !game.hidden ? puzzleId(list[current]) : null;
  const upload = [];
  let changed = false;
  const daily = Object.keys(saved).filter(key => key.startsWith("daily-") && isPlayed(saved[key]));
  for (const key of new Set([...daily, ...online.keys()])) {
    const mine = isPlayed(saved[key]) ? saved[key] : null;
    const theirs = online.get(key);
    const best = mergeRecords(key, mine, theirs);
    if (!sameRecord(best, mine)) {
      // never swap the board you're busy with. It's sorted out once you've left it
      if (key === open && mine) continue;
      const record = { ...syncedPart(best), cardOpen: saved[key]?.cardOpen ?? false };
      saved[key] = record;
      const i = ids.indexOf(key);
      if (i >= 0) Object.assign(states[i], record);
      changed = true;
    }
    if (!sameRecord(best, theirs)) upload.push({ puzzle: key, record: syncedPart(best) });
  }
  if (changed) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)); } catch {}
    if (!home.hidden) renderHome();
    else if (!past.hidden) renderPast();
    else if (!game.hidden) render();
  }
  for (let k = 0; k < upload.length; k += UPLOAD_ROWS) {
    const rows = upload.slice(k, k + UPLOAD_ROWS);
    const { error } = await db.from("progress").upsert(rows, { onConflict: "user_id,puzzle" });
    if (error) throw error;
    if (account?.id !== id) return;
    rows.forEach(row => online.set(row.puzzle, row.record));
  }
}

// Sync now. pull: also look for what other devices did (not when the tab is closing, there's no time).
// Resolves to true if it worked. It never throws: a failed sync is simply tried again at the next one.
function syncAccount(pull = true) {
  if (!account) return Promise.resolve(false);
  const id = account.id;
  syncQueue = syncQueue.then(async () => {
    try {
      await syncOnce(id, pull);
      syncStatus = "Progress saved";
      return true;
    } catch (error) {
      console.warn("Couldn't sync:", error);
      syncStatus = "Couldn't save online. It tries again later.";
      return false;
    } finally {
      showSyncStatus();
    }
  });
  return syncQueue;
}

// Another account's progress is on this device: it's safe online under that account, and mustn't end up in this one
function forgetDailies() {
  ids.forEach((id, i) => { if (id?.startsWith("daily-")) Object.assign(states[i], freshState(ALL_PUZZLES[i])); });
  const saved = savedProgress();
  for (const key of Object.keys(saved)) if (key.startsWith("daily-")) delete saved[key];
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)); } catch {}
}

async function signedIn(user) {
  const last = remembered(LAST_ACCOUNT_KEY);
  if (last && last !== user.id) {
    goHome();   // not in the middle of the other account's puzzle
    forgetDailies();
  }
  remember(LAST_ACCOUNT_KEY, user.id);
  setAccount(user);
  window.checkUnlocked?.();   // paid for the older puzzles? (shop.js)
  return syncAccount();
}


// --- The card: sign in, or your account ---

function closeAccount() {
  if (accountBox) accountBox.hidden = true;
  if (window.isLocked) shopWaiting = false;
}

// the card's lines: ["h3", "Title"], or ["button", "Text", "class", onClick]
function fillCard(...lines) {
  accountCard.replaceChildren(...lines.map(([tag, text, className = "", onClick]) => {
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    if (onClick) element.addEventListener("click", onClick);
    return element;
  }));
  accountBox.hidden = false;
}

function showSyncStatus() {
  const line = accountCard?.querySelector(".sync-status");
  if (line) line.textContent = syncStatus;
}

function openAccount() {
  if (window.isLocked) shopWaiting = false;   // not on the way to paying anymore (shop.js)
  if (account) showAccountCard(); else showSignIn();
}

function showAccountCard() {
  fillCard(
    ["h3", "You're signed in"],
    ["p", account.email],
    ["p", syncStatus || "Saving...", "sync-status"],
    ["button", "Sign out", "", signOut],
    ["button", "Delete account", "link", askDelete],
  );
}

async function showSignIn(title = "Keep your streak", why = "Same progress on your phone and computer.") {
  fillCard(
    ["h3", title],
    ["p", IN_APP ? "Google doesn't allow signing in here. Open purrjury.com in your browser first."
                 : why],
    ["div", "", "google-slot"],
    ["p", "", "account-error"],
    ["button", "Not now", "link", closeAccount],
  );
  if (IN_APP) return;
  const slot = accountCard.querySelector(".google-slot");
  slot.textContent = "Loading...";
  try {
    // nonce: a one-time number Google puts in its answer, so an old answer can't be used again
    const nonce = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce));
    const hashed = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
    await Promise.all([connect(), window.google?.accounts ? null : loadScript(GOOGLE_JS)]);
    if (!slot.isConnected) return;   // the card was closed or opened again meanwhile
    slot.textContent = "";
    google.accounts.id.initialize({ client_id: ACCOUNT.googleId, nonce: hashed, callback: answer => useGoogle(answer.credential, nonce) });
    google.accounts.id.renderButton(slot, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width: 260, locale: "en" });
  } catch (error) {
    console.warn("Couldn't load the sign-in:", error);
    slot.textContent = "";
    signInError("Couldn't load Google's button. An ad blocker may be stopping it.");
  }
}

function signInError(text) {
  const line = accountCard.querySelector(".account-error");
  if (line) line.textContent = text;
}

// Google says who you are, Supabase checks that with Google and signs you in
async function useGoogle(token, nonce) {
  signInError("");
  try {
    const { data, error } = await db.auth.signInWithIdToken({ provider: "google", token, nonce });
    if (error) throw error;
    track("signed_in");
    const done = signedIn(data.user);
    if (!accountBox.hidden && !(await window.shopAfterSignIn?.())) showAccountCard();
    await done;
  } catch (error) {
    console.warn("Couldn't sign in:", error);
    signInError("That didn't work. Please try again.");
  }
}

async function signOut() {
  await syncAccount();   // the last bit of progress first
  await db.auth.signOut({ scope: "local" });   // only on this device
  setAccount(null);
  closeAccount();
}

function askDelete() {
  fillCard(
    ["h3", "Delete account?"],
    ["p", "This deletes your account and the progress saved online. What's on this device stays."
      + (window.isLocked && unlocked ? " The older puzzles get locked again." : "")],
    ["p", "", "account-error"],
    ["button", "Keep it", "main", showAccountCard],
    ["button", "Delete account", "link", deleteAccount],
  );
}

async function deleteAccount() {
  const { error } = await db.rpc("delete_account");
  if (error) {
    console.warn("Couldn't delete the account:", error);
    return signInError("That didn't work. Please try again.");
  }
  try { localStorage.removeItem(LAST_ACCOUNT_KEY); } catch {}   // what's on the device belongs to nobody now
  await db.auth.signOut({ scope: "local" });
  setAccount(null);
  fillCard(["h3", "Account deleted"], ["button", "Close", "main", closeAccount]);
}

// The solved card's one-time offer, once there's a streak to lose. Returns the button, or null
function signInOffer() {
  if (!ACCOUNTS_ON || account || remembered(SESSION_KEY) || streak() < OFFER_STREAK) return null;
  const offered = remembered(OFFERED_KEY);
  if (offered && offered !== todayKey()) return null;
  remember(OFFERED_KEY, todayKey());
  const button = document.createElement("button");
  button.className = "signin-offer";
  button.textContent = "Sign in to keep your streak";
  button.addEventListener("click", openAccount);
  return button;
}


// main.js calls this once the page is up
async function startAccount() {
  if (!ACCOUNTS_ON || !accountButton || !accountBox) return;
  accountButton.hidden = false;
  accountButton.addEventListener("click", openAccount);
  accountBox.addEventListener("click", event => { if (event.target === accountBox) closeAccount(); });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || accountBox.hidden) return;
    event.stopPropagation();   // only close the card, don't leave the puzzle too
    closeAccount();
  }, true);
  // leaving the tab: save. Coming back: see what your other device did
  document.addEventListener("visibilitychange", () => syncAccount(!document.hidden));

  setAccount(null);
  if (!remembered(SESSION_KEY)) return window.finishPayment?.();   // never signed in: Supabase isn't even loaded
  try {
    await connect();
    const { data } = await db.auth.getSession();
    const synced = data.session && signedIn(data.session.user);
    window.finishPayment?.();   // just back from paying (shop.js)
    await synced;
  } catch (error) {
    console.warn("Couldn't reach the account:", error);   // no internet: play on, the next visit tries again
  }
}
