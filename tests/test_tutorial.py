"""Tests for tutorial.py: the "How to play" lessons."""
import json

import pytest

from purrjury.engine.solver import forced_cats
from tutorial import build, lesson_chain, lesson_try_both


@pytest.fixture(scope="module")
def lessons():
    return build()   # also raises if a lesson has more than one answer or can't be solved


def test_saved_tutorial_is_exactly_these_lessons(lessons):
    """web/tutorial.js is what players get. If you changed a lesson on purpose, run: python tutorial.py"""
    with open("web/tutorial.js", encoding="utf-8") as f:
        saved = json.loads(f.read().split(" = ", 1)[1].rstrip().rstrip(";"))
    assert json.loads(json.dumps(lessons)) == saved


def test_lessons_in_order(lessons):
    """Progress is saved under the ids, so each needs its own. Changing one makes players start that lesson again."""
    assert [l["id"] for l in lessons] == [
        "honest", "liar", "not-opposite", "chain", "try-both", "first-puzzle",
    ]


def test_question_lessons_come_first_and_same_button_never_wins(lessons):
    """Two right answers in a row finish a lesson, so the right button changes every round,
    also from the last round back to the first."""
    assert [l["id"] for l in lessons if "rounds" in l] == ["honest", "liar", "not-opposite"]
    for lesson in lessons[:3]:
        places = [r["answer"] for r in lesson["rounds"]]
        assert all(place != places[k - 1] for k, place in enumerate(places))
        assert lesson["puzzle"] == lesson["rounds"][0]["puzzle"]


def test_question_answers_match_their_puzzles(lessons):
    for lesson in lessons[:2]:
        for r in lesson["rounds"]:
            assert r["options"] == ["Honest", "Liar"]
            assert r["puzzle"]["given"] == 0 and r["ask"] == 1
            assert r["answer"] == r["puzzle"]["liars"][1]
            # honest speakers in lesson 1, liars in lesson 2
            assert r["puzzle"]["liars"][0] == (lesson["id"] == "liar")


def test_both_questions_have_one_cat_that_makes_the_clue_false(lessons):
    """Lesson 3: "both are ..." is the wrong option, and really isn't so in the puzzle either."""
    for r in lessons[2]["rounds"]:
        assert r["options"][r["answer"]].startswith("At least one is")
        assert r["options"][1 - r["answer"]].startswith("Both are")
        assert r["puzzle"]["liars"][0]
        assert sorted(r["puzzle"]["liars"][1:]) == [False, True]
        # the why line names the cat that makes it false
        both_liars = "both liars" in r["puzzle"]["cats"][0]["text"]
        enough = [c["name"] for c, liar in zip(r["puzzle"]["cats"], r["puzzle"]["liars"]) if liar != both_liars][-1]
        assert r["why"].endswith(f"that's only {enough}.")


def test_why_lines_cover_every_cat_you_can_get_wrong_in_the_first_lessons():
    """Lessons 4 and 5 explain every wrong mark: every cat except the given one has a why line."""
    for maker in (lesson_chain, lesson_try_both):
        grid, _world, given, lesson = maker()
        cats = range(len(grid) * len(grid[0]))
        assert set(lesson["why"]) == {cat for cat in cats if cat not in given}


def test_after_points_at_other_cats_that_are_not_given():
    """lesson["after"]: a why line builds on other cats, which the player has to solve first (so not given ones)."""
    for maker in (lesson_chain, lesson_try_both):
        grid, _world, given, lesson = maker()
        for cat, first in lesson.get("after", {}).items():
            assert cat in lesson["why"]
            assert first and cat not in first
            assert not set(first) & set(given)


def test_next_lines_point_at_cats_that_build_on_others():
    """lesson["next"]: the guide points at a cat once the cats it builds on are solved, so it needs an after."""
    for maker in (lesson_chain, lesson_try_both):
        _grid, _world, _given, lesson = maker()
        assert set(lesson.get("next", {})) <= set(lesson.get("after", {}))


def test_right_click_tip_comes_at_the_dead_end(lessons):
    """The tip shows when its cat is solved but that cat's own clue doesn't help: another cat's clue about it does."""
    lesson = lessons[-1]
    tip, cats = lesson["tip"], lesson["puzzle"]["cats"]
    at = [step["cat"] for step in lesson["steps"]].index(tip["finds"])
    assert [step["cat"] for step in lesson["steps"][:at]] == tip["solved"]
    helps = lesson["steps"][at]["speaker"]
    assert helps != tip["cat"]
    assert tip["cat"] in cats[helps]["mentions"]        # so right click shows it
    assert cats[tip["cat"]]["name"] not in cats[helps]["text"]   # and you could miss it by just reading


def test_last_lesson_has_one_way_through_and_its_steps_follow_it(lessons):
    """At every step exactly one clue works, and it's the clue the step text points at."""
    from tutorial import lesson_your_turn
    grid, world, given, lesson = lesson_your_turn()
    clues = [cat.statement for row in grid for cat in row]
    known = dict(given)
    for step in lesson["steps"]:
        working = [clue for clue in clues if forced_cats([clue], known, grid)]
        assert [clue.speaker for clue in working] == [step["speaker"]]
        # said by a cat you've already solved, except at the dead end: a clue you now know is false, so its cat is a liar
        assert step["speaker"] in known or step["speaker"] == step["cat"] == lesson["tip"]["finds"]
        assert step["text"].endswith("is a liar." if world[step["cat"]] else "is honest.")   # nextStep adds to it
        assert forced_cats(working, known, grid) == {step["cat"]: world[step["cat"]]}
        known[step["cat"]] = world[step["cat"]]
    assert len(known) == 6


def test_last_lesson_uses_simple_clues_only(lessons):
    texts = [cat["text"] for cat in lessons[-1]["puzzle"]["cats"]]
    assert not any(text.startswith("At least one of these is true") for text in texts)
