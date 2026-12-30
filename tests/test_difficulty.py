"""Tests for the difficulty score: about how many clues a player reads to solve a puzzle."""
import random

import pytest

from purrjury.engine.difficulty import clues_read
from purrjury.engine.path_generator import PathSettings, generate_path_puzzle, is_chained
from tests.helpers import all_cats, fixed_grid, is_honest, is_liar


def make(chain, seed):
    random.seed(seed)
    grid, _world, _steps, given = generate_path_puzzle(3, 3, 4, PathSettings(given=True, chain=chain))
    return grid, given


def three_cats(*clues):
    grid = fixed_grid(1, 3)
    for cat, clue in zip(all_cats(grid), clues):
        cat.statement = clue
    return grid


def test_chain_by_hand():
    """A (honest) gives B, B gives C: 2 clues."""
    grid = three_cats(is_liar(0, 1), is_liar(1, 2), is_honest(2, 0))
    assert clues_read(grid, {0: False}) == 2


def test_search_by_hand():
    """B and C only find themselves, so you go looking twice. First 2 of 2 clues work: 1 + 3/3. Then 1 of 1: 1 + 2/2."""
    grid = three_cats(is_honest(0, 0), is_honest(1, 0), is_honest(2, 0))
    assert clues_read(grid, {0: False}) == 4


def test_stuck_puzzle_has_no_score():
    grid = three_cats(is_honest(0, 0), is_honest(1, 2), is_honest(2, 1))
    assert clues_read(grid, {0: False}) is None


@pytest.mark.parametrize("seed", range(3))
def test_a_chained_puzzle_costs_one_clue_per_cat(seed):
    grid, given = make(1.0, seed)
    assert is_chained(grid, given)
    assert clues_read(grid, given) == 8


def test_searching_costs_more():
    chained = [clues_read(*make(1.0, seed)) for seed in range(8)]
    unchained = [clues_read(*make(0.0, seed)) for seed in range(8)]
    assert min(unchained) > max(chained)


def test_same_puzzle_same_score_and_the_seed_is_left_alone():
    grid, given = make(0.3, 1)
    random.seed(5)
    expected = random.random()
    random.seed(5)
    assert clues_read(grid, given) == clues_read(grid, given)
    assert random.random() == expected   # scoring didn't use up any of the generator's dice


