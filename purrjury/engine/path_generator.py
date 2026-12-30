"""A generator that builds a puzzle along a solving path, so the difficulty is chosen instead of hoped for.

The old generator (generator.py) makes random clues and keeps the puzzle if it happens to work.
This one works the other way round:

    1. Make the grid and decide the liars (the answer), like before.
    2. Decide the order in which a player should find the cats: the path.
    3. Walk along the path. For each step, give one cat a clue that, together with the cats
       found so far, reveals exactly one new cat (the next one on the path if possible).
       The first step has nothing known yet, so its clue is an opener.
    4. When every cat is found, give the cats that still have no clue a "filler" clue that
       doesn't open a shortcut.
    5. Check the result with the solver we already trust (solver.py): it must get through the
       puzzle the way we planned.

The settings (PathSettings) are the knobs: how many cats a step may reveal, how many openers,
and later where a 2-clue step goes.

First version, on purpose:
    - only 1-clue steps (2-clue steps come later)
    - no hidden cats / hearsay yet
"""
import random
from dataclasses import dataclass

from purrjury.board.grid import get_cat, load_names, make_grid
from purrjury.board.world import make_world
from purrjury.engine.generator import add_cat_sounds, vary_wordings
from purrjury.engine.solver import forced_cats, solve
from purrjury.statements import ALL_STATEMENTS, AboutMe


# The clue mix: no kind of clue (see Statement.kind) may fill more than this share of the cats,
# so a puzzle doesn't read like the same sentence over and over. At least 1 of each is always allowed.
KIND_SHARE = 0.2
# Kinds that get less room: either/or clues are long and all read the same, and "connected" clues
# stand out, so more than 1 on a 3x3 (2 on a 4x4) feels like too many. Clues about every row, or about every
# cat's neighbors, make you look at the whole grid: 1 is enough
KIND_SHARE_OVERRIDES = {"either_or": 0.08, "next_to": 0.1, "next_to_both": 0.08, "every_line": 0.08,
                        "most_neighbors": 0.08}

# The kinds of clue a shown cat may open the puzzle with. One is picked before building starts: with fully
# random clues nearly every puzzle opened with an either/or, the kind that fits most often.
OPENER_KINDS = ["is", "pair", "next_to", "only", "all_same", "odd", "count", "compare", "either_or",
                "next_to_both"]


@dataclass
class PathSettings:
    """What kind of puzzle to build."""
    max_cats_per_step: int = 1    # the most new cats ANY usable clue may reveal at once (no domino reveals)
    max_choices: int = 3          # the most clues that may work at the same time (more = no searching)
    endgame: float = 0.75         # once this share of the grid is solved, the two limits above are off
    openers: int = 1              # the most clues allowed to work with nothing known
    given: bool = False           # easy puzzles: the first cat on the path is shown from the start
    shown_first: bool = True      # with a shown cat: its own clue is the first step (off: any clue may be)
    chain: float = 1.0            # how often the cat found last gets to say the next step's clue (0 to 1)
    about_me: float = 0.0         # how often to try for a clue about "the cats that talk about me" (0 to 1)
    tries_per_step: int = 300     # random statements to try before giving up on a step
    clue_types: tuple = None      # the statement types to use, None for all of them (ALL_STATEMENTS)


def generate_path_puzzle(rows, cols, n_liars, settings=PathSettings(), max_attempts=50):
    """Build a puzzle along a path. Returns (grid, world, steps, given), or None if nothing worked.

    steps is what solve() returns for the finished puzzle, so it can be rated like any other.
    given is the dict of cats shown from the start ({} unless settings.given).
    Each attempt starts over with a new grid, world and path.
    """
    names = load_names()
    for _ in range(max_attempts):
        grid = make_grid(rows, cols, names)
        world = make_world(rows * cols, n_liars)
        path = pick_path(world)

        plan = Plan(grid, settings)
        if not build_along_path(grid, world, path, settings, plan):
            continue
        if not fill_remaining(grid, world, settings, plan):
            continue

        given = {path[0]: world[path[0]]} if settings.given else {}
        steps = solve(grid, given)
        if check_puzzle(grid, steps, settings, given):
            if settings.about_me and random.random() < settings.about_me:
                steps = add_about_me(grid, world, steps, settings, given)
            add_cat_sounds(grid)
            vary_wordings(grid)
            return grid, world, steps, given
    return None


def pick_path(world):
    """The order a player should find the cats in: a list of cat indexes.

    For now just a shuffled list of all cats. Later this can get smarter
    (e.g. start with a liar, or keep neighbors close together).
    """
    path = list(range(len(world)))
    random.shuffle(path)
    return path


