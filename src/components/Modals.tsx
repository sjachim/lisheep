import React, { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  BOARD_THEMES,
  BoardThemeId,
  GameConfig,
  TIME_CONTROLS,
} from '../config/gameConfig';
import { PUZZLES, PuzzleDef } from '../engine/puzzles';
import { BOT_PROFILES, BotDifficulty, Side } from '../engine/wolfSheepEngine';
import { Language, Translations } from '../i18n/translations';
import { SheepPieceSvg, WolfPieceSvg } from './Pieces';

interface ModalShellProps {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

/**
 * Native <dialog> modal following Modern Web Guidance:
 * top-layer rendering, built-in Esc/back-gesture dismissal, focus return,
 * closedby="any" + pointer-outside fallback for Safari.
 */
const ModalShell: React.FC<ModalShellProps> = ({
  title,
  closeLabel,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);

    // Light-dismiss fallback when closedby="any" is unsupported
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    const needsLightDismissFallback = !('closedBy' in HTMLDialogElement.prototype);
    if (needsLightDismissFallback) {
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      if (needsLightDismissFallback) {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      }
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-[4px] border border-[#3a3632] bg-[#262421] p-0 text-[#d6d4d0] shadow-[0_14px_40px_rgba(0,0,0,0.7)]`}
    >
      <div className="flex items-center justify-between border-b border-[#34312d] px-5 py-3.5">
        <h1 id={titleId} className="text-[17px] font-semibold text-white">
          {title}
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={closeLabel}
          className="flex h-8 w-8 items-center justify-center rounded-[3px] text-[#9a9894] transition-colors hover:bg-[#35322e] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
};

interface NewGameModalProps {
  currentConfig: GameConfig;
  t: Translations;
  onStart: (config: GameConfig) => void;
  onClose: () => void;
}

export const NewGameModal: React.FC<NewGameModalProps> = ({
  currentConfig,
  t,
  onStart,
  onClose,
}) => {
  const [mode, setMode] = useState<'bot' | 'local'>(
    currentConfig.mode === 'local' ? 'local' : 'bot'
  );
  const [playerSide, setPlayerSide] = useState<Side>(currentConfig.playerSide);
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>(
    currentConfig.botDifficulty
  );
  const [timeControlId, setTimeControlId] = useState<string>(currentConfig.timeControl.id);
  const [wolfStartCol, setWolfStartCol] = useState<1 | 3 | 5 | 7>(currentConfig.wolfStartCol);
  const [firstTurn, setFirstTurn] = useState<Side>(currentConfig.firstTurn);

  const handleCreate = () => {
    const tc = TIME_CONTROLS.find((item) => item.id === timeControlId) ?? TIME_CONTROLS[2];
    onStart({
      mode,
      playerSide,
      botDifficulty,
      timeControl: tc,
      wolfStartCol,
      firstTurn,
    });
    onClose();
  };

  return (
    <ModalShell
      title={t.modals.newGame.title}
      closeLabel={t.modals.close}
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* Mode selector */}
        <div>
          <label className="mb-2 block text-[13px] font-medium text-[#a8a5a0]">
            {t.modals.newGame.modeLabel}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('bot')}
              className={`rounded-[3px] border px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                mode === 'bot'
                  ? 'border-[#3692e7] bg-[#3692e7]/15 text-white'
                  : 'border-[#383530] bg-[#1e1c1a] text-[#a9a7a3] hover:bg-[#2c2926]'
              }`}
            >
              {t.modals.newGame.modeBot}
            </button>
            <button
              type="button"
              onClick={() => setMode('local')}
              className={`rounded-[3px] border px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                mode === 'local'
                  ? 'border-[#3692e7] bg-[#3692e7]/15 text-white'
                  : 'border-[#383530] bg-[#1e1c1a] text-[#a9a7a3] hover:bg-[#2c2926]'
              }`}
            >
              {t.modals.newGame.modeLocal}
            </button>
          </div>
        </div>

        {/* Bot difficulty & side */}
        {mode === 'bot' && (
          <>
            <div>
              <label className="mb-2 block text-[13px] font-medium text-[#a8a5a0]">
                {t.modals.newGame.botLevel}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {([1, 2, 3, 4] as BotDifficulty[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setBotDifficulty(lvl)}
                    className={`flex flex-col items-center rounded-[3px] border py-2 transition-colors ${
                      botDifficulty === lvl
                        ? 'border-[#629924] bg-[#629924]/20 text-white'
                        : 'border-[#383530] bg-[#1e1c1a] text-[#a9a7a3] hover:bg-[#2c2926]'
                    }`}
                  >
                    <span className="text-[13px] font-semibold">{t.botLabels[lvl]}</span>
                    <span className="font-mono text-[11px] text-[#8d8a86] tabular-nums">
                      {BOT_PROFILES[lvl].rating}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-[13px] font-medium text-[#a8a5a0]">
                {t.modals.newGame.chooseSide}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPlayerSide('sheep')}
                  className={`flex items-center justify-center gap-2.5 rounded-[3px] border py-2.5 transition-colors ${
                    playerSide === 'sheep'
                      ? 'border-[#3692e7] bg-[#3692e7]/15 text-white'
                      : 'border-[#383530] bg-[#1e1c1a] text-[#a9a7a3] hover:bg-[#2c2926]'
                  }`}
                >
                  <div className="h-8 w-8">
                    <SheepPieceSvg />
                  </div>
                  <div className="text-left">
                    <div className="text-[13.5px] font-semibold">{t.sides.fourSheep}</div>
                    <div className="text-[11.5px] text-[#92908c]">{t.sides.sheepGoal}</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPlayerSide('wolf')}
                  className={`flex items-center justify-center gap-2.5 rounded-[3px] border py-2.5 transition-colors ${
                    playerSide === 'wolf'
                      ? 'border-[#3692e7] bg-[#3692e7]/15 text-white'
                      : 'border-[#383530] bg-[#1e1c1a] text-[#a9a7a3] hover:bg-[#2c2926]'
                  }`}
                >
                  <div className="h-8 w-8">
                    <WolfPieceSvg />
                  </div>
                  <div className="text-left">
                    <div className="text-[13.5px] font-semibold">{t.sides.wolf}</div>
                    <div className="text-[11.5px] text-[#92908c]">{t.sides.wolfGoal}</div>
                  </div>
                </button>
              </div>
            </div>
          </>
        )}

        {/* Time control grid */}
        <div>
          <label className="mb-2 block text-[13px] font-medium text-[#a8a5a0]">
            {t.modals.newGame.timeControl}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {TIME_CONTROLS.map((tc) => (
              <button
                key={tc.id}
                type="button"
                onClick={() => setTimeControlId(tc.id)}
                className={`flex flex-col items-center rounded-[3px] border py-2 transition-colors ${
                  timeControlId === tc.id
                    ? 'border-[#3692e7] bg-[#3692e7]/15 text-white'
                    : 'border-[#383530] bg-[#1e1c1a] text-[#b0aea9] hover:bg-[#2c2926]'
                }`}
              >
                <span className="font-mono text-[14px] font-semibold tabular-nums">
                  {tc.label}
                </span>
                <span className="text-[11px] text-[#898682]">
                  {t.timeCategories[tc.category]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Classic variants */}
        <div className="grid grid-cols-1 gap-4 border-t border-[#34312d] pt-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[#a8a5a0]">
              {t.modals.newGame.wolfStartSquare}
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {([
                { col: 1, label: 'b8' },
                { col: 3, label: 'd8' },
                { col: 5, label: 'f8' },
                { col: 7, label: 'h8' },
              ] as const).map((opt) => (
                <button
                  key={opt.col}
                  type="button"
                  onClick={() => setWolfStartCol(opt.col)}
                  className={`rounded-[3px] border py-1.5 font-mono text-[12.5px] transition-colors ${
                    wolfStartCol === opt.col
                      ? 'border-[#629924] bg-[#629924]/20 text-white'
                      : 'border-[#383530] bg-[#1e1c1a] text-[#a9a7a3] hover:bg-[#2c2926]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[#a8a5a0]">
              {t.modals.newGame.whoStarts}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setFirstTurn('sheep')}
                className={`rounded-[3px] border py-1.5 text-[12.5px] transition-colors ${
                  firstTurn === 'sheep'
                    ? 'border-[#629924] bg-[#629924]/20 text-white'
                    : 'border-[#383530] bg-[#1e1c1a] text-[#a9a7a3] hover:bg-[#2c2926]'
                }`}
              >
                {t.sides.sheepWhite}
              </button>
              <button
                type="button"
                onClick={() => setFirstTurn('wolf')}
                className={`rounded-[3px] border py-1.5 text-[12.5px] transition-colors ${
                  firstTurn === 'wolf'
                    ? 'border-[#629924] bg-[#629924]/20 text-white'
                    : 'border-[#383530] bg-[#1e1c1a] text-[#a9a7a3] hover:bg-[#2c2926]'
                }`}
              >
                {t.sides.wolfBlack}
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          autoFocus
          onClick={handleCreate}
          className="w-full rounded-[3px] bg-[#3692e7] py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#2881d4]"
        >
          {t.modals.newGame.startButton}
        </button>
      </div>
    </ModalShell>
  );
};

interface PuzzlesModalProps {
  solvedIds: string[];
  t: Translations;
  onSelectPuzzle: (puzzle: PuzzleDef) => void;
  onClose: () => void;
}

export const PuzzlesModal: React.FC<PuzzlesModalProps> = ({
  solvedIds,
  t,
  onSelectPuzzle,
  onClose,
}) => (
  <ModalShell
    title={t.modals.puzzles.title}
    closeLabel={t.modals.close}
    onClose={onClose}
    maxWidthClass="max-w-xl"
  >
    <p className="mb-4 text-[13.5px] text-[#a3a09c]">{t.modals.puzzles.subtitle}</p>
    <div className="divide-y divide-[#33302c] overflow-hidden rounded-[3px] border border-[#36332f] bg-[#1f1d1a]">
      {PUZZLES.map((p) => {
        const solved = solvedIds.includes(p.id);
        const copy = t.puzzles[p.id];
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              onSelectPuzzle(p);
              onClose();
            }}
            className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[#2d2a26]"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[14px] font-medium text-[#e4e2df]">
                <span>{copy?.title ?? p.title}</span>
                {solved && (
                  <span className="text-[12px] font-semibold text-[#7ab82d]">
                    {t.modals.puzzles.solvedBadge}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[12.5px] text-[#92908c]">
                {copy?.description ?? p.description}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="font-mono text-[13px] font-semibold text-[#cfcdca] tabular-nums">
                {p.rating}
              </div>
              <div className="text-[11.5px] text-[#888581]">
                {p.playerSide === 'sheep' ? t.sides.sheep : t.sides.wolf}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  </ModalShell>
);

interface RulesModalProps {
  t: Translations;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ t, onClose }) => (
  <ModalShell
    title={t.modals.rules.title}
    closeLabel={t.modals.close}
    onClose={onClose}
  >
    <div className="space-y-4 text-[13.5px] leading-relaxed text-[#cac8c4]">
      <p>
        <strong className="text-white">{t.modals.rules.introLead}</strong>{' '}
        {t.modals.rules.introRest}
      </p>

      <div className="space-y-2 border-t border-[#34312d] pt-3">
        <h2 className="text-[14px] font-semibold text-white">
          {t.modals.rules.movementHeading}
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#bfbdb9]">
          <li>
            <strong className="text-white">{t.modals.rules.sheepRuleLead}</strong>{' '}
            {t.modals.rules.sheepRuleMid}{' '}
            <span className="font-mono text-[#e4e2df]">a1, c1, e1, g1</span> —{' '}
            <strong>{t.modals.rules.sheepRuleBold}</strong> {t.modals.rules.sheepRuleEnd}
          </li>
          <li>
            <strong className="text-white">{t.modals.rules.wolfRuleLead}</strong>{' '}
            {t.modals.rules.wolfRuleMid}{' '}
            <strong>{t.modals.rules.wolfRuleBold}</strong> {t.modals.rules.wolfRuleEnd}
          </li>
          <li>
            {t.modals.rules.noCaptureLead}{' '}
            <strong>{t.modals.rules.noCaptureBold}</strong> {t.modals.rules.noCaptureEnd}
          </li>
        </ul>
      </div>

      <div className="space-y-2 border-t border-[#34312d] pt-3">
        <h2 className="text-[14px] font-semibold text-white">
          {t.modals.rules.winHeading}
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#bfbdb9]">
          <li>
            <strong className="text-white">{t.modals.rules.sheepWinLead}</strong>
            {t.modals.rules.sheepWinRest}
          </li>
          <li>
            <strong className="text-white">{t.modals.rules.wolfWinLead}</strong>
            {t.modals.rules.wolfWinMid}{' '}
            <strong>{t.modals.rules.wolfWinBold}</strong> {t.modals.rules.wolfWinEnd}
          </li>
        </ul>
      </div>

      <div className="border-t border-[#34312d] pt-3 text-[12.5px] text-[#9a9793]">
        {t.modals.rules.uiTip}
      </div>
    </div>
  </ModalShell>
);

interface SettingsModalProps {
  language: Language;
  boardTheme: BoardThemeId;
  soundEnabled: boolean;
  showLegalMoves: boolean;
  showCoords: boolean;
  premovesEnabled: boolean;
  animationsEnabled: boolean;
  t: Translations;
  onChangeLanguage: (lang: Language) => void;
  onChangeTheme: (id: BoardThemeId) => void;
  onToggleSound: () => void;
  onToggleLegalMoves: () => void;
  onToggleCoords: () => void;
  onTogglePremoves: () => void;
  onToggleAnimations: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  language,
  boardTheme,
  soundEnabled,
  showLegalMoves,
  showCoords,
  premovesEnabled,
  animationsEnabled,
  t,
  onChangeLanguage,
  onChangeTheme,
  onToggleSound,
  onToggleLegalMoves,
  onToggleCoords,
  onTogglePremoves,
  onToggleAnimations,
  onClose,
}) => (
  <ModalShell
    title={t.modals.settings.title}
    closeLabel={t.modals.close}
    onClose={onClose}
    maxWidthClass="max-w-md"
  >
    <div className="space-y-5">
      {/* Language */}
      <div>
        <label className="mb-2 block text-[13px] font-medium text-[#a8a5a0]">
          {t.modals.settings.language}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: 'pl', label: 'Polski (PL)' },
              { id: 'en', label: 'English (EN)' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeLanguage(opt.id)}
              className={`rounded-[3px] border px-3 py-2 text-[13px] font-medium transition-colors ${
                language === opt.id
                  ? 'border-[#3692e7] bg-[#3692e7]/15 text-white'
                  : 'border-[#383530] bg-[#1e1c1a] text-[#b5b3af] hover:bg-[#2c2926]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Board Theme */}
      <div>
        <label className="mb-2 block text-[13px] font-medium text-[#a8a5a0]">
          {t.modals.settings.boardTheme}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {Object.values(BOARD_THEMES).map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => onChangeTheme(theme.id)}
              className={`flex items-center gap-2.5 rounded-[3px] border p-2.5 text-left transition-colors ${
                boardTheme === theme.id
                  ? 'border-[#3692e7] bg-[#3692e7]/15 text-white'
                  : 'border-[#383530] bg-[#1e1c1a] text-[#b5b3af] hover:bg-[#2c2926]'
              }`}
            >
              <div className="grid h-7 w-7 shrink-0 grid-cols-2 grid-rows-2 overflow-hidden rounded-[2px]">
                <span style={{ backgroundColor: theme.light }} />
                <span style={{ backgroundColor: theme.dark }} />
                <span style={{ backgroundColor: theme.dark }} />
                <span style={{ backgroundColor: theme.light }} />
              </div>
              <span className="truncate text-[13px] font-medium">
                {t.boardThemes[theme.id]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="divide-y divide-[#33302c] border-t border-[#33302c]">
        <label className="flex cursor-pointer items-center justify-between py-3 text-[13.5px]">
          <span>{t.modals.settings.sound}</span>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={onToggleSound}
            className="h-4 w-4 accent-[#629924]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between py-3 text-[13.5px]">
          <span>{t.modals.settings.legalMoves}</span>
          <input
            type="checkbox"
            checked={showLegalMoves}
            onChange={onToggleLegalMoves}
            className="h-4 w-4 accent-[#629924]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between py-3 text-[13.5px]">
          <span>{t.modals.settings.coords}</span>
          <input
            type="checkbox"
            checked={showCoords}
            onChange={onToggleCoords}
            className="h-4 w-4 accent-[#629924]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between py-3 text-[13.5px]">
          <span>{t.modals.settings.premoves}</span>
          <input
            type="checkbox"
            checked={premovesEnabled}
            onChange={onTogglePremoves}
            className="h-4 w-4 accent-[#629924]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between py-3 text-[13.5px]">
          <span>{t.modals.settings.animations}</span>
          <input
            type="checkbox"
            checked={animationsEnabled}
            onChange={onToggleAnimations}
            className="h-4 w-4 accent-[#629924]"
          />
        </label>
      </div>
    </div>
  </ModalShell>
);
