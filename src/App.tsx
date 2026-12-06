import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnalysisPanel } from './components/AnalysisPanel';
import { Board, Premove } from './components/Board';
import { EvalBar } from './components/EvalBar';
import { ChatMessage, LeftSidebar } from './components/LeftSidebar';
import {
  NewGameModal,
  PuzzlesModal,
  RulesModal,
  SettingsModal,
} from './components/Modals';
import { MovePanel } from './components/MovePanel';
import {
  BOARD_THEMES,
  BoardThemeId,
  DEFAULT_GAME_CONFIG,
  GameConfig,
} from './config/gameConfig';
import { GameAnalysis } from './engine/analysis';
import { analyzeGameAsync, searchBestMoveAsync } from './engine/engineClient';
import { PUZZLES, PuzzleDef } from './engine/puzzles';
import {
  BOT_PROFILES,
  GamePosition,
  GameResult,
  Move,
  Side,
  applyMove,
  checkGameResult,
  clonePosition,
  createInitialPosition,
  evaluatePosition,
  getLegalMovesForSquare,
  sameSquare,
} from './engine/wolfSheepEngine';
import { Language, TRANSLATIONS } from './i18n/translations';
import {
  UserPreferences,
  loadPreferences,
  savePreferences,
} from './utils/preferences';
import {
  playGameEndSound,
  playLowTimeSound,
  playMoveSound,
  playPremoveSound,
} from './utils/sound';

