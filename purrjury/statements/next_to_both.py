import random

from purrjury.statements.count_liars import CountLiars, counts_that_fit
from purrjury.board import areas
from purrjury.board.grid import get_cat
from purrjury import texts


def shared_neighbors(grid, speaker):
    """Every pair of cats that share a neighbor, as [(shared cats, name a, name b), ...].

    Two cats touching at a corner share 2 neighbors, two cats with one cat in between share that one.
    The speaker is always named last, as "me". Pairs that only share the speaker are left out.
    """
    cats = [cat for row in grid for cat in row]
    result = []
    for k, a in enumerate(cats):
        for b in cats[k + 1:]:
            shared = sorted(set(areas.neighbors(grid, a)) & set(areas.neighbors(grid, b)))
            if not shared or shared == [speaker]:
                continue
            first, second = (b, a) if a.index == speaker else (a, b)
            result.append((shared, first.name, "me" if second.index == speaker else second.name))
    return result


class NextToBoth(CountLiars):
    """A count of the cats two cats share as neighbors, e.g. 'Exactly one of the cats next to both Felix and me is a liar'.

    With one cat between them it's about that cat: 'The cat between Felix and Mochi is a liar.'
    """

    def __init__(self, speaker, area, name_a, name_b, mode, n):
        super().__init__(speaker, area, f"the cats next to both {name_a} and {name_b}", mode, n)
        self.name_a = name_a
        self.name_b = name_b

    def kind(self):
        return "next_to_both"

    def set_text(self, grid):
        """The "between" version for one cat, the normal count texts for two."""
        if self.mode == "at_least":   # no pun here, the sentence is long enough already
            self.text = texts.AT_LEAST_ONE_TEXTS[0].format(area=self.area_text)
            return
        if len(self.area) > 1:
            super().set_text(grid)
            return
        options = texts.BETWEEN_LIAR_TEXTS if self.n == 1 else texts.BETWEEN_HONEST_TEXTS
        self.text = random.choice(options).format(a=self.name_a, b=self.name_b)

    @classmethod
    def random(cls, speaker, grid, world):
        """Pick a pair of cats and a count that fits the speaker. None if no two cats share a neighbor."""
        pairs = shared_neighbors(grid, speaker)
        if not pairs:
            return None   # a tiny grid
        area, name_a, name_b = random.choice(pairs)
        mode, n = random.choice(counts_that_fit(area, world, not world[speaker]))
        statement = cls(speaker, area, name_a, name_b, mode, n)
        statement.set_text(grid)
        return statement
