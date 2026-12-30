// The "How to play" lessons: the guide cat and its speech bubble, the first lessons' questions
// with two buttons, the last lesson's right click tip, and solving a lesson (lessons check themselves, no Submit).


let lastSaid = "";   // what the guide said last time, so it only hops when that changes
let guidePoints = new Set();   // cats the guide points at ("start with Ash"), they pulse like a hint

// The guide judges its own copy of the marks. A wrong mark reaches it GUIDE_WAIT_MS after your last tap:
// a tap goes unknown, honest, liar, so tapping twice for liar passes honest, and the guide shouldn't
// call that wrong. A right mark (or taking a mark away) reaches it at once, so "Right!" comes instantly.
// The cards still change right away, and a lesson still counts as solved right away.
const GUIDE_WAIT_MS = 1400;
let guideMarks = null;    // the marks the guide talks about
let guideLesson = null;   // the lesson those marks belong to
let guideTimer = null;
let guidePending = "";    // the marks the wait is for, so other redraws (a hint, a right click) don't restart it

function marksForGuide(s) {
  const now = s.marks.join();
  if (guideLesson !== list[current]) {   // a new lesson: no waiting, the guide starts from what's there
    clearTimeout(guideTimer);
    guideMarks = [...s.marks];
    guideLesson = list[current];
    guidePending = now;
  } else if (now !== guidePending) {
    guidePending = now;
    clearTimeout(guideTimer);
    const liars = puzzle().liars;
    const wrongNow = s.marks.some((mark, i) => mark !== guideMarks[i] && mark !== "unknown" && (mark === "liar") !== liars[i]);
    if (!wrongNow) {
      guideMarks = [...s.marks];   // a right mark: no waiting
    } else {
      // a wrong mark: (re)start the wait, then catch up and talk
      guideTimer = setTimeout(() => {
        guideMarks = [...state().marks];
        // no redraw while you type a note: the guide catches up on the next one
        if (lesson() && guideLesson === list[current] && !typing()) render();
      }, GUIDE_WAIT_MS);
    }
  }
  return guideMarks;
}

// the guide above a lesson's grid: a tuxedo cat (a coat no puzzle cat has) with a speech bubble
// that holds the title, what to do, and feedback on your marks
function renderLesson() {
  const l = lesson();
  guidePoints = new Set();
  hintButton.classList.remove("point");
  document.body.classList.toggle("in-lesson", l !== null);
  game.classList.toggle("asking", Boolean(l?.rounds));   // the CSS hides Hint, the timer and the ✓ buttons
  answers.replaceChildren();
  hintButton.textContent = l?.steps ? "Next step" : "Hint";
  lessonBox.hidden = l === null;
  if (!l) return endSpotlight();   // left the lessons: no dimmed screen left behind
  const s = state();

  lessonBox.innerHTML = "";
  lessonBox.classList.toggle("roomy", puzzle().cats.length <= 4);   // tiny grid: room for a big guide
  const guide = document.createElement("img");
  guide.className = "guide";
  guide.src = "sprites/guide_fancy.png";   // the narrator: the tuxedo with top hat, monocle and bow tie
  guide.alt = "";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  lessonBox.append(guide, bubble);

  const title = document.createElement("h2");
  title.textContent = l.title;
  if (l.rounds) {
    renderQuestion(l, s, bubble, title);
    return greet(guide, bubble);
  }
  const intro = document.createElement("p");
  intro.textContent = l.intro;
  const marks = marksForGuide(s);   // what the guide talks about: your marks, a moment after your last tap
  // the ending, and what the last lesson says along the way, take the intro's place, so the bubble needs less room
  const allMarked = marks.every(mark => mark !== "unknown");
  const tip = tipText(l, s, marks);
  intro.hidden = s.solved || (l.steps !== undefined && allMarked) || tip !== null;
  bubble.append(title, intro);

  // why a mark is wrong (every lesson but the last explains it), the right click tip, or the lesson's ending once it's solved
  const feedback = document.createElement("p");
  feedback.className = "lesson-feedback";
  if (s.solved) {
    feedback.classList.add("solved");
    feedback.append(l.done, " ", nextButton(current === list.length - 1));
  } else {
    const p = puzzle();
    const right = cat => marks[cat] === (p.liars[cat] ? "liar" : "honest");
    // the cats this one's answer builds on (lesson.after) that aren't solved yet
    const unsolved = cat => (l.after?.[cat] ?? []).filter(c => !right(c));
    // a wrong mark you can already fix, then a mark (right or wrong) made before the cats it builds on
    const wrong = marks.findIndex((mark, i) => mark !== "unknown" && !right(i) && !unsolved(i).length);
    const early = marks.findIndex((mark, i) => mark !== "unknown" && unsolved(i).length);
    // a cat that's ready now: the cats it builds on are solved and it has no mark yet (lesson.next)
    const ready = Object.keys(l.next ?? {}).map(Number).find(cat => marks[cat] === "unknown" && !unsolved(cat).length);
    if (l.steps) {
      // the last lesson is a real puzzle: no word on single marks (that would let you guess your way through),
      // only once every cat is marked and something is off. Next step then finds the first mark that's off.
      if (allMarked) feedback.textContent = l.off;
      else if (tip) {
        feedback.textContent = tip;
        if (!s.tipDone) guidePoints = new Set([l.tip.cat]);   // the cat to right click, until you've done it
      }
    } else if (wrong !== -1) {
      feedback.classList.add("wrong");
      feedback.textContent = l.why?.[wrong] ?? `${p.cats[wrong].name}'s mark is wrong. Look at the clues again.`;
    } else if (early !== -1) {
      const first = unsolved(early);
      const names = first.map(cat => p.cats[cat].name).join(" and ");
      feedback.classList.add("wrong");
      feedback.textContent = `Start with ${names} first: ${p.cats[early].name}'s answer comes from ${names}'s clue.`;
      guidePoints = new Set(first);   // and those cats pulse
    } else if (ready !== undefined) {
      feedback.textContent = l.next[ready];
      guidePoints = new Set([ready]);
    }
  }
  bubble.append(feedback);
  keepTallest(bubble, intro, feedback, l);
  greet(guide, bubble);
}


