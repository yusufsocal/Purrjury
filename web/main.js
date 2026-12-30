// Starting the page: the practice and feedback menu, starting a list of puzzles or the tutorial,
// the timer, the buttons and keys, and what the page shows first. Loaded last, since it uses every other file.


// --- Menu ---

function showMenu() {
  clearConnections();
  clearHint();
  game.hidden = true;
  if (DAILY_MODE) return goHome();
  menu.hidden = false;
  ratingBox.hidden = !general.open;   // a puzzle's rating card belongs to the game, not the menu
  document.body.classList.remove("playing", "in-lesson");   // in-lesson hides the text under the board
  renderMenu();
}


function renderMenu() {
  // every size that has puzzles, in the order they appear
  const sizes = [...new Set(SET.map(sizeOf))];
  if (!sizes.includes(chosenSize)) chosenSize = sizes[0];

  sizeButtons.innerHTML = "";
  sizes.forEach(size => {
    const button = document.createElement("button");
    button.textContent = size;
    if (size === chosenSize) button.classList.add("selected");
    button.addEventListener("click", () => { chosenSize = size; renderMenu(); });
    sizeButtons.append(button);
  });

  // one button per level this size has, with how many of its puzzles you've solved
  levelButtons.innerHTML = "";
  LEVELS.forEach(level => {
    const indexes = SET.map((p, i) => i).filter(i => sizeOf(SET[i]) === chosenSize && levelOf(SET[i]) === level);
    if (indexes.length === 0) return;
    const solved = indexes.filter(i => states[i].solved).length;

    const button = document.createElement("button");
    button.className = "level level-" + level;
    button.innerHTML = `<span class="level-name"></span><span class="level-count"></span>`;
    button.querySelector(".level-name").textContent = level;
    button.querySelector(".level-count").textContent = FEEDBACK
      ? (indexes.every(i => states[i].sent) ? "Rated, thanks!" : "Not rated yet")
      : `${solved} / ${indexes.length} solved`;
    // the feedback set has one puzzle per level: play them all as one list, starting at this one
    button.addEventListener("click", () => FEEDBACK ? start(SET.map((_, i) => i), indexes[0]) : start(indexes));
    levelButtons.append(button);
  });
}


// start playing a list of puzzles, at puzzle `at` if given, else at the first one you haven't solved yet
function start(indexes, at) {
  list = indexes;
  const firstUnsolved = list.findIndex(i => !states[i].solved);
  if (at !== undefined) current = list.indexOf(at);
  else current = firstUnsolved === -1 ? 0 : firstUnsolved;
  menu.hidden = true;
  home.hidden = true;
  past.hidden = true;
  game.hidden = false;
  general.open = false;   // the menu's feedback card closes when you start playing
  document.body.classList.add("playing");   // phones hide the title while playing, so the grid gets the screen
  message.textContent = "";
  window.scrollTo(0, 0);   // coming from further down home: the puzzle starts at the top
  render();
}


// the "How to play" lessons (the daily page goes there by its address, #how-to-play)
// replace: the tutorial takes the place of the current address (the first visit's popup over today's
// puzzle), so after the last lesson Back goes home and not to that puzzle a second time
function startTutorial(replace = false) {
  track("tutorial_started");
  replayIfFinished();
  if (DAILY_MODE) return goTo("how-to-play", replace);
  openTutorial();
}

// The How to play button after you've finished every lesson: play them all again from scratch.
// Only the button does this, so a reload of #how-to-play keeps where you are.
// A tutorial rating you sent stays sent, so the feedback set doesn't ask for it twice.
function replayIfFinished() {
  const lessons = LESSON_LIST.map((_, k) => FIRST_LESSON + k);
  if (!lessons.length || !lessons.every(i => states[i].solved)) return;
  lessons.forEach(i => {
    const sent = states[i].sent;
    states[i] = freshState(ALL_PUZZLES[i]);
    states[i].sent = sent;
  });
  spotlitLessons.clear();   // and the guide greets each lesson again
  saveProgress();
}

// play the lessons, from the first one you haven't finished
function openTutorial() {
  try { localStorage.setItem(SEEN_KEY, "1"); } catch {}   // storage can be blocked, the tutorial still works
  start(LESSON_LIST.map((_, k) => FIRST_LESSON + k));
}


// --- The first visit's popup: "New here?" on top of today's puzzle ---

// The puzzle waits behind it: the timer doesn't run and the board can't be tapped.
// Either answer counts as having seen the tutorial offer, so it never asks again.
// Leaving without answering (Back) just closes it: the next visit asks again.
// The scripts always load fresh but the page can be an older cached copy without the popup in it:
// then the first visit simply starts the tutorial, like before.
const askBox = document.getElementById("ask");
let asking = false;

function askTutorial() {
  if (!askBox) return startTutorial(true);
  asking = true;
  askBox.hidden = false;
}

function closeAsk() {
  asking = false;
  if (askBox) askBox.hidden = true;
}