class Plan:
    """The planned solve so far: what the player knows before each step, and how many clues work there.

    Every new clue is checked against every step at once, so a clue that would open a shortcut
    somewhere earlier in the solve is thrown away right away, instead of failing check_puzzle at the end.
    """

    def __init__(self, grid, settings):
        self.grid = grid
        self.settings = settings
        self.states = []    # the known cats before each step, in order
        self.choices = []   # how many clues work at each of those states

    def next_step(self, known):
        """Start a new step: remember what's known now, and count the clues that already work here."""
        clues = [cat.statement for row in self.grid for cat in row if cat.statement is not None]
        self.states.append(dict(known))
        self.choices.append(sum(bool(forced_cats([clue], known, self.grid)) for clue in clues))

    def allows(self, statement):
        """True if adding this clue keeps every step before the endgame within the limits."""
        n_cats = len(self.grid) * len(self.grid[0])
        for known, choices in zip(self.states, self.choices):
            if len(known) >= self.settings.endgame * n_cats:
                continue   # the endgame has no limits
            found = forced_cats([statement], known, self.grid)
            if found and (len(found) > self.settings.max_cats_per_step or choices >= self.settings.max_choices):
                return False   # too big a reveal here, or one choice too many
        return True

    def add(self, statement):
        """Count the new clue as a choice at every step where it works."""
        for i, known in enumerate(self.states):
            if forced_cats([statement], known, self.grid):
                self.choices[i] += 1


def build_along_path(grid, world, path, settings, plan):
    """Give clues to cats so the puzzle can be solved one cat at a time. Returns True if it worked.

    known holds the true answer for the cats found so far, just like in the solver.
    Each step first tries to reveal the next cat on the path; if no clue does that, it accepts a clue
    that reveals any one new cat. Either way, every step reveals exactly one cat.

    With a cat shown from the start (settings.given), the first step is that cat's own clue: a new player
    reads the shown cat's clue first, so it should lead straight to the next cat. The kind of that clue is
    picked beforehand (OPENER_KINDS), so puzzles don't all open the same way.

    Chaining: after that, the cat found last says the next step's clue (settings.chain is how often).
    If it can't, any cat may say it, like before.
    """
    known = {path[0]: world[path[0]]} if settings.given else {}
    openers = 0   # clues so far that work with nothing known
    newest = path[0]   # the cat found last

    while len(known) < len(world):
        plan.next_step(known)
        target = next(cat for cat in path if cat not in known)
        may_open = openers < settings.openers   # may this clue work with nothing known?
        first_step = settings.given and settings.shown_first and len(known) == 1
        speakers = [path[0]] if first_step else None   # the shown cat goes first
        kind = random.choice(OPENER_KINDS) if first_step else None

        statement = None
        if settings.chain and not first_step and get_cat(grid, newest).statement is None \
                and random.random() < settings.chain:
            statement = find_clue_for_step(grid, world, known, None, may_open, settings, plan, [newest])
        statement = (statement
                     or find_clue_for_step(grid, world, known, target, may_open, settings, plan, speakers, kind)
                     or find_clue_for_step(grid, world, known, None, may_open, settings, plan, speakers, kind))
        if statement is None:
            return False   # no clue reveals one new cat, give up on this grid
        get_cat(grid, statement.speaker).statement = statement
        plan.add(statement)
        if forced_cats([statement], {}, grid):
            openers += 1
        found = forced_cats([statement], known, grid)
        newest = next(iter(found))   # find_clue_for_step made sure it's exactly one cat
        known.update(found)
    return True


def find_clue_for_step(grid, world, known, target, may_open, settings, plan, speakers=None, kind=None):
    """A statement that, with the known cats, reveals exactly one new cat. None if none found.

    known:    dict {cat index: True if liar}, the cats found so far
    target:   the cat it should reveal, or None for "any one cat"
    may_open: False when the openers are used up: then the clue must reveal nothing on its own
    plan:     the steps so far, the clue must keep all of them within the limits
    speakers: the cats that may say it, or None for any cat that doesn't have a clue yet
    kind:     the kind of clue it must be (see Statement.kind), or None for any kind

    Tries random speakers that don't have a clue yet, with random statement types.
    statement_type.random(speaker, grid, world) already makes a statement that fits the speaker
    (true if it's honest, false if it's a liar).
    """
    free = speakers or [cat.index for row in grid for cat in row if cat.statement is None]
    used = used_keys(grid)
    for _ in range(settings.tries_per_step):
        speaker = random.choice(free)
        statement = random.choice(settings.clue_types or ALL_STATEMENTS).random(speaker, grid, world)
        if statement is None or statement.key() in used or kind_full(statement, grid):
            continue
        if kind is not None and statement.kind() != kind:
            continue
        found = forced_cats([statement], known, grid)
        if len(found) != 1 or (target is not None and target not in found):
            continue
        if not may_open and known and forced_cats([statement], {}, grid):
            continue   # it would be an extra opener
        if not plan.allows(statement):
            continue   # it would open a shortcut somewhere along the path
        return statement
    return None


