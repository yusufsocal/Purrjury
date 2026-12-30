"""How hard is a finished puzzle? Measured in clues: how many a player reads before it's solved.

At every step there are two cases:
    - The cat you just found has a clue that finds the next cat. You read 1 clue.
    - It doesn't help, so you go looking. The fewer clues work right now, the longer you search.

Of everything we compared with real solve times (415 solves, Dec 2026), this was the only number that
went up with the time on both the 3x3 and the 4x4. It's a weak link though, so check it again with new data.
"""
import random

from purrjury.engine.solver import forced_cats, involved


# A player can take many ways through a puzzle, so we walk through it this many times and take the average
WALKS = 20


def clues_read(grid, given, walks=WALKS):
    """About how many clues a player reads to solve this puzzle with single clues. None if they get stuck.

    given: dict {cat index: True if liar} of the cats shown from the start
    A puzzle where every cat leads to the next one scores 8 on a 3x3 and 15 on a 4x4 (1 clue per cat to find).
    """
    clues = {cat.index: cat.statement for row in grid for cat in row if not cat.hidden}
    rng = random.Random(0)   # its own dice: the same puzzle always scores the same, and seeds aren't disturbed
    seen = {}   # what a clue finds, remembered, because the walks pass the same spots a lot

    def finds(speaker, known):
        about = frozenset(known.keys() & involved(clues[speaker]))   # other known cats don't change this clue
        if (speaker, about) not in seen:
            seen[speaker, about] = forced_cats([clues[speaker]], known, grid)
        return seen[speaker, about]

    total = 0
    for _ in range(walks):
        read = walk(clues, given, len(grid) * len(grid[0]), finds, rng)
        if read is None:
            return None
        total += read
    return total / walks


def walk(clues, given, n_cats, finds, rng):
    """One way through the puzzle: how many clues it took. None if no clue works before the end."""
    known = dict(given)
    newest = list(given)   # the cats found in the last step
    read = 0
    while len(known) < n_cats:
        working = [speaker for speaker in clues if finds(speaker, known)]
        if not working:
            return None
        from_newest = [speaker for speaker in working if speaker in newest]
        if from_newest:
            read += 1
            speaker = rng.choice(from_newest)
        else:
            # The newest cat's clue didn't help (1 read), so look through the others in any order. With 1 working
            # clue among 9 you read 5 on average, with 4 among 9 only 2: that's what (all + 1) / (working + 1) gives.
            # Clues about only known cats are left out, a player can skip those.
            unfinished = [speaker for speaker in clues if involved(clues[speaker]) - known.keys()]
            read += 1 + (len(unfinished) + 1) / (len(working) + 1)
            speaker = rng.choice(working)
        found = finds(speaker, known)
        known.update(found)
        newest = list(found)
    return read