document.getElementById("ask-yes")?.addEventListener("click", () => { closeAsk(); startTutorial(true); });
document.getElementById("ask-no")?.addEventListener("click", () => {
  closeAsk();
  try { localStorage.setItem(SEEN_KEY, "1"); } catch {}
});


// --- A returning player's popup: "Welcome back!" on top of home ---

// Shown on a plain visit (no # address) while today has a puzzle left to solve. One button per size: the first
// one still to do is orange, a solved one is green with its time (tapping it opens it, to look at). "How to play"
// starts the tutorial. Tapping outside the card, or going anywhere, just closes it and leaves home.
const welcomeBox = document.getElementById("welcome");

function showWelcome() {
  if (!welcomeBox) return;   // an older cached page without the popup: home, like before
  const today = todayKey();
  const indexes = dailyExists(today) ? dayPuzzles(today) : null;
  if (!indexes || indexes.every(i => states[i].solved)) return;   // nothing left to pick: home it is
  const buttons = document.getElementById("welcome-buttons");
  buttons.innerHTML = "";
  let orange = false;
  DAILY_SIZES.forEach((size, k) => {
    const s = states[indexes[k]];
    const button = document.createElement("button");
    if (s.solved) {
      button.className = "done";
      button.textContent = `${size} solved · ${formatTime(s.seconds)} ✓`;
    } else {
      button.textContent = `${s.moves || s.hints ? "Continue" : "Play"} today's ${size}`;
      if (!orange) button.className = "main";
      orange = true;
    }
    button.addEventListener("click", () => { closeWelcome(); goTo(`${today}/${size}`); });
    buttons.append(button);
  });
  welcomeBox.hidden = false;
}

function closeWelcome() {
  if (welcomeBox) welcomeBox.hidden = true;
}

document.getElementById("welcome-how")?.addEventListener("click", () => { closeWelcome(); startTutorial(); });
welcomeBox?.addEventListener("click", event => { if (event.target === welcomeBox) closeWelcome(); });


// --- A new day on a tab that stayed open ---

// Phones keep a tab open for days. When you come back to it (or midnight passes while home is up) and the date
// has changed: home with today's puzzles, and the "Welcome back!" popup on top. Yesterday's marks are saved.
// Left alone: the tutorial, and a puzzle you were only away from for a moment around midnight.
const SHORT_BREAK_MS = 30 * 60 * 1000;
let openDay = todayKey();      // the day this tab is showing
let hiddenAt = Date.now();     // when you last left the tab
let newDayTry = 0;             // when it last tried to load the new day (no internet: not again for 10 seconds)

function checkNewDay() {
  const today = todayKey();
  if (!DAILY_MODE || today === openDay || Date.now() - newDayTry < 10000) return;
  if (!game.hidden && lesson()) return;
  if (!game.hidden && !asking && !state().solved && Date.now() - hiddenAt < SHORT_BREAK_MS) return;
  newDayTry = Date.now();
  loadMonth(today.slice(0, 7), () => {   // on the 1st, the new month's file isn't loaded yet
    if (dailyExists(today) && !dayPuzzles(today)) return;   // it couldn't load: the next check tries again
    openDay = today;
    newDayTry = 0;
    if (asking) {   // the first visit's popup was still open: the same, over today's puzzle
      closeAsk();
      if (openToday(true)) askTutorial();
      return;
    }
    // going home can take a moment (it steps back in the history), the popup comes after it
    if (history.state?.depth > 0) window.addEventListener("popstate", showWelcome, { once: true });
    goHome();
    if (!(history.state?.depth > 0)) showWelcome();
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) hiddenAt = Date.now();
  else checkNewDay();
});
window.addEventListener("pageshow", event => { if (event.persisted) checkNewDay(); });


// the timer only runs while a puzzle is open and not finished (and not while the first visit's popup asks,
// or while the player is in another tab or app)
// (feedback set: it also stops while the rating card is open, and for good once the rating is sent)
setInterval(() => {
  saveProgress();   // also keeps a typed comment, which doesn't render
  if (DAILY_MODE && !home.hidden) {
    checkNewDay();   // midnight while you look at home
    updateCountdown();
  }
  if (game.hidden || asking || document.hidden) return;
  const s = state();
  if (!s.solved && !s.revealed && !s.cardOpen && !s.sent) {
    s.seconds++;
    timer.textContent = formatTime(s.seconds);
    updateNudge();   // Hint starts pulsing at NUDGE_SECONDS
  }
}, 1000);

prevArrow.addEventListener("click", () => go(-1));
nextArrow.addEventListener("click", () => go(1));
const checkButton = document.getElementById("check");
checkButton.addEventListener("click", () => FEEDBACK || DAILY_MODE ? submit() : check());
document.getElementById("reset").addEventListener("click", reset);
document.getElementById("reveal").addEventListener("click", reveal);
document.getElementById("hint").addEventListener("click", hint);
document.getElementById("menu-button").addEventListener("click", showMenu);
document.getElementById("how-to-play").addEventListener("click", () => startTutorial());
stopButton.addEventListener("click", stopAndRate);
// switching apps on a phone: save right away, the tab may be closed in the background
document.addEventListener("visibilitychange", () => { if (document.hidden) saveProgress(); });