def fill_remaining(grid, world, settings, plan):
    """Give every cat without a clue a filler clue that doesn't open a shortcut.

    The rules for a filler: on its own, with nothing known, it reveals nothing, so it can't become
    an extra opener. And at every step of the plan it keeps the limits (see Plan.allows).
    It may still help along the way, it just never makes a big jump.
    Returns False if some cat gets no filler.
    """
    used = used_keys(grid)
    for row in grid:
        for cat in row:
            if cat.statement is not None:
                continue
            for _ in range(settings.tries_per_step):
                statement = random.choice(settings.clue_types or ALL_STATEMENTS).random(cat.index, grid, world)
                if statement is None or statement.key() in used or kind_full(statement, grid):
                    continue
                if not forced_cats([statement], {}, grid) and plan.allows(statement):
                    cat.statement = statement
                    used.add(statement.key())
                    plan.add(statement)
                    break
            else:
                return False   # tried them all, nothing harmless fits this cat
    return True


def add_about_me(grid, world, steps, settings, given):
    """Swap one cat's clue in a finished puzzle for "... of the cats that talk about me ..." (AboutMe).

    It comes last because it's about everybody else's clues, which can't change after it. The swap only
    stays if the puzzle still passes every check, and if you really need the new clue to solve it.
    Returns the steps of the puzzle: new ones after a swap, the same ones if no cat could say it.
    """
    cats = [cat for row in grid for cat in row if cat.index not in given]   # the shown cat keeps its opener
    for cat in random.sample(cats, len(cats)):
        clue = AboutMe.random(cat.index, grid, world)
        if clue is None or clue.key() in used_keys(grid) or forced_cats([clue], {}, grid):
            continue
        old = cat.statement
        cat.statement = None
        needed = not solvable_one_by_one(grid, given)
        cat.statement = clue
        new_steps = solve(grid, given) if needed and solvable_one_by_one(grid, given) else None
        if check_puzzle(grid, new_steps, settings, given) and (settings.chain < 1 or is_chained(grid, given)):
            return new_steps
        cat.statement = old
    return steps


def solvable_one_by_one(grid, given):
    """True if single clues find every cat. Much faster than solve(), which also tries every pair when it's stuck."""
    clues = [cat.statement for row in grid for cat in row if cat.statement is not None]
    known = dict(given)
    found = True
    while found:
        found = next((new for clue in clues if (new := forced_cats([clue], known, grid))), None)
        known.update(found or {})
    return len(known) == len(grid) * len(grid[0])


def is_chained(grid, given):
    """True if you can solve the whole puzzle by only using the clue of the cat you found last."""
    known = dict(given)
    newest = next(iter(known), None)
    while newest is not None and len(known) < len(grid) * len(grid[0]):
        found = forced_cats([get_cat(grid, newest).statement], known, grid)
        known.update(found)
        newest = next(iter(found), None)
    return newest is not None


def check_puzzle(grid, steps, settings, given):
    """True if the finished puzzle is what we wanted.

    steps is what solve(grid, given) returned. If the solver gets through every cat with
    single clues, the solution is also unique: every cat was forced, so no other answer fits.
    That's why there's no separate find_solutions check here.

    The solver only uses the first clue that works at each step, but a player can pick any of them.
    So at every step this looks at EVERY clue that works: none may reveal more than
    max_cats_per_step cats, and no more than max_choices may work at once.
    Near the end (settings.endgame) both limits are off: the last cats falling together is the payoff.
    """
    if steps is None:
        return False   # the solver got stuck
    if any(level == 2 for level, _speakers, _found, _options in steps):
        return False   # first version: only 1-clue steps
    if not given and steps[0][3] > settings.openers:
        return False   # more ways in than we wanted

    n_cats = len(grid) * len(grid[0])
    clues = [cat.statement for row in grid for cat in row if not cat.hidden]
    known = dict(given)
    for _level, _speakers, found, options in steps:
        if len(known) < settings.endgame * n_cats:
            if options > settings.max_choices:
                return False   # too many clues work here, nothing to search for
            if any(len(forced_cats([clue], known, grid)) > settings.max_cats_per_step for clue in clues):
                return False   # some clue reveals too much at once
        known.update(found)
    return True


def kind_full(statement, grid):
    """True if the puzzle already has as many clues of this kind as the mix allows (see KIND_SHARE)."""
    n_cats = len(grid) * len(grid[0])
    limit = max(1, round(n_cats * KIND_SHARE_OVERRIDES.get(statement.kind(), KIND_SHARE)))
    used = sum(1 for row in grid for cat in row
               if cat.statement is not None and cat.statement.kind() == statement.kind())
    return used >= limit


def used_keys(grid):
    """Keys of every statement already in the grid, so no two cats say the same thing."""
    return {cat.statement.key() for row in grid for cat in row if cat.statement is not None}
