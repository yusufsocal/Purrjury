import random

from purrjury.statements.count_liars import CountLiars, counts_that_fit


class AboutMe(CountLiars):
    """A count of the cats whose clues are about the speaker, e.g. 'Exactly one of the cats that talk about me is a liar'.

    Those are exactly the cats that light up when you right click the speaker.
    This one is special: it depends on what every other cat says, so it isn't in ALL_STATEMENTS. The path
    generator adds it once all the other clues are there (add_about_me), and they can't change after that.
    """

    AREA_TEXT = "the cats that talk about me"

    def __init__(self, speaker, area, mode, n):
        super().__init__(speaker, area, self.AREA_TEXT, mode, n)

    def kind(self):
        return "about_me"

    @classmethod
    def random(cls, speaker, grid, world):
        """Pick a count that fits the speaker. None if it wouldn't be clear or interesting:

        - another cat has no clue yet, or only meows
        - fewer than 2 cats talk about the speaker
        - a clue is about every cat ("There are exactly 4 liars in total."): does that one talk about me?
        """
        others = [cat for row in grid for cat in row if cat.index != speaker]
        if any(cat.statement is None or cat.hidden for cat in others):
            return None
        if any(len(cat.statement.mentions()) == len(others) for cat in others):
            return None
        area = [cat.index for cat in others if speaker in cat.statement.mentions()]
        if len(area) < 2:
            return None
        mode, n = random.choice(counts_that_fit(area, world, not world[speaker]))
        statement = cls(speaker, area, mode, n)
        statement.set_text(grid)
        return statement