// the light / navy switch in the header (the theme itself is set in index.html's head, before the page shows).
// The button shows the theme you'd switch to, and the choice is remembered on this device.
const themeToggle = document.getElementById("theme-toggle");
function showThemeButton() {
  const navy = document.documentElement.dataset.theme === "navy";
  themeToggle.textContent = navy ? "☀" : "☾";
  themeToggle.title = navy ? "Light theme" : "Navy theme";
}
themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "navy" ? "light" : "navy";
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("purrjury-theme", theme); } catch {}
  showThemeButton();
});
showThemeButton();

// daily and feedback set: Check becomes Submit, and there's no Reset or Reveal
if (FEEDBACK || DAILY_MODE) {
  checkButton.textContent = "Submit";
  for (const id of ["reset", "reveal"]) document.getElementById(id).hidden = true;
}

// the feedback set: only Hint, Submit and Stop and rate, and a note on the menu that you can stop any time
if (FEEDBACK) {
  document.getElementById("feedback-note").hidden = false;
  document.getElementById("start-here").hidden = false;
  const generalButton = document.getElementById("general-feedback");
  generalButton.hidden = false;
  generalButton.addEventListener("click", () => { general.open = true; renderGeneral(); });
  document.body.classList.add("feedback");   // the CSS makes How to play stand out
}

// the daily: like the feedback set, Submit instead of Check, Reset and Reveal.
// A solved puzzle shows Share and Results (the solved card again) instead of Hint and Submit.
const shareButton = document.createElement("button");
const resultsButton = document.createElement("button");
if (DAILY_MODE) {
  resultsButton.textContent = "Results";
  shareButton.addEventListener("click", () => share(dayOf[list[current]]));
  resultsButton.addEventListener("click", () => { clearConnections(); state().cardOpen = true; render(); });
  shareButton.className = "main";
  document.querySelector(".controls").append(resultsButton, shareButton);
  document.getElementById("menu-button").textContent = "Home";
  document.getElementById("home-how").addEventListener("click", () => startTutorial());
  document.getElementById("home-share").addEventListener("click", () => share(todayKey()));
  document.getElementById("past-button").addEventListener("click", () => goTo(`past/${todayKey().slice(0, 7)}`));
  document.getElementById("past-back").addEventListener("click", goHome);
  // another month replaces the address, so Back still goes straight home
  const monthStep = step => {
    const date = parseDay(pastMonth + "-01");
    date.setMonth(date.getMonth() + step);
    goTo(`past/${dateKey(date).slice(0, 7)}`, true);
  };
  document.getElementById("past-prev").addEventListener("click", () => monthStep(-1));
  document.getElementById("past-next").addEventListener("click", () => monthStep(1));
  // leaving the page with a solved puzzle's card still open: send its time anyway
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !game.hidden && dayOf[list[current]] && state().cardOpen) sendDaily(list[current]);
    // and hiding or closing the tab in the middle of the tutorial: its "left" row
    if (document.hidden && !game.hidden && lesson() !== null) sendTutorial("left");
  });
}
document.addEventListener("keydown", event => {
  if (game.hidden) return;
  // while typing in a text box (the solved card's note), the arrow keys move the cursor
  if (event.target.tagName === "TEXTAREA") return;
  // the arrow keys only work where the arrow buttons show
  if (event.key === "ArrowLeft" && !prevArrow.hidden) go(-1);
  if (event.key === "ArrowRight" && !nextArrow.hidden) go(1);
  if (event.key === "Escape") {
    if (highlight !== null) clearConnections();
    else showMenu();
  }
});

// when the puzzles were made (set in puzzles.js), so an old cached copy is easy to spot
const versionLine = document.getElementById("version");   // missing in an old cached index.html
if (versionLine && typeof PUZZLES_MADE !== "undefined") {
  versionLine.textContent = "Puzzles made " + PUZZLES_MADE;
}

// PostHog: the player id on every event from here on, page views and clicks too (not just ours),
// so PostHog's "internal and test users" filter can leave out your own plays by player id
try { window.posthog?.register({ player: playerId() }); } catch {}

// The daily, on the very first visit: straight into today's puzzle (home one Back away), with "New here?" on top.
// After that: home, with "Welcome back!" on top to pick today's 3x3 or 4x4 (none once both are solved).
// An address after the # (a shared puzzle, past days, #how-to-play) opens that instead, with no popup.
// The practice page: the first visit starts with the tutorial, after that it's behind the "How to play" button.
let seenTutorial = true;
try { seenTutorial = localStorage.getItem(SEEN_KEY) === "1"; } catch {}
if (DAILY_MODE) {
  window.addEventListener("popstate", route);   // the back and forward buttons
  if (location.hash) route();
  else if (!seenTutorial && LESSON_LIST.length) {
    if (openToday()) askTutorial();
  } else {
    route();
    showWelcome();
  }
} else if (!seenTutorial && LESSON_LIST.length) startTutorial();
else showMenu();
window.startAccount?.();   // the "Sign in" button, and syncing if you're signed in
