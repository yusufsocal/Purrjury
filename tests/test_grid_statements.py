"""Tests for NextToBoth, EveryLine, MostLiarNeighbors and AboutMe."""
import random

import pytest

from purrjury.board import areas
from purrjury.board.world import make_world
from purrjury.engine.checker import find_solutions
from purrjury.engine.path_generator import PathSettings, generate_path_puzzle, is_chained
from purrjury.engine.solver import solve
from purrjury.statements import AboutMe, CountLiars, EveryLine, MostLiarNeighbors, NextToBoth
from purrjury.statements.count_liars import counts_that_fit
from purrjury.statements.next_to_both import shared_neighbors
from tests.helpers import all_cats, fits, fixed_grid, is_honest, is_liar, random_grid

# the 3x3 used here: A B C / D E F / G H I


@pytest.mark.parametrize("statement_type", [NextToBoth, EveryLine, MostLiarNeighbors])
@pytest.mark.parametrize("rows, cols", [(2, 2), (3, 3), (4, 4), (1, 4)])
def test_random_fits_the_speaker_in_simple_words(statement_type, rows, cols):
    n = rows * cols
    for _ in range(30):
        grid = random_grid(rows, cols)
        world = make_world(n, max(1, n // 3))
        for speaker in range(n):
            s = statement_type.random(speaker, grid, world)
            if s is not None:
                assert fits(s, world, grid)
                assert "{" not in s.to_text() and len(s.to_text()) <= 75


# --- NextToBoth ---

def test_shared_neighbors():
    pairs = {(a, b): cats for cats, a, b in shared_neighbors(fixed_grid(3, 3), 8)}   # I speaks
    assert pairs["A", "E"] == [1, 3]        # touching at a corner: 2 shared
    assert pairs["A", "C"] == [1]           # one cat in between
    assert pairs["E", "me"] == [5, 7]       # the speaker is always last
    assert ("A", "B") not in pairs          # neighbors of each other share nobody


def test_nobody_talks_about_only_itself():
    pairs = [(a, b) for _cats, a, b in shared_neighbors(fixed_grid(3, 3), 1)]   # B speaks
    assert ("A", "C") not in pairs          # only B is between A and C


def test_next_to_both_texts():
    grid = fixed_grid(3, 3)
    between = NextToBoth(8, [1], "A", "C", "exactly", 1)
    between.set_text(grid)
    assert between.to_text() == "The cat between A and C is a liar."
    two = NextToBoth(8, [5, 7], "E", "me", "exactly", 1)
    two.set_text(grid)
    assert two.to_text() == "Exactly one of the cats next to both E and me is a liar."
    # the same claim as a plain clue, so one puzzle never has both
    assert between.key() == is_liar(0, 1).key()


# --- EveryLine ---

def test_every_line_evaluate():
    grid = fixed_grid(2, 2)   # A B / C D
    rows, columns = [[0, 1], [2, 3]], [[0, 2], [1, 3]]
    world = [True, False, True, False]   # the liars are column 1
    assert EveryLine(0, rows, "row", True).evaluate(world, grid) is True
    assert EveryLine(0, rows, "row", False).evaluate(world, grid) is True
    assert EveryLine(0, columns, "column", True).evaluate(world, grid) is False
    assert EveryLine(0, columns, "column", False).evaluate(world, grid) is False


def test_every_line_needs_real_rows_and_columns():
    assert EveryLine.random(0, fixed_grid(1, 4), [True, False, False, False]) is None


# --- MostLiarNeighbors ---

def test_most_liar_neighbors_needs_really_more():
    grid = fixed_grid(3, 3)
    neighbors = [areas.neighbors(grid, cat) for cat in all_cats(grid)]
    clue = MostLiarNeighbors(8, 4, neighbors)   # "E has more liar neighbors than any other cat"
    assert clue.evaluate([i in (1, 3, 5) for i in range(9)], grid) is True    # E has 3, the next has 2
    assert clue.evaluate([i in (1, 3) for i in range(9)], grid) is False      # A has 2 as well: a tie


# --- AboutMe ---

def talking_grid():
    """B, C and D talk about A, E to I don't."""
    grid = fixed_grid(3, 3)
    clues = [None, is_liar(1, 0), is_honest(2, 0), CountLiars(3, [0, 4], "", "exactly", 1)]
    clues += [is_liar(4, 5), is_liar(5, 6), is_liar(6, 7), is_liar(7, 8), is_liar(8, 7)]
    for cat, clue in zip(all_cats(grid), clues):
        cat.statement = clue
    return grid


def test_about_me_is_about_the_cats_that_right_click_shows():
    grid = talking_grid()
    clue = AboutMe.random(0, grid, [False, True, False, False, True, False, True, False, True])
    assert clue.area == [1, 2, 3]
    assert "the cats that talk about me" in clue.to_text()


def test_about_me_waits_for_every_other_clue():
    grid = talking_grid()
    all_cats(grid)[7].statement = None
    assert AboutMe.random(0, grid, [False] * 9) is None


def test_about_me_skips_puzzles_with_a_clue_about_everyone():
    """Does "There are exactly 4 liars in total." talk about me? Nobody should have to wonder."""
    grid = talking_grid()
    all_cats(grid)[7].statement = CountLiars(7, list(range(9)), "", "exactly", 4)
    assert AboutMe.random(0, grid, [False] * 9) is None


def test_generated_about_me_clues_are_right_and_needed():
    settings = PathSettings(given=True, max_cats_per_step=2, chain=1.0, about_me=1.0)
    seen = 0
    for seed in range(40):
        random.seed(seed)
        grid, world, _steps, given = generate_path_puzzle(3, 3, 3, settings)
        for cat in all_cats(grid):
            if cat.statement.kind() != "about_me":
                continue
            seen += 1
            assert cat.statement.area == [c.index for c in all_cats(grid)
                                          if c is not cat and cat.index in c.statement.mentions()]
            assert [w for w in find_solutions(grid) if all(w[i] == v for i, v in given.items())] == [tuple(world)]
            assert is_chained(grid, given)
            clue, cat.statement = cat.statement, None
            without = solve(grid, given)
            assert without is None or any(step[0] == 2 for step in without)   # one clue at a time gets stuck
            cat.statement = clue
    assert seen >= 3


def test_counts_that_fit():
    world = [True, False, False]
    assert counts_that_fit([0, 1], world, True) == [("exactly", 1), ("at_least", 1)]
    assert counts_that_fit([0, 1], world, False) == [("exactly", 0), ("exactly", 2)]
    assert counts_that_fit([1], world, True) == [("exactly", 0)]
