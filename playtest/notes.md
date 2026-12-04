# Playtest notes

What players said about the puzzles, so changes are based on feedback and not on guesses.
Nothing gets changed from one person's notes alone: an idea moves to "Try next" once others say the same.

## Feedback set (05 Nov 2026)

The 6 puzzles in `web/feedback_puzzles.js`, played at `index.html?set=feedback`.
Made with `python export.py 3x3 4x4 -n 1 -p web/feedback_puzzles.js`; the easy one was remade after the "shown cat goes first" change.

| Puzzle | Seed | Liars | Notes |
|---|---|---|---|
| 3x3 easy | 555108 | 5 of 9 | shown cat: Cricket (honest), "Row 3 has 2 or more liars, all connected." |
| 3x3 medium | 555109 | 3 of 9 | |
| 3x3 hard | 555110 | 7 of 9 | |
| 4x4 medium | 555111 | 9 of 16 | |
| 4x4 hard | 555112 | 8 of 16 | |
| 4x4 tricky | 555113 | 4 of 16 | |

## Brom (designer, knows how the generator thinks)

| Puzzle | Time | Hints | How it felt |
|---|---|---|---|
| 3x3 easy (old version) | 1:30 | 0 | Easy for me, but only because I know how the clues work. The shown cat's own clue was no use until the second half, while a new player would try it first. (Fixed: the shown cat's clue is now the first step.) |
| 3x3 medium | about 3:00 | 0 | Kinda whatever. |
| 3x3 hard | | 0 | VERY fun. Indigo (liar): "An odd number of Ember's neighbors are liars", and Indigo is one of Ember's neighbors, so the clue forces another cat either way. Having 7 liars instead of a third felt nice, probably makes it somewhat harder. |
| 4x4 medium | | | |
| 4x4 hard | | | |
| 4x4 tricky | | | |

Earlier (30 Oct 2026): Espresso's opener "There are more liars among Hazel's neighbors than in column 3" was "cool as hell". Espresso is one of Hazel's neighbors and the other one was shown honest, so if Espresso were honest there'd be 0 liars there, and 0 can't be "more": Espresso has to be a liar.

## Patterns so far

- **Clues that include their own speaker are fun.** "Ember's neighbors" when the speaker is one of them, "more liars among Hazel's neighbors" when the speaker is one of them. They make you think about the speaker and someone else at once, and they still reveal just 1 cat. (2 puzzles, 1 player)
- **More liars may be more fun and harder.** Every liar's clue has to be flipped in your head. Hard with 7 of 9 liars was very fun, medium with 3 of 9 was flat. (2 puzzles, 1 player)

## Ideas to try, once others agree

- Every puzzle gets at least 1 or 2 clues whose area includes the speaker.
- More liars on harder levels: hard and tricky mostly 50 to 75% liars, easy and medium closer to a third.

## Other players

(one section per player, same table as above)

## Brom's notes, 04 Dec 2026 (to do later, not decided yet)

From watching friends play, replays and the first week of real players.

**Buttons and wording**
- New button: some players use the ✓ to mean "I didn't guess this cat, I'm sure of it". A separate "sure" button could do that. Needs mockups.
- Right-click / long-press a cat a second time should make the highlights go away.
- "All connected" in clues isn't clear enough. Find a better wording.
- Reset button that unmarks all cats, with a confirmation.
- Phones (new-ui): the grid fills the whole screen, Home / timer / Submit / Hint are under it (scroll down). Once every cat is marked, tell the player what to do next (scroll down and press Submit). Players will often hide the browser bar.
- Tips and tricks: add the right-click tricks. Right-click cats you know to read the clues about them, which reveals the next cats. Right-click cats you don't know yet to see who talks about them (if those are already found, that reveals the cat).

**Hint**
- If the player has 3 or more wrong marks when pressing Hint, Hint could say something like "maybe reset?". To discuss.
- If every cat is already marked right, pressing Hint shouldn't count as a hint. It should just say to press Submit or finish the puzzle.

**Tutorial** (people get stuck for 20 minutes)
- Maybe hide Hint in the first 3 lessons.
- Lesson 2 might be too hard. "Try both options for Ash" is unclear.
- The → arrow lets players skip lessons, then the tutorial ends as "skipped" (4/5 lessons). Maybe only show it once a lesson is solved.
- Lesson 5: the players stuck there for 12 and 22 minutes pressed Next step 0 times. Maybe make it pulse after a while, like Hint does on dailies.
- Someone on Reddit finished in ~5 minutes and said they're bad at these. Maybe some players just aren't the audience (it needs some logic), but don't settle on that.

**Cat names**
- New names per country, or just better names in general. Not a big fan, but consider.

**Tracking**
- PostHog misses most solvers: since 2 Dec, 12 players solved a daily per the sheet, PostHog saw 3. Ad blockers let the first page view through and block the rest. Game results should be sent in a blocker-proof way (like the sheet).
- Track "tried it": anyone who opens a puzzle and stays 30+ seconds. Same for the tutorial: "not finished" should say where they stopped.

**Puzzles** (very important)
- Almost all openers are the same: "At least one of these is true". Needs more variety in how a puzzle starts.
- Fri 4 Dec 4x4 was really hard and really fun. Openers (cats talking about themselves) make it fun for players who know the basic tricks. The solution needed 2 independent self-revealing cats, so the right-click tricks didn't help: you have to juggle cats in your head. That's basically the current "tricky".
- Juggle puzzles should never be in the dailies, but could be a separate pack of really hard levels to sell later (e.g. 50 puzzles, each with several must-solve juggles).
- That needs a generator that forces juggles on purpose. Earlier test runs only made them rarely, by chance.
- Maybe (like Clues by Sam): a cat that can only be found by juggling 4+ clues isn't accepted when guessed, so guessing doesn't pay. Could be annoying for normal players, who guess a lot and still get there.
