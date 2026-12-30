import random

from purrjury.statements.base import Statement
from purrjury.board import areas
from purrjury import texts


class EveryLine(Statement):
    """Every row (or column) has at least one liar (or honest cat), e.g. 'Every row has at least one liar.'

    A liar saying it means at least one row has no liar, so that whole row is honest.
    """

    def __init__(self, speaker, lines, line_word, liars):
        super().__init__(speaker)
        self.lines = lines            # a list of cat indexes for every row, or for every column
        self.line_word = line_word    # "row" or "column"
        self.liars = liars            # True: at least one liar in each, False: at least one honest cat

    def evaluate(self, world, grid):
        """True if every line has at least one of the type."""
        return all(any(world[i] == self.liars for i in line) for line in self.lines)

    def mentions(self):
        """The other cats this statement talks about: everyone."""
        return sorted({i for line in self.lines for i in line} - {self.speaker})

    def key(self):
        return ("every_line", self.line_word, self.liars)

    def kind(self):
        return "every_line"

    def set_text(self, grid):
        options = texts.EVERY_LINE_LIAR_TEXTS if self.liars else texts.EVERY_LINE_HONEST_TEXTS
        self.text = random.choice(options).format(line=self.line_word)

    @classmethod
    def random(cls, speaker, grid, world):
        """Rows or columns, liars or honest cats: one that fits the speaker, or None."""
        n_rows, n_cols = len(grid), len(grid[0])
        if n_rows < 2 or n_cols < 2:
            return None   # one line, or lines of one cat: always settled
        rows = [areas.row(grid, r) for r in range(n_rows)]
        columns = [areas.column(grid, c) for c in range(n_cols)]
        options = [cls(speaker, lines, word, liars)
                   for lines, word in ((rows, "row"), (columns, "column")) for liars in (True, False)]
        valid = [s for s in options if s.evaluate(world, grid) == (not world[speaker])]
        if not valid:
            return None
        statement = random.choice(valid)
        statement.set_text(grid)
        return statement