type ActiveModal = 'newGame' | 'puzzles' | 'rules' | 'settings' | null;

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const t = TRANSLATIONS[prefs.language];

  // Persist preferences & keep <html lang> in sync
  useEffect(() => {
    savePreferences(prefs);
    document.documentElement.lang = prefs.language;
  }, [prefs]);

  const updatePref = useCallback(
    <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
      setPrefs((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const [config, setConfig] = useState<GameConfig>(DEFAULT_GAME_CONFIG);
  const [activePuzzle, setActivePuzzle] = useState<PuzzleDef | null>(null);
  const [solvedPuzzles, setSolvedPuzzles] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('lisheep_solved_puzzles');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Core game history state
  const [history, setHistory] = useState<GamePosition[]>(() => [
    createInitialPosition(DEFAULT_GAME_CONFIG.wolfStartCol, DEFAULT_GAME_CONFIG.firstTurn),
  ]);
  const [moves, setMoves] = useState<Move[]>([]);
  const [viewPly, setViewPly] = useState<number>(0);
  const [result, setResult] = useState<GameResult | null>(null);
  const [isBotThinking, setIsBotThinking] = useState<boolean>(false);
  const [premove, setPremove] = useState<Premove | null>(null);

  // Clocks (in seconds, float for tenths below 20s)
  const [clocks, setClocks] = useState<{ sheep: number; wolf: number }>({
    sheep: DEFAULT_GAME_CONFIG.timeControl.initialSeconds,
    wolf: DEFAULT_GAME_CONFIG.timeControl.initialSeconds,
  });
  const lowTimeAlertedRef = useRef<{ sheep: boolean; wolf: boolean }>({
    sheep: false,
    wolf: false,
  });

  // UI & Analysis state
  const [flipped, setFlipped] = useState<boolean>(false);
  const [analysisEnabled, setAnalysisEnabled] = useState<boolean>(false);
  const [liveEval, setLiveEval] = useState<{ score: number; bestMove: Move | null }>({
    score: 0,
    bestMove: null,
  });
  const [gameAnalysis, setGameAnalysis] = useState<GameAnalysis | null>(null);
  const [isAnalyzingGame, setIsAnalyzingGame] = useState<boolean>(false);
  const [analysisProgress, setAnalysisProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const analysisRunIdRef = useRef<number>(0);

  const [hintMove, setHintMove] = useState<Move | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const initialT = TRANSLATIONS[loadPreferences().language];
    return [
      {
        id: 'init-1',
        sender: 'System',
        text: initialT.chatSystem.welcome,
        kind: 'system',
      },
      {
        id: 'init-2',
        sender: 'Stockwolf Lvl 2',
        text: initialT.chatSystem.initialBotGreeting,
        kind: 'bot',
      },
    ];
  });

  const livePosition = history[history.length - 1];
  const displayedPosition = history[viewPly] ?? livePosition;
  const displayedLastMove = viewPly > 0 ? moves[viewPly - 1] ?? null : null;

  const isUnlimitedClock =
    activePuzzle !== null || config.timeControl.initialSeconds === 0;
  const isVsBot = activePuzzle !== null || config.mode === 'bot';
  const humanSide: Side = activePuzzle ? activePuzzle.playerSide : config.playerSide;

  const botProfile = activePuzzle
    ? BOT_PROFILES[4]
    : BOT_PROFILES[config.botDifficulty];

  // Clear premove whenever premoves are disabled or game ends
  useEffect(() => {
    if (!prefs.premovesEnabled || result) {
      setPremove(null);
    }
  }, [prefs.premovesEnabled, result]);

  const handleSetPremove = useCallback(
    (next: Premove | null) => {
      setPremove(next);
      if (next) {
        playPremoveSound(prefs.soundEnabled);
      }
    },
    [prefs.soundEnabled]
  );

  // Async Web Worker evaluation for the currently displayed position when EvalBar is visible
  const showEvalBar = analysisEnabled || gameAnalysis !== null;
  const analyzedPly =
    gameAnalysis && viewPly >= 0 && viewPly < gameAnalysis.plies.length
      ? gameAnalysis.plies[viewPly]
      : null;

  useEffect(() => {
    if (!showEvalBar) return;
    // If full-game analysis already evaluated this exact ply, use it immediately
    if (analyzedPly) {
      setLiveEval({
        score: analyzedPly.evalAfter,
        bestMove: null,
      });
      return;
    }

    let cancelled = false;
    const outcome = checkGameResult(displayedPosition);
    if (outcome) {
      setLiveEval({
        score: outcome.winner === 'sheep' ? 10000 : -10000,
        bestMove: null,
      });
      return;
    }

    searchBestMoveAsync(displayedPosition, 5, 0, true).then((res) => {
      if (cancelled) return;
      setLiveEval({
        score: Number.isFinite(res.score) ? res.score : evaluatePosition(displayedPosition),
        bestMove: res.bestMove,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [showEvalBar, analyzedPly, displayedPosition]);

  const appendChat = useCallback((sender: string, text: string, kind: ChatMessage['kind']) => {
    setChatMessages((prev) => [...prev.slice(-40), { id: makeId(), sender, text, kind }]);
  }, []);

  const resetAnalysis = useCallback(() => {
    analysisRunIdRef.current++;
    setGameAnalysis(null);
    setIsAnalyzingGame(false);
    setAnalysisProgress(null);
  }, []);

  // Start a fresh standard game
  const startNewGame = useCallback(
    (nextConfig: GameConfig) => {
      setActivePuzzle(null);
      setConfig(nextConfig);
      const initPos = createInitialPosition(
        nextConfig.wolfStartCol,
        nextConfig.firstTurn
      );
      setHistory([initPos]);
      setMoves([]);
      setViewPly(0);
      setResult(null);
      setHintMove(null);
      setPremove(null);
      setIsBotThinking(false);
      resetAnalysis();
      setClocks({
        sheep: nextConfig.timeControl.initialSeconds,
        wolf: nextConfig.timeControl.initialSeconds,
      });
      lowTimeAlertedRef.current = { sheep: false, wolf: false };
      setFlipped(nextConfig.mode === 'bot' && nextConfig.playerSide === 'wolf');

      const modeLabel =
        nextConfig.mode === 'bot'
          ? `vs ${BOT_PROFILES[nextConfig.botDifficulty].name}`
          : t.chatSystem.modeLocal;
      appendChat(
        'System',
        t.chatSystem.newGame(nextConfig.timeControl.label, modeLabel),
        'system'
      );
    },
    [appendChat, resetAnalysis, t]
  );

  // Load a curated tactical puzzle
  const startPuzzle = useCallback(
    (puzzle: PuzzleDef) => {
      setActivePuzzle(puzzle);
      setHistory([clonePosition(puzzle.position)]);
      setMoves([]);
      setViewPly(0);
      setResult(null);
      setHintMove(null);
      setPremove(null);
      setIsBotThinking(false);
      resetAnalysis();
      setClocks({ sheep: 0, wolf: 0 });
      setFlipped(puzzle.playerSide === 'wolf');
      const copy = t.puzzles[puzzle.id];
      appendChat(
        'System',
        t.chatSystem.puzzleLoaded(
          puzzle.rating,
          copy?.title ?? puzzle.title,
          copy?.description ?? puzzle.description
        ),
        'system'
      );
    },
    [appendChat, resetAnalysis, t]
  );

  const handleNextPuzzle = useCallback(() => {
    if (!activePuzzle) return;
    const idx = PUZZLES.findIndex((p) => p.id === activePuzzle.id);
    const next = PUZZLES[(idx + 1) % PUZZLES.length];
    startPuzzle(next);
  }, [activePuzzle, startPuzzle]);

  // Execute a move on the live position
  const commitMove = useCallback(
    (move: Move) => {
      const nextPos = applyMove(livePosition, move);
      const gameOutcome = checkGameResult(nextPos);
      const nextPly = moves.length + 1;

      setHistory((prevHist) => [...prevHist, nextPos]);
      setMoves((prevMoves) => [...prevMoves, move]);
      setViewPly(nextPly);
      setHintMove(null);
      resetAnalysis();

      // Add increment to side that just moved (after first move)
      if (!isUnlimitedClock && config.timeControl.incrementSeconds > 0 && history.length >= 2) {
        setClocks((c) => ({
          ...c,
          [move.side]: c[move.side] + config.timeControl.incrementSeconds,
        }));
      }

      if (gameOutcome) {
        setResult(gameOutcome);
        setPremove(null);
        const didHumanWin = !isVsBot || gameOutcome.winner === humanSide;
        playGameEndSound(prefs.soundEnabled, didHumanWin);

        if (activePuzzle) {
          const copy = t.puzzles[activePuzzle.id];
          if (gameOutcome.winner === activePuzzle.playerSide) {
            setSolvedPuzzles((prev) => {
              if (prev.includes(activePuzzle.id)) return prev;
              const next = [...prev, activePuzzle.id];
              try {
                localStorage.setItem('lisheep_solved_puzzles', JSON.stringify(next));
              } catch {
                // Ignore storage errors
              }
              return next;
            });
            appendChat(
              'System',
              t.chatSystem.puzzleSolved(copy?.title ?? activePuzzle.title),
              'system'
            );
          } else {
            appendChat('System', t.chatSystem.puzzleFailed, 'system');
          }
        } else {
          const winText =
            gameOutcome.winner === 'sheep'
              ? t.chatSystem.sheepWon
              : gameOutcome.reason === 'wolf_reached_rank_1'
                ? t.chatSystem.wolfReached
                : t.chatSystem.sheepNoMoves;
          appendChat('System', winText, 'system');
        }
      } else {
        playMoveSound(prefs.soundEnabled);
      }
    },
    [
      activePuzzle,
      appendChat,
      config.timeControl.incrementSeconds,
      history.length,
      humanSide,
      isUnlimitedClock,
      isVsBot,
      livePosition,
      moves.length,
      prefs.soundEnabled,
      resetAnalysis,
      t,
    ]
  );

  // Execute queued premove as soon as it becomes the human's turn
  useEffect(() => {
    if (!premove || !isVsBot || result) return;
    if (livePosition.turn !== humanSide) return;

    const legal = getLegalMovesForSquare(livePosition, premove.from);
    const matched = legal.find((m) => sameSquare(m.to, premove.to));
    setPremove(null);

    if (matched) {
      const timer = window.setTimeout(() => {
        commitMove(matched);
      }, 45);
      return () => window.clearTimeout(timer);
    }
  }, [premove, isVsBot, result, livePosition, humanSide, commitMove]);

  // Bot turn scheduler (runs search asynchronously in Web Worker)
  useEffect(() => {
    if (!isVsBot || result) return;
    if (livePosition.turn === humanSide) return;

    let cancelled = false;
    setIsBotThinking(true);
    const minDelay = activePuzzle ? 320 : 380 + Math.floor(Math.random() * 200);
    const startedAt = performance.now();

    let timerId: number | null = null;

    searchBestMoveAsync(
      livePosition,
      botProfile.depth,
      botProfile.noise,
      Boolean(botProfile.perfect)
    ).then((search) => {
      if (cancelled) return;
      const elapsed = performance.now() - startedAt;
      const remaining = Math.max(0, minDelay - elapsed);

      timerId = window.setTimeout(() => {
        if (cancelled) return;
        setIsBotThinking(false);
        if (search.bestMove) {
          commitMove(search.bestMove);
        }
      }, remaining);
    });

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
      setIsBotThinking(false);
    };
  }, [
    isVsBot,
    result,
    livePosition,
    humanSide,
    activePuzzle,
    botProfile.depth,
    botProfile.noise,
    botProfile.perfect,
    commitMove,
  ]);

  // Real-time countdown clock (ticks only after the first move has been played)
  const isClockRunning = !isUnlimitedClock && !result && moves.length > 0;

  useEffect(() => {
    if (!isClockRunning) return;

    const activeSide = livePosition.turn;
    let lastTick = performance.now();

    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastTick) / 1000;
      lastTick = now;

      setClocks((prev) => {
        const nextVal = Math.max(0, prev[activeSide] - dt);

        if (nextVal <= 10 && nextVal > 0 && !lowTimeAlertedRef.current[activeSide]) {
          lowTimeAlertedRef.current[activeSide] = true;
          playLowTimeSound(prefs.soundEnabled);
        }

        if (nextVal <= 0) {
          const winner: Side = activeSide === 'sheep' ? 'wolf' : 'sheep';
          setResult({ winner, reason: 'timeout' });
          playGameEndSound(prefs.soundEnabled, !isVsBot || winner === humanSide);
          appendChat('System', t.chatSystem.timeout(winner), 'system');
        }

        return { ...prev, [activeSide]: nextVal };
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [
    isClockRunning,
    livePosition.turn,
    prefs.soundEnabled,
    isVsBot,
    humanSide,
    appendChat,
    t,
  ]);

  // Keyboard shortcuts (ArrowLeft, ArrowRight, Home/Up, End/Down, F to flip)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || activeModal !== null) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setViewPly((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setViewPly((p) => Math.min(moves.length, p + 1));
      } else if (e.key === 'Home' || e.key === 'ArrowUp') {
        e.preventDefault();
        setViewPly(0);
      } else if (e.key === 'End' || e.key === 'ArrowDown') {
        e.preventDefault();
        setViewPly(moves.length);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFlipped((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moves.length, activeModal]);

  const handleRequestAnalysis = useCallback(() => {
    if (moves.length === 0 || isAnalyzingGame) return;
    const runId = ++analysisRunIdRef.current;
    setIsAnalyzingGame(true);
    setAnalysisEnabled(true);
    setAnalysisProgress({ done: 0, total: history.length });

    analyzeGameAsync(history, moves, 6, (done, total) => {
      if (analysisRunIdRef.current !== runId) return;
      setAnalysisProgress({ done, total });
    }).then((analysis) => {
      if (analysisRunIdRef.current !== runId) return;
      setGameAnalysis(analysis);
      setIsAnalyzingGame(false);
      setAnalysisProgress(null);
    });
  }, [history, moves, isAnalyzingGame]);

  const handleUndo = () => {
    if (moves.length === 0 || result || isBotThinking) return;
    const stepsBack =
      isVsBot && livePosition.turn === humanSide && moves.length >= 2 ? 2 : 1;
    const nextHistory = history.slice(0, Math.max(1, history.length - stepsBack));
    const nextMoves = moves.slice(0, Math.max(0, moves.length - stepsBack));
    setHistory(nextHistory);
    setMoves(nextMoves);
    setViewPly(nextMoves.length);
    setHintMove(null);
    setPremove(null);
    resetAnalysis();
  };

  const handleHint = () => {
    if (result || isBotThinking) return;
    const targetPos = displayedPosition;
    searchBestMoveAsync(targetPos, 6, 0, true).then((search) => {
      if (search.bestMove) {
        setHintMove(search.bestMove);
        if (activePuzzle) {
          const copy = t.puzzles[activePuzzle.id];
          appendChat(
            t.chatSystem.hintSender,
            copy?.hint ?? activePuzzle.hint,
            'system'
          );
        }
      }
    });
  };

  const handleResign = () => {
    if (result) return;
    const resigningSide = isVsBot ? humanSide : livePosition.turn;
    const winner: Side = resigningSide === 'sheep' ? 'wolf' : 'sheep';
    setResult({ winner, reason: 'resignation' });
    setPremove(null);
    playGameEndSound(prefs.soundEnabled, false);
    appendChat('System', t.chatSystem.resigned(resigningSide, winner), 'system');
  };

  const handleRematch = () => {
    if (activePuzzle) {
      startPuzzle(activePuzzle);
    } else {
      startNewGame(config);
    }
  };

  const handleSendChat = (text: string) => {
    appendChat(t.sidebar.youSender, text, 'user');
    if (isVsBot) {
      const upper = text.trim().toUpperCase();
      const pool = t.chatSystem.botReplies[upper] ?? t.chatSystem.genericBotReplies;
      const reply = pool[Math.floor(Math.random() * pool.length)];
      window.setTimeout(() => {
        appendChat(botProfile.name, reply, 'bot');
      }, 550);
    }
  };

  // Player display metadata
  const sheepName = isVsBot
    ? humanSide === 'sheep'
      ? t.players.you
      : `${botProfile.name} (${botProfile.rating})`
    : t.players.player1Sheep;

  const wolfName = isVsBot
    ? humanSide === 'wolf'
      ? t.players.you
      : `${botProfile.name} (${botProfile.rating})`
    : t.players.player2Wolf;

  const topSide: Side = flipped ? 'sheep' : 'wolf';
  const bottomSide: Side = flipped ? 'wolf' : 'sheep';

  const topPlayer = {
    name: topSide === 'sheep' ? sheepName : wolfName,
    side: topSide,
    subtitle: topSide === 'sheep' ? t.sides.fourSheep : t.sides.oneWolf,
  };
  const bottomPlayer = {
    name: bottomSide === 'sheep' ? sheepName : wolfName,
    side: bottomSide,
    subtitle: bottomSide === 'sheep' ? t.sides.fourSheep : t.sides.oneWolf,
  };

  const canUserInteract =
    !result &&
    viewPly === moves.length &&
    !isBotThinking &&
    (!isVsBot || livePosition.turn === humanSide);

  const canPremove =
    prefs.premovesEnabled &&
    isVsBot &&
    !result &&
    viewPly === moves.length &&
    livePosition.turn !== humanSide;

  const statusBanner = (() => {
    if (result) {
      if (result.reason === 'wolf_trapped') return t.status.wolfTrapped;
      if (result.reason === 'wolf_reached_rank_1') return t.status.wolfReachedRank1;
      if (result.reason === 'sheep_trapped') return t.status.sheepTrapped;
      if (result.reason === 'timeout') {
        return result.winner === 'sheep'
          ? t.status.timeoutSheep
          : t.status.timeoutWolf;
      }
      return result.winner === 'sheep'
        ? t.status.resignSheepWin
        : t.status.resignWolfWin;
    }
    if (isBotThinking) return t.status.botThinking(botProfile.name);
    if (moves.length === 0) {
      return livePosition.turn === 'sheep'
        ? t.status.firstMoveSheep
        : t.status.firstMoveWolf;
    }
    return livePosition.turn === 'sheep' ? t.status.turnSheep : t.status.turnWolf;
  })();

  const displayedHint = hintMove ?? (analysisEnabled && !gameAnalysis ? liveEval.bestMove : null);

  // When stepping through an analyzed mistake/blunder, show the engine's best move arrow
  const analysisBestArrow =
    analyzedPly &&
    viewPly > 0 &&
    analyzedPly.bestMoveBefore &&
    (analyzedPly.classification === 'inaccuracy' ||
      analyzedPly.classification === 'mistake' ||
      analyzedPly.classification === 'blunder')
      ? analyzedPly.bestMoveBefore
      : null;

  const showAnalysisPanel =
    result !== null || analysisEnabled || gameAnalysis !== null || isAnalyzingGame;

  return (
    <div className="flex min-h-screen flex-col bg-[#161512] text-[#bababa]">
      {/* Lichess-faithful 3-zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#252320] bg-[#161512]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[54px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => {
              if (activePuzzle) startNewGame(config);
              else setViewPly(moves.length);
            }}
            className="shrink-0 whitespace-nowrap text-[24px] leading-none font-light tracking-[-0.02em] text-[#e4e2df] transition-colors hover:text-white"
          >
            lisheep<span className="text-[#878480]">.org</span>
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label={t.nav.ariaLabel}
            className="hidden items-center gap-6 text-[13.5px] font-medium text-[#b5b3af] md:flex"
          >
            <button
              type="button"
              onClick={() => setActiveModal('newGame')}
              className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white"
            >
              {t.nav.play}
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('puzzles')}
              className={`shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white ${
                activePuzzle ? 'text-[#3692e7]' : ''
              }`}
            >
              {t.nav.puzzles}
            </button>
            <button
              type="button"
              onClick={() => setAnalysisEnabled((v) => !v)}
              className={`shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white ${
                analysisEnabled ? 'text-[#7ab82d]' : ''
              }`}
            >
              {t.nav.analysis}
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('rules')}
              className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white"
            >
              {t.nav.rules}
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('settings')}
              className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white"
            >
              {t.nav.settings}
            </button>
          </nav>

          {/* Zone 3: Language Switcher + Primary CTA */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div
              className="flex overflow-hidden rounded-[3px] border border-[#34312d] bg-[#211f1c] text-[11.5px] font-semibold"
              role="group"
              aria-label={t.modals.settings.language}
            >
              {(['pl', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => updatePref('language', lang)}
                  className={`px-2 py-1.5 uppercase transition-colors ${
                    prefs.language === lang
                      ? 'bg-[#35322e] text-white'
                      : 'text-[#878480] hover:text-[#d8d6d3]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveModal('newGame')}
              className="shrink-0 whitespace-nowrap rounded-[3px] bg-[#3692e7] px-4 py-2 text-[13px] font-semibold tracking-wide text-white shadow-[0_1px_4px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#2881d4]"
            >
              {t.nav.newGame}
            </button>
          </div>
        </div>

        {/* Mobile compact nav strip */}
        <div className="flex items-center justify-around border-t border-[#24221f] px-2 py-1.5 text-[12.5px] font-medium text-[#a9a7a3] md:hidden">
          <button
            type="button"
            onClick={() => setActiveModal('puzzles')}
            className={`px-2 py-1 whitespace-nowrap ${activePuzzle ? 'text-[#3692e7]' : ''}`}
          >
            {t.nav.puzzles}
          </button>
          <button
            type="button"
            onClick={() => setAnalysisEnabled((v) => !v)}
            className={`px-2 py-1 whitespace-nowrap ${analysisEnabled ? 'text-[#7ab82d]' : ''}`}
          >
            {t.nav.analysis}
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('rules')}
            className="px-2 py-1 whitespace-nowrap"
          >
            {t.nav.rules}
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('settings')}
            className="px-2 py-1 whitespace-nowrap"
          >
            {t.nav.settings}
          </button>
        </div>
      </header>

      {/* Main 3-Column Lichess Game Arena + Post-Game Analysis */}
      <main className="mx-auto flex w-full max-w-[1380px] flex-1 flex-col items-center justify-center gap-5 px-3 py-4 sm:px-5 lg:py-5">
        <div className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[255px_minmax(0,1fr)_300px] lg:items-center lg:gap-6">
          {/* Left Column: Game Info & Chat Room */}
          <div className="order-3 lg:order-1">
            <LeftSidebar
              config={config}
              sheepName={sheepName}
              wolfName={wolfName}
              result={result}
              activePuzzle={activePuzzle}
              chatMessages={chatMessages}
              t={t}
              onSendChat={handleSendChat}
              onNextPuzzle={activePuzzle ? handleNextPuzzle : undefined}
              onExitPuzzle={activePuzzle ? () => startNewGame(config) : undefined}
            />
          </div>

          {/* Center Column: EvalBar + 8x8 Board */}
          <div className="order-1 flex w-full items-center justify-center lg:order-2">
            <div className="flex w-full max-w-[min(calc(100vh-110px),650px)] items-stretch gap-2">
              {showEvalBar && (
                <div className="flex self-stretch">
                  <EvalBar score={liveEval.score} flipped={flipped} t={t} />
                </div>
              )}
              <div className="flex-1">
                <Board
                  position={displayedPosition}
                  theme={BOARD_THEMES[prefs.boardTheme]}
                  flipped={flipped}
                  canInteract={canUserInteract}
                  canPremove={canPremove}
                  premoveSide={humanSide}
                  premove={premove}
                  showLegalMoves={prefs.showLegalMoves}
                  showCoords={prefs.showCoords}
                  animationsEnabled={prefs.animationsEnabled}
                  lastMove={displayedLastMove}
                  lastMoveClassification={analyzedPly?.classification}
                  hintMove={displayedHint}
                  bestMoveArrow={analysisBestArrow}
                  t={t}
                  onMove={commitMove}
                  onSetPremove={handleSetPremove}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Clocks, Move List, Actions */}
          <div className="order-2 lg:order-3">
            <MovePanel
              topPlayer={topPlayer}
              bottomPlayer={bottomPlayer}
              topClockSeconds={clocks[topSide]}
              bottomClockSeconds={clocks[bottomSide]}
              unlimitedClock={isUnlimitedClock}
              activeTurn={livePosition.turn}
              isGameRunning={moves.length > 0 && !result}
              moves={moves}
              viewPly={viewPly}
              result={result}
              statusBanner={statusBanner}
              isBotThinking={isBotThinking}
              hasPremove={premove !== null}
              canUndo={moves.length > 0 && !result}
              analysis={gameAnalysis}
              isAnalyzing={isAnalyzingGame}
              t={t}
              onJumpToPly={setViewPly}
              onFlipBoard={() => setFlipped((v) => !v)}
              onUndo={handleUndo}
              onHint={handleHint}
              onResign={handleResign}
              onRematch={handleRematch}
              onOpenNewGame={() => setActiveModal('newGame')}
              onRequestAnalysis={handleRequestAnalysis}
            />
          </div>
        </div>

        {/* Lichess-style Post-Game Computer Analysis Panel */}
        {showAnalysisPanel && (
          <div className="w-full max-w-[960px]">
            <AnalysisPanel
              analysis={gameAnalysis}
              isAnalyzing={isAnalyzingGame}
              progress={analysisProgress}
              moves={moves}
              viewPly={viewPly}
              sheepName={sheepName}
              wolfName={wolfName}
              t={t}
              onRequestAnalysis={handleRequestAnalysis}
              onJumpToPly={setViewPly}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      {activeModal === 'newGame' && (
        <NewGameModal
          currentConfig={config}
          t={t}
          onStart={startNewGame}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'puzzles' && (
        <PuzzlesModal
          solvedIds={solvedPuzzles}
          t={t}
          onSelectPuzzle={startPuzzle}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'rules' && (
        <RulesModal t={t} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'settings' && (
        <SettingsModal
          language={prefs.language}
          boardTheme={prefs.boardTheme}
          soundEnabled={prefs.soundEnabled}
          showLegalMoves={prefs.showLegalMoves}
          showCoords={prefs.showCoords}
          premovesEnabled={prefs.premovesEnabled}
          animationsEnabled={prefs.animationsEnabled}
          t={t}
          onChangeLanguage={(lang) => updatePref('language', lang)}
          onChangeTheme={(id: BoardThemeId) => updatePref('boardTheme', id)}
          onToggleSound={() => updatePref('soundEnabled', !prefs.soundEnabled)}
          onToggleLegalMoves={() => updatePref('showLegalMoves', !prefs.showLegalMoves)}
          onToggleCoords={() => updatePref('showCoords', !prefs.showCoords)}
          onTogglePremoves={() => updatePref('premovesEnabled', !prefs.premovesEnabled)}
          onToggleAnimations={() =>
            updatePref('animationsEnabled', !prefs.animationsEnabled)
          }
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}
