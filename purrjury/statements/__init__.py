from purrjury.statements.count_liars import CountLiars
from purrjury.statements.pair import PairStatement
from purrjury.statements.only import Only
from purrjury.statements.all_same import AllSame
from purrjury.statements.if_then import IfThen
from purrjury.statements.hearsay import Hearsay
from purrjury.statements.compare import Compare
from purrjury.statements.odd import OddLiars
from purrjury.statements.next_to import NextToEachOther
from purrjury.statements.next_to_both import NextToBoth
from purrjury.statements.every_line import EveryLine
from purrjury.statements.most_neighbors import MostLiarNeighbors
from purrjury.statements.about_me import AboutMe
from purrjury.statements.individualist import Individualist

# Every statement type the generator can pick from. Add new types here.
# Individualist ("I'm honest.") is left out for now: it never helps, so it only fits as a filler, and that only
# happens in easy puzzles, where it's a trap for beginners. The plan is to bring it back for hard puzzles only.
ALL_STATEMENTS = [CountLiars, PairStatement, Only, AllSame, IfThen, Compare, OddLiars, NextToEachOther,
                  NextToBoth, EveryLine, MostLiarNeighbors]

# Hearsay and AboutMe aren't in the list on purpose, the generators add them separately:
# Hearsay needs a hidden cat, and AboutMe needs every other cat to have its clue already