function greet(guide, bubble) {
  // the cat hops when it says something new (a new lesson, a why line, the ending), not on every tap
  // (the guide and bubble are new elements on every render, so only the new ones get the animation class)
  const said = `${current} ${bubble.textContent}`;
  if (said !== lastSaid) {
    guide.classList.add("hop");
    bubble.classList.add("pop");
    // the spotlight only greets a lesson the first time you get there, not every new line (that got annoying)
    if (!spotlitLessons.has(list[current])) spotlight();
    spotlitLessons.add(list[current]);
  }
  lastSaid = said;
}


// Question lessons (lesson.rounds): the guide asks, and you answer with two buttons under the cats.
// Two right answers in a row finish the lesson. A wrong one says why and starts the count again. Every round has
// other cats, and tutorial.py alternates the right button, so always pressing the same one doesn't work.
const WINS_NEEDED = 2;
const answers = document.createElement("div");   // made here, so an older cached page has it too
answers.id = "answers";
grid.after(answers);

function renderQuestion(l, s, bubble, title) {
  const round = l.rounds[s.round];
  const text = document.createElement("p");
  bubble.append(title, text);
  const reply = (r, right) => `${right ? "Right!" : "Not quite."} ${r.why}`;
  // as tall as the longest line of any round, so the cards never move (like keepTallest)
  let tallest = 0;
  text.className = "lesson-feedback";   // the replies are bold, so they're the widest
  for (const line of l.rounds.flatMap(r => [r.question, reply(r, false)])) {
    text.textContent = line;
    tallest = Math.max(tallest, bubble.offsetHeight);
  }
  bubble.style.minHeight = tallest + "px";

  if (s.picked === null) {
    text.className = "";
    text.textContent = round.question;
    if (round.ask !== undefined) guidePoints = new Set([round.ask]);
    round.options.forEach((option, k) => answers.append(answerButton(option, () => answer(k))));
    return;
  }
  const right = s.picked === round.answer;
  text.textContent = reply(round, right);
  text.className = "lesson-feedback " + (right ? "solved" : "wrong");
  answers.append(s.solved ? nextButton(false) : answerButton(right ? "One more" : "Try another one", nextRound));
}

function answerButton(text, onClick) {
  const button = document.createElement("button");
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

function answer(k) {
  const l = lesson();
  const s = state();
  const right = k === l.rounds[s.round].answer;
  s.picked = k;
  s.wins = right ? s.wins + 1 : 0;
  s.marks = puzzle().liars.map(liar => liar ? "liar" : "honest");   // show what every cat is
  if (s.wins >= WINS_NEEDED) {
    s.solved = true;
    sendTutorial();   // like checkLesson
  }
  render();
}

function nextRound() {
  const s = state();
  s.round = (s.round + 1) % lesson().rounds.length;
  s.picked = null;
  s.marks = freshState(puzzle()).marks;
  render();
}

// tapping a cat does nothing here, so the buttons hop to show where the answer goes
function pointAtAnswers() {
  answers.classList.remove("nudge");
  void answers.offsetWidth;   // restarts the animation
  answers.classList.add("nudge");
}


// Spotlight: when the guide says something new, it first takes the middle of the screen, bigger,
// over a dimmed puzzle, so nobody misses it. After a few seconds (or a click) it moves back above the grid.
// It's done with a transform on the lesson box: measure where the box is, move it to the middle,
// then take the transform away with a transition, so you see it slide back to its spot.
const SPOTLIGHT_MS = 3000;
const spotlitLessons = new Set();   // lessons (indexes into ALL_PUZZLES) the spotlight has greeted already
const spotlightBackdrop = document.createElement("div");
spotlightBackdrop.id = "spotlight";
document.body.append(spotlightBackdrop);
let spotlightTimer = null;

function spotlight() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  clearTimeout(spotlightTimer);
  lessonBox.style.transition = "none";
  lessonBox.style.transform = "";
  const box = lessonBox.getBoundingClientRect();
  // as big as fits: up to 1.6x, but never wider than 90% or taller than 80% of the window
  const scale = Math.min(1.6, innerWidth * 0.9 / box.width, innerHeight * 0.8 / box.height);
  const dx = innerWidth / 2 - (box.left + box.width / 2);
  const dy = innerHeight / 2 - (box.top + box.height / 2);
  lessonBox.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
  spotlightBackdrop.classList.add("on");
  spotlightTimer = setTimeout(endSpotlight, SPOTLIGHT_MS);
}

