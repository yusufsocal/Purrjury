import random

from purrjury.statements.base import Statement
from purrjury.board import areas
from purrjury.board.grid import get_cat
from purrjury import texts


class MostLiarNeighbors(Statement):
    """One cat has the most liars next to it, e.g. 'Felix has more liar neighbors than any other cat.'

    A tie doesn't count: "more than any other" means really more. A liar saying it means some other
    cat has as many or more.
    """

    def __init__(self, speaker, target, neighbors):
        super().__init__(speaker)
        self.target = target          # the cat it's about, can be the speaker
        self.neighbors = neighbors    # neighbors[i]: the indexes of the cats next to cat i

    def evaluate(self, world, grid):
        """True if every other cat has fewer liar neighbors than target."""
        counts = [sum(world[i] for i in cats) for cats in self.neighbors]
        return all(count < counts[self.target] for i, count in enumerate(counts) if i != self.target)

    def mentions(self):
        """The other cats this statement talks about: everyone, since they're all compared."""
        return [i for i in range(len(self.neighbors)) if i != self.speaker]

    def key(self):
        return ("most_neighbors", self.target)

    def kind(self):
        return "most_neighbors"

    def set_text(self, grid):
        """The "I" version when the speaker is the target."""
        options = texts.MOST_NEIGHBORS_ME_TEXTS if self.target == self.speaker else texts.MOST_NEIGHBORS_TEXTS
        self.text = random.choice(options).format(name=get_cat(grid, self.target).name)

    @classmethod
    def random(cls, speaker, grid, world):
        """An honest cat names the cat with the most, if there's one. A liar names a close one:
        a cat with none at all would be an obvious lie."""
        neighbors = [areas.neighbors(grid, cat) for row in grid for cat in row]
        counts = [sum(world[i] for i in cats) for cats in neighbors]
        most = max(counts)
        top = [i for i, count in enumerate(counts) if count == most]
        if not world[speaker]:
            targets = top if len(top) == 1 else []
        elif len(top) > 1:
            targets = top
        else:
            targets = [i for i, count in enumerate(counts) if count == most - 1]
        if not targets:
            return None
        statement = cls(speaker, random.choice(targets), neighbors)
        statement.set_text(grid)
        return statement
