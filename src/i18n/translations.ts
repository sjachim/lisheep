import { BoardThemeId } from '../config/gameConfig';
import { BotDifficulty, GameResult, Side } from '../engine/wolfSheepEngine';

export type Language = 'pl' | 'en';

export interface PuzzleCopy {
  title: string;
  description: string;
  hint: string;
}

export interface Translations {
  langName: string;
  nav: {
    ariaLabel: string;
    play: string;
    puzzles: string;
    analysis: string;
    rules: string;
    settings: string;
    newGame: string;
  };
  sides: {
    sheep: string;
    wolf: string;
    sheepWhite: string;
    wolfBlack: string;
    fourSheep: string;
    oneWolf: string;
    sheepGoal: string;
    wolfGoal: string;
  };
  botLabels: Record<BotDifficulty, string>;
  boardThemes: Record<BoardThemeId, string>;
  timeCategories: Record<'Bullet' | 'Blitz' | 'Rapid' | 'Bez zegara', string>;
  players: {
    you: string;
    player1Sheep: string;
    player2Wolf: string;
  };
  sidebar: {
    puzzleLabel: string;
    vsBot: string;
    twoPlayers: string;
    gameSubtitle: string;
    nextPuzzle: string;
    backToGame: string;
    chatTitle: string;
    chatToggleAria: string;
    chatMuted: string;
    chatPlaceholder: string;
    chatDisabledPlaceholder: string;
    youSender: string;
  };
  movePanel: {
    flipBoard: string;
    firstPosition: string;
    prevMove: string;
    nextMove: string;
    lastMove: string;
    noMoves: string;
    noMovesHint: string;
    rematch: string;
    newGame: string;
    undo: string;
    hint: string;
    hintTitle: string;
    resign: string;
    resignTitle: string;
    confirm: string;
    previewBanner: (ply: number, total: number) => string;
    premoveQueued: string;
    premoveCancelHint: string;
  };
  status: {
    wolfTrapped: string;
    wolfReachedRank1: string;
    sheepTrapped: string;
    timeoutSheep: string;
    timeoutWolf: string;
    resignSheepWin: string;
    resignWolfWin: string;
    botThinking: (botName: string) => string;
    firstMoveSheep: string;
    firstMoveWolf: string;
    turnSheep: string;
    turnWolf: string;
  };
  resultSummary: {
    wolfTrapped: string;
    wolfReachedRank1: string;
    sheepTrapped: string;
    timeoutSheep: string;
    timeoutWolf: string;
    resignSheepWin: string;
    resignWolfWin: string;
  };
  chatSystem: {
    welcome: string;
    initialBotGreeting: string;
    newGame: (tcLabel: string, modeLabel: string) => string;
    modeLocal: string;
    puzzleLoaded: (rating: number, title: string, desc: string) => string;
    puzzleSolved: (title: string) => string;
    puzzleFailed: string;
    sheepWon: string;
    wolfReached: string;
    sheepNoMoves: string;
    timeout: (winner: Side) => string;
    resigned: (resigningSide: Side, winner: Side) => string;
    hintSender: string;
    botReplies: Record<string, string[]>;
    genericBotReplies: string[];
  };
  evalBar: {
    title: (label: string) => string;
    ariaLabel: (label: string) => string;
    sheepMate: string;
    wolfMate: string;
  };
  board: {
    ariaLabel: string;
    wolfPiece: string;
    sheepPiece: string;
  };
  modals: {
    close: string;
    newGame: {
      title: string;
      modeLabel: string;
      modeBot: string;
      modeLocal: string;
      botLevel: string;
      chooseSide: string;
      timeControl: string;
      wolfStartSquare: string;
      whoStarts: string;
      startButton: string;
    };
    puzzles: {
      title: string;
      subtitle: string;
      solvedBadge: string;
    };
    rules: {
      title: string;
      introLead: string;
      introRest: string;
      movementHeading: string;
      sheepRuleLead: string;
      sheepRuleMid: string;
      sheepRuleBold: string;
      sheepRuleEnd: string;
      wolfRuleLead: string;
      wolfRuleMid: string;
      wolfRuleBold: string;
      wolfRuleEnd: string;
      noCaptureLead: string;
      noCaptureBold: string;
      noCaptureEnd: string;
      winHeading: string;
      sheepWinLead: string;
      sheepWinRest: string;
      wolfWinLead: string;
      wolfWinMid: string;
      wolfWinBold: string;
      wolfWinEnd: string;
      uiTip: string;
    };
    settings: {
      title: string;
      language: string;
      boardTheme: string;
      sound: string;
      legalMoves: string;
      coords: string;
      premoves: string;
      animations: string;
    };
  };
  analysis: {
    panelTitle: string;
    requestButton: string;
    reanalyzeButton: string;
    analyzingProgress: (done: number, total: number) => string;
    accuracy: string;
    inaccuracies: string;
    mistakes: string;
    blunders: string;
    acpl: string;
    bestMove: string;
    playedMove: string;
    noMovesToAnalyze: string;
    nextMistake: string;
    noMistakes: string;
    chartTitle: string;
    startPos: string;
    classifications: {
      best: string;
      good: string;
      inaccuracy: string;
      mistake: string;
      blunder: string;
    };
  };
  puzzles: Record<string, PuzzleCopy>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  pl: {
    langName: 'Polski',
    nav: {
      ariaLabel: 'Nawigacja główna',
      play: 'Graj',
      puzzles: 'Zagadki',
      analysis: 'Analiza',
      rules: 'Zasady',
      settings: 'Ustawienia',
      newGame: 'Nowa gra',
    },
    sides: {
      sheep: 'Owce',
      wolf: 'Wilk',
      sheepWhite: 'Owce (Białe)',
      wolfBlack: 'Wilk (Czarny)',
      fourSheep: '4 Owce',
      oneWolf: '1 Wilk',
      sheepGoal: 'Otocz wilka',
      wolfGoal: 'Dotrzyj do linii 1',
    },
    botLabels: {
      1: 'Łatwy',
      2: 'Średni',
      3: 'Trudny',
      4: 'Idealny',
    },
    boardThemes: {
      brown: 'Brązowa (Klasyczna)',
      green: 'Turniejowa Zielona',
      blue: 'Niebieska',
      slate: 'Łupek',
    },
    timeCategories: {
      Bullet: 'Bullet',
      Blitz: 'Blitz',
      Rapid: 'Rapid',
      'Bez zegara': 'Bez zegara',
    },
    players: {
      you: 'Anonimowy (Ty)',
      player1Sheep: 'Gracz 1 (Owce)',
      player2Wolf: 'Gracz 2 (Wilk)',
    },
    sidebar: {
      puzzleLabel: 'Zagadka',
      vsBot: 'Z botem',
      twoPlayers: '2 Graczy',
      gameSubtitle: 'Wilki i Owce · teraz',
      nextPuzzle: 'Następna',
      backToGame: 'Wróć do partii',
      chatTitle: 'Czat',
      chatToggleAria: 'Włącz lub wyłącz czat',
      chatMuted: 'Czat jest wyciszony',
      chatPlaceholder: 'Napisz wiadomość...',
      chatDisabledPlaceholder: 'Czat wyłączony',
      youSender: 'Ty',
    },
    movePanel: {
      flipBoard: 'Obróć szachownicę (F)',
      firstPosition: 'Pierwsza pozycja',
      prevMove: 'Poprzedni ruch',
      nextMove: 'Następny ruch',
      lastMove: 'Ostatni ruch',
      noMoves: 'Brak zapisanych ruchów',
      noMovesHint: 'Kliknij lub przeciągnij figurę po ciemnych polach',
      rematch: 'Rewanż',
      newGame: 'Nowa gra',
      undo: 'Cofnij',
      hint: 'Podpowiedź',
      hintTitle: 'Pokaż najlepszy ruch',
      resign: 'Poddaj',
      resignTitle: 'Poddaj partię',
      confirm: 'Potwierdź',
      previewBanner: (ply, total) =>
        `Podgląd ruchu ${ply}/${total} — kliknij, aby wrócić`,
      premoveQueued: 'Premove ustawiony (PPM anuluje)',
      premoveCancelHint: 'Kliknij prawym przyciskiem, aby anulować premove',
    },
    status: {
      wolfTrapped: 'Wilk schwytany · Owce wygrywają!',
      wolfReachedRank1: 'Linia 1 zdobyta · Wilk wygrywa!',
      sheepTrapped: 'Owce zablokowane · Wilk wygrywa!',
      timeoutSheep: 'Koniec czasu · Owce wygrywają!',
      timeoutWolf: 'Koniec czasu · Wilk wygrywa!',
      resignSheepWin: 'Wilk poddał się · Owce wygrywają!',
      resignWolfWin: 'Owce poddały się · Wilk wygrywa!',
      botThinking: (botName) => `${botName} myśli...`,
      firstMoveSheep: 'Wykonaj pierwszy ruch Owcami',
      firstMoveWolf: 'Wykonaj pierwszy ruch Wilkiem',
      turnSheep: 'Tura: Owce (Białe)',
      turnWolf: 'Tura: Wilk (Czarny)',
    },
    resultSummary: {
      wolfTrapped: 'Wilk otoczony • 1–0 Owce wygrywają',
      wolfReachedRank1: 'Linia 1 zdobyta • 0–1 Wilk wygrywa',
      sheepTrapped: 'Brak ruchów owiec • 0–1 Wilk wygrywa',
      timeoutSheep: 'Koniec czasu • 1–0 Owce wygrywają',
      timeoutWolf: 'Koniec czasu • 0–1 Wilk wygrywa',
      resignSheepWin: 'Poddanie • 1–0 Owce wygrywają',
      resignWolfWin: 'Poddanie • 0–1 Wilk wygrywa',
    },
    chatSystem: {
      welcome:
        'Witamy na lisheep.org! Graj Owcami, aby otoczyć wilka, lub Wilkiem, aby dotrzeć na linię 1.',
      initialBotGreeting: 'Powodzenia! Cztery na jednego, ale i tak się przedrę.',
      newGame: (tcLabel, modeLabel) => `Nowa partia (${tcLabel}, ${modeLabel}).`,
      modeLocal: '2 Graczy lokalnie',
      puzzleLoaded: (rating, title, desc) => `Zagadka #${rating}: „${title}” — ${desc}`,
      puzzleSolved: (title) => `Brawo! Zagadka „${title}” rozwiązana!`,
      puzzleFailed: 'Nie tym razem — spróbuj ponownie lub kliknij Podpowiedź.',
      sheepWon: 'Owce otoczyły wilka — 1–0!',
      wolfReached: 'Wilk przedarł się na linię 1 — 0–1!',
      sheepNoMoves: 'Owce nie mają ruchów — 0–1!',
      timeout: (winner) =>
        `Koniec czasu! ${winner === 'sheep' ? 'Owce wygrywają' : 'Wilk wygrywa'} na czas.`,
      resigned: (resigningSide, winner) =>
        `${resigningSide === 'sheep' ? 'Owce poddały partię' : 'Wilk poddał partię'}. ${
          winner === 'sheep' ? 'Owce wygrywają!' : 'Wilk wygrywa!'
        }`,
      hintSender: 'Podpowiedź',
      botReplies: {
        HI: [
          'Cześć! Zobaczymy, kto dziś rządzi na ciemnych polach.',
          'Hej! Powodzenia na pastwisku.',
        ],
        GL: [
          'Dzięki, nawzajem! Cztery owce na jednego wilka — uczciwy układ?',
          'Powodzenia! Nie zostawiaj dziur w linii.',
        ],
        HF: ['Beeee! Dobrej zabawy!', 'Miłej partii — przekątne już czekają.'],
        U2: ['Dzięki! To będzie ciekawa końcówka.', 'Nawzajem, jedziemy z tym.'],
      },
      genericBotReplies: [
        'Ciekawa taktyka, ale pilnuj skrzydeł.',
        'Na szachownicy nie ma zmiłuj — tylko przekątne.',
        'Stockwolf oblicza ruchy naprzód... beeee!',
        'Dobre posunięcie. Zobaczymy, co dalej.',
      ],
    },
    evalBar: {
      title: (label) => `Ocena silnika Stockwolf: ${label}`,
      ariaLabel: (label) => `Ocena pozycji: ${label}`,
      sheepMate: 'Owce #',
      wolfMate: 'Wilk #',
    },
    board: {
      ariaLabel: 'Szachownica gry Wilki i Owce',
      wolfPiece: 'Wilk',
      sheepPiece: 'Owca',
    },
    modals: {
      close: 'Zamknij okno',
      newGame: {
        title: 'Nowa partia — Wilki i Owce',
        modeLabel: 'Tryb gry',
        modeBot: 'Gra z komputerem (Stockwolf)',
        modeLocal: '2 Graczy (na jednym ekranie)',
        botLevel: 'Poziom bota Stockwolf',
        chooseSide: 'Wybierz stronę',
        timeControl: 'Tempo gry',
        wolfStartSquare: 'Pole startowe Wilka',
        whoStarts: 'Kto zaczyna',
        startButton: 'Rozpocznij partię',
      },
      puzzles: {
        title: 'Zagadki taktyczne — Wilki i Owce',
        subtitle:
          'Rozwiąż klasyczne motywy końcówkowe przeciwko silnikowi Stockwolf (poziom Arcymistrz).',
        solvedBadge: '· Rozwiązana',
      },
      rules: {
        title: 'Zasady gry Wilki i Owce',
        introLead: 'Wilki i Owce',
        introRest:
          '(znane też jako Wilk i owce lub Fox and Hounds) to klasyczna asymetryczna gra strategiczna rozgrywana wyłącznie na ciemnych polach standardowej szachownicy 8×8.',
        movementHeading: 'Ruchy figur',
        sheepRuleLead: '4 Owce (Białe)',
        sheepRuleMid: 'startują na polach',
        sheepRuleBold: 'o jedno pole po przekątnej do przodu',
        sheepRuleEnd: '(w stronę linii 8).',
        wolfRuleLead: '1 Wilk (Czarny)',
        wolfRuleMid: 'startuje na górnej krawędzi (domyślnie d8) i może poruszać się',
        wolfRuleBold: 'o jedno pole po przekątnej w dowolnym kierunku',
        wolfRuleEnd: '— do przodu lub do tyłu.',
        noCaptureLead: 'W tej grze',
        noCaptureBold: 'nie ma bicia ani przeskakiwania',
        noCaptureEnd: 'figur. Pola zajęte stanowią blokadę.',
        winHeading: 'Warunki zwycięstwa',
        sheepWinLead: 'Owce wygrywają',
        sheepWinRest:
          ', gdy całkowicie otoczą wilka i w swojej turze nie ma on żadnego legalnego ruchu.',
        wolfWinLead: 'Wilk wygrywa',
        wolfWinMid: ', gdy przedrze się przez linię owiec i dotrze na dowolne pole',
        wolfWinBold: 'linii 1',
        wolfWinEnd: '(lub gdy owce stracą możliwość wykonania jakiegokolwiek ruchu).',
        uiTip:
          'Wskazówka: możesz przesuwać figury kliknięciem lub przeciągnięciem, ustawiać premove w turze przeciwnika (fioletowe pola) oraz rysować zielone strzałki prawym przyciskiem myszy.',
      },
      settings: {
        title: 'Ustawienia',
        language: 'Język interfejsu',
        boardTheme: 'Motyw szachownicy',
        sound: 'Dźwięki ruchów (drewniane)',
        legalMoves: 'Podświetlaj legalne pola',
        coords: 'Współrzędne na szachownicy (a–h, 1–8)',
        premoves: 'Premoves (ruch w turze przeciwnika)',
        animations: 'Płynne animacje ruchów figur',
      },
    },
    analysis: {
      panelTitle: 'Analiza komputerowa',
      requestButton: 'Analiza partii',
      reanalyzeButton: 'Przelicz ponownie',
      analyzingProgress: (done, total) => `Analizowanie ${done}/${total}...`,
      accuracy: 'Dokładność',
      inaccuracies: 'Niedokładności',
      mistakes: 'Błędy',
      blunders: 'Poważne błędy',
      acpl: 'Śr. strata',
      bestMove: 'Najlepszy ruch',
      playedMove: 'Zagrany',
      noMovesToAnalyze: 'Zagraj kilka ruchów, aby przeanalizować partię.',
      nextMistake: 'Następny błąd',
      noMistakes: 'Brak błędów!',
      chartTitle: 'Wykres oceny pozycji (kliknij ruch)',
      startPos: 'Pozycja początkowa',
      classifications: {
        best: 'Najlepszy',
        good: 'Dobry',
        inaccuracy: 'Niedokładność',
        mistake: 'Błąd',
        blunder: 'Poważny błąd',
      },
    },
    puzzles: {
      'corner-trap-1': {
        title: 'Zatrzask w narożniku',
        description:
          'Owce na ruchu. Zamknij wilkowi ostatnią drogę ucieczki w jednym ruchu.',
        hint: 'Sprawdź jedyne wolne pole powyżej wilka na kolumnie b.',
      },
      'edge-mate-2': {
        title: 'Pułapka na bandzie',
        description:
          'Owce na ruchu. Zmuś wilka do wejścia na linię 8 i zamknij go w dwóch ruchach.',
        hint: 'Najpierw odetnij zejście na pole h6.',
      },
      'wolf-breakthrough': {
        title: 'Przełamanie przez e3',
        description:
          'Wilk na ruchu. Wykorzystaj lukę w formacji owiec i przedrzyj się na linię 1.',
        hint: 'Wejdź w szczelinę na e3 — samotna owca na e1 nie zdoła zasłonić obu pól d2 i f2.',
      },
      'flank-squeeze': {
        title: 'Kleszcze na skrzydle',
        description:
          'Owce na ruchu. Utrzymaj szczelny front i zepchnij wilka bez drogi odwrotu.',
        hint: 'Zablokuj zejście po przekątnej w stronę centrum, zanim wilk minie owcę na e4.',
      },
      'wolf-sidestep': {
        title: 'Obejście lewą flanką',
        description:
          'Wilk na ruchu. Owce wyszły zbyt daleko na prawym skrzydle — znajdź drogę na linię 1.',
        hint: 'Kieruj się w dół na b4, a następnie wykorzystaj brak asekuracji po lewej stronie.',
      },
      'phalanx-endgame': {
        title: 'Mur czterech owiec',
        description:
          'Owce na ruchu. Klasyczna końcówka: doprowadź równą falangę do schwytania wilka.',
        hint: 'Przesuwaj owce równo po jednej linii w górę, pilnując by nie otworzyć dziury na skraju.',
      },
    },
  },
  en: {
    langName: 'English',
    nav: {
      ariaLabel: 'Main navigation',
      play: 'Play',
      puzzles: 'Puzzles',
      analysis: 'Analysis',
      rules: 'Rules',
      settings: 'Settings',
      newGame: 'New game',
    },
    sides: {
      sheep: 'Sheep',
      wolf: 'Wolf',
      sheepWhite: 'Sheep (White)',
      wolfBlack: 'Wolf (Black)',
      fourSheep: '4 Sheep',
      oneWolf: '1 Wolf',
      sheepGoal: 'Trap the wolf',
      wolfGoal: 'Reach rank 1',
    },
    botLabels: {
      1: 'Easy',
      2: 'Medium',
      3: 'Hard',
      4: 'Perfect',
    },
    boardThemes: {
      brown: 'Brown (Classic)',
      green: 'Tournament Green',
      blue: 'Blue',
      slate: 'Slate',
    },
    timeCategories: {
      Bullet: 'Bullet',
      Blitz: 'Blitz',
      Rapid: 'Rapid',
      'Bez zegara': 'Unlimited',
    },
    players: {
      you: 'Anonymous (You)',
      player1Sheep: 'Player 1 (Sheep)',
      player2Wolf: 'Player 2 (Wolf)',
    },
    sidebar: {
      puzzleLabel: 'Puzzle',
      vsBot: 'vs Computer',
      twoPlayers: '2 Players',
      gameSubtitle: 'Wolves & Sheep · now',
      nextPuzzle: 'Next',
      backToGame: 'Back to game',
      chatTitle: 'Chat room',
      chatToggleAria: 'Toggle chat',
      chatMuted: 'Chat is muted',
      chatPlaceholder: 'Please be nice in the chat!',
      chatDisabledPlaceholder: 'Chat disabled',
      youSender: 'You',
    },
    movePanel: {
      flipBoard: 'Flip board (F)',
      firstPosition: 'First position',
      prevMove: 'Previous move',
      nextMove: 'Next move',
      lastMove: 'Last move',
      noMoves: 'No moves yet',
      noMovesHint: 'Click or drag a piece along dark squares',
      rematch: 'Rematch',
      newGame: 'New game',
      undo: 'Takeback',
      hint: 'Hint',
      hintTitle: 'Show best move',
      resign: 'Resign',
      resignTitle: 'Resign game',
      confirm: 'Confirm',
      previewBanner: (ply, total) =>
        `Viewing move ${ply}/${total} — click to return`,
      premoveQueued: 'Premove queued (right-click to cancel)',
      premoveCancelHint: 'Right-click to cancel premove',
    },
    status: {
      wolfTrapped: 'Wolf trapped · Sheep win!',
      wolfReachedRank1: 'Rank 1 reached · Wolf wins!',
      sheepTrapped: 'Sheep blocked · Wolf wins!',
      timeoutSheep: 'Time out · Sheep win!',
      timeoutWolf: 'Time out · Wolf wins!',
      resignSheepWin: 'Wolf resigned · Sheep win!',
      resignWolfWin: 'Sheep resigned · Wolf wins!',
      botThinking: (botName) => `${botName} is thinking...`,
      firstMoveSheep: 'Make the first move as Sheep',
      firstMoveWolf: 'Make the first move as Wolf',
      turnSheep: 'Turn: Sheep (White)',
      turnWolf: 'Turn: Wolf (Black)',
    },
    resultSummary: {
      wolfTrapped: 'Wolf trapped • 1–0 Sheep win',
      wolfReachedRank1: 'Rank 1 reached • 0–1 Wolf wins',
      sheepTrapped: 'Sheep have no moves • 0–1 Wolf wins',
      timeoutSheep: 'Time out • 1–0 Sheep win',
      timeoutWolf: 'Time out • 0–1 Wolf wins',
      resignSheepWin: 'Resignation • 1–0 Sheep win',
      resignWolfWin: 'Resignation • 0–1 Wolf wins',
    },
    chatSystem: {
      welcome:
        'Welcome to lisheep.org! Play Sheep to trap the wolf, or Wolf to break through to rank 1.',
      initialBotGreeting: 'Good luck! Four against one, and I will still slip through.',
      newGame: (tcLabel, modeLabel) => `New game (${tcLabel}, ${modeLabel}).`,
      modeLocal: '2 Players local',
      puzzleLoaded: (rating, title, desc) => `Puzzle #${rating}: “${title}” — ${desc}`,
      puzzleSolved: (title) => `Well done! Puzzle “${title}” solved!`,
      puzzleFailed: 'Not quite — try again or click Hint.',
      sheepWon: 'Sheep trapped the wolf — 1–0!',
      wolfReached: 'Wolf reached rank 1 — 0–1!',
      sheepNoMoves: 'Sheep have no legal moves — 0–1!',
      timeout: (winner) =>
        `Time out! ${winner === 'sheep' ? 'Sheep win' : 'Wolf wins'} on time.`,
      resigned: (resigningSide, winner) =>
        `${resigningSide === 'sheep' ? 'Sheep resigned' : 'Wolf resigned'}. ${
          winner === 'sheep' ? 'Sheep win!' : 'Wolf wins!'
        }`,
      hintSender: 'Hint',
      botReplies: {
        HI: [
          'Hi! Let’s see who owns the dark squares today.',
          'Hey! Good luck on the pasture.',
        ],
        GL: [
          'Thanks, you too! Four sheep vs one wolf — fair fight?',
          'Good luck! Watch for gaps in your wall.',
        ],
        HF: ['Baaaa! Have fun!', 'Enjoy the game — the diagonals await.'],
        U2: ['Thanks! This should be a sharp endgame.', 'You too, let’s go.'],
      },
      genericBotReplies: [
        'Interesting plan, but watch the flanks.',
        'No mercy on the dark squares.',
        'Stockwolf is calculating ahead... baaaa!',
        'Nice move. Let’s see what happens next.',
      ],
    },
    evalBar: {
      title: (label) => `Stockwolf evaluation: ${label}`,
      ariaLabel: (label) => `Position evaluation: ${label}`,
      sheepMate: 'Sheep #',
      wolfMate: 'Wolf #',
    },
    board: {
      ariaLabel: 'Wolves and Sheep game board',
      wolfPiece: 'Wolf',
      sheepPiece: 'Sheep',
    },
    modals: {
      close: 'Close dialog',
      newGame: {
        title: 'New game — Wolves & Sheep',
        modeLabel: 'Game mode',
        modeBot: 'Play vs Computer (Stockwolf)',
        modeLocal: '2 Players (same screen)',
        botLevel: 'Stockwolf strength',
        chooseSide: 'Choose side',
        timeControl: 'Time control',
        wolfStartSquare: 'Wolf starting square',
        whoStarts: 'First to move',
        startButton: 'Start game',
      },
      puzzles: {
        title: 'Tactical puzzles — Wolves & Sheep',
        subtitle:
          'Solve classic endgame motifs against Stockwolf (Grandmaster level).',
        solvedBadge: '· Solved',
      },
      rules: {
        title: 'How to play Wolves & Sheep',
        introLead: 'Wolves & Sheep',
        introRest:
          '(also known as Fox and Hounds) is a classic asymmetric strategy game played exclusively on the dark squares of an 8×8 chessboard.',
        movementHeading: 'Piece movement',
        sheepRuleLead: '4 Sheep (White)',
        sheepRuleMid: 'start on',
        sheepRuleBold: 'one square diagonally forward',
        sheepRuleEnd: '(toward rank 8).',
        wolfRuleLead: '1 Wolf (Black)',
        wolfRuleMid: 'starts on the top edge (default d8) and moves',
        wolfRuleBold: 'one square diagonally in any direction',
        wolfRuleEnd: '— forward or backward.',
        noCaptureLead: 'There are',
        noCaptureBold: 'no captures or jumps',
        noCaptureEnd: 'in this game. Occupied squares simply block movement.',
        winHeading: 'Winning conditions',
        sheepWinLead: 'Sheep win',
        sheepWinRest:
          ' by completely surrounding the wolf so it has no legal moves on its turn.',
        wolfWinLead: 'Wolf wins',
        wolfWinMid: ' by breaking past the sheep and reaching any square on ',
        wolfWinBold: 'rank 1',
        wolfWinEnd: ' (or if the sheep run out of legal moves).',
        uiTip:
          'Tip: click or drag pieces to move, queue premoves on your opponent’s turn (purple squares), and right-click drag to draw green tactical arrows — just like Lichess.',
      },
      settings: {
        title: 'Settings',
        language: 'Interface language',
        boardTheme: 'Board theme',
        sound: 'Move sounds (wood)',
        legalMoves: 'Highlight legal moves',
        coords: 'Board coordinates (a–h, 1–8)',
        premoves: 'Premoves (queue move on opponent’s turn)',
        animations: 'Smooth piece slide animations',
      },
    },
    analysis: {
      panelTitle: 'Computer analysis',
      requestButton: 'Request analysis',
      reanalyzeButton: 'Re-analyze',
      analyzingProgress: (done, total) => `Analyzing ${done}/${total}...`,
      accuracy: 'Accuracy',
      inaccuracies: 'Inaccuracies',
      mistakes: 'Mistakes',
      blunders: 'Blunders',
      acpl: 'Avg loss',
      bestMove: 'Best move',
      playedMove: 'Played',
      noMovesToAnalyze: 'Play a few moves to analyze the game.',
      nextMistake: 'Next mistake',
      noMistakes: 'No mistakes!',
      chartTitle: 'Evaluation graph (click a move)',
      startPos: 'Starting position',
      classifications: {
        best: 'Best',
        good: 'Good',
        inaccuracy: 'Inaccuracy',
        mistake: 'Mistake',
        blunder: 'Blunder',
      },
    },
    puzzles: {
      'corner-trap-1': {
        title: 'Corner Snare',
        description:
          'Sheep to move. Cut off the wolf’s last escape square in one move.',
        hint: 'Check the only open square above the wolf on the b-file.',
      },
      'edge-mate-2': {
        title: 'Edge Trap',
        description:
          'Sheep to move. Force the wolf onto rank 8 and trap it in two moves.',
        hint: 'First cut off the downward escape to h6.',
      },
      'wolf-breakthrough': {
        title: 'Breakthrough on e3',
        description:
          'Wolf to move. Exploit the gap in the sheep wall and break through to rank 1.',
        hint: 'Step into the gap at e3 — the lone sheep on e1 cannot cover both d2 and f2.',
      },
      'flank-squeeze': {
        title: 'Flank Pincer',
        description:
          'Sheep to move. Keep a tight front and push the wolf into a dead end.',
        hint: 'Block the diagonal toward the center before the wolf slips past e4.',
      },
      'wolf-sidestep': {
        title: 'Left-Flank Sidestep',
        description:
          'Wolf to move. The sheep overextended on the right wing — find the path to rank 1.',
        hint: 'Head down to b4, then exploit the lack of support on the left side.',
      },
      'phalanx-endgame': {
        title: 'Four-Sheep Phalanx',
        description:
          'Sheep to move. Classic endgame: advance an even phalanx to trap the wolf.',
        hint: 'Advance the sheep evenly rank by rank without leaving an edge gap.',
      },
    },
  },
};

export function getResultSummaryText(result: GameResult, t: Translations): string {
  if (result.reason === 'wolf_trapped') return t.resultSummary.wolfTrapped;
  if (result.reason === 'wolf_reached_rank_1') return t.resultSummary.wolfReachedRank1;
  if (result.reason === 'sheep_trapped') return t.resultSummary.sheepTrapped;
  if (result.reason === 'timeout') {
    return result.winner === 'sheep'
      ? t.resultSummary.timeoutSheep
      : t.resultSummary.timeoutWolf;
  }
  return result.winner === 'sheep'
    ? t.resultSummary.resignSheepWin
    : t.resultSummary.resignWolfWin;
}
