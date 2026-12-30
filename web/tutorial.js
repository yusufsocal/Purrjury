// Made by tutorial.py, don't edit by hand
const LESSONS = [
 {
  "id": "honest",
  "title": "Honest cats tell the truth",
  "rounds": [
   {
    "ask": 1,
    "question": "Ash is honest. So what is Bean?",
    "options": [
     "Honest",
     "Liar"
    ],
    "answer": 1,
    "why": "Ash tells the truth, so the clue is true: Bean is a liar.",
    "puzzle": {
     "rows": 1,
     "cols": 2,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Ash",
       "color": "orange",
       "row": 0,
       "column": 0,
       "text": "Bean is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      },
      {
       "name": "Bean",
       "color": "black",
       "row": 0,
       "column": 1,
       "text": "Ash is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      }
     ],
     "liars": [
      false,
      true
     ]
    }
   },
   {
    "ask": 1,
    "question": "Coco is honest. So what is Dusty?",
    "options": [
     "Honest",
     "Liar"
    ],
    "answer": 0,
    "why": "Coco tells the truth, so the clue is true: Dusty is honest.",
    "puzzle": {
     "rows": 1,
     "cols": 2,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Coco",
       "color": "white",
       "row": 0,
       "column": 0,
       "text": "Dusty is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      },
      {
       "name": "Dusty",
       "color": "yellow",
       "row": 0,
       "column": 1,
       "text": "Coco is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      }
     ],
     "liars": [
      false,
      false
     ]
    }
   },
   {
    "ask": 1,
    "question": "Echo is honest. So what is Fig?",
    "options": [
     "Honest",
     "Liar"
    ],
    "answer": 1,
    "why": "Echo tells the truth, so the clue is true: Fig is a liar.",
    "puzzle": {
     "rows": 1,
     "cols": 2,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Echo",
       "color": "grey",
       "row": 0,
       "column": 0,
       "text": "Fig is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      },
      {
       "name": "Fig",
       "color": "brown",
       "row": 0,
       "column": 1,
       "text": "Echo is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      }
     ],
     "liars": [
      false,
      true
     ]
    }
   },
   {
    "ask": 1,
    "question": "Goose is honest. So what is Honey?",
    "options": [
     "Honest",
     "Liar"
    ],
    "answer": 0,
    "why": "Goose tells the truth, so the clue is true: Honey is honest.",
    "puzzle": {
     "rows": 1,
     "cols": 2,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Goose",
       "color": "black",
       "row": 0,
       "column": 0,
       "text": "Honey is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      },
      {
       "name": "Honey",
       "color": "orange",
       "row": 0,
       "column": 1,
       "text": "Goose is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      }
     ],
     "liars": [
      false,
      false
     ]
    }
   }
  ],
  "puzzle": {
   "rows": 1,
   "cols": 2,
   "seed": null,
   "level": "lesson",
   "given": 0,
   "cats": [
    {
     "name": "Ash",
     "color": "orange",
     "row": 0,
     "column": 0,
     "text": "Bean is a liar.",
     "hidden": false,
     "secret": null,
     "mentions": [
      1
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       1
      ],
      "table": "Bg=="
     }
    },
    {
     "name": "Bean",
     "color": "black",
     "row": 0,
     "column": 1,
     "text": "Ash is a liar.",
     "hidden": false,
     "secret": null,
     "mentions": [
      0
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       1
      ],
      "table": "Bg=="
     }
    }
   ],
   "liars": [
    false,
    true
   ]
  }
 },
 {
  "id": "liar",
  "title": "Liars always lie",
  "rounds": [
   {
    "ask": 1,
    "question": "Indigo is a liar. So what is Jasper?",
    "options": [
     "Honest",
     "Liar"
    ],
    "answer": 1,
    "why": "Indigo lies, so the clue is false: Jasper is a liar.",
    "puzzle": {
     "rows": 1,
     "cols": 2,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Indigo",
       "color": "grey",
       "row": 0,
       "column": 0,
       "text": "Jasper is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      },
      {
       "name": "Jasper",
       "color": "white",
       "row": 0,
       "column": 1,
       "text": "Indigo is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      }
     ],
     "liars": [
      true,
      true
     ]
    }
   },
   {
    "ask": 1,
    "question": "Kiwi is a liar. So what is Mochi?",
    "options": [
     "Honest",
     "Liar"
    ],
    "answer": 0,
    "why": "Kiwi lies, so the clue is false: Mochi is honest.",
    "puzzle": {
     "rows": 1,
     "cols": 2,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Kiwi",
       "color": "brown",
       "row": 0,
       "column": 0,
       "text": "Mochi is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      },
      {
       "name": "Mochi",
       "color": "orange",
       "row": 0,
       "column": 1,
       "text": "Kiwi is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      }
     ],
     "liars": [
      true,
      false
     ]
    }
   },
   {
    "ask": 1,
    "question": "Ash is a liar. So what is Bean?",
    "options": [
     "Honest",
     "Liar"
    ],
    "answer": 1,
    "why": "Ash lies, so the clue is false: Bean is a liar.",
    "puzzle": {
     "rows": 1,
     "cols": 2,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Ash",
       "color": "orange",
       "row": 0,
       "column": 0,
       "text": "Bean is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      },
      {
       "name": "Bean",
       "color": "black",
       "row": 0,
       "column": 1,
       "text": "Ash is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      }
     ],
     "liars": [
      true,
      true
     ]
    }
   },
   {
    "ask": 1,
    "question": "Coco is a liar. So what is Dusty?",
    "options": [
     "Honest",
     "Liar"
    ],
    "answer": 0,
    "why": "Coco lies, so the clue is false: Dusty is honest.",
    "puzzle": {
     "rows": 1,
     "cols": 2,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Coco",
       "color": "white",
       "row": 0,
       "column": 0,
       "text": "Dusty is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      },
      {
       "name": "Dusty",
       "color": "yellow",
       "row": 0,
       "column": 1,
       "text": "Coco is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      }
     ],
     "liars": [
      true,
      false
     ]
    }
   }
  ],
  "puzzle": {
   "rows": 1,
   "cols": 2,
   "seed": null,
   "level": "lesson",
   "given": 0,
   "cats": [
    {
     "name": "Indigo",
     "color": "grey",
     "row": 0,
     "column": 0,
     "text": "Jasper is honest.",
     "hidden": false,
     "secret": null,
     "mentions": [
      1
     ],
     "mood": "happy",
     "clue": {
      "cats": [
       0,
       1
      ],
      "table": "CQ=="
     }
    },
    {
     "name": "Jasper",
     "color": "white",
     "row": 0,
     "column": 1,
     "text": "Indigo is honest.",
     "hidden": false,
     "secret": null,
     "mentions": [
      0
     ],
     "mood": "happy",
     "clue": {
      "cats": [
       0,
       1
      ],
      "table": "CQ=="
     }
    }
   ],
   "liars": [
    true,
    true
   ]
  }
 },
 {
  "id": "not-opposite",
  "title": "False isn't the opposite",
  "rounds": [
   {
    "question": "Ash is a liar. So what does Ash's clue tell us?",
    "options": [
     "Both are honest",
     "At least one is honest"
    ],
    "answer": 1,
    "why": "One honest cat is enough to make the clue false. Here that's only Bean.",
    "puzzle": {
     "rows": 1,
     "cols": 3,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Ash",
       "color": "orange",
       "row": 0,
       "column": 0,
       "text": "Bean and Coco are both liars.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1,
        2
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1,
         2
        ],
        "table": "ag=="
       }
      },
      {
       "name": "Bean",
       "color": "black",
       "row": 0,
       "column": 1,
       "text": "Ash is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      },
      {
       "name": "Coco",
       "color": "white",
       "row": 0,
       "column": 2,
       "text": "Ash is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         2
        ],
        "table": "CQ=="
       }
      }
     ],
     "liars": [
      true,
      false,
      true
     ]
    }
   },
   {
    "question": "Dusty is a liar. So what does Dusty's clue tell us?",
    "options": [
     "At least one is a liar",
     "Both are liars"
    ],
    "answer": 0,
    "why": "One liar is enough to make the clue false. Here that's only Echo.",
    "puzzle": {
     "rows": 1,
     "cols": 3,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Dusty",
       "color": "yellow",
       "row": 0,
       "column": 0,
       "text": "Echo and Fig are both honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1,
        2
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1,
         2
        ],
        "table": "qQ=="
       }
      },
      {
       "name": "Echo",
       "color": "grey",
       "row": 0,
       "column": 1,
       "text": "Dusty is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      },
      {
       "name": "Fig",
       "color": "brown",
       "row": 0,
       "column": 2,
       "text": "Dusty is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         2
        ],
        "table": "Bg=="
       }
      }
     ],
     "liars": [
      true,
      true,
      false
     ]
    }
   },
   {
    "question": "Goose is a liar. So what does Goose's clue tell us?",
    "options": [
     "Both are honest",
     "At least one is honest"
    ],
    "answer": 1,
    "why": "One honest cat is enough to make the clue false. Here that's only Indigo.",
    "puzzle": {
     "rows": 1,
     "cols": 3,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Goose",
       "color": "black",
       "row": 0,
       "column": 0,
       "text": "Honey and Indigo are both liars.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1,
        2
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1,
         2
        ],
        "table": "ag=="
       }
      },
      {
       "name": "Honey",
       "color": "orange",
       "row": 0,
       "column": 1,
       "text": "Goose is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "CQ=="
       }
      },
      {
       "name": "Indigo",
       "color": "grey",
       "row": 0,
       "column": 2,
       "text": "Goose is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         2
        ],
        "table": "Bg=="
       }
      }
     ],
     "liars": [
      true,
      true,
      false
     ]
    }
   },
   {
    "question": "Jasper is a liar. So what does Jasper's clue tell us?",
    "options": [
     "At least one is a liar",
     "Both are liars"
    ],
    "answer": 0,
    "why": "One liar is enough to make the clue false. Here that's only Mochi.",
    "puzzle": {
     "rows": 1,
     "cols": 3,
     "seed": null,
     "level": "lesson",
     "given": 0,
     "cats": [
      {
       "name": "Jasper",
       "color": "white",
       "row": 0,
       "column": 0,
       "text": "Kiwi and Mochi are both honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        1,
        2
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         1,
         2
        ],
        "table": "qQ=="
       }
      },
      {
       "name": "Kiwi",
       "color": "brown",
       "row": 0,
       "column": 1,
       "text": "Jasper is a liar.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "angry",
       "clue": {
        "cats": [
         0,
         1
        ],
        "table": "Bg=="
       }
      },
      {
       "name": "Mochi",
       "color": "orange",
       "row": 0,
       "column": 2,
       "text": "Jasper is honest.",
       "hidden": false,
       "secret": null,
       "mentions": [
        0
       ],
       "mood": "happy",
       "clue": {
        "cats": [
         0,
         2
        ],
        "table": "CQ=="
       }
      }
     ],
     "liars": [
      true,
      false,
      true
     ]
    }
   }
  ],
  "puzzle": {
   "rows": 1,
   "cols": 3,
   "seed": null,
   "level": "lesson",
   "given": 0,
   "cats": [
    {
     "name": "Ash",
     "color": "orange",
     "row": 0,
     "column": 0,
     "text": "Bean and Coco are both liars.",
     "hidden": false,
     "secret": null,
     "mentions": [
      1,
      2
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       1,
       2
      ],
      "table": "ag=="
     }
    },
    {
     "name": "Bean",
     "color": "black",
     "row": 0,
     "column": 1,
     "text": "Ash is a liar.",
     "hidden": false,
     "secret": null,
     "mentions": [
      0
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       1
      ],
      "table": "Bg=="
     }
    },
    {
     "name": "Coco",
     "color": "white",
     "row": 0,
     "column": 2,
     "text": "Ash is honest.",
     "hidden": false,
     "secret": null,
     "mentions": [
      0
     ],
     "mood": "happy",
     "clue": {
      "cats": [
       0,
       2
      ],
      "table": "CQ=="
     }
    }
   ],
   "liars": [
    true,
    false,
    true
   ]
  }
 },
 {
  "id": "chain",
  "title": "One cat leads to the next",
  "intro": "Now you mark the cats. Tap once for honest, twice for liar. Start with Bean.",
  "why": {
   "1": "Ash is honest, so Bean is a liar.",
   "2": "Bean is a liar, so Bean's clue is false: Cleo is a liar too."
  },
  "after": {
   "2": [
    1
   ]
  },
  "next": {
   "2": "Right, Bean is a liar! What does Bean's clue tell you about Cleo?"
  },
  "done": "That's chaining: every cat you solve tells you how to read its clue.",
  "puzzle": {
   "rows": 1,
   "cols": 3,
   "seed": null,
   "level": "lesson",
   "given": 0,
   "cats": [
    {
     "name": "Ash",
     "color": "yellow",
     "row": 0,
     "column": 0,
     "text": "Bean is a liar.",
     "hidden": false,
     "secret": null,
     "mentions": [
      1
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       1
      ],
      "table": "Bg=="
     }
    },
    {
     "name": "Bean",
     "color": "brown",
     "row": 0,
     "column": 1,
     "text": "Cleo is honest.",
     "hidden": false,
     "secret": null,
     "mentions": [
      2
     ],
     "mood": "happy",
     "clue": {
      "cats": [
       1,
       2
      ],
      "table": "CQ=="
     }
    },
    {
     "name": "Cleo",
     "color": "orange",
     "row": 0,
     "column": 2,
     "text": "Ash is a liar.",
     "hidden": false,
     "secret": null,
     "mentions": [
      0
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       2
      ],
      "table": "Bg=="
     }
    }
   ],
   "liars": [
    false,
    true,
    true
   ]
  }
 },
 {
  "id": "try-both",
  "title": "Try both options",
  "intro": "No cat is solved for you this time. Could Ash be honest?",
  "why": {
   "0": "If Ash were honest, Ash's clue would be true, and then Ash would be a liar. So Ash is a liar.",
   "1": "Ash is a liar, so Ash's clue is false: at least one of them is honest. That's Bean."
  },
  "after": {
   "1": [
    0
   ]
  },
  "next": {
   "1": "Right, Ash is a liar! So the clue is false: at least one of them is honest."
  },
  "done": "Stuck on a cat? Try both options, one of them may not work.",
  "puzzle": {
   "rows": 1,
   "cols": 2,
   "seed": null,
   "level": "lesson",
   "given": null,
   "cats": [
    {
     "name": "Ash",
     "color": "white",
     "row": 0,
     "column": 0,
     "text": "Bean and I are both liars.",
     "hidden": false,
     "secret": null,
     "mentions": [
      1
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       1
      ],
      "table": "Ag=="
     }
    },
    {
     "name": "Bean",
     "color": "grey",
     "row": 0,
     "column": 1,
     "text": "Ash is a liar.",
     "hidden": false,
     "secret": null,
     "mentions": [
      0
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       1
      ],
      "table": "Bg=="
     }
    }
   ],
   "liars": [
    true,
    false
   ]
  }
 },
 {
  "id": "first-puzzle",
  "title": "Your turn",
  "intro": "A real puzzle. At every step exactly one clue helps. Stuck? Press Next step.",
  "steps": [
   {
    "speaker": 3,
    "cat": 4,
    "text": "Felix is honest, so Felix's clue is true: Honey is honest."
   },
   {
    "speaker": 4,
    "cat": 1,
    "text": "Honey is honest, so Honey's clue is true: Dusty is a liar."
   },
   {
    "speaker": 5,
    "cat": 5,
    "text": "Dusty is one of Honey's neighbors, and a liar. So Juniper's clue is false: Juniper is a liar."
   },
   {
    "speaker": 1,
    "cat": 0,
    "text": "Dusty's clue is false, so at least one of Cricket and Juniper is honest. Juniper isn't, so Cricket is honest."
   },
   {
    "speaker": 0,
    "cat": 2,
    "text": "Cricket is honest, so Cricket's clue is true: Espresso is a liar."
   }
  ],
  "tip": {
   "solved": [
    4,
    1
   ],
   "cat": 1,
   "finds": 5,
   "text": "Dusty's clue doesn't help yet. {press} Dusty to see who talks about Dusty.",
   "found": "Juniper talks about Honey's neighbors: the cats above, left and right of Honey. Dusty is one of them! So is Juniper's clue true?"
  },
  "off": "Something doesn't add up. Press Next step to find it.",
  "done": "You solved a whole puzzle!",
  "puzzle": {
   "rows": 2,
   "cols": 3,
   "seed": null,
   "level": "lesson",
   "given": 3,
   "cats": [
    {
     "name": "Cricket",
     "color": "brown",
     "row": 0,
     "column": 0,
     "text": "All of the cats in column 3 are liars.",
     "hidden": false,
     "secret": null,
     "mentions": [
      2,
      5
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       2,
       5
      ],
      "table": "ag=="
     }
    },
    {
     "name": "Dusty",
     "color": "yellow",
     "row": 0,
     "column": 1,
     "text": "Cricket and Juniper are both liars.",
     "hidden": false,
     "secret": null,
     "mentions": [
      0,
      5
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       0,
       1,
       5
      ],
      "table": "bA=="
     }
    },
    {
     "name": "Espresso",
     "color": "orange",
     "row": 0,
     "column": 2,
     "text": "Exactly one of Cricket, Juniper and me is a liar.",
     "hidden": false,
     "secret": null,
     "mentions": [
      0,
      5
     ],
     "mood": "neutral",
     "clue": {
      "cats": [
       0,
       2,
       5
      ],
      "table": "2g=="
     }
    },
    {
     "name": "Felix",
     "color": "brown",
     "row": 1,
     "column": 0,
     "text": "Honey is honest, fur real.",
     "hidden": false,
     "secret": null,
     "mentions": [
      4
     ],
     "mood": "happy",
     "clue": {
      "cats": [
       3,
       4
      ],
      "table": "CQ=="
     }
    },
    {
     "name": "Honey",
     "color": "brown",
     "row": 1,
     "column": 1,
     "text": "Dusty is a liar.",
     "hidden": false,
     "secret": null,
     "mentions": [
      1
     ],
     "mood": "angry",
     "clue": {
      "cats": [
       1,
       4
      ],
      "table": "Bg=="
     }
    },
    {
     "name": "Juniper",
     "color": "yellow",
     "row": 1,
     "column": 2,
     "text": "All of Honey's neighbors are honest.",
     "hidden": false,
     "secret": null,
     "mentions": [
      1,
      3
     ],
     "mood": "happy",
     "clue": {
      "cats": [
       1,
       3,
       5
      ],
      "table": "8Q=="
     }
    }
   ],
   "liars": [
    false,
    true,
    true,
    false,
    false,
    true
   ]
  }
 }
];