function endSpotlight() {
  clearTimeout(spotlightTimer);
  if (!spotlightBackdrop.classList.contains("on")) return;
  lessonBox.style.transition = "transform 0.7s ease-in-out";
  lessonBox.style.transform = "";
  spotlightBackdrop.classList.remove("on");
}

// a click anywhere (on the dimmed puzzle or the bubble) skips the wait
spotlightBackdrop.addEventListener("click", endSpotlight);
lessonBox.addEventListener("click", endSpotlight);


// The last lesson's tip (lesson.tip): at the puzzle's dead end it teaches right click. Null when it's not that moment:
// the cats before it aren't solved yet, or you already found the next one yourself.
function tipText(l, s, marks) {
  const tip = l.tip;
  if (!tip || s.solved) return null;
  const right = cat => marks[cat] === (puzzle().liars[cat] ? "liar" : "honest");
  if (!tip.solved.every(right) || marks[tip.finds] !== "unknown") return null;
  if (highlight === tip.cat) s.tipDone = true;
  return s.tipDone ? tip.found : pressText(tip.text);
}


// "{press}" in a text: right click on a computer, long-press on a phone
function pressText(text) {
  return text.replace("{press}", matchMedia("(hover: none)").matches ? "Long-press" : "Right click");
}


// The bubble starts as tall as it will ever get in this lesson, so the cards under it never move:
// it tries every feedback this lesson can show (each why line, the ending) and keeps the tallest height.
// This all happens before the browser draws, so you never see the tries.
function keepTallest(bubble, intro, feedback, l) {
  const real = [...feedback.childNodes];
  const realIntro = intro.hidden;
  const longestName = puzzle().cats.map(cat => cat.name).sort((a, b) => b.length - a.length)[0];
  const cats = puzzle().cats;
  const options = [
    ...Object.values(l.why ?? {}).map(text => [text]),
    ...Object.values(l.next ?? {}).map(text => [text]),
    ...Object.entries(l.after ?? {}).map(([cat, first]) => {
      const names = first.map(c => cats[c].name).join(" and ");
      return [`Start with ${names} first: ${cats[cat].name}'s answer comes from ${names}'s clue.`];
    }),
    // the last lesson never says a single mark is wrong (it has l.off instead, see below)
    ...(l.steps ? [] : [[`${longestName}'s mark is wrong. Look at the clues again.`]]),
  ];
  // these show in place of the intro: the ending with a real button ("Back to the menu" is the longer one), l.off and l.tip
  const instead = [[l.done, " ", nextButton(true)], ...(l.off ? [[l.off]] : []),
    ...(l.tip ? [[pressText(l.tip.text)], [l.tip.found]] : [])];
  let tallest = 0;
  for (const [hidden, group] of [[false, [[], ...options]], [true, instead]]) {
    intro.hidden = hidden;
    for (const nodes of group) {
      feedback.replaceChildren(...nodes);
      tallest = Math.max(tallest, bubble.offsetHeight);
    }
  }
  intro.hidden = realIntro;
  feedback.replaceChildren(...real);
  bubble.style.minHeight = tallest + "px";
}


// the button after a solved lesson: on to the next one, or back to the menu after the last
function nextButton(last) {
  const button = document.createElement("button");
  button.textContent = !last ? "Next lesson →" : DAILY_MODE ? "On to today's puzzles →" : "Back to the menu";
  // the daily's last lesson goes straight on to today's puzzle (home if both are already solved)
  button.addEventListener("click", () => !last ? go(1) : DAILY_MODE ? openToday(true) : showMenu());
  return button;
}


// in a lesson, the puzzle is solved as soon as every mark is right (no Check needed)
function checkLesson() {
  const p = puzzle();
  const s = state();
  if (!lesson() || s.solved || s.revealed) return;
  if (s.marks.every((mark, i) => (mark === "liar") === p.liars[i] && mark !== "unknown")) {
    s.solved = true;
    if (FEEDBACK && lastLesson()) s.cardOpen = !s.sent;   // feedback set: rate the tutorial
    sendTutorial();   // daily: every lesson done sends the tutorial's row (sheet.js)
  }
}


// true in the tutorial's last lesson (the feedback set asks about the tutorial there)
function lastLesson() {
  return lesson() !== null && list[current] === FIRST_LESSON + LESSON_LIST.length - 1;
}
