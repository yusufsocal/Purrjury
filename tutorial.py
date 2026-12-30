"""Build the "How to play" lessons and save them for the web version (web/tutorial.js).

Every lesson's puzzle is written out here by hand, so changes to the generator or the cat names never
change the tutorial. (Some lessons once came from the generator, and broke that way.)
Lessons 1 to 3 are questions with two buttons, the rest are small puzzles where you mark the cats.
The last lesson is a strict chain: exactly one clue works at every step, so its "Next step" help can walk you
through it one clue at a time.
Run it again after changing a lesson: python tutorial.py
"""
import json

from export import puzzle_to_dict
from purrjury.board.cat import Cat
from purrjury.engine.checker import find_solutions
from purrjury.engine.solver import solve
from purrjury.statements import CountLiars, PairStatement


def hand_grid(cats):
    """A grid from a list of rows, each row a list of (name, color). Statements are added after."""
    grid, index = [], 0
    for r, row in enumerate(cats):
        grid.append([])
        for c, (name, color) in enumerate(row):
            grid[r].append(Cat(name, r, c, index, color))
            index += 1
    return grid


def say(grid, index, statement, text):
    """Give a cat its clue, with an exact text (so no random pun or cat sound sneaks into a lesson)."""
    statement.set_text(grid)
    statement.text = text
    grid[index // len(grid[0])][index % len(grid[0])].statement = statement


def one_cat_round(speaker, other, speaker_lies, other_lies):
    """A question about one cat: `speaker` (given) talks about `other`. Is `other` honest or a liar?
    Both are (name, color)."""
    grid = hand_grid([[speaker, other]])
    a, b = speaker[0], other[0]
    # an honest speaker says what `other` is, a liar says what it isn't
    says_liar = other_lies != speaker_lies
    say(grid, 0, CountLiars(0, [1], "", "exactly", int(says_liar)), f"{b} is {'a liar' if says_liar else 'honest'}.")
    # `other` talks back, and its clue fits what it is
    back = speaker_lies != other_lies
    say(grid, 1, CountLiars(1, [0], "", "exactly", int(back)), f"{a} is {'a liar' if back else 'honest'}.")
    why = f"{a} {'lies' if speaker_lies else 'tells the truth'}, so the clue is {'false' if speaker_lies else 'true'}: " \
          f"{b} is {'a liar' if other_lies else 'honest'}."
    return grid, [speaker_lies, other_lies], {0: speaker_lies}, {
        "ask": 1,   # the cat the question is about, it pulses
        "question": f"{a} is {'a liar' if speaker_lies else 'honest'}. So what is {b}?",
        "options": ["Honest", "Liar"],
        "answer": int(other_lies),   # the option that's right
        "why": why,
    }


def both_round(liar, second, third, say_liars, second_lies, answer):
    """A question about what a false "both" clue tells you. `answer`: the place (0 or 1) of the right option.
    Exactly one of the two cats makes the clue false, so "both" is wrong as well as not certain."""
    grid = hand_grid([[liar, second, third]])
    a, b, c = liar[0], second[0], third[0]
    word = "liars" if say_liars else "honest"
    say(grid, 0, PairStatement(0, 1, 2, "both_liars" if say_liars else "both_honest"), f"{b} and {c} are both {word}.")
    world = [True, second_lies, not second_lies]
    for cat in (1, 2):   # the liar says Ash is honest, the honest one says Ash is a liar
        say(grid, cat, CountLiars(cat, [0], "", "exactly", int(not world[cat])),
            f"{a} is {'honest' if world[cat] else 'a liar'}.")
    options = ["Both are honest", "Both are liars"][not say_liars], f"At least one is {'honest' if say_liars else 'a liar'}"
    enough = b if second_lies != say_liars else c   # the one cat that makes the clue false
    return grid, world, {0: True}, {
        "question": f"{a} is a liar. So what does {a}'s clue tell us?",
        "options": list(options) if answer == 1 else list(reversed(options)),
        "answer": answer,
        "why": f"One {'honest cat' if say_liars else 'liar'} is enough to make the clue false. Here that's only {enough}.",
    }


# Lessons 1 to 3 are questions with two buttons, so tapping around without reading doesn't get you through
# (random taps used to solve the first lessons). Two right answers in a row finish the lesson; a wrong one
# says why and moves on to the next round, with other cats. The right button alternates, also from the last
# round back to the first, so always pressing the same one never gives two in a row.

def lesson_honest():
    """1: the given cat is honest, so its clue is simply true."""
    return [
        one_cat_round(("Ash", "orange"), ("Bean", "black"), False, True),
        one_cat_round(("Coco", "white"), ("Dusty", "yellow"), False, False),
        one_cat_round(("Echo", "grey"), ("Fig", "brown"), False, True),
        one_cat_round(("Goose", "black"), ("Honey", "orange"), False, False),
    ], {"id": "honest", "title": "Honest cats tell the truth"}


def lesson_liar():
    """2: the given cat is a liar and talks about one cat, so that cat is whatever the clue doesn't say."""
    return [
        one_cat_round(("Indigo", "grey"), ("Jasper", "white"), True, True),
        one_cat_round(("Kiwi", "brown"), ("Mochi", "orange"), True, False),
        one_cat_round(("Ash", "orange"), ("Bean", "black"), True, True),
        one_cat_round(("Coco", "white"), ("Dusty", "yellow"), True, False),
    ], {"id": "liar", "title": "Liars always lie"}


def lesson_not_opposite():
    """3: false isn't the opposite (playtesters read a liar's "both are liars" as "both are honest")."""
    return [
        both_round(("Ash", "orange"), ("Bean", "black"), ("Coco", "white"), True, False, 1),
        both_round(("Dusty", "yellow"), ("Echo", "grey"), ("Fig", "brown"), False, True, 0),
        both_round(("Goose", "black"), ("Honey", "orange"), ("Indigo", "grey"), True, True, 1),
        both_round(("Jasper", "white"), ("Kiwi", "brown"), ("Mochi", "orange"), False, False, 0),
    ], {"id": "not-opposite", "title": "False isn't the opposite"}


def lesson_chain():
    """4: one solved cat tells you how to read its clue, which solves the next cat. The first lesson where you
    mark the cats yourself, so it says how."""
    grid = hand_grid([[("Ash", "yellow"), ("Bean", "brown"), ("Cleo", "orange")]])
    say(grid, 0, CountLiars(0, [1], "", "exactly", 1), "Bean is a liar.")
    say(grid, 1, CountLiars(1, [2], "", "exactly", 0), "Cleo is honest.")
    say(grid, 2, CountLiars(2, [0], "", "exactly", 1), "Ash is a liar.")
    return grid, [False, True, True], {0: False}, {
        "id": "chain",
        "title": "One cat leads to the next",
        "intro": "Now you mark the cats. Tap once for honest, twice for liar. Start with Bean.",
        "why": {
            1: "Ash is honest, so Bean is a liar.",
            2: "Bean is a liar, so Bean's clue is false: Cleo is a liar too.",
        },
        "after": {2: [1]},
        "next": {2: "Right, Bean is a liar! What does Bean's clue tell you about Cleo?"},
        "done": "That's chaining: every cat you solve tells you how to read its clue.",
    }


def lesson_try_both():
    """5: nothing given. Ash can't be honest, because then Ash would be a liar."""
    grid = hand_grid([[("Ash", "white"), ("Bean", "grey")]])
    say(grid, 0, PairStatement(0, 0, 1, "both_liars"), "Bean and I are both liars.")
    say(grid, 1, CountLiars(1, [0], "", "exactly", 1), "Ash is a liar.")
    return grid, [True, False], {}, {
        "id": "try-both",
        "title": "Try both options",
        "intro": "No cat is solved for you this time. Could Ash be honest?",
        "why": {
            0: "If Ash were honest, Ash's clue would be true, and then Ash would be a liar. So Ash is a liar.",
            1: "Ash is a liar, so Ash's clue is false: at least one of them is honest. That's Bean.",
        },
        # Bean's why line builds on Ash: tapping Bean first makes the guide say to start with Ash
        "after": {1: [0]},
        # once Ash is right, the guide points at Bean (a nudge, not the answer)
        "next": {1: "Right, Ash is a liar! So the clue is false: at least one of them is honest."},
        "done": "Stuck on a cat? Try both options, one of them may not work.",
    }


def lesson_your_turn():
    """6: an easy 2x3 with only one way through, so Next step can always point at the one clue that works.
    Halfway there's a dead end, and that's where right click is taught (lesson["tip"]): Dusty is solved, but
    Dusty's own clue doesn't help yet. You need another cat that talks about Dusty, and Juniper does without
    saying the name ("Honey's neighbors"), which is easy to miss when you just read."""
    grid = hand_grid([[("Cricket", "brown"), ("Dusty", "yellow"), ("Espresso", "orange")],
                      [("Felix", "brown"), ("Honey", "brown"), ("Juniper", "yellow")]])
    # in the order you use them. Espresso's clue is never needed
    say(grid, 3, CountLiars(3, [4], "", "exactly", 0), "Honey is honest, fur real.")
    say(grid, 4, CountLiars(4, [1], "", "exactly", 1), "Dusty is a liar.")
    say(grid, 5, CountLiars(5, [1, 3, 5], "", "exactly", 0), "All of Honey's neighbors are honest.")
    say(grid, 1, PairStatement(1, 0, 5, "both_liars"), "Cricket and Juniper are both liars.")
    say(grid, 0, CountLiars(0, [2, 5], "", "at_least", 2), "All of the cats in column 3 are liars.")
    say(grid, 2, CountLiars(2, [0, 2, 5], "", "exactly", 1), "Exactly one of Cricket, Juniper and me is a liar.")
    # Next step's help: whose clue to read, the cat it gives, and why (not just what: a player pressed the old
    # "Read Felix's clue. Then Honey must be honest." 62 times and learned nothing).
    # Every text ends with "<cat> is honest." or "is a liar.": if that cat is marked wrong, the page adds
    # ", not a liar" / ", not honest" before the full stop (nextStep in hints.js).
    steps = [
        (3, 4, "Felix is honest, so Felix's clue is true: Honey is honest."),
        (4, 1, "Honey is honest, so Honey's clue is true: Dusty is a liar."),
        (5, 5, "Dusty is one of Honey's neighbors, and a liar. So Juniper's clue is false: Juniper is a liar."),
        (1, 0, "Dusty's clue is false, so at least one of Cricket and Juniper is honest. Juniper isn't, so Cricket is honest."),
        (0, 2, "Cricket is honest, so Cricket's clue is true: Espresso is a liar."),
    ]
    return grid, [False, True, True, False, False, True], {3: False}, {
        "id": "first-puzzle",   # progress is saved under the id, so lessons can move around
        "title": "Your turn",
        "intro": "A real puzzle. At every step exactly one clue helps. Stuck? Press Next step.",
        "steps": [{"speaker": speaker, "cat": cat, "text": text} for speaker, cat, text in steps],
        # Shown once the `solved` cats are marked right and `finds` isn't marked yet: `text` until you've
        # right clicked `cat`, then `found`. {press} becomes "Right click" on a computer, "Long-press" on a phone.
        "tip": {
            "solved": [4, 1], "cat": 1, "finds": 5,
            "text": "Dusty's clue doesn't help yet. {press} Dusty to see who talks about Dusty.",
            # players may count the corners too, so it says where neighbors are
            "found": "Juniper talks about Honey's neighbors: the cats above, left and right of Honey. "
                     "Dusty is one of them! So is Juniper's clue true?",
        },
        # no feedback on single marks here, only this once every cat is marked and the lesson isn't solved
        "off": "Something doesn't add up. Press Next step to find it.",
        # short, so it fits on one line with the "Back to the menu" button (the bubble keeps room for it)
        "done": "You solved a whole puzzle!",
    }


def answers(grid, given):
    """Every answer that fits all clues and the cats shown from the start."""
    return [world for world in find_solutions(grid) if all(world[cat] == value for cat, value in given.items())]


def build():
    """All lessons as plain data for the web page, each puzzle checked for exactly one answer."""
    lessons = []
    for maker in (lesson_honest, lesson_liar, lesson_not_opposite):
        rounds, lesson = maker()
        lesson["rounds"] = [{**question, "puzzle": lesson_puzzle(lesson["id"], grid, world, given)}
                            for grid, world, given, question in rounds]
        lesson["puzzle"] = lesson["rounds"][0]["puzzle"]   # the page lists every lesson by its puzzle
        lessons.append(lesson)
    for maker in (lesson_chain, lesson_try_both, lesson_your_turn):
        grid, world, given, lesson = maker()
        lesson["puzzle"] = lesson_puzzle(lesson["id"], grid, world, given)
        lessons.append(lesson)
    return lessons


def lesson_puzzle(name, grid, world, given):
    """One lesson puzzle as plain data, or an error if it isn't a fair puzzle."""
    if answers(grid, given) != [tuple(world)]:
        raise ValueError(f"lesson {name} doesn't have exactly one answer")
    if solve(grid, given) is None:
        raise ValueError(f"lesson {name} can't be solved one clue at a time")
    given_cat = next(iter(given)) if given else None
    return puzzle_to_dict(grid, world, None, "lesson", given_cat)


def main():
    lessons = build()
    with open("web/tutorial.js", "w", encoding="utf-8") as f:
        f.write("// Made by tutorial.py, don't edit by hand\n")
        f.write("const LESSONS = " + json.dumps(lessons, indent=1) + ";\n")
    print(f"Saved {len(lessons)} lessons to web/tutorial.js")


if __name__ == "__main__":
    main()
